import {
  React, ResponsiveChart, ReportComposedChart, ChartGrid, ChartLine, ChartTooltip, ChartXAxis, ChartYAxis,
  ReportDropdown, ReportNumber, ReportPagination, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, Panel, Pills, Table, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';
import { ChartLegend, Sparkline } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { weeklyPlatformIcon } from './platform-icons.mjs';
import { competitorOvertakeReport, overtakeBaseline, overtakePeriods, overtakeScenes } from './competitor-overtake-data.mjs?v=20261207-1';

const { createElement: h, useMemo, useState } = React;
const periodOptions = overtakePeriods.map(({ id, label }) => [id, label]);
const sceneOptions = [['', '全部场景'], ...overtakeScenes.map(name => [name, name])];
const shortDate = value => value.slice(5).replace('-', '/');
const rankText = rank => rank == null ? '—' : `${rank.toFixed(1)} 位`;
const baselineLabel = `基线 ${shortDate(overtakeBaseline.start)}–${shortDate(overtakeBaseline.end)}`;
const metrics = [
  { key: 'mention', name: '提及赶超率', tone: 'blue',
    help: '在基线提及率持平或落后的交集问题中，本期本品提及率严格高于所选竞品的问题占比。提及率按同批有效回答计算。' },
  { key: 'rank', name: '排名赶超率', tone: 'purple',
    help: '在基线平均排名持平或落后的交集问题中，本期本品平均排名严格靠前的问题占比。排名按双方在同一回答中均有明确名次的样本计算。' },
];
const statuses = { overtaken: '已赶超', leading: '持续领先', behind: '仍落后', tied: '持平', unavailable: '暂无可比' };

function PlatformName({ name }) {
  const icon = weeklyPlatformIcon(name);
  return h('span', { className: 'overtake-platform' }, icon && h('img', { src: icon, alt: '', width: 16, height: 16 }), name);
}

function Overview({ report, brand, competitor, competitors, platforms, scope, onScope }) {
  const filters = [
    ['competitor', '对比竞品', competitor, competitors.map(name => [name, name])],
    ['platform', 'AI 平台', scope.platform, [['', '全部 AI 平台'], ...platforms.map(name => [name, name])]],
    ['scene', '竞争场景', scope.scene, sceneOptions],
    ['periodId', '统计周期', scope.periodId, periodOptions],
  ];
  return h('section', { className: 'overtake-overview', 'aria-labelledby': 'overtake-title' },
    h('header', { className: 'overtake-heading' },
      h('div', null, h('div', { className: 'overtake-title' },
        h('h2', { id: 'overtake-title' }, '竞品赶超总览'), h('span', { className: 'overtake-demo' }, '演示数据')),
      h('p', null, `${brand} 对比 ${competitor} · ${baselineLabel}`)),
      h('div', { className: 'overtake-scope', role: 'group', 'aria-label': '竞品赶超筛选' },
        filters.map(([id, label, value, options]) => h(ReportDropdown, { key: id, 'aria-label': label, value, options,
          onValueChange: next => onScope(id, next) })))),
    h('div', { className: 'mention-kpi-grid overtake-cards' },
      metrics.map(({ key, name, tone, help }) => {
        const current = report.totals[key];
        return h('article', { key, className: 'mention-kpi', 'data-metric-tone': tone },
          h('h3', { className: 'mention-kpi-label' }, name, h(WeeklyMetricHelp, { label: name, help })),
          h('div', { className: 'mention-kpi-main' },
            h('div', { className: 'mention-kpi-number' }, h('strong', null,
              h(ReportNumber, { value: percentText(current.rate), metric: `overtake-${key}` }))),
            h(Sparkline, { values: report.daily.map(day => day[key].rate) })),
          h('small', { className: 'overtake-card-note' }, current.eligible
            ? `${current.wins} / ${current.eligible} 个基线待赶超问题已赶超` : '当前范围暂无基线待赶超问题'));
      }),
      h('article', { className: 'mention-kpi', 'data-metric-tone': 'teal' },
        h('h3', { className: 'mention-kpi-label' }, '交集问题',
          h(WeeklyMetricHelp, { label: '交集问题', help: '基线期在同一监测问题下，本品和指定竞品分别至少被提到一次。基线交集问题在所选周期内固定。' })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value: countText(report.rows.length), metric: 'overtake-overlap' })),
            h('span', null, '个'))),
        h('small', { className: 'overtake-card-note' }, `从 ${report.tracked} 个监测问题中识别`))));
}

function OvertakeTrend({ report }) {
  const rows = report.daily.map(day => ({
    ...day, mentionRate: day.mention.rate, rankRate: day.rank.rate,
  }));
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const legend = metrics.map(({ name, tone }) => [name, `var(--journey-${tone}-ink)`, true]);
  return h(Panel, { title: '赶超趋势', titleIcon: 'chart',
    action: h('span', { className: 'overtake-card-note' }, `近 ${report.interval} 天滚动统计`) },
  report.rows.length && rows.some(row => row.mentionRate != null || row.rankRate != null)
    ? h('figure', { className: 'mention-trend', 'aria-label': '提及与排名赶超率趋势' },
      h('div', { className: 'mention-trend-plot' },
        h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
          h(ReportComposedChart, { data: rows, margin: { top: 10, right: 12, bottom: 3, left: 0 }, accessibilityLayer: true },
            h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
            h(ChartXAxis, { dataKey: 'date', tickFormatter: shortDate, tick: ticks, tickLine: false, tickMargin: 9,
              axisLine: { stroke: 'var(--clear-rule)' }, minTickGap: 16, interval: 'preserveStartEnd' }),
            h(ChartYAxis, { width: 44, tick: ticks, tickLine: false, axisLine: false, domain: [0, 1],
              ticks: [0, .25, .5, .75, 1], tickFormatter: value => `${Math.round(value * 100)}%` }),
            h(ChartTooltip, { labelFormatter: shortDate, cursor: { stroke: 'var(--clear-border)', strokeDasharray: '4 4' },
              formatter: (value, name, item) => {
                const metric = item.payload[item.dataKey.replace(/Rate$/, '')];
                return [`${percentText(value)}（${metric.wins} / ${metric.eligible} 个问题）`, name];
              },
              contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)', borderRadius: 8,
                fontSize: 12, color: 'var(--clear-heading)' } }),
            metrics.map(({ key, name, tone }) => {
              const stroke = `var(--journey-${tone}-ink)`;
              return h(ChartLine, { key, dataKey: key + 'Rate', name, stroke, strokeWidth: 2.4,
                strokeDasharray: key === 'rank' ? '5 4' : undefined, dot: { r: 3, fill: stroke, strokeWidth: 0 }, isAnimationActive: false });
            })))),
      h('figcaption', null, h(ChartLegend, { items: legend })))
    : h('p', { className: 'mention-chart-empty' }, '当前范围暂无可比较的交集问题数据'));
}

function StateBadge({ state }) {
  return h('span', { className: 'overtake-state', 'data-state': state }, statuses[state]);
}

function MetricCell({ row, metric }) {
  const byRank = metric === 'rank';
  const [own, rival] = byRank ? ['ownRank', 'rivalRank'] : ['ownRate', 'rivalRate'];
  const format = byRank ? rankText : percentText;
  const values = period => `${format(period[own])} / ${format(period[rival])}`;
  return h('div', { className: 'overtake-metric-cell' },
    h('small', null, '基线 ', values(row.baseline)),
    h('span', null, h('strong', null, values(row.current)), h(StateBadge, { state: row[metric + 'Status'] })));
}

const isPending = row => ['mention', 'rank'].some(key =>
  row.baseline[key + 'Gap'] != null && row.baseline[key + 'Gap'] <= 0 && row[key + 'Status'] !== 'overtaken');
const conditions = [
  ['', '全部', () => true],
  ['pending', '待赶超', isPending],
  ['mention', '提及已赶超', row => row.mentionStatus === 'overtaken'],
  ['rank', '排名已赶超', row => row.rankStatus === 'overtaken'],
  ['both', '双项已赶超', row => row.mentionStatus === 'overtaken' && row.rankStatus === 'overtaken'],
];

function QuestionTable({ rows, onEvidence }) {
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const filtered = rows.filter(conditions.find(([key]) => key === filter)[2]);
  const sorted = [...filtered].sort((a, b) => Number(isPending(b)) - Number(isPending(a)));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(sorted.length / size)));
  return h(Panel, { title: '交集问题赶超明细', titleIcon: 'table' },
    h('div', { className: 'overtake-toolbar' }, h(Pills, { label: '赶超结果',
      options: conditions.map(([key, name, include]) => [key, `${name} ${rows.filter(include).length}`]),
      value: filter, onChange: value => { setFilter(value); setPage(1); } })),
    h('div', { className: 'overtake-table' }, h(Table, {
      columns: ['交集问题', '品牌提及率（本品 / 竞品）', '平均排名（本品 / 竞品）', '本期回答样本', '操作'],
      rows: sorted.slice((currentPage - 1) * size, currentPage * size).map(row => ({
        key: row.question.id, cells: [
          h('div', { className: 'overtake-question' }, h('strong', null, row.question.text), h('small', null, row.question.scene)),
          h(MetricCell, { row, metric: 'mention' }), h(MetricCell, { row, metric: 'rank' }),
          h('div', { className: 'overtake-samples' }, h('span', null, `${countText(row.current.total)} 条有效回答`),
            h('small', null, `${countText(row.current.pairedRanks)} 条可比排名`)),
          h('button', { type: 'button', className: 'analysis-text-button', onClick: () => onEvidence(row),
            'aria-label': `查看回答证据 · ${row.question.text}` }, '查看回答'),
        ],
      })), empty: '当前筛选范围暂无符合条件的交集问题',
    })),
    sorted.length > 0 && h(ReportPagination, { label: '交集问题分页', total: sorted.length, page: currentPage, pageSize: size,
      onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }));
}

function AnswerText({ answer, brand, competitor }) {
  const names = [
    { name: brand, rank: answer.ownRank, mentioned: answer.own, tone: 'blue' },
    { name: competitor, rank: answer.rivalRank, mentioned: answer.rival, tone: 'purple' },
  ].filter(item => item.mentioned).sort((a, b) => (a.rank ?? 9) - (b.rank ?? 9));
  return h('article', { className: 'overtake-original', 'aria-label': '所选回答原文' },
    h('h3', null, '回答原文'),
    h('p', null, '可以先核对服务范围、类似项目交付案例，以及报价里是否包含设计、施工与后期维护。'),
    names.length > 0 && h('ul', null, names.map(({ name, rank, tone }) => h('li', { key: name },
      rank == null ? '可关注 ' : `第 ${rank} 位 · `, h('mark', { 'data-tone': tone }, name), '，建议进一步核对类似项目的交付清单。'))),
    h('p', null, '最终可以把候选团队放在同一张表里，逐项核对时间、报价和验收标准。'));
}

function Evidence({ row, brand, competitor, onClose }) {
  const [stage, setStage] = useState('current');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [answer, setAnswer] = useState(null);
  const current = stage === 'current';
  const samples = [...(current ? row.currentSamples : row.baselineSamples)].sort((a, b) => b.date.localeCompare(a.date));
  const aggregate = current ? row.current : row.baseline;
  const selected = samples.find(sample => sample.id === answer) ?? samples[0];
  const label = (mentioned, rank) => mentioned ? rank == null ? '提及 · 未排序' : `第 ${rank} 位` : '未提及';
  return h(AnalysisDialog, { title: '交集问题回答证据', onClose },
    h('div', { className: 'overtake-evidence' },
      h('h3', null, row.question.text),
      h(Pills, { label: '回答样本周期', options: [['current', '本期样本'], ['baseline', '优化前基线']], value: stage,
        onChange: value => { setStage(value); setAnswer(null); setPage(1); } }),
      h('p', { className: 'analysis-context' },
        `${aggregate.total} 条有效回答 · 同一回答中均被提及 ${aggregate.coMentions} 条 · 可比排名 ${aggregate.pairedRanks} 条`),
      h(Table, { columns: ['监测日期', 'AI 平台', brand, competitor, '操作'],
        rows: samples.slice((page - 1) * size, page * size).map(sample => ({
          key: sample.id, cells: [sample.date, h(PlatformName, { name: sample.platform }),
            label(sample.own, sample.ownRank), label(sample.rival, sample.rivalRank),
            h('button', { type: 'button', className: 'analysis-text-button', 'aria-pressed': selected?.id === sample.id,
              'aria-label': `查看原文 · ${sample.date} · ${sample.platform} · 样本 ${sample.run}`,
              onClick: () => setAnswer(sample.id) }, selected?.id === sample.id ? '正在查看' : '查看原文'),
          ],
        })), empty: '当前周期暂无回答样本' }),
      samples.length > 0 && h(ReportPagination, { label: '回答证据分页', total: samples.length, page, pageSize: size, pageSizes: [5, 10, 20],
        onPage: value => { setPage(value); setAnswer(samples[(value - 1) * size]?.id); },
        onPageSize: value => { setSize(value); setPage(1); setAnswer(null); } }),
      selected && h(AnswerText, { answer: selected, brand, competitor })));
}

export function CompetitorOvertakeReport({ diagnostic, onManage }) {
  const [scope, setScope] = useState({ competitor: '', platform: '', scene: '', periodId: overtakePeriods[0].id });
  const [evidence, setEvidence] = useState(null);
  const brand = diagnostic.corp_name;
  const competitors = [...new Set(diagnostic.diagnostics.competitors.filter(row => !row.is_self && row.brand !== brand).map(row => row.brand))];
  const competitor = competitors.includes(scope.competitor) ? scope.competitor : competitors[0] ?? '';
  const platforms = useMemo(() => [...new Set(diagnostic.platforms.map(row => row.name))], [diagnostic]);
  const report = useMemo(() => competitorOvertakeReport({ ...scope, brand, competitor, platforms }), [scope, brand, competitor, platforms]);
  const onScope = (key, value) => setScope(current => ({ ...current, [key]: value }));
  return h('section', { className: 'unified-section report-analysis overtake-report', 'aria-label': 'AI 竞品赶超报告' },
    competitor ? [
      h(Overview, { key: 'overview', report, brand, competitor, competitors, platforms, scope, onScope }),
      h(OvertakeTrend, { key: 'trend', report }),
      h(QuestionTable, { key: 'questions', rows: report.rows, onEvidence: setEvidence }),
    ] : h(Panel, { title: '竞品赶超总览', titleIcon: 'overview',
      action: h('button', { type: 'button', className: 'fusion-button', onClick: onManage }, '管理诊断竞品') },
    h('p', { className: 'mention-chart-empty' }, '添加竞品后即可查看交集问题和赶超表现')),
    evidence && h(Evidence, { row: evidence, brand, competitor, onClose: () => setEvidence(null) }));
}
