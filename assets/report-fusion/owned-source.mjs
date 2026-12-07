import {
  React, ResponsiveChart, ReportComposedChart, ChartGrid, ChartLine, ChartTooltip, ChartXAxis, ChartYAxis,
  ReportDropdown, ReportNumber, ReportPagination, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, Panel, Pills, Table, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';
import { ChartLegend, MetricComparison, Sparkline } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { weeklyPlatformIcon } from './platform-icons.mjs';
import { ownedSites, ownedSourcePeriods, ownedSourcePlatforms, ownedSourceReport, ownedSourceScenes } from './owned-source-data.mjs?v=20261207-1';

const { createElement: h, useMemo, useState } = React;
const shortDate = date => date.slice(5).replace('-', '/');
const metricRates = [
  { key: 'ownedRate', label: '自有信源引用率', tone: 'blue' },
  { key: 'ownedShare', label: '自有信源引用占比', tone: 'purple' },
];
const scopeOptions = [
  ['periodId', '统计周期', ownedSourcePeriods.map(({ id, label }) => [id, label])],
  ['platform', 'AI 平台', [['', '全部 AI 平台'], ...ownedSourcePlatforms.map(name => [name, name])]],
  ['scene', '问题场景', [['', '全部场景'], ...ownedSourceScenes.map(name => [name, name])]],
];

function PlatformName({ name }) {
  const icon = weeklyPlatformIcon(name);
  return h('span', { className: 'owned-platform' }, icon && h('img', { src: icon, alt: '', width: 16, height: 16 }), name);
}

function OwnedSourceOverview({ report, scope, onScope }) {
  const { currentStats: totals, previousStats: previous } = report;
  const cards = [
    { ...metricRates[0], help: '至少引用一次自有信源的有效 AI 回答数 ÷ 全部有效回答数。同一回答只计一次。',
      value: percentText(totals.ownedRate), note: `${countText(totals.ownedAnswers)} / ${countText(totals.answers)} 条有效回答`, compareUnit: '%' },
    { ...metricRates[1], help: '自有信源引用次数 ÷ 全部信源引用次数。同一条回答内，同一规范 URL 只计一次。',
      value: percentText(totals.ownedShare), note: `${countText(totals.ownedCitations)} / ${countText(totals.citations)} 次全部引用`, compareUnit: '%' },
    { key: 'ownedUrls', label: '自有被引页面', tone: 'teal', value: countText(totals.ownedUrls), unit: '个',
      help: '至少被引用一次的自有规范 URL 数。同一页面跨回答重复引用时计作一个页面。',
      note: `覆盖 ${report.siteRows.filter(row => row.current.references > 0).length} 类自有信源` },
    { key: 'covered', label: '自有信源覆盖问题', tone: 'orange', value: countText(totals.covered), unit: `/ ${totals.monitored} 个`,
      help: '有效回答中至少出现一次自有信源引用的监测问题数。', note: `${totals.monitored - totals.covered} 个问题尚无自有引用` },
  ];
  return h('section', { className: 'owned-overview', 'aria-labelledby': 'owned-source-title' },
    h('header', { className: 'owned-heading' },
      h('div', null, h('div', { className: 'owned-heading-title' },
        h('h2', { id: 'owned-source-title' }, '自有信源引用总览'), h('span', { className: 'owned-demo' }, '演示数据')),
      h('p', null, `云栖办公 · ${report.start} 至 ${report.end}`)),
      h('div', { className: 'owned-scope', role: 'group', 'aria-label': '自有信源统计范围' },
        scopeOptions.map(([key, label, options]) => h(ReportDropdown, { key, 'aria-label': label, options, value: scope[key],
          onValueChange: value => onScope(key, value) })))),
    h('div', { className: 'mention-kpi-grid owned-cards' },
      cards.map(({ key, label, tone, value, unit, help, note, compareUnit }) => h('article', { key, className: 'mention-kpi', 'data-metric-tone': tone },
        h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' }, h('strong', null, h(ReportNumber, { value, metric: `owned-${key}` })),
            unit && h('span', null, unit)),
          compareUnit && h(Sparkline, { values: report.daily.map(day => day[key]) })),
        h('div', { className: 'owned-card-meta' },
          compareUnit && h(MetricComparison, { value: totals[key], previous: previous[key], unit: compareUnit,
            periodLabel: `较前 ${report.interval} 天`, emptyLabel: '当前范围暂无数据' }),
          h('small', null, note))))));
}

function OwnedTrend({ daily }) {
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const colors = metricRates.map(({ label, tone }) => [label, `var(--journey-${tone}-ink)`, true]);
  return h(Panel, { title: '自有信源引用趋势', titleIcon: 'chart' },
    h('figure', { className: 'mention-trend', 'aria-label': '自有信源引用率和引用占比趋势' },
      h('div', { className: 'mention-trend-plot' },
        h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
          h(ReportComposedChart, { data: daily, margin: { top: 10, right: 12, bottom: 3, left: 0 }, accessibilityLayer: true },
            h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
            h(ChartXAxis, { dataKey: 'date', tickFormatter: shortDate, tick: ticks, tickLine: false, tickMargin: 9,
              axisLine: { stroke: 'var(--clear-rule)' }, minTickGap: 16, interval: 'preserveStartEnd' }),
            h(ChartYAxis, { width: 45, tick: ticks, tickLine: false, axisLine: false, domain: [0, 1],
              ticks: [0, .25, .5, .75, 1], tickFormatter: value => `${Math.round(value * 100)}%` }),
            h(ChartTooltip, { labelFormatter: shortDate, cursor: { stroke: 'var(--clear-border)', strokeDasharray: '4 4' },
              formatter: (value, name, item) => {
                const row = item.payload;
                const context = item.dataKey === 'ownedRate' ? `${row.ownedAnswers} / ${row.answers} 条回答`
                  : `${row.ownedCitations} / ${row.citations} 次引用`;
                return [`${percentText(value)}（${context}）`, name];
              },
              contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)', borderRadius: 8,
                fontSize: 12, color: 'var(--clear-heading)' } }),
            metricRates.map(({ key, label, tone }) => {
              const stroke = `var(--journey-${tone}-ink)`;
              return h(ChartLine, { key, dataKey: key, name: label, stroke, strokeWidth: 2.4,
                strokeDasharray: key === 'ownedShare' ? '5 4' : undefined, dot: { r: 3, fill: stroke, strokeWidth: 0 }, isAnimationActive: false });
            })))),
      h('figcaption', null, h(ChartLegend, { items: colors }))));
}

function CountChange({ current, previous }) {
  const change = current - previous;
  return h('span', { className: 'owned-change', 'data-change': Math.sign(change) }, change > 0 ? '+' : '', countText(change));
}

function EvidenceButton({ label, samples, onClick }) {
  return h('button', { type: 'button', className: 'analysis-text-button',
    disabled: !samples.length, 'aria-label': `查看引用证据 · ${label}`, onClick }, '查看证据');
}

function SiteTable({ rows, onEvidence }) {
  return h(Panel, { title: '分自有信源表现' },
    h('div', { className: 'owned-table' }, h(Table, {
      columns: ['自有信源', '引用次数', '较上期', '引用回答数', '被引页面', '覆盖问题', '操作'],
      rows: rows.map(({ site, current, previous }) => ({
        key: site.id, cells: [
          h('span', { className: 'owned-row-description' }, h('strong', null, site.label), h('small', null, site.host)),
          countText(current.references), h(CountChange, { current: current.references, previous: previous.references }),
          countText(current.answers), countText(current.urls), countText(current.questions),
          h(EvidenceButton, { label: site.label, samples: current.rows, onClick: () => onEvidence({ label: site.label, samples: current.rows,
            highlight: { siteId: site.id } }) }),
        ],
      })),
    })));
}

function PageTable({ rows, onEvidence }) {
  const [site, setSite] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const shown = rows.filter(row => !site || row.page.site.id === site);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(shown.length / size)));
  return h(Panel, { title: '自有被引页面明细', action: h(ReportDropdown, {
    'aria-label': '被引页面信源', value: site, options: [['', '全部自有信源'], ...ownedSites.map(item => [item.id, item.label])],
    onValueChange: value => { setSite(value); setPage(1); },
  }) },
  h('div', { className: 'owned-table' }, h(Table, {
    columns: ['页面', '所属信源', '本期引用次数', '上期引用次数', '覆盖问题', '操作'],
    rows: shown.slice((currentPage - 1) * size, currentPage * size).map(({ page: entry, current, previous }) => ({
      key: entry.url, cells: [
        h('span', { className: 'owned-row-description' }, h('strong', null, entry.title),
          h('small', { title: entry.url }, entry.url.replace('https://', ''))),
        entry.site.label, countText(current.references), countText(previous.references), countText(current.questions),
        h(EvidenceButton, { label: entry.title, samples: current.rows, onClick: () => onEvidence({
          label: entry.title, samples: current.rows, highlight: { url: entry.url },
        }) }),
      ],
    })), empty: '当前范围暂无被引页面',
  })),
  shown.length > 0 && h(ReportPagination, { label: '自有被引页面分页', total: shown.length, page: currentPage, pageSize: size,
    pageSizes: [5, 10, 20], onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }));
}

const isGap = row => !row.stats.ownedAnswers && row.thirdOnly > 0;
const gapFilters = [
  ['', '全部问题', () => true], ['gap', '待补齐', isGap], ['covered', '已有自有引用', row => row.stats.ownedAnswers > 0],
];
function TopicCoverage({ rows, onEvidence }) {
  const [view, setView] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const shown = rows.filter(gapFilters.find(([key]) => key === view)[2]);
  const visiblePage = Math.min(page, Math.max(1, Math.ceil(shown.length / size)));
  return h(Panel, { title: '分问题引用覆盖', titleIcon: 'table' },
    h('div', { className: 'owned-toolbar' }, h(Pills, { label: '自有引用覆盖状态', value: view,
      onChange: value => { setView(value); setPage(1); },
      options: gapFilters.map(([key, label, matches]) => [key, `${label} ${rows.filter(matches).length}`]) })),
    h('div', { className: 'owned-table' }, h(Table, {
      columns: ['监测问题', '自有信源引用率', '含自有引用的回答', '仅第三方引用的回答', '覆盖状态', '操作'],
      rows: shown.slice((visiblePage - 1) * size, visiblePage * size).map(row => ({
        key: row.question.id, cells: [
          h('span', { className: 'owned-row-description' }, h('strong', null, row.question.text), h('small', null, row.question.scene)),
          percentText(row.stats.ownedRate), `${countText(row.stats.ownedAnswers)} / ${countText(row.stats.answers)}`, countText(row.thirdOnly),
          h('span', { className: 'owned-status', 'data-status': isGap(row) ? 'gap' : row.stats.ownedAnswers ? 'owned' : 'none' },
            isGap(row) ? '待补齐' : row.stats.ownedAnswers ? '已有自有引用' : '暂无引用'),
          h(EvidenceButton, { label: row.question.text, samples: row.rows, onClick: () => onEvidence({
            label: row.question.text, samples: row.rows, initialStatus: isGap(row) ? 'third' : '',
          }) }),
        ],
      })), empty: '当前筛选范围暂无符合条件的问题',
    })),
    shown.length > 0 && h(ReportPagination, { label: '分问题引用覆盖分页', total: shown.length, page: visiblePage, pageSize: size,
      onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }));
}

const citationKinds = { owned: '含自有引用', third: '仅第三方引用', none: '无引用' };
const answerKind = answer => answer.citations.some(page => page.site) ? 'owned' : answer.citations.length ? 'third' : 'none';

function CitationEvidence({ detail, onClose }) {
  const [kind, setKind] = useState(detail.initialStatus ?? '');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [selected, setSelected] = useState(null);
  const shown = detail.samples.filter(answer => !kind || answerKind(answer) === kind).sort((a, b) => b.date.localeCompare(a.date));
  const answer = shown.find(item => item.id === selected) ?? shown[(page - 1) * size];
  const options = [['', `全部 ${detail.samples.length}`], ...Object.entries(citationKinds).map(([id, label]) =>
    [id, `${label} ${detail.samples.filter(item => answerKind(item) === id).length}`])];
  const highlight = source => source.site && (!detail.highlight ||
    (detail.highlight.siteId && source.site.id === detail.highlight.siteId) || detail.highlight.url === source.url);

  return h(AnalysisDialog, { title: 'AI 回答引用证据', onClose },
    h('div', { className: 'owned-evidence' },
      h('h3', null, detail.label),
      !detail.highlight && h(Pills, { label: '回答引用类型', options, value: kind,
        onChange: value => { setKind(value); setPage(1); setSelected(null); } }),
      h(Table, { columns: ['监测日期', 'AI 平台', '监测问题', '引用状态', '操作'],
        rows: shown.slice((page - 1) * size, page * size).map(item => ({
          key: item.id, cells: [item.date, h(PlatformName, { name: item.platform }), item.question.text,
            h('span', { className: 'owned-status', 'data-status': answerKind(item) }, citationKinds[answerKind(item)]),
            h('button', { type: 'button', className: 'analysis-text-button', 'aria-pressed': item.id === answer?.id,
              'aria-label': `查看来源 · ${item.date} · ${item.platform} · 样本 ${item.run}`,
              onClick: () => setSelected(item.id) }, item.id === answer?.id ? '正在查看' : '查看来源'),
          ],
        })), empty: '当前没有符合条件的回答' }),
      shown.length > 0 && h(ReportPagination, { label: '引用证据分页', total: shown.length, page, pageSize: size, pageSizes: [5, 10, 20],
        onPage: value => { setPage(value); setSelected(null); }, onPageSize: value => { setSize(value); setPage(1); setSelected(null); } }),
      answer && h('section', { className: 'owned-citations', 'aria-label': '所选回答的引用来源' },
        h('h3', null, '所选回答的引用来源'),
        h('p', null, answer.question.text, ` · ${answer.platform} · ${answer.date}`),
        answer.citations.length ? h('ul', null, answer.citations.map(source =>
          h('li', { key: source.url, 'data-highlight': Boolean(highlight(source)) || undefined },
            h('span', { className: 'owned-status', 'data-status': source.site ? 'owned' : 'third' }, source.site?.label ?? '第三方信源'),
            h('span', { className: 'owned-row-description' }, h('strong', null, source.title), h('small', null, source.url)))))
          : h('p', null, '这条回答没有附带引用。'))));
}

export function OwnedSourceReport() {
  const [scope, setScope] = useState({ periodId: ownedSourcePeriods[0].id, platform: '', scene: '' });
  const [detail, setDetail] = useState(null);
  const report = useMemo(() => ownedSourceReport(scope), [scope]);
  const onScope = (key, value) => setScope(current => ({ ...current, [key]: value }));
  return h('section', { className: 'unified-section report-analysis owned-source-report', 'aria-label': '自有信源引用报告' },
    h(OwnedSourceOverview, { report, scope, onScope }),
    h(OwnedTrend, { daily: report.daily }),
    h(SiteTable, { rows: report.siteRows, onEvidence: setDetail }),
    h(PageTable, { rows: report.pageRows, onEvidence: setDetail }),
    h(TopicCoverage, { rows: report.questionRows, onEvidence: setDetail }),
    detail && h(CitationEvidence, { detail, onClose: () => setDetail(null) }));
}
