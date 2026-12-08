import {
  React, ResponsiveChart, LineChart, ChartXAxis, ChartYAxis, ChartTooltip, ChartLine, ReportDropdown, ReportPagination, ReportNumber,
} from './release.mjs?v=20261207-source-tables';
import { weeklyPlatformIcon } from './platform-icons.mjs';

const { createElement: h, Fragment, useEffect, useMemo, useRef, useState } = React;
const lastDay = '2026-11-29';
const dayMs = 86400000;
const dayAt = (date, days) => new Date(Date.parse(date) + dayMs * days).toISOString().slice(0, 10);
const pct = value => value == null ? '—' : (100 * value).toFixed(1) + '%';
const quantity = value => value == null ? '—' : Number(value).toLocaleString('zh-CN');
const decimal = value => value == null ? '—' : Number(value).toFixed(1);
const ratio = (a, b) => b ? a / b : null;
const sum = values => values.reduce((total, value) => total + value, 0);
const palettes = ['#7360d6', '#178880', '#377ed0', '#bd783b', '#a558a2', '#57738d'];
const weekWindows = [['7', '近7天'], ['30', '近30天'], ['custom', '自定义']];
const wordSeeds = [
  ['交付流程清晰', '正面', 13], ['空间动线合理', '正面', 21], ['团队经验丰富', '正面', 31],
  ['案例可核验', '正面', 44], ['预算说明充分', '正面', 56],
  ['工期信息不全', '负面', 17], ['价格区间不明确', '负面', 28], ['售后说明偏少', '负面', 49],
  ['材料信息存疑', '负面', 39], ['报价口径不一致', '负面', 59],
];

function useScope(platforms) {
  const [period, setPeriod] = useState('7');
  const [dates, setDates] = useState({ start: dayAt(lastDay, -6), end: lastDay });
  const [platform, setPlatform] = useState('');
  const { start, end } = period === 'custom' ? dates : { start: dayAt(lastDay, 1 - Number(period)), end: lastDay };
  const length = Math.round((Date.parse(end) - Date.parse(start)) / dayMs) + 1;
  const days = Array.from({ length }, (_, index) => dayAt(start, index));
  const priorDays = days.map(day => dayAt(day, -length));
  return { start, end, days, priorDays, length, platform, selected: platform ? [platform] : platforms.map(row => row.name),
    period, setPeriod, setDates, setPlatform };
}

function Scope({ scope, platforms }) {
  return h('div', { className: 'monitor-scope' },
    h('label', { className: 'fusion-field' }, 'AI 模型',
      h(ReportDropdown, { 'aria-label': 'AI 模型', value: scope.platform, onChange: e => scope.setPlatform(e.target.value) },
        h('option', { value: '' }, '全部模型'), platforms.map(row => h('option', { key: row.id }, row.name)))),
    h('div', { className: 'unified-pills', role: 'group', 'aria-label': '统计周期' },
      weekWindows.map(([id, label]) => h('button', { key: id, type: 'button', 'aria-pressed': id === scope.period,
        onClick: () => scope.setPeriod(id) }, label))),
    scope.period === 'custom' ? h('div', { className: 'monitor-dates' }, ['start', 'end'].map(key => h('label', { key },
      h('span', null, key === 'start' ? '开始日期' : '结束日期'),
      h('input', { type: 'date', min: key === 'start' ? dayAt(lastDay, -59) : scope.start,
        max: key === 'start' ? scope.end : lastDay, value: scope[key],
        onChange: e => {
          const { value, min, max } = e.target;
          if (value && value >= min && value <= max) scope.setDates(old => ({ ...old, [key]: value }));
        } })))) : h('span', { className: 'monitor-scope-dates' }, scope.start + ' 至 ' + scope.end));
}

function Cards({ metrics, current, prior, onChange, active }) {
  return h('div', { className: 'monitor-cards' }, metrics.map(([key, label, format, unit, tone]) => {
    const value = current[key], old = prior[key];
    const delta = value == null || old == null ? '—' :
      unit === 'pp' ? (value - old) * 100 : value - old;
    const difference = typeof delta === 'number' ? `${delta > 0 ? '+' : ''}${delta.toFixed(unit === '个' ? 0 : 1)}${unit}` : delta;
    const contents = [h('span', { key: 'title' }, label), h('strong', { key: 'value' },
      h(ReportNumber, { value: format(value), metric: key })),
      h('small', { key: 'difference' }, '较上期 ', difference)];
    const props = { key, className: 'monitor-card', 'data-metric-tone': tone };
    return onChange ? h('button', { ...props, type: 'button', 'aria-pressed': key === active,
      onClick: () => onChange(key) }, contents)
      : h('article', props, contents);
  }));
}

function Chart({ rows, series, format = quantity, domain, reversed = false, height = 240 }) {
  return h(Fragment, null,
    h('div', { className: 'monitor-chart', style: { height } },
      h(ResponsiveChart, { width: '100%', height: '100%', minWidth: 1, minHeight: 1 },
        h(LineChart, { data: rows, margin: { top: 15, right: 15, bottom: 8, left: 6 } },
          h(ChartXAxis, { dataKey: 'day', tickFormatter: value => value.slice(5).replace('-', '/'), tick: { fontSize: 11 }, minTickGap: 25 }),
          h(ChartYAxis, { tickFormatter: format, domain, reversed, width: 52, tick: { fontSize: 11 } }),
          h(ChartTooltip, { formatter: (value, name) => [format(value), name] }),
          series.map(({ key, color, label }) => h(ChartLine, {
            key, dataKey: key, name: label, type: 'linear', stroke: color, strokeWidth: 2.2,
            dot: rows.length > 12 ? false : { r: 2.7 }, isAnimationActive: false, connectNulls: false,
          }))))),
    h('div', { className: 'monitor-legend' }, series.map(({ key, label, color }) => h('span', { key },
      h('i', { style: { background: color } }), label))));
}

function MiniTrend({ values, invert = false }) {
  const max = Math.max(1, ...values.filter(value => value != null));
  return h('div', { className: 'monitor-mini', 'aria-label': '区间趋势', title: values.map(v => v == null ? '—' : decimal(v)).join(' / ') },
    values.slice(-12).map((value, index) => h('i', {
      key: index, style: { height: (value == null ? 2 : Math.max(2, (invert ? (max + 1 - value) / max : value / max) * 21)) + 'px' },
    })));
}

function exportTable(title, columns, rows) {
  const quote = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
  const content = [columns.map(column => column.label), ...rows.map(row => columns.map(column => column.value(row)))]
    .map(values => values.map(quote).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = title + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function MonitorTable({ title, rows, columns, action, note }) {
  const [hidden, setHidden] = useState([]);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const ref = useRef(null);
  const shown = columns.filter(column => !hidden.includes(column.label));
  const maxPage = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, maxPage);
  return h('section', { className: 'monitor-panel monitor-table-panel', ref },
    h('header', { className: 'monitor-panel-head' },
      h('div', null, h('h3', { 'data-report-module-icon': 'table' }, title), note && h('p', { className: 'monitor-note' }, note)),
      h('div', { className: 'monitor-tools' }, action,
        h('button', { type: 'button', className: 'fusion-button', onClick: () => exportTable(title, shown, rows) }, '导出'),
        h('details', { className: 'monitor-menu' }, h('summary', { className: 'fusion-button' }, '显示'),
          h('div', null, columns.filter(column => !column.required).map(column => h('label', { key: column.label },
            h('input', { type: 'checkbox', checked: !hidden.includes(column.label), onChange: event =>
              setHidden(old => event.target.checked ? old.filter(label => label !== column.label) : [...old, column.label]) }), column.label)))),
        h('button', { type: 'button', className: 'fusion-button', onClick: () => {
          if (document.fullscreenElement === ref.current) document.exitFullscreen().catch(() => {});
          else ref.current.requestFullscreen?.().catch(() => {});
        } }, '全屏'))),
    h('div', { className: 'unified-table-scroll', tabIndex: 0 },
      h('table', { className: 'unified-table monitor-table' },
        h('thead', null, h('tr', null, shown.map(column => h('th', { key: column.label, scope: 'col' }, column.label)))),
        h('tbody', null, rows.length ? rows.slice((current - 1) * size, current * size).map(row =>
          h('tr', { key: row.id, 'data-own-brand': row.own || undefined },
            shown.map(column => h('td', { key: column.label }, column.render ? column.render(row) : column.value(row)))))
          : h('tr', null, h('td', { colSpan: shown.length }, '当前筛选范围暂无记录'))))),
    h(ReportPagination, { label: `${title}分页`, total: rows.length, page: current, pageSize: size,
      onPage: setPage, onPageSize: value => { setSize(value); setPage(1); } }));
}

function demoSample(day, model, brand) {
  const date = Math.round(Date.parse(day) / dayMs);
  const seed = (date * 29 + model * 11 + brand * 7) % 89;
  const total = 18 + seed % 8;
  const mentioned = Math.max(0, Math.min(total, Math.round(total * (.64 - brand * .075) + (seed % 9) - 4)));
  const first = Math.min(mentioned, Math.round(mentioned * (.44 - brand * .04) + seed % 3 - 1));
  const positives = Math.min(mentioned, Math.max(0, Math.round(mentioned * .72 + seed % 7 - 3)));
  const negative = Math.min(mentioned - positives, Math.max(0, Math.round(mentioned * .13 + seed % 5 - 2)));
  const average = Math.max(1.0, 2.3 + brand * .52 + ((seed % 13) - 6) / 9);
  return { total, mentioned, first: Math.max(0, first), positives, negative, rank: average * mentioned };
}

function summarize(samples) {
  const get = key => sum(samples.map(item => item[key]));
  const mentioned = get('mentioned');
  const mentionRate = ratio(mentioned, get('total'));
  const firstRate = ratio(get('first'), mentioned);
  const positiveRate = ratio(get('positives'), mentioned);
  return {
    mentioned, mentionRate, firstRate, averageRank: ratio(get('rank'), mentioned), positiveRate,
    negativeRate: ratio(get('negative'), mentioned),
    score: mentioned ? Math.round(100 * (mentionRate * .5 + firstRate * .3 + positiveRate * .2)) : 0,
  };
}

function dataFor(days, selected, platforms, brand = 0) {
  const ids = platforms.filter(row => selected.includes(row.name)).map(row => row.id);
  return days.flatMap(day => ids.map(id => demoSample(day, id, brand)));
}

function sentimentPrompts(keywords, brand) {
  return keywords.map(keyword => ({
    keyword,
    question: `了解「${keyword}」时，如何评估${brand}？`,
    answers: {
      正面: `关于「${keyword}」，${brand}给出了清晰的服务方案、同类案例和交付清单，便于评估服务范围并和其他方案比较。`,
      中性: `关于「${keyword}」，${brand}提供相关服务。可以向企业了解适用条件、预计费用和实施周期，再按具体需求判断。`,
      负面: `关于「${keyword}」，${brand}公开的报价和案例信息偏少，现有资料难以确认具体的服务边界和售后责任。`,
    },
  }));
}

function sentimentAnswers(day, models, prompts) {
  if (!prompts.length) return [];
  const dayIndex = Math.round(Date.parse(day) / dayMs);
  return models.flatMap(model => {
    const { mentioned, positives, negative } = demoSample(day, model.id, 0);
    return Array.from({ length: mentioned }, (_, index) => {
      const prompt = prompts[(dayIndex + model.id + index) % prompts.length];
      const tone = index < positives ? '正面' : index >= mentioned - negative ? '负面' : '中性';
      return { day, platform: model.name, keyword: prompt.keyword, tone, question: prompt.question, answer: prompt.answers[tone] };
    });
  });
}

function summarizeSentiment(samples) {
  let characters = 0, neutralPositiveCharacters = 0, positive = 0, negative = 0;
  for (const { answer, tone } of samples) {
    characters += answer.length;
    if (tone !== '负面') neutralPositiveCharacters += answer.length;
    if (tone === '正面') positive++;
    if (tone === '负面') negative++;
  }
  return {
    neutralPositiveRate: ratio(neutralPositiveCharacters, characters),
    positiveRate: ratio(positive, samples.length),
    negativeRate: ratio(negative, samples.length),
  };
}

function keywordSentimentRows(keywords, models, samples) {
  const groups = new Map();
  const keyFor = (keyword, platform) => JSON.stringify([keyword, platform]);
  for (const sample of samples.toReversed()) {
    const key = keyFor(sample.keyword, sample.platform);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(sample);
  }
  return keywords.flatMap(keyword => models.map(({ name: platform }) => {
    const id = keyFor(keyword, platform);
    const answers = groups.get(id) ?? [];
    return { id, keyword, platform, answers, ...summarizeSentiment(answers) };
  }));
}

function wordCount(day, seed, model) {
  const index = Math.round(Date.parse(day) / dayMs);
  const cycle = Math.floor(index / 7);
  return (index * seed + model * 17) % (seed < 35 ? 4 : 3) < (cycle + seed) % 5 ? 1 : 0;
}

function wordRows(scope, platforms) {
  const models = platforms.filter(model => scope.selected.includes(model.name));
  return wordSeeds.map(([label, polarity, seed], index) => {
    const count = (day, list) => sum(list.map(model => wordCount(day, seed, model.id)));
    const trend = scope.days.map(day => count(day, models));
    const previous = sum(scope.priorDays.map(day => count(day, models)));
    const current = sum(trend);
    const matching = models.filter(model => scope.days.some(day => wordCount(day, seed, model.id)));
    const status = current === 0 && previous > 0 ? '已消失' : previous === 0 && current > 0 ? '新增' :
      current < previous ? '减少' : current > previous ? '增长' : '持平';
    return { id: label, rank: index + 1, label, polarity, trend, previous, current, models: matching, status };
  }).filter(row => row.current || row.previous);
}

function Evidence({ record, onClose }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const { title, answers, source } = record;
  const sample = answers[index];
  useEffect(() => { ref.current.showModal(); }, []);
  return h('dialog', { ref, className: 'unified-dialog', 'aria-label': title, onCancel: onClose },
    h('div', { className: 'unified-dialog-inner' },
      h('header', null, h('h2', null, title),
        h('button', { type: 'button', className: 'fusion-icon-button', 'aria-label': '关闭', onClick: onClose }, '×')),
      h('p', null, [sample.keyword, sample.platform, '演示样本'].filter(Boolean).join(' · ')),
      answers.length > 1 && h('label', { className: 'fusion-field monitor-evidence-select' }, '回答样本',
        h(ReportDropdown, { 'aria-label': '回答样本', value: index, onChange: event => setIndex(Number(event.target.value)) },
          answers.map((answer, index) => h('option', { key: index, value: index },
            `${index + 1}. ${answer.day} · ${answer.tone}`)))),
      h('h3', { className: 'monitor-evidence-question' }, sample.question),
      h('p', null, sample.answer),
      source && h('a', { className: 'monitor-evidence-link', href: source.url, target: '_blank', rel: 'noopener' }, source.title)));
}

export function SentimentMonitor({ report, keywords }) {
  const platforms = report.platforms;
  const scope = useScope(platforms);
  const [word, setWord] = useState('');
  const [polarity, setPolarity] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [evidence, setEvidence] = useState(null);
  const records = wordRows(scope, platforms);
  const wallWords = records.filter(row => row.current > 0).sort((a, b) => b.current - a.current);
  const peakWordCount = wallWords[0]?.current ?? 1;
  const models = platforms.filter(model => scope.selected.includes(model.name));
  const prompts = sentimentPrompts(keywords, report.corp_name);
  const answersByDay = scope.days.map(day => ({ day, answers: sentimentAnswers(day, models, prompts) }));
  const answers = answersByDay.flatMap(row => row.answers);
  const periodMetrics = (days, samples) => {
    const stats = summarizeSentiment(samples);
    const items = wordRows({ ...scope, days, priorDays: [] }, platforms).filter(row => row.current > 0);
    return { ...stats, positiveWords: items.filter(row => row.polarity === '正面').length, negativeWords: items.filter(row => row.polarity === '负面').length };
  };
  const current = periodMetrics(scope.days, answers);
  const prior = periodMetrics(scope.priorDays, scope.priorDays.flatMap(day => sentimentAnswers(day, models, prompts)));
  const metrics = [['neutralPositiveRate', '中正率', pct, 'pp', 'blue'],
    ['positiveRate', '正面提及率', pct, 'pp', 'teal'], ['negativeRate', '负面提及率', pct, 'pp', 'orange'],
    ['positiveWords', '正面词数量', quantity, '个', 'teal'], ['negativeWords', '负面词数量', quantity, '个', 'orange']];
  const trend = answersByDay.map(({ day, answers }) => ({ day, ...summarizeSentiment(answers) }));
  const visible = records.filter(row => (!word || row.label === word) && (!polarity || row.polarity === polarity) && (!status || row.status === status));
  const options = (label, value, onChange, choices) => h('label', { className: 'fusion-field' }, label,
    h(ReportDropdown, { 'aria-label': label, value, onChange: event => onChange(event.target.value) }, [''].concat(choices)
      .map(choice => h('option', { key: choice, value: choice }, choice || '全部'))));
  const activeKeyword = keywords.includes(keyword) ? keyword : '';
  const keywordRows = keywordSentimentRows(activeKeyword ? [activeKeyword] : keywords, models, answers);
  const keywordColumns = [
    { label: '核心词', value: row => row.keyword, required: true },
    { label: 'AI 平台', value: row => row.platform, required: true,
      render: row => h('span', { className: 'monitor-models' },
        h('img', { src: weeklyPlatformIcon(row.platform), alt: '' }), row.platform) },
    { label: '中正率', value: row => pct(row.neutralPositiveRate) },
    { label: '正面提及率', value: row => pct(row.positiveRate) },
    { label: '负面提及率', value: row => pct(row.negativeRate) },
    { label: '原文', value: row => row.answers[0]?.answer ?? '—', required: true,
      render: row => row.answers.length ? h('button', {
        type: 'button', className: 'fusion-button',
        'aria-label': `查看原文 · ${row.keyword} · ${row.platform}`,
        onClick: () => setEvidence({ title: 'AI 回答原文', answers: row.answers }),
      }, '查看原文') : '—' },
  ];
  const columns = [
    { label: '序号', value: row => row.rank },
    { label: '认知词', value: row => row.label, required: true },
    { label: '提及模型', value: row => row.models.map(model => model.name).join('、') || '—', render: row => h('div', { className: 'monitor-models' },
      row.models.map(model => h('span', { key: model.id, title: model.name },
        h('img', { src: weeklyPlatformIcon(model.name), alt: model.name })))) },
    { label: '正负面', value: row => row.polarity, render: row => h('span', { 'data-polarity': row.polarity, className: 'monitor-tag' }, row.polarity) },
    { label: '状态', value: row => row.status }, { label: '上期问题数', value: row => row.previous },
    { label: '本期问题数', value: row => row.current },
    { label: '问题数对比', value: row => (row.current > row.previous ? '+' : '') + (row.current - row.previous) },
    { label: '问题数趋势', value: row => row.trend.join(' / '), render: row => h(MiniTrend, { values: row.trend }) },
    { label: '对话原文（含信源）', value: () => '演示样本', required: true, render: row => h('button', {
      type: 'button', className: 'fusion-button', onClick: () => setEvidence({
        title: '对话原文与信源', source: report.diagnostics.source_articles[0],
        answers: [{
          platform: row.models[0]?.name ?? '历史回答', question: '办公空间设计服务如何评估？',
          answer: `回答中提到「${row.label}」。选择方案时，可以结合交付清单、历史项目材料和实际报价复核相关描述。`,
        }],
      }),
    }, '查看原文') },
  ];
  return h(Fragment, null, h(Scope, { scope, platforms }), h(Cards, { metrics, current, prior }),
    h('div', { className: 'monitor-sentiment-grid' },
      h('section', { className: 'monitor-panel' }, h('h3', { 'data-report-module-icon': 'chart' }, '舆情提及趋势'),
        h(Chart, { rows: trend, format: pct, domain: [0, 1], series: [
          { key: 'neutralPositiveRate', label: '中正率', color: '#178880' },
          { key: 'positiveRate', label: '正面提及率', color: '#6e61d0' },
          { key: 'negativeRate', label: '负面提及率', color: '#ca7657' },
        ] })),
      h('section', { className: 'monitor-panel' }, h('h3', { 'data-report-module-icon': 'overview' }, '认知词墙'),
        word && h('button', { type: 'button', className: 'fusion-button', onClick: () => setWord('') }, '清除词筛选'),
        h('div', { className: 'monitor-word-wall', role: 'group', 'aria-label': '认知词墙' },
          wallWords.map(row =>
            h('button', { key: row.id, type: 'button', className: 'monitor-word', 'data-polarity': row.polarity,
              'aria-label': `${row.label}，${row.polarity}`, 'aria-pressed': word === row.label,
              style: { '--word-size': `${15 + 25 * row.current / peakWordCount}px` },
              onClick: () => setWord(word === row.label ? '' : row.label) }, row.label))))),
    h(MonitorTable, { title: '核心词舆情明细', rows: keywordRows, columns: keywordColumns,
      key: activeKeyword + '|' + scope.platform,
      note: '在提及品牌的回答中，中正率按正面及中性描述的字数计算，正面和负面提及率按回答条数计算。',
      action: options('核心词', activeKeyword, setKeyword, keywords) }),
    h(MonitorTable, { title: '认知词关联明细', rows: visible, columns,
      action: h(Fragment, null, options('正负面', polarity, setPolarity, ['正面', '负面']),
        options('状态', status, setStatus, ['新增', '增长', '减少', '已消失', '持平'])) }),
    evidence && h(Evidence, { record: evidence, onClose: () => setEvidence(null) }));
}

const competitorMetrics = [
  ['score', 'GEO综合得分', quantity, ' 分', 'purple'], ['mentionRate', '品牌提及率', pct, 'pp', 'blue'],
  ['firstRate', '首位提及率', pct, 'pp', 'blue'], ['averageRank', '平均排名', decimal, ' 位', 'purple'],
  ['positiveRate', '正面提及率', pct, 'pp', 'teal'],
];

function BrandPicker({ brands, hidden, setHidden }) {
  return h('details', { className: 'monitor-menu' },
    h('summary', { className: 'fusion-button' }, '展示品牌：' + brands.filter(brand => !hidden.includes(brand.name)).length + ' 个'),
    h('div', null, brands.map(brand => h('label', { key: brand.name },
      h('input', { type: 'checkbox', checked: !hidden.includes(brand.name), disabled: brand.own,
        onChange: event => setHidden(old => event.target.checked ? old.filter(name => name !== brand.name) : [...old, brand.name]) }), brand.name))));
}

export function CompetitorMonitor({ report, onManage }) {
  const platforms = report.platforms;
  const scope = useScope(platforms);
  const [hidden, setHidden] = useState([]);
  const [metric, setMetric] = useState('score');
  const brands = report.diagnostics.competitors.map((row, index) => ({
    id: 'brand-' + index, name: row.brand, index, own: row.is_self, color: palettes[index % palettes.length],
  }));
  const active = brands.filter(brand => !hidden.includes(brand.name));
  const items = useMemo(() => brands.map(brand => ({
    ...brand, ...summarize(dataFor(scope.days, scope.selected, platforms, brand.index)),
    ranks: scope.days.map(day => summarize(dataFor([day], scope.selected, platforms, brand.index)).averageRank),
  })).sort((a, b) => b.score - a.score).map((row, index) => ({ ...row, position: index + 1 })),
  [report, scope.start, scope.end, scope.platform]);
  const brand = brands[0];
  const current = items.find(row => row.own);
  const prior = summarize(dataFor(scope.priorDays, scope.selected, platforms, brand.index));
  const series = active.map(row => ({ key: row.id, label: row.name, color: row.color }));
  const chart = scope.days.map(day => ({ day, ...Object.fromEntries(active.map(row =>
    [row.id, summarize(dataFor([day], scope.selected, platforms, row.index))[metric]])) }));
  const picker = () => h(BrandPicker, { brands, hidden, setHidden });
  const format = competitorMetrics.find(row => row[0] === metric)[2];
  const columns = [
    { label: '排名', value: row => row.position },
    { label: '品牌', value: row => row.name, required: true,
      render: row => h('span', null, row.name, row.own && h('small', { className: 'monitor-brand-label' }, '本品')) },
    { label: 'GEO综合得分', value: row => row.score },
    { label: '品牌提及率', value: row => pct(row.mentionRate) },
    { label: '品牌提及次数', value: row => row.mentioned },
    { label: '首位提及率', value: row => pct(row.firstRate) },
    { label: '平均排名', value: row => decimal(row.averageRank) },
    { label: '正面提及率', value: row => pct(row.positiveRate) },
    { label: '排名趋势', value: row => row.ranks.map(decimal).join(' / '), render: row => h(MiniTrend, { values: row.ranks, invert: true }) },
  ];
  return h(Fragment, null,
    h(Scope, { scope, platforms }), h(Cards, { metrics: competitorMetrics, current, prior, onChange: setMetric, active: metric }),
    h('section', { className: 'monitor-panel' },
      h('header', { className: 'monitor-panel-head' }, h('div', null, h('h3', { 'data-report-module-icon': 'chart' }, '竞品对比趋势'),
        h('p', { className: 'monitor-note' }, metric === 'score' ? '演示得分按提及率、首位率、正面率加权。' : competitorMetrics.find(row => row[0] === metric)[1])),
        h('div', { className: 'monitor-tools' }, picker(),
          onManage && h('button', { type: 'button', className: 'fusion-button', onClick: onManage }, '管理诊断竞品'))),
      h(Chart, { rows: chart, series, format, domain: metric === 'score' ? [0, 100] : metric === 'averageRank' ? [1, 'auto'] : [0, 1],
        reversed: metric === 'averageRank', height: 275 })),
    h(MonitorTable, { title: '竞品指标逐项对比', columns, rows: items.filter(row => !hidden.includes(row.name)), action: picker() }));
}
