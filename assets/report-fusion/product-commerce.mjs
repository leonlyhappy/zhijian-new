import {
  React, ResponsiveChart, ReportComposedChart, ChartArea, ChartBar, ChartGrid, ChartLine, ChartTooltip,
  ChartXAxis, ChartYAxis, ReportDropdown, ReportNumber, ReportPagination, WeeklyMetricHelp,
} from './release.mjs?v=20261207-source-tables';
import { AnalysisDialog, Panel, Pills, Table, countText, percentText, rate } from './report-controls.mjs?v=20261207-source-tables';
import { ChartLegend, MetricComparison, Sparkline } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { weeklyPlatformIcon } from './platform-icons.mjs';
import { commerceBrand, commercePeriods, commercePlatforms, commerceProducts, commerceReport } from './product-commerce-data.mjs?v=20261207-1';

const { createElement: h, useMemo, useState } = React;
const priceFormat = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const shortDate = date => date.slice(5).replace('-', '/');
const gmvAmount = cents => priceFormat.format(cents / 100);
const money = cents => cents == null ? '—' : `${cents < 0 ? '−' : ''}¥${gmvAmount(Math.abs(cents))}`;
const signedMoney = cents => cents > 0 ? `+${money(cents)}` : money(cents);
const periodOptions = commercePeriods.map(({ id, label }) => [id, label]);
const platformOptions = [['', '全部 AI 平台'], ...commercePlatforms.map(name => [name, name])];
const productOptions = [['', '全部商品'], ...commerceProducts.map(({ id, name }) => [id, name])];
const scopeItems = [
  ['periodId', '统计周期', periodOptions], ['platform', 'AI 平台', platformOptions], ['productId', '商品', productOptions],
];
const orderColor = 'var(--mention-trend-bar-fill)';
const orderBarWidth = 42;
const actualColor = 'var(--journey-teal-ink)';
const expectedColor = 'var(--journey-orange-ink)';

function pendingReason(platform) {
  return platform ? '当前估算覆盖商品的店铺整体成交。切换至全部 AI 平台可查看整体增量。' : '当前商品暂无可比对照，待补齐对照后估算。';
}

function PlatformName({ name }) {
  const icon = weeklyPlatformIcon(name);
  return h('span', { className: 'commerce-platform' }, icon && h('img', { src: icon, alt: '', width: 16, height: 16 }), name);
}

function CommerceOverview({ report, scope, onScope }) {
  const { current, previous, gmv, daily, coveredProducts, catalog } = report;
  const gain = gmv ? rate(gmv.incremental, gmv.expected) : null;
  return h('section', { className: 'commerce-overview', 'aria-labelledby': 'commerce-overview-title' },
    h('header', { className: 'commerce-heading' },
      h('div', null, h('div', { className: 'commerce-heading-title' },
        h('h2', { id: 'commerce-overview-title' }, '商品卡成交总览'), h('span', { className: 'commerce-demo' }, '演示数据')),
      h('p', null, commerceBrand, ' · ', `${report.start} 至 ${report.end}`)),
      h('div', { className: 'commerce-scope', role: 'group', 'aria-label': '商品卡成交筛选' },
        scopeItems.map(([key, label, options]) => h(ReportDropdown, { key, options, value: scope[key],
          'aria-label': label, onValueChange: value => onScope(key, value) })))),
    h('div', { className: 'mention-kpi-grid commerce-kpis' },
      h('article', { className: 'mention-kpi', 'data-metric-tone': 'blue' },
        h('h3', { className: 'mention-kpi-label' }, '商品卡下单量',
          h(WeeklyMetricHelp, { label: '商品卡下单量', help: '通过商品卡点击进入、在 7 天归因窗口内支付的去重订单。全额退款剔除，部分退款的订单仍纳入下单量。' })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value: countText(current.orders), metric: 'commerce-orders' })), h('span', null, '笔')),
          h(Sparkline, { values: daily.map(day => day.orders) })),
        h('div', { className: 'commerce-kpi-foot' },
          h('span', { title: `${report.priorStart} 至 ${report.priorEnd}` },
            h(MetricComparison, { value: current.orders, previous: previous.orders, unit: '次', periodLabel: '较上一等长周期' })),
          h('small', null, '商品卡归因 GMV ', h('b', null, money(current.netGmv))))),
      h('article', { className: 'mention-kpi', 'data-metric-tone': 'teal' },
        h('h3', { className: 'mention-kpi-label' }, '增量 GMV', h('span', { className: 'commerce-estimate-tag' }, '估算'),
          h(WeeklyMetricHelp, { label: '增量 GMV', help: '有可比对照商品的店铺实际净支付 GMV，减去按同期对照估出的未优化 GMV。实际值和预期值采用同一覆盖范围并扣退款。' })),
        h('div', { className: 'mention-kpi-main' },
          h('div', { className: 'mention-kpi-number' },
            h('strong', null, h(ReportNumber, { value: gmv ? signedMoney(gmv.incremental) : '待估算', metric: 'commerce-incremental' }))),
          gmv && h(Sparkline, { values: daily.map(day => day.gmv.incremental) })),
        h('div', { className: 'commerce-kpi-foot' },
          gmv ? h('div', { className: 'commerce-estimate-meta' },
            h('small', null, '较未优化预期 ', h('b', { 'data-change': Math.sign(gain) }, gain > 0 ? '+' : '', percentText(gain)),
              ` · 对照覆盖 ${coveredProducts.length} / ${catalog.length} 款商品`),
            h('small', null, '实际 ', h('b', null, money(gmv.actual)), ' · 对照预期 ', h('b', null, money(gmv.expected))))
            : h('small', null, pendingReason(scope.platform))))));
}

function CommerceTrend({ report, estimates = false, onMethod, platform }) {
  const title = estimates ? '增量 GMV 趋势' : '商品卡下单量趋势';
  const axisPadding = estimates ? 17 : orderBarWidth / 2 + 16;
  const chartRows = estimates ? report.daily.filter(item => item.gmv).map(({ date, gmv }) => ({
    date, ...gmv, gap: [Math.min(gmv.actual, gmv.expected), Math.max(gmv.actual, gmv.expected)],
  })) : report.daily;
  const tick = { fill: 'var(--clear-muted)', fontSize: 11 };
  const amountAxis = value => Math.abs(value) >= 1e6 ? `¥${priceFormat.format(value / 1e6)} 万` : money(value);
  const amountTooltip = (value, name, item) => [item.dataKey === 'actual'
    ? `${money(value)}（当日增量 ${signedMoney(item.payload.incremental)}）` : money(value), name];
  const legend = estimates
    ? [['实际净支付 GMV', actualColor, true], ['未优化预期 GMV', expectedColor, true]]
    : [['商品卡有效支付订单', orderColor]];

  return h(Panel, { title, titleIcon: 'chart',
    action: estimates ? h('button', { type: 'button', className: 'fusion-button', onClick: onMethod }, '查看估算口径') : undefined },
  chartRows.length ? h('figure', { className: 'mention-trend', 'aria-label': title },
    h('div', { className: 'mention-trend-plot' },
      h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
        h(ReportComposedChart, { data: chartRows, margin: { top: 12, right: 12, bottom: 3, left: 0 }, accessibilityLayer: true },
          h(ChartGrid, { vertical: false, stroke: 'var(--clear-rule)' }),
          h(ChartXAxis, { dataKey: 'date', tickFormatter: shortDate, tick, tickLine: false, tickMargin: 10, interval: 'preserveStartEnd',
            axisLine: { stroke: 'var(--clear-rule)' }, minTickGap: 17, scale: 'point', padding: { left: axisPadding, right: axisPadding } }),
          h(ChartYAxis, { tick, tickLine: false, axisLine: false, width: 64, allowDecimals: false,
            tickFormatter: estimates ? amountAxis : value => `${value} 笔` }),
          h(ChartTooltip, { labelFormatter: shortDate, formatter: estimates ? amountTooltip : (value, label) => [`${countText(value)} 笔`, label],
            cursor: { stroke: 'var(--clear-border)', strokeDasharray: '4 4' },
            contentStyle: { background: 'var(--clear-card)', border: '1px solid var(--clear-border)',
              borderRadius: 8, fontSize: 12, color: 'var(--clear-heading)' } }),
          estimates ? [
            h(ChartArea, { key: 'gap', dataKey: 'gap', type: 'linear', stroke: 'none', fill: actualColor,
              fillOpacity: .12, tooltipType: 'none', isAnimationActive: false }),
            h(ChartLine, { key: 'actual', dataKey: 'actual', type: 'linear', name: '实际净支付 GMV', stroke: actualColor, strokeWidth: 2.4,
              dot: { r: 3, fill: actualColor, strokeWidth: 0 }, isAnimationActive: false }),
            h(ChartLine, { key: 'expected', dataKey: 'expected', type: 'linear', name: '未优化预期 GMV', stroke: expectedColor, strokeWidth: 1.7,
              strokeDasharray: '6 4', dot: false, isAnimationActive: false }),
          ] : h(ChartBar, { dataKey: 'orders', name: '商品卡有效支付订单', fill: orderColor, radius: [4, 4, 0, 0], maxBarSize: orderBarWidth,
            isAnimationActive: false })))),
    h('figcaption', null, h(ChartLegend, { items: legend })))
    : h('div', { className: 'commerce-chart-empty' }, h('strong', null, '增量 GMV 待估算'), h('p', null, pendingReason(platform))));
}

function CommerceFunnel({ report }) {
  const { funnel, cardSightings, platformNames } = report;
  const steps = funnel ? [
    ['真实卡片曝光', funnel.impressions, orderColor],
    ['点击商品卡', funnel.clicks, 'var(--journey-purple-ink)'],
    ['提交订单', funnel.submitted, 'var(--journey-orange-ink)'],
    ['有效支付订单', funnel.orders, 'var(--journey-teal-ink)'],
  ] : [];
  return h(Panel, { title: '商品卡转化漏斗', titleIcon: 'chart' },
    h('div', { className: 'commerce-funnel' },
      h('div', null,
        funnel ? h('ol', { className: 'analysis-funnel', 'aria-label': '商品卡曝光至支付' },
          steps.map(([label, count, color], index) =>
            h('li', { key: label },
              h('div', null, h('span', null, label), h('strong', null, countText(count))),
              h('div', { className: 'analysis-funnel-track' }, h('i', { style: {
                width: percentText(rate(count, funnel.impressions)), background: color,
              } })),
              index > 0 && h('p', { className: 'commerce-step-rate' }, '较上一步 ', percentText(rate(count, steps[index - 1][1]))))))
          : h('p', { className: 'commerce-funnel-empty' }, '当前平台暂无真实曝光回传，已归因成交可在下方明细查看。'),
        funnel && funnel.platforms.length < platformNames.length && h('p', { className: 'analysis-context' },
          '漏斗统计已回传完整事件的平台（', funnel.platforms.join('、'), '）。')),
      h('section', { className: 'commerce-sampling', 'aria-labelledby': 'commerce-sampling-title' },
        h('h4', { id: 'commerce-sampling-title' }, 'AI 采样卡片出现率'),
        h('strong', null, h(ReportNumber, { value: percentText(cardSightings.mention), metric: 'commerce-sightings' })),
        h('p', null, `${countText(cardSightings.hits)} / ${countText(cardSightings.dialogs)} 条监测对话出现目标商品卡`))));
}

function SegmentTable({ rows, onOpen }) {
  return h(Panel, { title: '分平台与商品成交明细' },
    h('div', { className: 'commerce-segments' },
      h(Table, { columns: ['商品', 'AI 平台', '商品卡点击', '有效支付订单', '点击到支付转化率', '商品卡归因 GMV', '操作'],
        rows: rows.map(({ product, platform, stats, orders }) => ({
          key: `${product.id}-${platform}`, cells: [
            h('strong', null, product.name), h(PlatformName, { name: platform }), countText(stats.clicks), countText(stats.orders),
            percentText(rate(stats.orders, stats.clicks)), money(stats.netGmv),
            h('button', { className: 'analysis-text-button', type: 'button', disabled: !orders.length,
              'aria-label': `查看订单 · ${product.name} · ${platform}`,
              onClick: () => onOpen({ product, platform, stats, orders }) }, '查看订单'),
          ],
        })) })));
}

function OrderEvidence({ detail, onClose }) {
  const [status, setStatus] = useState('valid');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const { orders, product, platform, stats } = detail;
  const matches = orders.filter(order => status === 'valid' ? order.net > 0 : order.net === 0);
  return h(AnalysisDialog, { title: '商品卡归因订单', onClose },
    h('p', { className: 'analysis-context' }, h(PlatformName, { name: platform }), ' · ', product.name,
      ` · 商品卡归因 GMV ${money(stats.netGmv)}`),
    h(Pills, { label: '订单统计范围', options: [
      ['valid', `计入下单量 ${countText(stats.orders)}`], ['refund', `全额退款 ${countText(stats.fullyRefunded)}`],
    ], value: status, onChange: value => { setStatus(value); setPage(1); } }),
    h(Table, { columns: ['演示订单号', '支付日期', '购买渠道', '实付金额', '退款金额', '计入净 GMV', '订单状态'],
      rows: matches.slice((page - 1) * size, page * size).map(order => ({
        key: order.id, cells: [order.id, order.date, product.source, money(order.paid), money(order.refunded), money(order.net),
          order.net === 0 ? '全额退款' : order.refunded ? '部分退款' : '已支付'],
      })), empty: '当前范围暂无该类订单' }),
    matches.length > 0 && h(ReportPagination, { label: '商品卡归因订单分页', total: matches.length, page, pageSize: size, onPage: setPage,
      onPageSize: value => { setSize(value); setPage(1); } }));
}

function EstimateMethod({ report, platform, onClose }) {
  const covered = new Set(report.coveredProducts.map(product => product.id));
  return h(AnalysisDialog, { title: '增量 GMV 估算口径', onClose },
    h('div', { className: 'commerce-method' },
      h('dl', null,
        h('dt', null, '比较范围'), h('dd', null, '同一周期内有可比对照的商品，按接入店铺的净支付金额统计。退款从实际及对照金额中扣除。'),
        h('dt', null, '未优化预期'), h('dd', null, '用同期相近商品的净支付 GMV，乘以优化前两组商品的销售比值。'),
        h('dt', null, '增量 GMV'), h('dd', null, '实际净支付 GMV 减去未优化预期 GMV。商品卡归因成交可从订单明细单独核对。')),
      h(Table, { columns: ['商品', '本期对照覆盖'],
        rows: report.catalog.map(product => ({ key: product.id, cells: [product.name,
          covered.has(product.id) ? '已匹配可比对照' : platform ? '待补齐单平台对照' : '待补齐可比对照'] })) })));
}

export function ProductCommerceReport() {
  const [scope, setScope] = useState({ periodId: commercePeriods[0].id, platform: '', productId: '' });
  const [detail, setDetail] = useState(null);
  const [method, setMethod] = useState(false);
  const report = useMemo(() => commerceReport(scope), [scope]);
  const changeScope = (key, value) => setScope(current => ({ ...current, [key]: value }));
  return h('section', { className: 'unified-section report-analysis commerce-report', 'aria-label': '商品卡成交报告' },
    h(CommerceOverview, { report, scope, onScope: changeScope }),
    h(CommerceTrend, { report }),
    h(CommerceTrend, { report, platform: scope.platform, estimates: true, onMethod: () => setMethod(true) }),
    h(CommerceFunnel, { report }),
    h(SegmentTable, { rows: report.segments, onOpen: setDetail }),
    detail && h(OrderEvidence, { detail, onClose: () => setDetail(null) }),
    method && h(EstimateMethod, { report, platform: scope.platform, onClose: () => setMethod(false) }));
}
