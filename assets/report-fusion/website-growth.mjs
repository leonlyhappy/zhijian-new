import {
  React, ResponsiveChart, ReportComposedChart, ChartGrid, ChartLine, ChartTooltip, ChartXAxis, ChartYAxis,
  ReportDropdown, ReportNumber, ReportPagination, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, AnalysisMetrics, Panel, Pills, Table, countText, percentText, rate } from './report-controls.mjs?v=20261207-source-tables';
import { ChartLegend, MetricComparison, Sparkline } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { weeklyPlatformIcon } from './platform-icons.mjs';
import { websitePages } from './analysis-data.mjs';
import { growthPeriods, initialWebsiteGoals, websiteDomain, websiteGrowthReport, websitePlatforms } from './website-growth-data.mjs?v=20261207-1';

const { createElement: h, useMemo, useState } = React;
const shortDate = date => date.slice(5).replace('-', '/');
const storageKey = 'geo-website-growth-goals-v1';
const metrics = [
  { key: 'citationRate', label: '官网引用率', tone: 'blue', unit: '%',
    help: '明确引用企业官网的有效 AI 回答数 ÷ 当前监测范围的有效 AI 回答数。同一回答引用多个官网页面只计一次。' },
  { key: 'pv', label: '到访量（PV）', tone: 'teal', unit: '次',
    help: '通过来源参数或可识别引荐域归因到 AI 平台的官网页面浏览次数。同一个会话访问多个页面会产生多次 PV。' },
  { key: 'leads', label: '官网线索量', tone: 'purple', unit: '条',
    help: 'AI 渠道到访后产生的有效表单、预约咨询及已确认来电，按线索编号去重。' },
];
const periodOptions = growthPeriods.map(({ id, label }) => [id, label]);
const platformOptions = [['', '全部 AI 平台'], ...websitePlatforms.map(name => [name, name])];
const pageNames = Object.fromEntries(websitePages.map(page => [page.id, page.name]));
const format = (key, value) => key === 'citationRate' ? percentText(value) : countText(value);

function loadGoals() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) return { all: initialWebsiteGoals, ...saved };
  } catch { /* The report still works when browser storage is unavailable. */ }
  return { all: initialWebsiteGoals };
}

function scaledGoal(metric, value, interval) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  return metric === 'citationRate' ? value : Math.round(value * interval / 7);
}

function PlatformName({ name }) {
  const icon = weeklyPlatformIcon(name);
  return h('span', { className: 'growth-platform' }, icon && h('img', { src: icon, alt: '', width: 16, height: 16 }), name);
}

function GoalProgress({ metric, value, target }) {
  if (target == null) return h('small', { className: 'growth-goal-empty' }, '当前范围待设目标');
  const progress = (value ?? 0) / target;
  return h('div', { className: 'growth-goal-progress' },
    h('div', null, h('small', null, '本周期目标 ', h('strong', null, format(metric, target))),
      h('small', { 'data-hit': progress >= 1 || undefined }, `达成 ${Math.round(progress * 100)}%`)),
    h('div', { className: 'growth-goal-track', 'aria-hidden': true }, h('i', { style: { width: percentText(Math.min(progress, 1)) } })));
}

function GrowthOverview({ report, scope, goals, onScope, onGoals }) {
  const { current, previous } = report;
  const notes = {
    citationRate: `${countText(current.citedAnswers)} / ${countText(current.answers)} 条有效回答引用官网`,
    pv: `${countText(current.sessions)} 次 AI 到访会话`,
    leads: `到访留资转化率 ${percentText(current.leadRate)}`,
  };
  return h('section', { className: 'growth-overview', 'aria-labelledby': 'website-growth-title' },
    h('header', { className: 'growth-heading' },
      h('div', null, h('div', { className: 'growth-heading-title' },
        h('h2', { id: 'website-growth-title' }, '官网增长总览'), h('span', { className: 'growth-demo' }, '演示数据')),
      h('p', null, websiteDomain, ' · ', `${report.start} 至 ${report.end}`)),
      h('div', { className: 'growth-scope', role: 'group', 'aria-label': '官网增长统计范围' },
        h(ReportDropdown, { 'aria-label': '统计周期', options: periodOptions, value: scope.periodId,
          onValueChange: value => onScope('periodId', value) }),
        h(ReportDropdown, { 'aria-label': 'AI 平台', options: platformOptions, value: scope.platform,
          onValueChange: value => onScope('platform', value) }),
        h('button', { type: 'button', className: 'fusion-button', onClick: onGoals }, '设置目标'))),
    h('div', { className: 'mention-kpi-grid growth-cards' },
      metrics.map(({ key, label, tone, unit, help }) => h('article', { className: 'mention-kpi', key, 'data-metric-tone': tone },
        h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value: format(key, current[key]), metric: `website-growth-${key}` })),
            unit === '条' && h('span', null, unit)),
          h(Sparkline, { values: report.daily.map(day => day.current[key]) })),
        h('div', { className: 'growth-card-foot' },
          h(MetricComparison, { value: current[key], previous: previous[key], unit, periodLabel: `较前 ${report.interval} 天`,
            emptyLabel: '当前范围暂无数据' }),
          h('small', null, notes[key]),
          h(GoalProgress, { metric: key, value: current[key], target: scaledGoal(key, goals[key], report.interval) }))))));
}

function GrowthTrend({ daily, interval }) {
  const [metric, setMetric] = useState('citationRate');
  const { label, tone, unit } = metrics.find(item => item.key === metric);
  const percent = unit === '%';
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const color = `var(--journey-${tone}-ink)`;
  const comparisonColor = 'var(--journey-orange-ink)';
  const chartData = daily.map(day => ({ date: day.date, priorDate: day.priorDate, current: day.current[metric], previous: day.previous[metric] }));
  return h(Panel, { title: '官网增长趋势', titleIcon: 'chart',
    action: h(Pills, { label: '官网趋势指标', options: metrics.map(item => [item.key, item.label]), value: metric, onChange: setMetric }) },
  h('figure', { className: 'mention-trend', 'aria-label': `${label}本期与上期趋势` },
    h('div', { className: 'mention-trend-plot' },
      h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
        h(ReportComposedChart, { data: chartData, margin: { top: 10, right: 12, bottom: 3, left: 0 }, accessibilityLayer: true },
          h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
          h(ChartXAxis, { dataKey: 'date', tickFormatter: shortDate, tick: ticks, tickLine: false, tickMargin: 9,
            axisLine: { stroke: 'var(--clear-rule)' }, minTickGap: 17, interval: 'preserveStartEnd' }),
          h(ChartYAxis, { width: 48, tick: ticks, tickLine: false, axisLine: false, domain: percent ? [0, 1] : [0, 'auto'],
            ticks: percent ? [0, .25, .5, .75, 1] : undefined, allowDecimals: percent,
            tickFormatter: value => percent ? `${Math.round(value * 100)}%` : countText(value) }),
          h(ChartTooltip, { labelFormatter: shortDate, cursor: { stroke: 'var(--clear-border)', strokeDasharray: '4 4' },
            formatter: (value, name, item) => [percent ? percentText(value) : `${countText(value)} ${unit}`,
              item.dataKey === 'previous' ? `${name}（${shortDate(item.payload.priorDate)}）` : name],
            contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)', borderRadius: 8,
              fontSize: 12, color: 'var(--clear-heading)' } }),
          h(ChartLine, { dataKey: 'current', name: '本期', stroke: color, strokeWidth: 2.4,
            dot: { r: 3, fill: color, strokeWidth: 0 }, isAnimationActive: false }),
          h(ChartLine, { dataKey: 'previous', name: '上期', stroke: comparisonColor, strokeDasharray: '5 4', strokeWidth: 1.8,
            dot: false, isAnimationActive: false })))),
    h('figcaption', null, h(ChartLegend, { items: [['本期', color, true], [`前 ${interval} 天`, comparisonColor, true]] }))));
}

function GrowthDrivers({ stats }) {
  const items = [
    { label: '引用覆盖问题', value: `${stats.citedQueries} / ${stats.queries}`, tone: 'blue', note: '有官网引用的监测问题' },
    { label: '官网被引页面', value: countText(stats.citedPages), tone: 'purple', note: '去重后的官网 URL 数' },
    { label: 'AI 到访会话', value: countText(stats.sessions), tone: 'teal', note: '可识别 AI 来源的访问会话' },
    { label: '到访留资转化率', value: percentText(stats.leadRate), tone: 'orange', note: '产生有效线索的会话占比' },
  ];
  return h(Panel, { title: '官网增长辅助指标', titleIcon: 'overview' }, h(AnalysisMetrics, { items }));
}

function DetailButton({ label, onClick }) {
  return h('button', { type: 'button', className: 'analysis-text-button', 'aria-label': `查看增长证据 · ${label}`, onClick }, '查看明细');
}

function PlatformGrowth({ rows, onDetail }) {
  return h(Panel, { title: '分 AI 平台表现' },
    h('div', { className: 'growth-table' }, h(Table, { columns: ['AI 平台', '官网引用率', '有引用 / 有效回答', '到访量（PV）',
      'AI 到访会话', '官网线索量', '留资转化率', '操作'],
    rows: rows.map(row => ({ key: row.name, cells: [
      h(PlatformName, { name: row.name }), percentText(row.stats.citationRate), `${row.stats.citedAnswers} / ${row.stats.answers}`,
      countText(row.stats.pv), countText(row.stats.sessions), countText(row.stats.leads), percentText(row.stats.leadRate),
      h(DetailButton, { label: row.name, onClick: () => onDetail({ ...row, title: row.name }) }),
    ] })) })));
}

function LandingGrowth({ rows, onDetail }) {
  const [sort, setSort] = useState('pv');
  const citationRate = row => rate(row.stats.citedAnswers, row.eligibleAnswers);
  const compare = { pv: (a, b) => b.stats.pv - a.stats.pv, leads: (a, b) => b.stats.leads - a.stats.leads,
    citation: (a, b) => (citationRate(a) ?? 1) - (citationRate(b) ?? 1) };
  return h(Panel, { title: '分官网落地页表现', action: h(ReportDropdown, { 'aria-label': '落地页排序', value: sort,
    options: [['pv', '按到访量从高到低'], ['leads', '按线索量从高到低'], ['citation', '按引用率从低到高']], onValueChange: setSort }) },
  h('div', { className: 'growth-table' }, h(Table, { columns: ['官网落地页', '适用问题引用率', '到访量（PV）', 'AI 到访会话',
    '官网线索量', '留资转化率', '操作'],
  rows: [...rows].sort(compare[sort]).map(row => ({ key: row.page.id, cells: [
    h('span', { className: 'growth-row-label' }, h('strong', null, row.page.name), h('small', null, row.page.path)),
    h('span', { className: 'growth-row-label' }, h('strong', null, percentText(citationRate(row))),
      h('small', null, `${row.stats.citedAnswers} / ${row.eligibleAnswers} 条适用回答`)),
    countText(row.stats.pv), countText(row.stats.sessions), countText(row.stats.leads), percentText(row.stats.leadRate),
    h(DetailButton, { label: row.page.name, onClick: () => onDetail({ ...row, title: row.page.name }) }),
  ] })) })),
  h('p', { className: 'growth-table-note' }, '适用问题引用率按与该页面相关的监测问题计算。到访与线索按进入官网的首个页面归集。'));
}

function GrowthEvidence({ detail, onClose }) {
  const [view, setView] = useState('citation');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(8);
  const citations = detail.citations;
  const visits = detail.sessions;
  const leads = visits.filter(item => item.lead);
  const answering = view === 'citation';
  const isLead = view === 'lead';
  const source = answering ? citations : isLead ? leads : visits;
  const shown = [...source].sort((a, b) => b.date.localeCompare(a.date));
  const columns = answering ? ['监测日期', 'AI 平台', '监测问题', '引用的官网页面']
    : isLead ? ['日期', 'AI 平台', '线索编号', '线索入口', '落地页']
      : ['日期', 'AI 平台', '到访会话', '来源识别', '落地页', 'PV'];
  const rows = shown.slice((page - 1) * size, page * size).map(item => ({
    key: item.id, cells: [item.date, h(PlatformName, { name: item.platform }),
      ...(answering ? [item.query.text, h('span', { className: 'growth-row-label' }, item.citedPage.name,
        h('small', null, websiteDomain + item.citedPage.path))]
        : isLead ? [item.lead.id, item.lead.channel, pageNames[item.landing]]
          : [item.id, item.attribution, pageNames[item.landing], item.views.length])],
  }));
  return h(AnalysisDialog, { title: '官网增长明细', onClose },
    h('div', { className: 'growth-evidence' },
      h('h3', null, detail.title),
      h(Pills, { label: '官网明细类型', options: [['citation', `引用回答 ${citations.length}`], ['visit', `到访会话 ${visits.length}`],
        ['lead', `有效线索 ${leads.length}`]], value: view, onChange: value => { setView(value); setPage(1); } }),
      h(Table, { columns, rows, empty: '当前筛选范围暂无该类明细' }),
      shown.length > 0 && h(ReportPagination, { label: '官网增长明细分页', total: shown.length, page, pageSize: size,
        pageSizes: [8, 10, 20], onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } })));
}

function EditGoals({ goals, platform, example, onApply, onClose }) {
  const [draft, setDraft] = useState(() => ({
    citationRate: goals.citationRate == null ? '' : Number((goals.citationRate * 100).toFixed(1)),
    pv: goals.pv ?? '', leads: goals.leads ?? '',
  }));
  const submit = event => {
    event.preventDefault();
    onApply(Object.fromEntries(metrics.map(({ key }) => [key, draft[key] === '' ? null : Number(draft[key]) / (key === 'citationRate' ? 100 : 1)])));
  };
  return h(AnalysisDialog, { title: '设置官网增长目标', onClose },
    h('form', { className: 'growth-goal-form', onSubmit: submit },
      h('p', { className: 'analysis-context' }, `${platform || '全部 AI 平台'} · 按 7 天设置目标，较长周期按天折算 PV 和线索量。`),
      h('div', { className: 'growth-goal-fields' }, metrics.map(({ key, label, unit }) => h('label', { key },
        h('span', null, `${label}（${unit}）`), h('input', { type: 'number', value: draft[key], min: key === 'citationRate' ? '.1' : 1,
          max: key === 'citationRate' ? '100' : undefined, step: key === 'citationRate' ? '.1' : 1, placeholder: '未设定',
          onInput: event => setDraft(current => ({ ...current, [key]: event.target.value })) })))),
      h('div', { className: 'growth-goal-actions' },
        h('button', { type: 'submit', className: 'fusion-button growth-primary' }, example ? '应用示例目标' : '保存目标'))));
}

export function WebsiteGrowthReport({ example = false }) {
  const [scope, setScope] = useState({ periodId: growthPeriods[0].id, platform: '' });
  const [goals, setGoals] = useState(() => example ? { all: initialWebsiteGoals } : loadGoals());
  const [edit, setEdit] = useState(false);
  const [detail, setDetail] = useState(null);
  const report = useMemo(() => websiteGrowthReport(scope), [scope]);
  const goalKey = scope.platform || 'all';
  const selectedGoals = goals[goalKey] ?? {};
  const onScope = (key, value) => setScope(current => ({ ...current, [key]: value }));
  const applyGoals = values => {
    const next = { ...goals, [goalKey]: values };
    setGoals(next);
    if (!example) {
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* The active view keeps the edited targets. */ }
    }
    setEdit(false);
  };
  return h('section', { className: 'unified-section report-analysis website-growth', 'aria-label': 'AI 官网增长报告' },
    h(GrowthOverview, { report, scope, goals: selectedGoals, onScope, onGoals: () => setEdit(true) }),
    h(GrowthTrend, { daily: report.daily, interval: report.interval }),
    h(GrowthDrivers, { stats: report.current }),
    h(PlatformGrowth, { rows: report.platforms, onDetail: setDetail }),
    h(LandingGrowth, { rows: report.landing, onDetail: setDetail }),
    edit && h(EditGoals, { goals: selectedGoals, platform: scope.platform, example,
      onApply: applyGoals, onClose: () => setEdit(false) }),
    detail && h(GrowthEvidence, { detail, onClose: () => setDetail(null) }));
}
