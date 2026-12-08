import {
  React, HelpIcon, ReportDropdown, ReportNumber, ReportPagination,
  ResponsiveChart, ReportComposedChart, ChartBar, ChartGrid, ChartTooltip, ChartXAxis, ChartYAxis, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, AnalysisMetrics, Panel, Table, countText, percentText, rate } from './report-controls.mjs?v=20261207-source-tables';
import { ChartLegend, MetricComparison, Sparkline } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { acquisitionChannels, acquisitionPeriods, acquisitionReport, acquisitionWindow } from './acquisition-data.mjs?v=20261208-chart-palette';
import { weeklyPlatformIcon } from './platform-icons.mjs?v=20261208-acquisition-icons';

const { createElement: h, useMemo, useState } = React;
const channelNames = Object.fromEntries(acquisitionChannels.map(item => [item.id, item.name]));
const shortDate = date => date.slice(5).replace('-', '/');
const metricCards = [
  { key: 'total', label: '新增线索', unit: '条', tone: 'blue', help: '按产生日期统计已去重的可跟进线索。' },
  { key: 'valid', label: '有效线索', unit: '条', tone: 'purple', help: '本期新增线索中由销售或 CRM 确认有效的线索。' },
  { key: 'rate', label: '有效率', unit: '%', tone: 'teal', help: '有效线索数除以同一周期的新增线索数。' },
];

function MetricCards({ current, prior, daily, window }) {
  return h('section', { className: 'mention-kpi-grid acquisition-metrics', 'aria-label': '获客总览' },
    metricCards.map(({ key, label, unit, tone, help }) => {
      const percentage = unit === '%';
      const value = current[key];
      const number = value == null ? '—' : percentage ? (value * 100).toFixed(1) : countText(value);
      return h('article', { className: 'mention-kpi', key, 'data-metric-tone': tone },
        h('h3', { className: 'mention-kpi-label' }, label, h(WeeklyMetricHelp, { label, help })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value: number, metric: `acquisition-${key}` })),
            value != null && h('span', null, unit)),
          h(Sparkline, { values: daily.map(day => percentage ? rate(day.valid, day.total) : day[key]) })),
        h('div', { className: 'decision-summary-meta', title: `上期 ${window.previousStart} 至 ${window.previousEnd}` },
          h(MetricComparison, { value, previous: prior[key], unit, periodLabel: `较前 ${daily.length} 天`,
            emptyLabel: '当前范围暂无线索' })));
    }));
}

function DailyTrend({ daily, series, active }) {
  const ticks = { fill: 'var(--clear-muted)', fontSize: 11 };
  const interval = daily.length === 30 ? 7 : daily.length === 14 ? 3 : 2;
  const dates = daily.filter((_, index) => index === daily.length - 1 || index % interval === 0 && index < daily.length - 2)
    .map(day => day.date);
  const maxDaily = Math.max(...daily.map(day => day.total));
  const max = Math.max(4, Math.ceil(maxDaily / 4) * 4);
  return h(Panel, { title: '每日新增线索', titleIcon: 'chart', headingId: 'acquisition-trend-title' },
    h('figure', { className: 'mention-trend', 'aria-label': '每日新增线索堆叠图' },
      h('div', { className: 'mention-trend-plot' }, active &&
        h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
          h(ReportComposedChart, { data: daily, accessibilityLayer: true, barCategoryGap: '20%', maxBarSize: 29,
            margin: { top: 12, right: 12, bottom: 3, left: 0 } },
            h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
            h(ChartXAxis, { dataKey: 'date', ticks: dates, tickFormatter: shortDate, tick: ticks, minTickGap: 16,
              axisLine: { stroke: 'var(--clear-rule)' }, tickLine: false, tickMargin: 10, interval: 'preserveStartEnd' }),
            h(ChartYAxis, { allowDecimals: false, width: 43, tick: ticks, axisLine: false, tickLine: false,
              domain: [0, max], ticks: [0, max / 4, max / 2, max * 3 / 4, max] }),
            h(ChartTooltip, { formatter: (value, name) => [`${countText(value)} 条`, name],
              labelFormatter: shortDate, cursor: { fill: 'var(--clear-hover)' },
              contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)', borderRadius: 8,
                color: 'var(--clear-heading)', fontSize: 12 } }),
            series.map(({ id, name, color }) => h(ChartBar, { key: id, dataKey: id, name, fill: color,
              stackId: 'acquisition', isAnimationActive: false }))))),
      h('figcaption', null, h(ChartLegend, { items: series.map(({ name, color }) => [name, color]) }))));
}

function ChannelContribution({ channels, selected, onSelect }) {
  return h(Panel, { title: '渠道贡献', titleIcon: 'overview', headingId: 'acquisition-channel-title' },
    h('div', { className: 'analysis-metrics acquisition-channel-grid' }, channels.map(item =>
      h('button', { className: 'analysis-metric acquisition-channel', key: item.id, type: 'button', 'aria-pressed': item.id === selected,
        style: { '--acquisition-channel-color': item.color }, onClick: () => onSelect(item.id === selected ? '' : item.id) },
      h('span', { className: 'acquisition-channel-name' }, h('i', { 'aria-hidden': true }), item.name),
      h('span', { className: 'acquisition-channel-volume' }, h('strong', null, countText(item.total)),
        h('span', null, percentText(rate(item.total, item.all)))),
      h('span', { className: 'acquisition-channel-rate' }, '有效率 ', percentText(item.rate))))));
}

function AcquisitionPlatform({ name }) {
  const icon = weeklyPlatformIcon(name);
  return h('span', { className: 'acquisition-platform-name' },
    icon ? h('img', { className: 'acquisition-platform-icon', alt: '', src: icon, width: 18, height: 18 })
      : h('span', { className: 'acquisition-platform-icon acquisition-platform-unknown', 'aria-hidden': true }, h(HelpIcon, { size: 13 })),
    name);
}

function PlatformTable({ platforms, selected, onSelect }) {
  const active = platforms.find(item => item.id === selected);
  return h(Panel, { title: '平台表现', headingId: 'acquisition-platform-title' },
    h(Table, { columns: ['平台', '渠道', '新增线索', '有效线索', '有效率'], empty: '当前线索暂无可识别平台',
      rows: platforms.map(item => ({ key: item.id, cells: [h('button', { type: 'button', className: 'acquisition-platform-link',
        'aria-pressed': selected === item.id, onClick: () => onSelect(item) }, h(AcquisitionPlatform, { name: item.name })),
        h('span', { className: 'acquisition-channel-label', 'data-channel': item.channel }, channelNames[item.channel]),
        countText(item.total), countText(item.valid), percentText(item.rate)] })) }),
    active && h('div', { className: 'acquisition-process', role: 'group', 'aria-label': `${active.name}过程指标` },
      h(AnalysisMetrics, { items: active.metrics.map(([label, value]) => ({ label, value: countText(value) })) })));
}

function LeadTable({ leads }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [detail, setDetail] = useState(null);
  const visible = leads.slice((page - 1) * size, page * size);
  return h(Panel, { title: '线索明细', headingId: 'acquisition-lead-title',
    action: h('span', { className: 'decision-summary-period' }, `共 ${countText(leads.length)} 条`) },
    h(Table, { columns: ['来源平台', '留资入口', '产生时间', '跟进状态', '操作'],
      rows: visible.map(lead => ({ key: lead.id, cells: [h(AcquisitionPlatform, { name: lead.platformName }), lead.entrance, `${lead.day} ${lead.time}`,
        h('span', { className: 'acquisition-lead-status', 'data-status': lead.status }, lead.status),
        h('button', { type: 'button', className: 'analysis-text-button',
          'aria-label': `查看${lead.platformName}线索，${lead.day} ${lead.time}`, onClick: () => setDetail(lead) }, '查看详情')] })) }),
    leads.length > 0 && h(ReportPagination, { label: '线索明细分页', total: leads.length, page, pageSize: size,
      onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }),
    detail && h(AnalysisDialog, { title: '线索详情', onClose: () => setDetail(null) },
      h('dl', { className: 'acquisition-detail' }, [
        ['来源平台', h(AcquisitionPlatform, { name: detail.platformName })], ['渠道', channelNames[detail.channel]], ['留资入口', detail.entrance],
        ['产生时间', `${detail.day} ${detail.time}`], ['跟进状态', detail.status], ['关联内容 / 问题', detail.content || '暂无记录'],
      ].map(([label, value]) => h('div', { key: label }, h('dt', null, label), h('dd', null, value))))));
}

const periodOptions = acquisitionPeriods.map(days => {
  const { start, end } = acquisitionWindow(days);
  return [String(days), `近${days}天（${shortDate(start)}–${shortDate(end)}）`];
});
const channelOptions = [['', '全部渠道'], ...acquisitionChannels.map(({ id, name }) => [id, name])];

export function AcquisitionReport({ active }) {
  const [days, setDays] = useState(30);
  const [channel, setChannel] = useState('');
  const [platform, setPlatform] = useState('');
  const report = useMemo(() => acquisitionReport(days, channel, platform), [days, channel, platform]);

  function selectChannel(value) {
    setChannel(value);
    setPlatform('');
  }

  function selectPlatform(item) {
    setChannel(item.channel);
    setPlatform(current => current === item.id ? '' : item.id);
  }

  return h('section', { className: 'mention-overview acquisition-report', 'aria-labelledby': 'acquisition-report-title' },
    h('header', { className: 'decision-summary-heading' },
      h('div', null, h('h2', { id: 'acquisition-report-title' }, '全渠道获客'), h('p', null, '演示数据')),
      h('div', { className: 'decision-chain-controls' },
        h(ReportDropdown, { 'aria-label': '获客渠道', value: channel, options: channelOptions, onValueChange: selectChannel }),
        channel && channel !== 'unknown' && h(ReportDropdown, { 'aria-label': '获客平台', value: platform,
          options: [['', '全部平台'], ...report.platforms.map(({ id, name }) => [id, name])], onValueChange: setPlatform }),
        h(ReportDropdown, { 'aria-label': '获客统计周期', value: String(days), options: periodOptions,
          onValueChange: value => setDays(Number(value)) }))),
    h(MetricCards, report),
    h(DailyTrend, { daily: report.daily, series: report.series, active }),
    h(ChannelContribution, { channels: report.channels, selected: channel, onSelect: selectChannel }),
    h(PlatformTable, { platforms: report.platforms, selected: platform, onSelect: selectPlatform }),
    h(LeadTable, { key: `${days}-${channel}-${platform}`, leads: report.leads }));
}
