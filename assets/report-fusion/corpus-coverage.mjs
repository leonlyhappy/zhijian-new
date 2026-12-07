import {
  React, ResponsiveChart, ReportComposedChart, ChartGrid, ChartLine, ChartTooltip, ChartXAxis, ChartYAxis,
  ReportDropdown, ReportNumber, ReportPagination, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, Panel, Pills, Table, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';
import { ChartLegend, MetricComparison, Sparkline } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { corpusContentTypes, corpusCoverageReport, corpusPeriods, corpusStatuses, planStatuses } from './corpus-coverage-data.mjs?v=20261207-1';

const { createElement: h, useMemo, useState } = React;
const periodOptions = corpusPeriods.map(({ id, label }) => [id, label]);
const typeOptions = [['', '全部内容类型'], ...corpusContentTypes.map(name => [name, name])];
const shortDate = date => date.slice(5).replace('-', '/');
const trendMetrics = [
  { key: 'coverage', label: '语料库覆盖度', tone: 'blue' },
  { key: 'criticalCoverage', label: '关键资料覆盖率', tone: 'purple' },
];

function CoverageOverview({ report, scope, onScope }) {
  const { current, previous, daily } = report;
  const cards = [
    { label: '语料库覆盖度', key: 'coverage', tone: 'blue', value: percentText(current.coverage),
      help: '可用语料覆盖的素材需求项 ÷ 计划选题所需的全部素材项。已核验、适用且有效的资料计入覆盖，需求按「选题 × 素材项」统计。',
      note: `${countText(current.ready)} / ${countText(current.total)} 项所需素材已覆盖` },
    { label: '可直接创作的选题', key: 'plans', tone: 'teal', value: countText(current.readyPlans), unit: `/ ${current.rows.length} 个`,
      help: '该选题的关键和其他素材需求均有可用语料后，计为可直接创作。',
      note: `${current.rows.length - current.readyPlans} 个选题仍需备料` },
    { label: '关键资料缺口', key: 'criticalGaps', tone: 'orange', value: countText(current.criticalGaps), unit: '项',
      help: '缺失、待核验或待更新的关键素材需求数。这些素材直接支撑选题的主要事实和结论。',
      note: `共 ${current.critical} 项关键需求` },
    { label: '待核验或更新', key: 'verification', tone: 'purple', value: countText(current.review + current.outdated), unit: '项',
      help: '已找到对应资料，但核验尚未完成或有效期已过的素材需求数。',
      note: `待核验 ${current.review} 项 · 待更新 ${current.outdated} 项` },
  ];
  return h('section', { className: 'corpus-overview', 'aria-labelledby': 'corpus-overview-title' },
    h('header', { className: 'corpus-heading' },
      h('div', null, h('div', { className: 'corpus-heading-title' },
        h('h2', { id: 'corpus-overview-title' }, '语料库覆盖总览'), h('span', { className: 'corpus-demo' }, '演示数据')),
      h('p', null, `云栖办公 · ${report.start} 至 ${report.end}`)),
      h('div', { className: 'corpus-scope', role: 'group', 'aria-label': '语料覆盖统计范围' },
        h(ReportDropdown, { 'aria-label': '统计周期', value: scope.periodId, options: periodOptions, onValueChange: value => onScope('periodId', value) }),
        h(ReportDropdown, { 'aria-label': '内容类型', value: scope.contentType, options: typeOptions, onValueChange: value => onScope('contentType', value) }))),
    h('div', { className: 'mention-kpi-grid corpus-cards' }, cards.map(({ label, key, tone, value, unit, help, note }) =>
      h('article', { key, className: 'mention-kpi', 'data-metric-tone': tone },
        h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value, metric: `corpus-${key}` })), unit && h('span', null, unit)),
          key === 'coverage' && h(Sparkline, { values: daily.map(day => day.coverage) })),
        h('div', { className: 'corpus-kpi-foot' },
          key === 'coverage' && h(MetricComparison, { value: current.coverage, previous: previous.coverage, unit: '%',
            periodLabel: `较 ${shortDate(report.previousDate)} 快照`, emptyLabel: '当前范围暂无语料需求' }),
          h('small', null, note))))));
}

function CoverageTrend({ daily }) {
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const legend = trendMetrics.map(({ label, tone }) => [label, `var(--journey-${tone}-ink)`, true]);
  return h(Panel, { title: '语料覆盖趋势', titleIcon: 'chart' },
    h('figure', { className: 'mention-trend', 'aria-label': '语料库覆盖度和关键资料覆盖率趋势' },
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
                const counts = item.dataKey === 'coverage' ? `${row.ready} / ${row.total}` : `${row.criticalCovered} / ${row.critical}`;
                return [`${percentText(value)}（${counts} 项）`, name];
              },
              contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)', borderRadius: 8,
                fontSize: 12, color: 'var(--clear-heading)' } }),
            trendMetrics.map(({ key, label, tone }) => {
              const stroke = `var(--journey-${tone}-ink)`;
              return h(ChartLine, { key, dataKey: key, name: label, stroke, strokeWidth: 2.4,
                strokeDasharray: key === 'criticalCoverage' ? '5 4' : undefined,
                dot: { r: 3, fill: stroke, strokeWidth: 0 }, isAnimationActive: false });
            })))),
      h('figcaption', null, h(ChartLegend, { items: legend }))));
}

function CoverageCell({ value }) {
  return h('span', { className: 'corpus-coverage-cell' }, h('strong', null, percentText(value)),
    h('span', { className: 'corpus-coverage-track', 'aria-hidden': true },
      h('i', { style: { width: percentText(value || 0) } })));
}

function EvidenceButton({ label, onClick }) {
  return h('button', { type: 'button', className: 'analysis-text-button', 'aria-label': `查看语料 · ${label}`, onClick }, '查看语料');
}

function MaterialCoverage({ types, onEvidence }) {
  return h(Panel, { title: '分素材类型覆盖' },
    h('div', { className: 'corpus-table' }, h(Table, {
      columns: ['素材类型', '所需素材', '已覆盖', '覆盖度', '关键缺口', '待核验或更新', '缺失', '操作'],
      rows: types.map(item => ({ key: item.type, cells: [
        h('strong', null, item.type), countText(item.total), countText(item.ready), h(CoverageCell, { value: item.coverage }),
        h('span', { className: 'corpus-gap-count', 'data-gap': item.criticalGaps > 0 || undefined }, countText(item.criticalGaps)),
        countText(item.review + item.outdated), countText(item.missing),
        h(EvidenceButton, { label: item.type, onClick: () => onEvidence({ title: item.type, demands: item.demands, showPlan: true }) }),
      ] })), empty: '当前范围暂无素材需求',
    })));
}

const planFilters = [['', '全部选题'], ...Object.entries(planStatuses)];
const readinessOrder = { blocked: 0, incomplete: 1, ready: 2 };
function PlannedTopics({ rows, onEvidence }) {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const shown = rows.filter(row => !status || row.readiness === status)
    .sort((a, b) => readinessOrder[a.readiness] - readinessOrder[b.readiness] || b.stats.criticalGaps - a.stats.criticalGaps);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(shown.length / size)));
  const options = planFilters.map(([key, label]) => [key, `${label} ${rows.filter(row => !key || row.readiness === key).length}`]);
  return h(Panel, { title: '分选题备料准备度' },
    h('div', { className: 'corpus-toolbar' }, h(Pills, { label: '选题备料状态', options, value: status,
      onChange: value => { setStatus(value); setPage(1); } })),
    h('div', { className: 'corpus-table' }, h(Table, {
      columns: ['计划选题', '素材覆盖度', '已覆盖 / 所需', '关键缺口', '备料状态', '操作'],
      rows: shown.slice((currentPage - 1) * size, currentPage * size).map(row => ({
        key: row.plan.id,
        cells: [
          h('span', { className: 'corpus-row-label' }, h('strong', null, row.plan.title), h('small', null, row.plan.type)),
          h(CoverageCell, { value: row.stats.coverage }), `${row.stats.ready} / ${row.stats.total}`,
          h('span', { className: 'corpus-gap-count', 'data-gap': row.stats.criticalGaps > 0 || undefined }, countText(row.stats.criticalGaps)),
          h('span', { className: 'corpus-status', 'data-status': row.readiness }, planStatuses[row.readiness]),
          h(EvidenceButton, { label: row.plan.title, onClick: () => onEvidence({ title: row.plan.title, demands: row.demands }) }),
        ],
      })), empty: '当前筛选条件下暂无选题',
    })),
    shown.length > 0 && h(ReportPagination, { label: '选题备料分页', total: shown.length, page: currentPage, pageSize: size,
      onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }));
}

const materialKey = demand => `${demand.plan.id}-${demand.material.id}`;
function EvidenceDetail({ demand }) {
  const { material, status } = demand;
  return h('section', { className: 'corpus-evidence-detail', 'aria-label': '所选素材详情' },
    h('h3', null, material.name),
    status !== 'missing' && h('div', null,
      h('p', null, material.source, ` · 收录于 ${material.received}`,
        status !== 'review' && material.verified ? ` · 核验于 ${material.verified}` : '',
        material.validUntil ? ` · 有效期至 ${material.validUntil}` : ''),
      h('blockquote', null, material.excerpt)),
    status !== 'ready' && h('div', null, h('strong', null, '补齐要求'), h('p', null, material.request)));
}

function CorpusEvidence({ detail, onClose }) {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [selected, setSelected] = useState(null);
  const shown = detail.demands.filter(item => !status || item.status === status)
    .sort((a, b) => Number(b.critical && b.status !== 'ready') - Number(a.critical && a.status !== 'ready'));
  const options = [['', `全部 ${detail.demands.length}`], ...Object.entries(corpusStatuses).map(([key, label]) =>
    [key, `${label} ${detail.demands.filter(item => item.status === key).length}`])];
  const demand = shown.find(item => materialKey(item) === selected) ?? shown[(page - 1) * size];
  return h(AnalysisDialog, { title: '语料明细与缺口', onClose },
    h('div', { className: 'corpus-evidence' },
      h('h3', null, detail.title),
      h(Pills, { label: '语料状态', options, value: status,
        onChange: value => { setStatus(value); setPage(1); setSelected(null); } }),
      h(Table, { columns: ['素材需求', ...(detail.showPlan ? ['关联选题'] : ['素材类型']), '重要程度', '资料来源', '覆盖状态', '操作'],
        rows: shown.slice((page - 1) * size, page * size).map(item => ({
          key: materialKey(item),
          cells: [item.material.name, detail.showPlan ? item.plan.title : item.material.type, item.critical ? '关键' : '补充',
            item.status === 'missing' ? '—' : item.material.source,
            h('span', { className: 'corpus-status', 'data-status': item.status }, corpusStatuses[item.status]),
            h('button', { type: 'button', className: 'analysis-text-button', 'aria-pressed': item === demand,
              'aria-label': `查看素材 · ${item.material.name} · ${item.plan.title}`,
              onClick: () => setSelected(materialKey(item)) }, item === demand ? '正在查看' : '查看详情')],
        })), empty: '当前筛选条件下暂无素材需求' }),
      shown.length > 0 && h(ReportPagination, { label: '素材明细分页', total: shown.length, page, pageSize: size, pageSizes: [5, 10, 20],
        onPage: value => { setPage(value); setSelected(null); },
        onPageSize: value => { setSize(value); setPage(1); setSelected(null); } }),
      demand && h(EvidenceDetail, { demand })));
}

export function CorpusCoverageReport() {
  const [scope, setScope] = useState({ periodId: corpusPeriods[0].id, contentType: '' });
  const [detail, setDetail] = useState(null);
  const report = useMemo(() => corpusCoverageReport(scope), [scope]);
  const onScope = (key, value) => setScope(current => ({ ...current, [key]: value }));
  return h('section', { className: 'unified-section report-analysis corpus-report', 'aria-label': '语料库覆盖报告' },
    h(CoverageOverview, { report, scope, onScope }),
    h(CoverageTrend, { daily: report.daily }),
    h(MaterialCoverage, { types: report.types, onEvidence: setDetail }),
    h(PlannedTopics, { rows: report.current.rows, onEvidence: setDetail }),
    detail && h(CorpusEvidence, { detail, onClose: () => setDetail(null) }));
}
