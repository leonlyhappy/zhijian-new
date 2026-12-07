import {
  React, ResponsiveChart, ReportComposedChart, ChartBar, ChartGrid,
  ChartLine, ChartTooltip, ChartXAxis, ChartYAxis, WeeklyMetricHelp, ReportNumber,
} from './release.mjs?v=20261207-source-tables';
import { Panel, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';

const { createElement: h } = React;
const metrics = [
  { key: 'mentionRate', label: '品牌提及率', unit: '%', tone: 'blue',
    help: '提及品牌的有效回答数 ÷ 有效回答总数。覆盖当前筛选范围内的核心词与语义拓展词。' },
  { key: 'mentions', label: '品牌提及次数', unit: '次', tone: 'teal',
    help: '当前周期内提及品牌的有效回答数。同一条回答里多次提及品牌只计一次。' },
  { key: 'firstRate', label: '首位推荐率', unit: '%', tone: 'blue',
    help: '品牌排名首位的回答数 ÷ 参与排名统计的有效回答数。前三和前五为包含首位在内的累计占比。' },
  { key: 'avgRank', label: '平均排名', unit: '位', tone: 'purple',
    help: '对有排名的品牌提及取名次的算术平均。名次数值越小，排名越靠前。' },
];
const rankBands = [
  ['first', '第 1 位', 'var(--mention-rank-first)'],
  ['secondToThird', '第 2–3 位', 'var(--mention-rank-top-three)'],
  ['fourthToFifth', '第 4–5 位', 'var(--mention-rank-top-five)'],
  ['sixthOrLater', '第 6 位及以后', 'var(--mention-rank-other)'],
  ['unmentioned', '未提及', 'var(--mention-rank-unmentioned)'],
];
const rateColor = 'var(--mention-rate-line)';
const mentionColor = 'var(--mention-trend-bar-fill)';
const rankColor = 'var(--mention-rank-line)';

export function Sparkline({ values, invert }) {
  const known = values.filter(value => value != null);
  if (!known.length) return null;
  const upper = Math.max(...known), lower = Math.min(...known);
  const points = values.map((value, index) => {
    if (value == null) return null;
    const fraction = (value - lower) / (upper - lower || 1);
    const level = upper === lower ? .5 : invert ? 1 - fraction : fraction;
    return { x: 5 + index * 102 / Math.max(1, values.length - 1), y: 39 - level * 30 };
  });
  const runs = [[]];
  for (const point of points) {
    if (point) runs.at(-1).push(point);
    else if (runs.at(-1).length) runs.push([]);
  }
  const last = points.findLast(Boolean);
  return h('svg', { className: 'mention-card-spark', viewBox: '0 0 112 48', 'aria-hidden': true },
    runs.filter(run => run.length).map(run => {
      const series = run.map(({ x, y }) => `${x},${y}`).join(' ');
      return h('g', { key: run[0].x },
        h('polygon', { points: `${run[0].x},43 ${series} ${run.at(-1).x},43`, fill: 'currentColor', opacity: .12 }),
        h('polyline', { points: series, fill: 'none', stroke: 'currentColor', strokeWidth: 2.4,
          strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }),
    h('circle', { cx: last.x, cy: last.y, r: 3.5, fill: 'currentColor' }));
}

function MentionBars({ values }) {
  const peak = Math.max(1, ...values);
  return h('svg', { className: 'mention-card-spark', viewBox: '0 0 112 48', 'aria-hidden': true },
    values.map((value, index) => {
      const height = value / peak * 38;
      return h('rect', { key: index, x: 6 + index * 15, y: 43 - height, width: 9, height, rx: 2,
        fill: 'currentColor', opacity: index === values.length - 1 ? .9 : .56 });
    }));
}

function RecommendationRings({ current }) {
  const values = [
    ['首位', current.firstRate, 'var(--mention-rank-first)', 10],
    ['前三', current.topThreeRate, 'var(--mention-rank-top-three)', 17],
    ['前五', current.topFiveRate, 'var(--mention-rank-top-five)', 24],
  ];
  return h('div', { className: 'mention-card-recommendations' },
    h('svg', { viewBox: '0 0 56 56', 'aria-hidden': true },
      values.map(([label, value, color, radius]) => h('g', { key: label },
        h('circle', { cx: 28, cy: 28, r: radius, fill: 'none', stroke: 'var(--clear-rule)', strokeWidth: 4 }),
        h('circle', { cx: 28, cy: 28, r: radius, fill: 'none', stroke: color, strokeWidth: 4, pathLength: 100,
          strokeDasharray: `${(value ?? 0) * 100} 100`, transform: 'rotate(-90 28 28)' })))),
    h('ul', null, values.map(([label, value, color]) => h('li', { key: label },
      h('i', { style: { background: color }, 'aria-hidden': true }), label, ' ',
      h('strong', null, h(ReportNumber, { value: percentText(value), metric: `recommendation-${label}` }))))));
}

export function MetricComparison({ value, previous, unit, lowerIsBetter, periodLabel = '较上个 7 天',
  emptyLabel = '当前范围暂无排名数据' }) {
  if (value == null || previous == null) {
    return h('small', { className: 'mention-comparison' }, value == null ? emptyLabel : '暂无上期数据');
  }
  const count = unit === '次' || unit === '条';
  const relative = count && previous > 0;
  const change = relative ? (value - previous) / previous * 100 : (value - previous) * (unit === '%' ? 100 : 1);
  const precision = unit === '位' ? 2 : count && !relative ? 0 : 1;
  const delta = Number(change.toFixed(precision));
  const direction = delta > 0 ? '↑' : '↓';
  const changeUnit = relative ? '%' : unit === '%' ? '个百分点' : unit;
  const variation = delta ? `${direction} ${Math.abs(delta)} ${changeUnit}` : '持平';
  const tone = !delta ? undefined : (lowerIsBetter ? delta < 0 : delta > 0) ? 'up' : 'down';
  return h('small', { className: 'mention-comparison' },
    h('span', { 'data-tone': tone }, variation), h('span', null, periodLabel));
}

function MentionCards({ current, previous, daily }) {
  return h('section', { className: 'mention-kpi-grid', 'aria-label': 'GEO 核心指标概览' }, metrics.map(metric => {
    const { key, label, unit, tone, help } = metric;
    const value = current[key];
    const values = daily.map(day => day[key]);
    const number = value == null ? '—' : unit === '次' ? countText(value) : (value * (unit === '%' ? 100 : 1)).toFixed(1);
    const graphic = key === 'firstRate' ? h(RecommendationRings, { current }) : key === 'mentions'
      ? h(MentionBars, { values }) : h(Sparkline, { values, invert: key === 'avgRank' });
    return h('article', { key, className: 'mention-kpi', 'data-metric-tone': tone },
      h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
      h('div', { className: 'mention-kpi-main' },
        h('div', { className: 'mention-kpi-number' },
          h('strong', null, h(ReportNumber, { value: number, metric: key })), value != null && h('span', null, unit)),
        graphic),
      h(MetricComparison, { value, unit, previous: previous?.[key], lowerIsBetter: key === 'avgRank' }));
  }));
}

export function ChartLegend({ items }) {
  return h('ul', { className: 'mention-chart-legend', 'aria-label': '图例' }, items.map(([label, color, line]) =>
    h('li', { key: label }, h('i', { style: { background: color }, 'data-line': line || undefined, 'aria-hidden': true }), label)));
}

function TrendChart({ daily, position = false }) {
  const hasRanks = daily.some(row => row.positions.first != null);
  const hasAverage = daily.some(row => row.avgRank != null);
  const rankMax = Math.max(6, ...daily.map(row => Math.ceil(row.avgRank ?? 0)));
  const margin = { top: 12, right: 8, bottom: 2, left: 8 };
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const volumeTicks = position ? ticks : { ...ticks, fill: 'var(--mention-trend-volume-axis)' };
  const lineTicks = position ? ticks : { ...ticks, fill: 'var(--mention-trend-rate-axis)' };
  const chartData = daily.map(row => ({ ...row, ...row.positions }));
  const toolText = (value, name, item) => {
    if (item.dataKey === 'mentions') return [`${countText(value)} 次`, name];
    if (item.dataKey === 'avgRank') return [`第 ${value.toFixed(1)} 位`, name];
    return [percentText(value), name];
  };
  const axisPercent = value => `${Math.round(value * 100)}%`;
  const title = position ? '提及位置分布' : 'AI 提及趋势';
  const legend = position ? [...rankBands.map(([, label, color]) => [label, color]),
    ...(hasAverage ? [['平均排名', rankColor, true]] : [])] : [
    ['品牌提及次数', mentionColor], ['品牌提及率', rateColor, true],
  ];
  const chartLegend = h(ChartLegend, { items: legend });
  const lineDot = position
    ? { r: 3, fill: rankColor, strokeWidth: 0 }
    : { r: 3.7, fill: 'var(--clear-card)', stroke: rateColor, strokeWidth: 2 };

  return h(Panel, { title, titleIcon: 'chart',
    action: !position && h('div', { className: 'mention-trend-header-legend' }, chartLegend) },
    position && !hasRanks ? h('p', { className: 'mention-chart-empty' }, '当前筛选范围暂无可用于排名统计的品类词回答') :
      h('figure', { className: position ? 'mention-trend' : 'mention-trend mention-trend-dual-axis', 'aria-label': title },
        h('div', { className: 'mention-trend-plot' },
          h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
            h(ReportComposedChart, { data: chartData, margin, accessibilityLayer: true, maxBarSize: 46 },
              h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
              h(ChartXAxis, { dataKey: 'date', tickFormatter: date => date.slice(5).replace('-', '/'),
                tick: ticks, axisLine: { stroke: 'var(--clear-rule)' }, tickLine: false, tickMargin: 10, interval: 0 }),
              h(ChartYAxis, { yAxisId: 'volume', width: 45, tick: volumeTicks, tickLine: false, axisLine: false,
                domain: position ? [0, 1] : [0, 'auto'], allowDecimals: position,
                ticks: position ? [0, .25, .5, .75, 1] : undefined,
                tickFormatter: position ? axisPercent : value => `${value}次` }),
              h(ChartYAxis, { yAxisId: 'line', orientation: 'right', width: 48, tick: lineTicks, tickLine: false, axisLine: false,
                reversed: position, hide: position && !hasAverage, domain: position ? [1, rankMax] : [0, 1],
                ticks: position ? undefined : [0, .25, .5, .75, 1], allowDecimals: !position,
                tickFormatter: position ? value => `第${value}位` : axisPercent }),
              h(ChartTooltip, { formatter: toolText, cursor: { fill: 'var(--clear-hover)' },
                contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)',
                  borderRadius: 8, color: 'var(--clear-heading)', fontSize: 12 } }),
              ...(position ? rankBands.map(([key, label, color]) => h(ChartBar, { key, yAxisId: 'volume',
                stackId: 'positions', dataKey: key, name: label, fill: color, isAnimationActive: false })) : [
                h(ChartBar, { key: 'mentions', yAxisId: 'volume', dataKey: 'mentions', name: '品牌提及次数',
                  fill: mentionColor, isAnimationActive: false }),
              ]),
              (!position || hasAverage) && h(ChartLine, { yAxisId: 'line', dataKey: position ? 'avgRank' : 'mentionRate',
                name: position ? '平均排名' : '品牌提及率', type: position ? 'monotone' : 'linear',
                stroke: position ? rankColor : rateColor, strokeWidth: position ? 2.5 : 2.6,
                dot: lineDot, activeDot: position ? { r: 5 } : { ...lineDot, r: 5 }, isAnimationActive: false })))),
        position && h('figcaption', null, chartLegend, h('small', null, '按品类词有效回答统计'))));
}

export function MentionOverview({ overview, updating }) {
  const data = overview?.mention_dashboard;
  if (updating || !data) return h('p', { className: 'mention-chart-empty', role: 'status' }, updating ? '正在更新统计数据…' : '当前范围暂无数据');
  return h('div', { className: 'mention-overview' },
    h(MentionCards, data),
    h(TrendChart, { daily: data.daily }),
    h(TrendChart, { daily: data.daily, position: true }));
}
