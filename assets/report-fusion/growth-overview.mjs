import {
  React, ReportMotionScope, ReportNumber, ResponsiveChart, ReportComposedChart, ChartBar, ChevronDownIcon,
} from './release.mjs?v=20261208-report-home';
import { OverviewMetricHelp } from './overview-metric-help.mjs?v=20261211-domestic-search';

const { createElement: h, Fragment, useEffect, useRef, useState } = React;
const trend = [3, 4, 4, 6, 8, 8, 12, 11, 15, 17, 17, 21];
const icons = './assets/sale/quote-icons.svg?v=20261207-1';

// Shares the illustrative values and scope of the approved overview design.
const data = {
  core: 36, expanded: 288, published: 86, indexed: 61, coverage: '79.4%',
  sources: 24, citation: '27.9%', owned: '40.6%',
  domesticSearchVolume: '5,280',
  searchIndices: [
    { label: '百度搜索指数', value: '286' },
    { label: '360 搜索指数', value: '118' },
  ],
  mentions: '1,184', mentionRate: '64.0%', topThree: '38.0%', chain: '51.0%',
  neutral: '91.0%', positive: '71.0%', negative: '9.0%', claim: '46.2%',
  rivalRate: '55.0%', rateGap: '+9.0', ranks: ['2.3', '3.0'], overtake: ['58.3%', '83.3%'],
  siteExposure: '2,531', siteCitation: '49.2%', visits: 948,
  clicks: 42, inquiries: 36, siteConversion: '8.3%',
  calls: 286, addresses: 221, cardExposure: 65, cardRate: '26.0%', orders: 74, gmv: '+¥12,840', leads: 122,
};

function Icon({ name, size = 21 }) {
  return h('svg', { width: size, height: size, 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round' },
  h('use', { href: `${icons}#${name}` }));
}

function Bars({ variant = 0 }) {
  const points = trend.map((value, index) => ({ value: value + ((index * (variant + 2)) % 7) - 3 }));
  const barSize = [2, 3, 5].includes(variant) ? 3 : 6;
  return h('div', { className: 'ov-bars', 'aria-hidden': true },
    h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
      h(ReportComposedChart, { data: points, accessibilityLayer: false,
        margin: { top: 1, right: 0, bottom: 0, left: 0 } },
      h(ChartBar, { dataKey: 'value', barSize, fill: 'currentColor', radius: [2, 2, 0, 0], isAnimationActive: false }))));
}

function Metric({ label, value, unit, icon, bars, featured = false }) {
  return h('div', { className: 'ov-metric', 'data-featured': featured || undefined },
    h('dt', null, icon && h(Icon, { name: icon, size: 17 }), h(OverviewMetricHelp, { label })),
    h('dd', null, h('strong', null, h(ReportNumber, { value, metric: label })), unit && h('small', null, unit)),
    bars != null && h(Bars, { variant: bars }));
}

function Grid({ cols = 2, children, className = '' }) {
  return h('dl', { className: `ov-grid ${className}`, style: { '--ov-cols': cols } }, children);
}

function SearchDemand() {
  return h('div', { className: 'ov-surface' },
    h(Grid, { cols: 1, className: 'ov-search-total' },
      h(Metric, { label: '搜索量合计', value: data.domesticSearchVolume, unit: '次' })),
    h('p', { className: 'ov-search-note' }, '国内搜索引擎'),
    h(Grid, { className: 'ov-search-indices ov-divided' }, data.searchIndices.map(({ label, value }) =>
      h(Metric, { key: label, label, value }))));
}

function ReportLink({ chapter, tier = 'basic', enterprise, onChapter, children, ...attributes }) {
  const params = new URLSearchParams({ tab: 'analysis', view: enterprise ? 'enterprise' : 'lite' });
  if (tier === 'advanced') params.set(`${chapter}_tab`, tier);
  return h('a', {
    ...attributes,
    href: `?${params}#${chapter}`,
    onClick: event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      onChapter(chapter, tier);
    },
  }, children);
}

function LinkedMetricLabel({ label, locked, children = label, ...link }) {
  return h(OverviewMetricHelp, { label, locked }, h(ReportLink, {
    ...link, 'aria-label': locked ? `${label}，去开通` : undefined,
  }, children));
}

function LockedStatus({ link }) {
  const status = h(Fragment, null,
    h('span', { className: 'ov-lock-icon', 'aria-hidden': true }), '去开通');
  if (!link) return h('span', { className: 'ov-lock-status' }, status);
  const { label, ...route } = link;
  return h(ReportLink, { ...route, className: 'ov-lock-status', tabIndex: -1,
    'aria-label': `去开通${label}` }, status);
}

function AdvancedMetric({ label, value, icon, className = '', enterprise, ...link }) {
  const route = { ...link, label, enterprise, tier: 'advanced' };
  return h('div', { className: `ov-metric ${className}`, 'data-locked': !enterprise || undefined },
    h('dt', null, icon && h(Icon, { name: icon, size: 17 }),
      h(LinkedMetricLabel, { ...route, locked: !enterprise })),
    h('dd', null, enterprise ? h('strong', null, value) : h(LockedStatus, { link: route })));
}

function LockedGroup({ label, ...link }) {
  return h('div', { className: 'ov-locked-group', 'data-locked': true },
    h(LinkedMetricLabel, { ...link, label, tier: 'advanced', locked: true },
      h('span', null, label), h(LockedStatus)));
}

function CardTitle({ title, icon, chapter, tier, enterprise, onChapter, sub = false, helpLabel }) {
  const content = h(Fragment, null, icon && h(Icon, { name: icon, size: sub ? 20 : 25 }), title);
  const link = h(ReportLink, { chapter, tier, enterprise, onChapter }, content);
  return h(sub ? 'h3' : 'h2', { className: sub ? 'ov-card-subtitle' : 'ov-card-title' },
    helpLabel ? h(OverviewMetricHelp, { label: helpLabel }, link) : link);
}

function Node({ id, tone, title, icon, chapter, tier, enterprise, onChapter, helpLabel, setHovered, setFocused, children }) {
  return h('section', { className: 'ov-node', 'data-node': id, 'data-tone': tone,
    onPointerEnter: () => setHovered(id), onPointerLeave: () => setHovered(null),
    onFocus: () => setFocused(id),
    onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null); },
  },
  h(CardTitle, { title, icon, chapter, tier, enterprise, onChapter, helpLabel }),
  children);
}

const routes = [
  { from: 'content', to: 'sources', direction: 'down', tone: 'violet', label: '发布分发', start: .42, end: .46 },
  { from: 'sources', to: 'answers', tone: 'violet', label: '回答引用', start: .53, end: .69 },
  { from: 'answers', to: 'search', direction: 'down', tone: 'blue', label: '带动搜索增长', start: .5, end: .5 },
  { from: 'answers', to: 'website', tone: 'teal', label: '官网链接', start: .28, end: .43 },
  { from: 'answers', to: 'touch', tone: 'orange', label: 'AI 直接展示', start: .53, end: .55 },
  { from: 'answers', to: 'product', tone: 'orange', label: '商品推荐', start: .85, end: .40 },
  { from: 'website', to: 'leads', direction: 'down', tone: 'orange', start: .55, end: .52 },
  { from: 'touch', to: 'leads', tone: 'orange', start: .62, end: .26 },
];

function routePoints({ from, to, start, end, direction }, boxes) {
  const source = boxes[from], target = boxes[to];
  if (direction === 'down') {
    const x1 = source.x + source.w * start, y1 = source.y + source.h;
    const x2 = target.x + target.w * end, y2 = target.y - 3;
    const mid = y1 + (y2 - y1) * .58;
    return { d: `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`, x: x1 + 12, y: mid };
  }
  const x1 = source.x + source.w, y1 = source.y + source.h * start;
  const x2 = target.x - 3, y2 = target.y + target.h * end;
  const mid = (x1 + x2) / 2;
  return { d: `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`, x: mid, y: Math.min(y1, y2) - 10 };
}

function Connections({ canvas, active }) {
  const [geometry, setGeometry] = useState(null);
  useEffect(() => {
    const board = canvas.current;
    const cards = [...board.querySelectorAll('.ov-node')];
    const measure = () => setGeometry({
      width: board.clientWidth, height: board.clientHeight,
      boxes: Object.fromEntries(cards.map(card => {
        const stack = card.offsetParent === board ? null : card.offsetParent;
        return [card.dataset.node, {
          x: card.offsetLeft + (stack?.offsetLeft ?? 0),
          y: card.offsetTop + (stack?.offsetTop ?? 0),
          w: card.offsetWidth, h: card.offsetHeight,
        }];
      })),
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [canvas]);
  if (!geometry) return null;
  return h('div', { className: 'ov-connections', 'aria-hidden': true, 'data-highlighted': active ? true : undefined },
    h('svg', { viewBox: `0 0 ${geometry.width} ${geometry.height}` },
      h('defs', null, ['violet', 'blue', 'teal', 'orange'].map(tone =>
        h('marker', { key: tone, id: `ov-arrow-${tone}`, markerWidth: 7, markerHeight: 7,
          refX: 6, refY: 3.5, orient: 'auto', markerUnits: 'userSpaceOnUse', 'data-tone': tone },
        h('path', { d: 'M0 0 L7 3.5 L0 7 Z', fill: 'currentColor' })))),
      routes.map(route => h('path', { key: `${route.from}-${route.to}`, className: 'ov-route',
        d: routePoints(route, geometry.boxes).d, 'data-tone': route.tone,
        'data-to': route.to,
        'data-active': route.from === active || route.to === active || undefined,
        markerEnd: `url(#ov-arrow-${route.tone})` }))),
    routes.filter(route => route.label).map(route => {
      const { x, y } = routePoints(route, geometry.boxes);
      return h('span', { key: route.label, className: 'ov-route-label', 'data-tone': route.tone,
        'data-to': route.to,
        'data-active': route.from === active || route.to === active || undefined,
        'data-direction': route.direction, style: { left: x, top: y } }, route.label);
    }));
}

export function GrowthOverview({ enterprise, onChapter }) {
  const canvas = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const details = { enterprise, onChapter };
  const node = props => ({ ...details, setHovered, setFocused, ...props });
  const indexRate = (data.indexed / data.published * 100).toFixed(1) + '%';
  const metric = (label, value, extras) => h(Metric, { label, value, ...extras });
  return h('section', { className: 'report-growth-overview', 'aria-label': 'GEO 增长关系看板' },
    h(ReportMotionScope, { active: true },
      h('div', { className: 'ov-canvas', ref: canvas },
        h(Connections, { canvas, active: hovered ?? focused }),
        h(Node, node({ id: 'content', tone: 'violet', title: '内容建设', icon: 'FileText', chapter: 'creation' }),
          h(Grid, { className: 'ov-content-keywords' },
            metric('核心词', data.core, { icon: 'Search' }),
            metric('拓展词', data.expanded, { icon: 'Layers' })),
          h('div', { className: 'ov-surface' },
            h(Grid, { cols: 1 }, metric('发文量', data.published, { unit: '篇', icon: 'FileText', featured: true, bars: 1 })),
            h('div', { className: 'ov-index-row' },
              h('span', null, h(OverviewMetricHelp, { label: '已收录内容' }), h('strong', null, data.indexed), '/', data.published),
              h('span', null, h(OverviewMetricHelp, { label: '内容收录率' }), h('strong', null, indexRate))),
            h('div', { className: 'ov-content-coverage', 'data-locked': !enterprise || undefined },
              h(Icon, { name: 'Layers', size: 17 }),
              h(LinkedMetricLabel, { label: '语料库覆盖度', chapter: 'creation', tier: 'advanced', locked: !enterprise, ...details }),
              enterprise
                ? h(Fragment, null, h('strong', null, data.coverage), h(Bars, { variant: 2 }))
                : h(LockedStatus, { link: { label: '语料库覆盖度', chapter: 'creation', tier: 'advanced', ...details } })))),
        h(Node, node({ id: 'sources', tone: 'violet', title: '信源', icon: 'Layers', chapter: 'sources' }),
          h('div', { className: 'ov-surface' }, h(Grid, { cols: 1, className: 'ov-lined-list' },
            metric('信源覆盖', data.sources, { unit: '家', icon: 'Network' }),
            metric('信源引用率', data.citation, { icon: 'Link2' }),
            h(AdvancedMetric, { label: '自有信源引用率', value: data.owned, chapter: 'sources', icon: 'Link2',
              className: 'ov-linked-line', ...details })))),
        h('div', { className: 'ov-answer-stack' },
          h(Node, node({ id: 'answers', tone: 'blue', title: 'AI 回答与推荐', icon: 'Activity', chapter: 'mention' }),
            h('div', { className: 'ov-surface ov-answer-main' },
              h(Grid, { cols: 1 }, metric('品牌收录次数', data.mentions, {
                featured: true, bars: 4, icon: 'Layers',
              })),
              h(Grid, { cols: 3, className: 'ov-divided' },
                metric('品牌提及率', data.mentionRate),
                metric('前三率', data.topThree),
                h(AdvancedMetric, { label: '全链提及率', value: data.chain, chapter: 'mention', ...details }))),
            h('div', { className: 'ov-surface ov-answer-detail' },
              h(CardTitle, { title: '舆情与内容', icon: 'MessageCircle', chapter: 'sentiment', sub: true, ...details }),
              h(Grid, { cols: 3, className: 'ov-divided' },
                metric('中正率', data.neutral), metric('正面提及率', data.positive), metric('负面提及率', data.negative)),
              h('div', { className: 'ov-answer-extra', 'data-locked': !enterprise || undefined },
                h(LinkedMetricLabel, { label: '目标信息曝光率', chapter: 'sentiment', tier: 'advanced', locked: !enterprise, ...details }),
                enterprise ? h('strong', null, data.claim)
                  : h(LockedStatus, { link: { label: '目标信息曝光率', chapter: 'sentiment', tier: 'advanced', ...details } }))),
            h('div', { className: 'ov-surface ov-answer-detail ov-rivals' },
              h(CardTitle, { title: '竞品对比', icon: 'Swords', chapter: 'competitors', sub: true, ...details }),
              h('dl', null,
                h('div', null, h('dt', null, h(OverviewMetricHelp, { label: '竞品提及率' })),
                  h('dd', null, h('strong', null, data.rivalRate)),
                  h('dt', { className: 'ov-rival-gap-label' }, h(OverviewMetricHelp, { label: '提及差' })),
                  h('dd', { className: 'ov-rival-gap' },
                    h('strong', null, data.rateGap), h('small', null, '个百分点'))),
                h('div', null, h('dt', null, h(OverviewMetricHelp, { label: '平均排名' })),
                  h('dd', null, '本品 ', h('strong', null, data.ranks[0]),
                  ' 位 / 竞品 ', h('strong', null, data.ranks[1]), ' 位')),
                h('div', { 'data-locked': !enterprise || undefined }, h('dt', null,
                  h(LinkedMetricLabel, { label: '赶超率', chapter: 'competitors', tier: 'advanced', locked: !enterprise, ...details })),
                  h('dd', null, enterprise
                    ? h(Fragment, null, '提及 ', h('strong', null, data.overtake[0]), ' / 排名 ', h('strong', null, data.overtake[1]))
                    : h(Fragment, null, h('span', { className: 'ov-locked-context' }, '提及 / 排名'),
                      h(LockedStatus, { link: { label: '赶超率', chapter: 'competitors', tier: 'advanced', ...details } }))))))),
          h(Node, node({ id: 'search', tone: 'blue', title: '搜索需求', icon: 'Search', chapter: 'journey' }),
            h(SearchDemand))),
        h(Node, node({ id: 'website', tone: 'teal', title: '官网承接', icon: 'Globe', chapter: 'website' }),
          h('div', { className: 'ov-surface' },
            h(Grid, { cols: 2, className: 'ov-divided' },
              metric('官网曝光量', data.siteExposure, { icon: 'Activity' }),
              h(AdvancedMetric, { label: '官网引用率', value: data.siteCitation, chapter: 'website', icon: 'Link2', ...details })),
            h(Grid, { cols: 1, className: 'ov-inline-value ov-banded' },
              metric('官网访问量（PV）', data.visits, { bars: 5, icon: 'Globe' })),
            h(Grid, { cols: 3, className: 'ov-divided ov-site-actions' },
              metric('电话点击量', data.clicks, { icon: 'Activity' }),
              enterprise && metric('咨询留资量', data.inquiries, { icon: 'MessageCircle' }),
              h(AdvancedMetric, { label: '到访留资转化率', value: data.siteConversion, chapter: 'website',
                icon: 'Target', ...details })))),
        h(Node, node({ id: 'touch', tone: 'orange', title: 'AI 触达', icon: 'Activity', chapter: 'journey' }),
          h('div', { className: 'ov-surface' }, h(Grid, { className: 'ov-divided' },
            metric('电话曝光量', data.calls, { icon: 'Activity' }),
            metric('地址曝光量', data.addresses, { icon: 'Globe' })))),
        h(Node, node({ id: 'product', tone: 'orange', title: '商品卡', icon: 'ClipboardCheck', chapter: 'product-cards' }),
          h('div', { className: 'ov-surface' },
            h(Grid, { className: 'ov-divided' }, metric('商品卡曝光量', data.cardExposure, { icon: 'Activity' }),
              metric('商品卡曝光率', data.cardRate)),
            h('div', { className: 'ov-product-order' },
              h('span', { className: 'ov-order-transition', 'aria-hidden': true }, h(ChevronDownIcon, { size: 15 })),
              enterprise
                ? h(Fragment, null,
                  h('span', { className: 'ov-order-value' },
                    h('span', null, h(LinkedMetricLabel, { label: '商品卡下单量', chapter: 'product-cards', tier: 'advanced', ...details })),
                    h('strong', null, data.orders)),
                  h('span', { className: 'ov-order-value' },
                    h('span', null, h(LinkedMetricLabel, { label: '增量 GMV', chapter: 'product-cards', tier: 'advanced', ...details }), ' ',
                      h('small', { className: 'ov-estimate' }, '估算')),
                    h('strong', null, data.gmv)))
                : h(LockedGroup, { label: '下单量 · 增量 GMV', chapter: 'product-cards', ...details })))),
        h(Node, node({ id: 'leads', tone: 'orange', title: enterprise ? '线索量' : '咨询留资量',
          helpLabel: enterprise ? '线索量' : '咨询留资量',
          icon: 'Target', chapter: 'journey', tier: enterprise ? 'advanced' : 'basic' }),
          h('div', { className: 'ov-leads-number' },
            h('strong', null, h(ReportNumber, { value: enterprise ? data.leads : data.inquiries, metric: 'overview-leads' })),
            h('span', null, '条')),
          enterprise ? h('p', null, '全渠道新增线索')
            : h(LockedGroup, { label: '全渠道新增线索', chapter: 'journey', ...details }),
          h(Bars, { variant: 6 }))),
      h('p', { className: 'ov-legend' }, h(Icon, { name: 'Link2', size: 14 }), '箭头表示可能路径')));
}
