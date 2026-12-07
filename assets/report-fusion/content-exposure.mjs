import {
  React, ResponsiveChart, ReportComposedChart, ChartGrid, ChartLine, ChartTooltip,
  ChartXAxis, ChartYAxis, ReportDropdown, ReportNumber, ReportPagination, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, Panel, Pills, Table, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';
import { Sparkline, MetricComparison } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { weeklyPlatformIcon } from './platform-icons.mjs';
import {
  contentExposureReport, exposureBaseline, exposurePeriods, exposurePlatforms, exposureProduct,
  exposureScenes, exposureStatuses, measureExposure,
} from './content-exposure-data.mjs?v=20261207-1';

const { createElement: h, useMemo, useRef, useState } = React;
const periodOptions = exposurePeriods.map(({ id, label }) => [id, label]);
const platformOptions = [['', '全部 AI 平台'], ...exposurePlatforms.map(name => [name, name])];
const sceneOptions = [['', '全部场景'], ...exposureScenes.map(name => [name, name])];
const sortOptions = [['low', '曝光率从低到高'], ['high', '曝光率从高到低'], ['lift', '提升幅度从高到低']];
const shortDate = date => date.slice(5).replace('-', '/');
const baselineLabel = `优化前基线 ${exposureBaseline.label}`;

function ExposureOverview({ report, scope, onScope }) {
  const { totals, baselineTotals, items, daily } = report;
  const cards = [
    { label: '目标信息曝光率', value: percentText(totals.rate), tone: 'blue', key: 'rate',
      help: '准确表达的目标信息点次数 ÷ 应曝光机会数。每条有效回答中的每个适用信息点各计一次。同义表达可计入，品牌归属、型号与关键条件须正确。',
      note: `${countText(totals.accurate)} / ${countText(totals.opportunities)} 次应曝光机会 · ${countText(totals.eligibleAnswers)} 条有效回答` },
    { label: '已曝光信息点', value: totals.exposed, unit: `/ ${items.length} 项`, tone: 'teal', key: 'points',
      help: '当前筛选下，至少有一次准确表达的信息点数量，占适用目标信息点总数。',
      note: `${countText(items.length - totals.exposed)} 项尚未准确表达` },
    { label: '品牌提及后信息缺失率', value: percentText(totals.gapRate), tone: 'orange', key: 'gap',
      help: '已提及品牌的有效回答中，至少有一项适用目标信息未准确表达的回答数 ÷ 已提及品牌的有效回答数。表达有偏差也计入缺失。',
      note: `${countText(totals.gaps)} / ${countText(totals.branded)} 条品牌提及回答` },
  ];
  return h('section', { className: 'exposure-overview', 'aria-labelledby': 'exposure-overview-title' },
    h('header', { className: 'exposure-overview-head' },
      h('div', null, h('div', { className: 'exposure-overview-title' },
        h('h2', { id: 'exposure-overview-title' }, '目标信息曝光总览'), h('span', { className: 'exposure-demo' }, '演示数据')),
      h('p', null, exposureProduct, h('span', { 'aria-hidden': true }, ' · '), baselineLabel)),
      h('div', { className: 'exposure-scope', role: 'group', 'aria-label': '目标信息统计范围' },
        h(ReportDropdown, { 'aria-label': '统计周期', options: periodOptions, value: scope.periodId, onValueChange: value => onScope('periodId', value) }),
        h(ReportDropdown, { 'aria-label': 'AI 平台', options: platformOptions, value: scope.platform, onValueChange: value => onScope('platform', value) }),
        h(ReportDropdown, { 'aria-label': '监测场景', options: sceneOptions, value: scope.scene, onValueChange: value => onScope('scene', value) }))),
    h('div', { className: 'mention-kpi-grid exposure-cards' },
      cards.map(({ label, value, unit, tone, key, help, note }) =>
        h('article', { key, className: 'mention-kpi', 'data-metric-tone': tone },
          h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
          h('div', { className: 'mention-kpi-main' },
            h('div', { className: 'mention-kpi-number' },
              h('strong', null, h(ReportNumber, { value, metric: `exposure-${key}` })), unit && h('span', null, unit)),
            key === 'rate' && h(Sparkline, { values: daily.map(day => measureExposure(day.samples).rate) })),
          h('div', { className: 'exposure-card-meta' },
            key === 'rate' && h(MetricComparison, { value: totals.rate, previous: baselineTotals.rate, unit: '%',
              periodLabel: `较优化前基线 ${percentText(baselineTotals.rate)}` }),
            h('small', null, note))))));
}

function ExposureTrend({ report, targetId, onTarget }) {
  const options = [['', '全部目标信息'], ...report.items.map(({ target }) => [target.id, target.name])];
  const baseline = measureExposure(report.baseline, targetId).rate;
  const series = report.daily.map(({ date, samples }) => ({ date, baseline, ...measureExposure(samples, targetId) }));
  const tick = { fill: 'var(--clear-muted)', fontSize: 11 };
  return h(Panel, { title: '曝光趋势', titleIcon: 'chart',
    action: h(ReportDropdown, { 'aria-label': '趋势目标信息', options, value: targetId, onValueChange: onTarget }) },
  h('figure', { className: 'mention-trend exposure-trend', 'aria-label': '目标信息每日曝光率趋势' },
    h('div', { className: 'mention-trend-plot' },
      h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
        h(ReportComposedChart, { data: series, margin: { top: 10, right: 13, bottom: 3, left: 0 }, accessibilityLayer: true },
          h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
          h(ChartXAxis, { dataKey: 'date', tickFormatter: shortDate, tick, tickLine: false, tickMargin: 10,
            axisLine: { stroke: 'var(--clear-rule)' }, interval: 'preserveStartEnd', minTickGap: 18 }),
          h(ChartYAxis, { tick, axisLine: false, tickLine: false, width: 44, domain: [0, 1], ticks: [0, .25, .5, .75, 1],
            tickFormatter: value => `${Math.round(value * 100)}%` }),
          h(ChartTooltip, {
            labelFormatter: shortDate,
            formatter: (value, name, item) => item.dataKey === 'baseline' ? [percentText(value), name]
              : [`${percentText(value)}（${countText(item.payload.accurate)} / ${countText(item.payload.opportunities)} 次）`, name],
            cursor: { stroke: 'var(--clear-border)', strokeDasharray: '4 4' },
            contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)',
              borderRadius: 8, color: 'var(--clear-heading)', fontSize: 12 },
          }),
          h(ChartLine, { type: 'monotone', dataKey: 'rate', name: '目标信息曝光率', stroke: 'var(--journey-blue-ink)', strokeWidth: 2.5,
            dot: { r: 3, strokeWidth: 0, fill: 'var(--journey-blue-ink)' }, activeDot: { r: 5 }, isAnimationActive: false }),
          h(ChartLine, { dataKey: 'baseline', name: '优化前基线', stroke: 'var(--journey-orange-ink)', strokeWidth: 1.8,
            strokeDasharray: '5 5', dot: false, activeDot: false, isAnimationActive: false })))),
    h('figcaption', { className: 'exposure-trend-legend' },
      h('span', null, h('i', { 'aria-hidden': true }), '目标信息曝光率'),
      h('span', null, h('i', { 'aria-hidden': true }), baselineLabel, '（', percentText(baseline), '）'))));
}

function ExposurePlatform({ name }) {
  const icon = weeklyPlatformIcon(name);
  return h('span', { className: 'exposure-platform' }, icon && h('img', { src: icon, alt: '', width: 15, height: 15 }), name);
}

function RateCell({ stats }) {
  return h('span', { className: 'exposure-rate-cell' },
    h('strong', null, percentText(stats.rate)), h('small', null, `${stats.accurate} / ${stats.opportunities}`));
}

function BaselineDelta({ current, baseline }) {
  if (current == null || baseline == null) return '—';
  const change = Number(((current - baseline) * 100).toFixed(1));
  return h('span', { className: 'exposure-delta', 'data-direction': Math.sign(change) },
    `${change > 0 ? '+' : ''}${change.toFixed(1)} 个百分点`);
}

function TargetTable({ report, onEvidence, selected }) {
  const [sort, setSort] = useState('low');
  const lift = item => item.current.rate - item.baseline.rate;
  const compare = {
    low: (a, b) => a.current.rate - b.current.rate,
    high: (a, b) => b.current.rate - a.current.rate,
    lift: (a, b) => lift(b) - lift(a),
  };
  const rows = [...report.items].sort(compare[sort]);
  const columns = ['目标信息', '适用场景', '本期曝光率', '优化前基线', '较基线变化',
    ...report.platforms, '回答证据'];
  return h(Panel, { title: '分目标信息表现',
    action: h(ReportDropdown, { 'aria-label': '目标信息排序', options: sortOptions, value: sort, onValueChange: setSort }) },
  h('div', { className: 'exposure-target-table' },
    h(Table, { columns, rows: rows.map(({ target, current, baseline, byPlatform }) => ({
      key: target.id,
      cells: [
        h('span', { className: 'exposure-target' }, h('strong', null, target.name), h('small', null, target.claim)),
        h('span', { className: 'exposure-scenes' }, target.scenes.join('、')),
        h(RateCell, { stats: current }),
        percentText(baseline.rate),
        h(BaselineDelta, { current: current.rate, baseline: baseline.rate }),
        ...byPlatform.map(stats => h(RateCell, { stats })),
        h('button', { type: 'button', className: 'analysis-text-button exposure-evidence-link',
          'aria-label': `查看证据 · ${target.name}`, 'aria-controls': 'content-exposure-evidence',
          'aria-current': target.id === selected || undefined, onClick: () => onEvidence(target.id) }, '查看证据'),
      ],
    })) })));
}

function EvidenceStatus({ status }) {
  return h('span', { className: 'exposure-status', 'data-status': status }, exposureStatuses[status]);
}

function AnswerDialog({ row, target, onClose }) {
  const { answer, check } = row;
  return h(AnalysisDialog, { title: 'AI 回答原文', onClose },
    h('div', { className: 'exposure-answer' },
      h('div', { className: 'exposure-answer-meta' }, h(ExposurePlatform, { name: answer.platform }), answer.date,
        h('span', null, answer.question.scene), h(EvidenceStatus, { status: check.status })),
      h('section', null, h('h3', null, '监测问题'), h('p', null, answer.question.text)),
      h('section', null, h('h3', null, '目标信息'), h('p', null, target.claim)),
      h('section', { className: 'exposure-answer-text' }, h('h3', null, '回答原文'),
        answer.parts.map((part, index) => h('p', { key: index }, part.targetId === target.id
          ? h('mark', { 'data-status': check.status }, part.text) : part.text))),
      check.status === 'missing' && h('p', { className: 'exposure-answer-note' },
        answer.brandMentioned ? '本条回答提到了目标品牌，未表达这条目标信息。' : '本条回答未提到目标品牌，也未表达这条目标信息。'),
      check.status === 'deviation' && h('p', { className: 'exposure-answer-note' }, '高亮内容与确认的目标信息有偏差。')));
}

function EvidenceTable({ samples, target, targets, onTarget, sectionRef }) {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [detail, setDetail] = useState(null);
  const rows = samples.flatMap(answer => {
    const check = answer.checks.find(item => item.targetId === target.id);
    return check ? [{ answer, check }] : [];
  }).sort((a, b) => b.answer.date.localeCompare(a.answer.date));
  const shown = status ? rows.filter(row => row.check.status === status) : rows;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(shown.length / size)));
  const visible = shown.slice((currentPage - 1) * size, currentPage * size);
  const statuses = [['', `全部 ${countText(rows.length)}`], ...Object.entries(exposureStatuses).map(([id, label]) =>
    [id, `${label} ${countText(rows.filter(row => row.check.status === id).length)}`])];

  return h('div', { className: 'exposure-evidence-panel', id: 'content-exposure-evidence', ref: sectionRef, tabIndex: -1 },
    h(Panel, { title: '回答证据', titleIcon: 'table',
      action: h(ReportDropdown, { 'aria-label': '证据目标信息', options: targets.map(item => [item.id, item.name]),
        value: target.id, onValueChange: onTarget }) },
    h('div', { className: 'exposure-evidence-toolbar' },
      h(Pills, { label: '表达结果', options: statuses, value: status, onChange: value => { setStatus(value); setPage(1); } })),
    h('div', { className: 'exposure-evidence-table' },
      h(Table, { columns: ['监测日期', 'AI 平台', '监测问题', '表达结果', '相关片段', '操作'],
        empty: '当前筛选条件下暂无回答证据', rows: visible.map(row => {
          const { answer, check } = row;
          return { key: answer.id, cells: [
            answer.date, h(ExposurePlatform, { name: answer.platform }),
            h('span', { className: 'exposure-question' }, answer.question.text),
            h(EvidenceStatus, { status: check.status }),
            h('span', { className: 'exposure-excerpt' }, check.excerpt || '—'),
            h('button', { type: 'button', className: 'analysis-text-button exposure-evidence-link',
              'aria-label': `查看原文 · ${answer.platform} · ${answer.date} · ${answer.question.text}`,
              onClick: () => setDetail(row) }, '查看原文'),
          ] };
        }) })),
    shown.length > 0 && h(ReportPagination, { label: '回答证据分页', total: shown.length, page: currentPage, pageSize: size,
      onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }),
    detail && h(AnswerDialog, { row: detail, target, onClose: () => setDetail(null) })));
}

export function ContentExposureReport() {
  const [scope, setScope] = useState({ periodId: exposurePeriods[0].id, platform: '', scene: '' });
  const [trendTarget, setTrendTarget] = useState('');
  const [evidenceTarget, setEvidenceTarget] = useState('tangle');
  const sectionRef = useRef(null);
  const report = useMemo(() => contentExposureReport(scope), [scope]);
  const targets = report.items.map(({ target }) => target);
  const activeTrend = targets.some(target => target.id === trendTarget) ? trendTarget : '';
  const activeEvidence = targets.find(target => target.id === evidenceTarget) ?? targets[0];
  const scopeChange = (key, value) => setScope(current => ({ ...current, [key]: value }));
  const openEvidence = id => {
    setEvidenceTarget(id);
    sectionRef.current?.focus({ preventScroll: true });
    sectionRef.current?.scrollIntoView({ block: 'start' });
  };
  return h('section', { className: 'unified-section report-analysis content-exposure', 'aria-label': '目标信息曝光报告' },
    h(ExposureOverview, { report, scope, onScope: scopeChange }),
    h(ExposureTrend, { report, targetId: activeTrend, onTarget: setTrendTarget }),
    h(TargetTable, { report, onEvidence: openEvidence, selected: activeEvidence?.id }),
    activeEvidence && h(EvidenceTable, { key: activeEvidence.id, samples: report.current, target: activeEvidence, targets,
      onTarget: setEvidenceTarget, sectionRef }));
}
