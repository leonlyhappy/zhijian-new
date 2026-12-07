import {
  React, ResponsiveChart, ReportComposedChart, ChartGrid, ChartLine, ChartTooltip,
  ChartXAxis, ChartYAxis, WeeklyMetricHelp, ReportNumber,
} from './release.mjs?v=20261207-source-tables';
import { Panel, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';
import { Sparkline, MetricComparison } from './mention-overview.mjs?v=20261207-mention-trend-4';

const { createElement: h, useState } = React;
const metrics = [
  { key: 'all', label: '全链提及率', tone: 'blue', help: '当前首问及全部监测分支中，提及品牌的有效回答数 ÷ 全链有效回答数。包含未列在 Top 5 的低频追问。' },
  { key: 'first', label: '首问提及率', tone: 'purple', help: '当前首问中，提及品牌的有效回答数 ÷ 首问有效回答数。' },
  { key: 'followUp', label: '追问提及率', tone: 'teal', help: '各分支阶段一至阶段三中，提及品牌的有效回答总数 ÷ 这些阶段的有效回答总数。阶段四单列为尾问。' },
  { key: 'last', label: '尾问提及率', tone: 'orange', help: '各分支购买决策阶段中，提及品牌的有效回答数 ÷ 该阶段有效回答数。' },
];

function DecisionCards({ overview }) {
  const { current, previous, daily, interval } = overview;
  return h('section', { className: 'mention-kpi-grid', 'aria-label': '决策链汇总指标' },
    metrics.map(({ key, label, tone, help }) => {
      const { answers, mentionRate } = current[key];
      const value = mentionRate == null ? '—' : (mentionRate * 100).toFixed(1);
      return h('article', { className: 'mention-kpi', key, 'data-metric-tone': tone },
        h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value, metric: `decision-${key}` })),
            mentionRate != null && h('span', null, '%')),
          h(Sparkline, { values: daily.map(day => day[key].mentionRate) })),
        h('div', { className: 'decision-summary-meta' },
          mentionRate == null ? h('small', null, '当前范围暂无有效回答')
            : h(MetricComparison, { value: mentionRate, previous: previous?.[key].mentionRate, unit: '%',
              periodLabel: `较前 ${interval} 天` }),
          h('small', null, `${countText(answers)} 条有效回答`)));
    }));
}

function DecisionTrend({ daily }) {
  const [visible, setVisible] = useState(['all', 'last']);
  const toggle = key => setVisible(current => !current.includes(key)
    ? [...current, key]
    : current.length > 1 ? current.filter(item => item !== key) : current);
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const chartRows = daily.map(day => ({
    ...day, ...Object.fromEntries(metrics.map(({ key }) => [`${key}Rate`, day[key].mentionRate])),
  }));
  const shortDate = date => typeof date === 'string' ? date.slice(5).replace('-', '/') : date;
  return h(Panel, { title: '总体趋势', titleIcon: 'chart' },
    h('figure', { className: 'mention-trend', 'aria-label': '决策链每日提及率趋势' },
      h('div', { className: 'mention-trend-plot' },
        h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
          h(ReportComposedChart, { data: chartRows, margin: { top: 12, right: 12, bottom: 3, left: 0 }, accessibilityLayer: true },
            h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
            h(ChartXAxis, { dataKey: 'date', tickFormatter: shortDate, tick: ticks, minTickGap: 16,
              axisLine: { stroke: 'var(--clear-rule)' }, tickLine: false, tickMargin: 10, interval: 'preserveStartEnd' }),
            h(ChartYAxis, { width: 43, domain: [0, 1], ticks: [0, .25, .5, .75, 1], tick: ticks,
              tickFormatter: value => `${Math.round(value * 100)}%`, axisLine: false, tickLine: false }),
            h(ChartTooltip, {
              formatter: (value, name, item) => {
                const stats = item.payload?.[item.dataKey.replace(/Rate$/, '')];
                const samples = stats ? `（${countText(stats.mentions)} 条提及 / ${countText(stats.answers)} 条有效回答）` : '';
                return [percentText(value) + samples, name];
              },
              labelFormatter: shortDate,
              cursor: { stroke: 'var(--clear-border)', strokeDasharray: '4 4' },
              contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)',
                borderRadius: 8, color: 'var(--clear-heading)', fontSize: 12 },
            }),
            metrics.filter(({ key }) => visible.includes(key)).map(({ key, label, tone }) =>
              h(ChartLine, { key, dataKey: `${key}Rate`, name: label, type: 'monotone',
                stroke: `var(--journey-${tone}-ink)`, strokeWidth: 2.4, strokeDasharray: key === 'last' ? '6 4' : undefined,
                dot: daily.length <= 7 ? { r: 3, strokeWidth: 0, fill: `var(--journey-${tone}-ink)` } : false,
                activeDot: { r: 5 }, isAnimationActive: false }))))),
      h('figcaption', null,
        h('div', { className: 'decision-trend-legend', role: 'group', 'aria-label': '选择趋势指标' },
          metrics.map(({ key, label, tone }) => h('button', { key, type: 'button',
            'aria-pressed': visible.includes(key), 'aria-disabled': visible.length === 1 && visible[0] === key || undefined,
            onClick: () => toggle(key), style: { '--series-ink': `var(--journey-${tone}-ink)` } },
          h('i', { 'aria-hidden': true }), label))))));
}

export function DecisionSummary({ overview, scenario, scopeControls, example }) {
  return h('section', { className: 'mention-overview decision-summary', 'aria-labelledby': 'decision-summary-heading' },
    h('div', { className: 'decision-summary-heading' },
      h('div', null,
        h('div', { className: 'decision-summary-title' },
          example && h('span', { className: 'mention-access-example-label' }, '模拟数据'),
          h('h2', { id: 'decision-summary-heading' }, '决策链总览')),
        h('p', null, h('span', null, `首问 · Top ${scenario.top}`), scenario.text)),
      h('div', { className: 'decision-chain-controls', role: 'group', 'aria-label': '决策链统计筛选' }, scopeControls)),
    h(DecisionCards, { overview }),
    h(DecisionTrend, { daily: overview.daily }));
}
