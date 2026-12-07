import { React } from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, AnalysisMetrics, Panel, Select, Table, countText, percentText, rate } from './report-controls.mjs?v=20261207-source-tables';
import { dateAt, measureWebsite, websiteDomain, websiteObservations, websitePages, websitePeriods,
  websitePlatforms, websiteQueries } from './analysis-data.mjs';

const { createElement: h, useMemo, useState } = React;
const initialFilters = { period: '30d', platform: '', query: '', page: '' };
const dayMs = 86_400_000;
const choices = (list, label) => [['', label], ...list];
const numberCells = (stats, keys) => keys.map(key => countText(stats[key]));
const pageUrl = path => websiteDomain + path;

function WebsiteTrend({ period, rows, page }) {
  const days = Math.round((Date.parse(period.end) - Date.parse(period.start)) / dayMs) + 1;
  const series = Array.from({ length: 7 }, (_, index) => {
    const start = dateAt(period.start, Math.ceil(days * index / 7));
    const end = dateAt(period.start, Math.ceil(days * (index + 1) / 7) - 1);
    return { start, end, ...measureWebsite(rows.filter(row => row.date >= start && row.date <= end), page) };
  });
  const maximum = Math.max(1, ...series.map(item => item.links));
  return h(Panel, { title: '官网链接曝光与引流趋势', titleIcon: 'chart',
    note: '两组柱使用同一数量刻度。较长的周期按连续日期区间汇总。' },
    h('figure', { className: 'analysis-web-trend', 'aria-label': '官网链接曝光和已归因访问趋势' },
      h('figcaption', null, h('span', null, h('i'), '官网链接曝光'), h('span', null, h('i'), '已归因访问')),
      h('div', { className: 'analysis-web-plot' }, series.map(point => {
        const label = point.start === point.end ? point.start.slice(5) : `${point.start.slice(5)} 至 ${point.end.slice(5)}`;
        return h('div', { key: point.start, className: 'analysis-web-column',
          title: `${label} · 官网链接曝光 ${point.links} 次 · 已归因访问 ${point.visits} 次` },
        h('div', { className: 'analysis-web-bars' },
          h('div', { className: 'analysis-web-bar', style: { height: `${point.links / maximum * 100}%` } },
            h('span', null, countText(point.links))),
          h('div', { className: 'analysis-web-bar', style: { height: `${point.visits / maximum * 100}%` } },
            h('span', null, countText(point.visits)))),
        h('small', null, point.start.slice(5)));
      }))),
  );
}

function WebsiteFunnel({ stats }) {
  const steps = [['监测回答', stats.answers], ['含官网链接', stats.links], ['已归因访问', stats.visits]];
  return h(Panel, { title: '从 AI 回答到官网访问', titleIcon: 'overview',
    note: '基于当前筛选范围展示监测量、链接出现及可识别来源的官网访问。' },
    h('ul', { className: 'analysis-funnel' }, steps.map(([label, amount], index) =>
      h('li', { key: label }, h('div', null, h('span', null, label), h('strong', null, countText(amount))),
        h('div', { className: 'analysis-funnel-track' },
          h('i', { style: { width: percentText(rate(amount, stats.answers) ?? 0) }, 'data-step': index }))))),
    h('p', { className: 'analysis-context' },
      `归因访问 / 链接曝光 ${percentText(rate(stats.visits, stats.links))} · 来源未识别 ${countText(stats.unattributed)} 次`),
  );
}

function WebsiteMatrix({ rows, platforms, queries, page, onDetail }) {
  return h(Panel, { title: 'AI 引擎 × Query 官网链接表现',
    note: '每格为该引擎针对对应 Query 展示官网链接的次数，点击数字查看落地页明细。' },
    h('div', { className: 'analysis-heatmap' }, h(Table, {
      columns: ['Query', '意图', ...platforms, '总曝光', '已归因访问'],
      rows: queries.map(query => {
        const selected = rows.filter(row => row.query === query);
        const stats = measureWebsite(selected, page);
        return { key: query.id, cells: [
          h('span', { className: 'analysis-query' }, query.text), query.intent,
          ...platforms.map(platform => {
            const scoped = selected.filter(row => row.platform === platform);
            const metrics = measureWebsite(scoped, page);
            if (!metrics.links) return h('span', { className: 'analysis-heat-cell', 'data-level': 0 }, '0');
            const share = rate(metrics.links, metrics.answers);
            return h('button', { type: 'button', className: 'analysis-heat-cell',
              'data-level': share >= .65 ? 3 : share >= .35 ? 2 : 1,
              'aria-label': `${platform} · ${query.text}，查看 ${metrics.links} 次官网链接曝光明细`,
              onClick: () => onDetail({ platform, query, rows: scoped, stats, page }) }, countText(metrics.links));
          }),
          ...numberCells(stats, ['links', 'visits']),
        ] };
      }),
    })),
  );
}

function WebsiteSources({ rows, platforms, page, stats }) {
  const metrics = platforms.map(platform => ({ platform,
    result: measureWebsite(rows.filter(row => row.platform === platform), page) }))
    .sort((a, b) => b.result.visits - a.result.visits);
  return h(Panel, { title: '官网流量来源 · AI 引擎归因',
    note: `访问占比以已归因访问为分母。来源未识别 ${countText(stats.unattributed)} 次，整体访客 UV 按访客标识去重。` },
    h(Table, { columns: ['AI 引擎', '链接曝光', '已归因访问', '访问占比', '访客 UV', '电话点击', '咨询留资'],
      rows: metrics.map(({ platform, result }) => ({ key: platform, cells: [platform,
        ...numberCells(result, ['links', 'visits']), percentText(rate(result.visits, stats.visits)),
        ...numberCells(result, ['uv', 'phone', 'inquiry'])] })) }),
  );
}

function landingRows(rows, selection) {
  return websitePages.filter(page => !selection || page.id === selection).map(page => {
    const subset = rows.filter(row => row.page === page.id);
    return { ...page, metrics: measureWebsite(subset), engines: new Set(subset.map(row => row.platform)).size,
      queries: new Set(subset.map(row => row.query.id)).size };
  }).sort((a, b) => b.metrics.visits - a.metrics.visits || b.metrics.links - a.metrics.links);
}

function WebsiteLanding({ rows, page }) {
  return h(Panel, { title: '官网落地页分析', note: '覆盖引擎和 Query 基于出现过该落地 URL 的回答去重。' },
    h(Table, { columns: ['官网页面', '落地 URL', '覆盖引擎', '覆盖 Query', '链接曝光', '已归因访问', '电话点击', '咨询留资'],
      rows: landingRows(rows, page).map(item => ({ key: item.id, cells: [item.name,
        h('code', { className: 'analysis-url' }, pageUrl(item.path)), countText(item.engines), countText(item.queries),
        ...numberCells(item.metrics, ['links', 'visits', 'phone', 'inquiry']),
      ] })) }),
  );
}

function WebsiteDetail({ detail, onClose }) {
  const { platform, query, rows, stats, page } = detail;
  return h(AnalysisDialog, { title: `${platform} · Query 明细`, onClose },
    h('p', { className: 'analysis-context' }, `${query.intent} · ${query.text}`),
    h('p', { className: 'analysis-context' },
      `监测回答 ${countText(stats.answers)} 次 · 官网链接曝光 ${countText(stats.links)} 次 · 已归因访问 ${countText(stats.visits)} 次`),
    h('h3', { className: 'analysis-dialog-subhead' }, '被展示的官网链接'),
    h(Table, { columns: ['官网链接', '曝光', '已归因访问', '电话点击', '咨询留资'],
      rows: landingRows(rows, page).filter(item => item.metrics.links).map(item => ({
        key: item.id, cells: [h('code', { className: 'analysis-url' }, pageUrl(item.path)),
          ...numberCells(item.metrics, ['links', 'visits', 'phone', 'inquiry'])],
      })) }),
  );
}

export function WebsiteAnalysis() {
  const [filter, setFilter] = useState(initialFilters);
  const [detail, setDetail] = useState(null);
  const period = websitePeriods.find(item => item.id === filter.period);
  const rows = useMemo(() => websiteObservations(period, filter.platform, filter.query), [period, filter.platform, filter.query]);
  const platforms = websitePlatforms.filter(name => !filter.platform || name === filter.platform);
  const queries = websiteQueries.filter(item => !filter.query || item.id === filter.query);
  const stats = measureWebsite(rows, filter.page);
  const change = (key, value) => setFilter(old => ({ ...old, [key]: value }));
  return h('section', { id: 'website', className: 'unified-section report-analysis', 'aria-label': 'AI官网分析' },
    h(Panel, { title: 'AI官网引流总览', titleIcon: null, note: `演示数据 · 官网示例地址 ${websiteDomain} · 按来源标记或可识别的引荐域归因`,
      action: h('button', { type: 'button', className: 'fusion-button', onClick: () => setFilter(initialFilters) }, '清空筛选') },
    h('div', { className: 'analysis-filters' },
      h(Select, { label: '统计周期', value: filter.period, options: websitePeriods.map(item => [item.id, item.label]),
        onChange: value => change('period', value) }),
      h(Select, { label: 'AI 引擎', value: filter.platform, options: choices(websitePlatforms.map(name => [name, name]), '全部引擎'),
        onChange: value => change('platform', value) }),
      h(Select, { label: 'Query', value: filter.query, options: choices(websiteQueries.map(item => [item.id, item.text]), '全部 Query'),
        onChange: value => change('query', value) }),
      h(Select, { label: '官网页面', value: filter.page, options: choices(websitePages.map(item => [item.id, item.name]), '全部官网页面'),
        onChange: value => change('page', value) })),
    h(AnalysisMetrics, { items: [
      { label: '官网链接曝光 PV', value: countText(stats.links), note: 'AI 回答中展示官网链接的次数', tone: 'blue' },
      { label: '官网链接出现率', value: percentText(rate(stats.links, stats.answers)), note: '含链接回答 / 监测回答', tone: 'blue' },
      { label: 'AI 已归因访问', value: countText(stats.visits), note: '带可识别 AI 来源的访问会话', tone: 'teal' },
      { label: 'AI 访客 UV', value: countText(stats.uv), note: '按访客标识对已归因访问去重', tone: 'teal' },
      { label: '电话点击', value: countText(stats.phone), note: '来自已归因会话的电话点击', tone: 'orange' },
      { label: '咨询留资', value: countText(stats.inquiry), note: '来自已归因会话的咨询留资', tone: 'orange' },
    ] })),
    h('div', { className: 'analysis-web-grid' },
      h(WebsiteTrend, { period, rows, page: filter.page }),
      h(WebsiteFunnel, { stats })),
    h(WebsiteMatrix, { rows, platforms, queries, page: filter.page, onDetail: setDetail }),
    h(WebsiteSources, { rows, platforms, page: filter.page, stats }),
    h(WebsiteLanding, { rows, page: filter.page }),
    detail && h(WebsiteDetail, { detail, onClose: () => setDetail(null) }),
  );
}
