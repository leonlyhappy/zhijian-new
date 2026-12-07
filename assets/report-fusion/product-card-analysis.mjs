import { React, ReportPagination } from './release.mjs?v=20261207-source-tables';
import {
  AnalysisDialog, AnalysisMetrics, Panel, Pills, Select, Table, countText, percentText,
} from './report-controls.mjs?v=20261207-source-tables';
import {
  measureCards, platformLabel, productBrand, productBrands, productObservations, productPeriods,
  productPlatforms, productQuestions, productSources, products,
} from './analysis-data.mjs';

const { createElement: h, Fragment, useMemo, useState } = React;
const options = (items, all) => [['', all], ...items];
const nameOptions = items => items.map(item => [item, item]);
const rankText = value => value == null ? '—' : `第 ${value.toFixed(1)} 位`;
const priceText = price => `¥${countText(price)}`;

const metrics = [
  ['dialogs', '监测对话', countText, '成功获得 AI 回答的采样对话', 'purple'],
  ['hits', '提及商品卡对话', countText, '按出现目标商品卡的对话去重', 'teal'],
  ['mention', '商品卡提及率', percentText, '命中对话 / 全部监测对话', 'blue'],
  ['sov', '商品卡 SOV', percentText, '目标商品卡 / 全部出现的商品卡', 'purple'],
  ['top1', 'Top1 提及率', percentText, '首位命中的对话 / 全部监测对话', 'blue'],
  ['top3', 'Top3 提及率', percentText, '前三位命中的对话 / 全部监测对话', 'blue'],
  ['rank', '平均提及排名', rankText, '每条命中对话取首个命中卡片的排名', 'purple'],
  ['mount', '挂卡率', percentText, '命中商品卡的对话 / 正文提及目标商品的对话', 'orange'],
];
const matrixMetrics = [
  ['mention', '整体提及率'], ['top1', 'Top1 提及率'], ['top3', 'Top3 提及率'],
];
const countSources = (rows, target) => {
  const cards = rows.flatMap(row => row.cards).filter(item => target.has(item.id));
  return productSources.map(source => [source, cards.filter(item => item.source === source).length]).filter(([, count]) => count);
};

function ProductPlatformReport({ rows, platforms, target, onSource }) {
  const platformData = platforms.map(platform => {
    const subset = rows.filter(row => row.platform === platform);
    return { stats: measureCards(subset, target), sources: countSources(subset, target) };
  });
  return h(Panel, { title: '平台表现', note: '同一 AI 平台的网页端与移动端分别统计。点击来源查看相关商品卡。' },
    h(Table, { columns: ['指标', ...platforms.map(platformLabel)], rows: [
      ...metrics.map(([id, label, format]) => ({
        key: id, cells: [label, ...platformData.map(({ stats }) => format(stats[id]))],
      })),
      { key: 'sources', cells: ['商品卡来源', ...platformData.map(({ sources }, index) =>
        sources.length ? h('div', { className: 'analysis-source-chips' }, sources.map(([source, count]) =>
          h('button', { type: 'button', key: source, className: 'analysis-chip',
            onClick: () => onSource(source, platforms[index].id) }, `${source} ${count}`))) : '—')] },
    ] }));
}

function ProductHeatmap({ rows, questions, platforms, target, metric, onMetric, onDetail }) {
  const metricName = matrixMetrics.find(([key]) => key === metric)[1];
  return h(Panel, { title: '商品卡提及率热力图', titleIcon: 'chart', note: '比较问题与平台组合，点击有命中的单元格查看对话。色阶越深，命中率越高。',
    action: h(Pills, { label: '热力图指标', options: matrixMetrics, value: metric, onChange: onMetric }) },
    h('div', { className: 'analysis-heatmap' }, h(Table, { columns: ['AI 问题', ...platforms.map(platformLabel)],
      rows: questions.map(question => ({ key: question.id, cells: [
        h('span', { className: 'analysis-query' }, question.text),
        ...platforms.map(platform => {
          const subset = rows.filter(row => row.platform === platform && row.question === question);
          const value = measureCards(subset, target)[metric];
          if (!value) return h('span', { className: 'analysis-heat-cell', 'data-level': 0 }, percentText(value));
          return h('button', {
            type: 'button', className: 'analysis-heat-cell', 'data-level': value >= .65 ? 3 : value >= .35 ? 2 : 1,
            'aria-label': `${question.text} ${platformLabel(platform)} ${metricName} ${percentText(value)}，查看提及记录`,
            onClick: () => onDetail({ title: `${platformLabel(platform)} · ${metricName}`, rows: subset, target, metric, question }),
          }, percentText(value));
        }),
      ] })) })),
  );
}

function ProductRanking({ rows, focusProduct }) {
  const [group, setGroup] = useState('brand');
  const byProduct = group === 'product';
  const groups = byProduct
    ? products.map(item => ({ name: item.name, brand: item.brand, ids: [item.id] }))
    : productBrands.map(brand => ({ name: brand, brand, ids: products.filter(item => item.brand === brand).map(item => item.id) }));
  const ranked = groups.map(item => ({ ...item, stats: measureCards(rows, new Set(item.ids)) }))
    .filter(({ stats }) => stats.hits > 0).sort((a, b) => b.stats.hits - a.stats.hits || b.stats.ownCards - a.stats.ownCards);
  return h(Panel, { title: '提及率情况', note: '在当前统计周期、问题和平台范围内，对比本品牌和其他品牌的商品卡。',
    action: h(Pills, { label: '提及榜维度', options: [['brand', '品牌商品提及'], ['product', '商品提及']], value: group, onChange: setGroup }) },
    h(Table, { columns: ['序号', byProduct ? '商品名称' : '品牌', ...(byProduct ? ['品牌'] : []),
      '提及商品卡数量', '商品卡提及率', 'Top1 提及率', 'Top3 提及率', '平均提及排名'],
    rows: ranked.map(({ name, brand, stats, ids }, index) => ({ key: name, cells: [
      index + 1,
      byProduct ? h('button', { type: 'button', className: 'analysis-text-button', onClick: () => focusProduct(ids[0]) }, name)
        : h('strong', null, name),
      ...(byProduct ? [brand] : []), countText(stats.ownCards), percentText(stats.mention),
      percentText(stats.top1), percentText(stats.top3), rankText(stats.rank),
    ] })) }));
}

function exportProducts(items) {
  const fields = [['商品', '品牌', '价格', '来源', '提及平台', '提及 AI 问题', '提及对话数'],
    ...items.map(({ item, runs }) => [item.name, item.brand, item.price, item.source,
      [...new Set(runs.map(row => platformLabel(row.platform)))].join('、'),
      new Set(runs.map(row => row.question.id)).size, runs.length])];
  const csv = fields.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: 'AI商品卡分析-明细.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function ProductLedger({ rows, brand, setBrand, source, setSource, cardName, setCardName, onDetail }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(8);
  const update = (handler, value) => { handler(value); setPage(1); };
  const visible = products.filter(item => (!brand || item.brand === brand) && (!source || item.source === source)
    && (!cardName.trim() || item.name.toLowerCase().includes(cardName.trim().toLowerCase())))
    .map(item => ({ item, runs: rows.filter(row => row.cards.includes(item)) }))
    .filter(({ runs }) => runs.length).sort((a, b) => b.runs.length - a.runs.length);
  const totalPages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, totalPages);
  return h(Panel, { title: '提及商品卡列表', note: '展示当前统计周、问题与平台范围内出现的商品卡，以及采样时的模拟价格和来源。',
    action: h('button', { type: 'button', className: 'fusion-button', disabled: !visible.length,
      onClick: () => exportProducts(visible) }, '导出明细') },
    h('div', { className: 'analysis-filters' },
      h(Select, { label: '品牌', value: brand, options: options(nameOptions(productBrands), '全部品牌'),
        onChange: value => update(setBrand, value) }),
      h(Select, { label: '商品卡来源', value: source, options: options(nameOptions(productSources), '全部来源'),
        onChange: value => update(setSource, value) }),
      h('input', { type: 'search', className: 'unified-search', 'aria-label': '搜索商品名称', placeholder: '搜索商品名称',
        value: cardName, onChange: event => update(setCardName, event.target.value) })),
    h(Table, { columns: ['商品', '价格', '来源', '品牌', '提及平台', '提及 AI 问题', '提及对话数', '操作'],
      rows: visible.slice((current - 1) * size, current * size).map(({ item, runs }) => ({ key: item.id, cells: [
        h('strong', null, item.name), priceText(item.price), item.source, item.brand,
        [...new Set(runs.map(row => platformLabel(row.platform)))].join('、'),
        new Set(runs.map(row => row.question.id)).size, runs.length,
        h('button', { className: 'analysis-text-button', type: 'button',
          onClick: () => onDetail({ item, rows, target: new Set([item.id]), title: `${item.name} · 提及记录` }) }, '提及记录'),
      ] })) }),
    h(ReportPagination, { label: '提及商品卡列表分页', total: visible.length, page: current, pageSize: size,
      pageSizes: [8, 10, 20, 50], onPage: setPage, onPageSize: value => update(setSize, value) }),
  );
}

function ProductEvidence({ detail, onClose }) {
  const [tab, setTab] = useState(detail.item ? 'questions' : 'runs');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const { item, rows, title, target, metric, question } = detail;
  const maxRank = metric === 'top1' ? 1 : metric === 'top3' ? 3 : Infinity;
  const rank = row => row.cards.findIndex(card => target.has(card.id)) + 1;
  const matches = rows.filter(row => rank(row) && rank(row) <= maxRank);
  const average = matches.length ? matches.reduce((sum, row) => sum + rank(row), 0) / matches.length : null;
  const questionRows = productQuestions.flatMap(candidate => productPlatforms.flatMap(platform => {
    const result = measureCards(rows.filter(row => row.question === candidate && row.platform === platform), target);
    return result.hits ? [{ key: candidate.id + platform.id, cells: [candidate.text, platformLabel(platform), result.dialogs,
      result.hits, percentText(result.mention), rankText(result.rank)] }] : [];
  }));
  return h(AnalysisDialog, { title, onClose },
    h('p', { className: 'analysis-context' }, item
      ? `${item.brand} · ${item.source} · ${priceText(item.price)} · 演示商品`
      : question?.text),
    h('p', { className: 'analysis-context' }, `监测 ${rows.length} 次 · 命中 ${matches.length} 次 · 平均排名 ${rankText(average)}`),
    item && h(Pills, { label: '提及记录类型', options: [['questions', '提及 AI 问题'], ['runs', '提及对话记录']], value: tab, onChange: setTab }),
    tab === 'questions'
      ? h(Table, { columns: ['AI 问题', '对话平台', '对话次数', '提及商品卡对话数', '商品卡提及率', '平均提及排名'], rows: questionRows })
      : h(Fragment, null,
        h(Table, { columns: ['检测日期', 'AI 问题', '对话平台', '商品卡排名', '采样回答中的商品卡'],
          rows: matches.slice((page - 1) * size, page * size).map(row => ({ key: row.id, cells: [
            row.date, row.question.text, platformLabel(row.platform), `第 ${rank(row)} 位`,
            h('ol', { className: 'analysis-answer-cards' }, row.cards.map((card, index) =>
              h('li', { key: card.id, 'data-hit': target.has(card.id) || undefined }, `${index + 1}. ${card.name}`))),
          ] })) }),
        h(ReportPagination, { label: '提及对话记录分页', total: matches.length, page, pageSize: size,
          onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } })),
  );
}

const initialFilters = { period: productPeriods[0][0], question: '', platform: '', brand: productBrand, product: '' };

export function ProductCardAnalysis() {
  const [filter, setFilter] = useState(initialFilters);
  const [metric, setMetric] = useState('mention');
  const [ledgerBrand, setLedgerBrand] = useState('');
  const [source, setSource] = useState('');
  const [cardName, setCardName] = useState('');
  const [detail, setDetail] = useState(null);
  const observations = useMemo(() => productObservations(filter.period), [filter.period]);
  const questions = productQuestions.filter(item => !filter.question || item.id === filter.question);
  const platforms = productPlatforms.filter(item => !filter.platform || item.id === filter.platform);
  const rows = observations.filter(row => questions.includes(row.question) && platforms.includes(row.platform));
  const brandProducts = products.filter(item => !filter.brand || item.brand === filter.brand);
  const target = new Set(brandProducts.filter(item => !filter.product || item.id === filter.product).map(item => item.id));
  const stats = measureCards(rows, target);
  const change = (field, value) => setFilter(previous => ({ ...previous, [field]: value, ...(field === 'brand' ? { product: '' } : {}) }));
  const jumpToLedger = () => document.getElementById('product-card-ledger').scrollIntoView({ block: 'start' });
  const focusProduct = id => {
    setCardName(products.find(item => item.id === id).name);
    setLedgerBrand('');
    setSource('');
    jumpToLedger();
  };
  return h('section', { id: 'product-cards', className: 'unified-section report-analysis', 'aria-label': 'AI商品卡分析' },
    h(Panel, { title: '商品卡数据概览', titleIcon: null, note: '品类：电动升降桌 · 演示数据',
      action: h('button', { type: 'button', className: 'fusion-button', onClick: () => {
        setFilter(initialFilters); setMetric('mention'); setLedgerBrand(''); setSource(''); setCardName('');
      } }, '重置筛选') },
    h('div', { className: 'analysis-filters' },
      h(Select, { label: '统计周', value: filter.period, options: productPeriods, onChange: value => change('period', value) }),
      h(Select, { label: 'AI 问题', value: filter.question, options: options(productQuestions.map(item => [item.id, item.text]), '全部问题'),
        onChange: value => change('question', value) }),
      h(Select, { label: 'AI 平台', value: filter.platform, options: options(productPlatforms.map(item => [item.id, platformLabel(item)]), '全部平台'),
        onChange: value => change('platform', value) }),
      h(Select, { label: '监测品牌', value: filter.brand, options: options(nameOptions(productBrands), '全部品牌'),
        onChange: value => change('brand', value) }),
      h(Select, { label: '监测商品', value: filter.product, options: options(brandProducts.map(item => [item.id, item.name]), '全部商品'),
        onChange: value => change('product', value) })),
    h(AnalysisMetrics, { items: metrics.map(([key, label, format, note, tone]) => ({ label, value: format(stats[key]), note, tone })) })),
    h(ProductPlatformReport, { rows, platforms, target, onSource: (value, platform) => {
      change('platform', platform);
      setLedgerBrand(filter.brand);
      setCardName(products.find(item => item.id === filter.product)?.name || '');
      setSource(value);
      jumpToLedger();
    } }),
    h(ProductHeatmap, { rows, questions, platforms, target, metric, onMetric: setMetric, onDetail: setDetail }),
    h(ProductRanking, { rows, focusProduct }),
    h('div', { id: 'product-card-ledger' }, h(ProductLedger, {
      rows, brand: ledgerBrand, setBrand: setLedgerBrand, source, setSource, cardName, setCardName, onDetail: setDetail,
    })),
    detail && h(ProductEvidence, { key: detail.title, detail, onClose: () => setDetail(null) }),
  );
}
