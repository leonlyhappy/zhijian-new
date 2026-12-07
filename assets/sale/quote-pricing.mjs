// Allowances and unit prices are for the local quote demo, per service period.
const maxWordCount = 999;
export const wordDifficulties = [
  { id: 'standard', label: '常规', price: 0 },
  { id: 'medium', label: '中等', price: 80 },
  { id: 'hard', label: '较难', price: 160 },
];
export const maxKeywordLength = 80;
const rankingTargetFees = { standard: 0, top3: 60, top1: 120, keep1: 90 };

const wordCount = (label, defaultValue) => (
  { id: 'words', label, unit: '个', min: 1, max: maxWordCount, default: defaultValue }
);
const options = (id, label, choices, when) => ({ id, label, choices, default: choices[0][0], when });
const complexity = label => options('complexity', label, [['standard', '标准复杂度'], ['complex', '复杂 · 待评估']]);
const termOverage = (allowance, unitPrice, noun = '优化词') => ({
  field: 'words', allowance, unitPrice, noun, unit: '个',
});
const advancedOnly = (_, tier) => tier === 'advanced';

const chapters = {
  journey: {
    fields: [wordCount('获客核心词', 3)],
    overages: [termOverage(8, 120, '获客核心词')],
    guidance: '核对获客词表、咨询入口、渠道归因和有效线索口径。',
  },
  mention: {
    fields: [
      wordCount('优化核心词', 3),
      options('target', '优化目标', [['standard', '常规优化'], ['rate', '提升提及率'], ['top3', '冲前三'], ['top1', '冲首位'], ['keep1', '守首位']]),
      { id: 'targetRate', label: '目标提及率', unit: '%', min: 1, max: 100, default: 30, when: values => values.target === 'rate' },
    ],
    overages: [termOverage(8, 200)],
    assessment: {
      key: 'difficulty', label: '目标难度', button: '评估目标难度', when: values => values.target !== 'standard',
      guidance: '用售前基线测算核对当前提及率、排名、目标平台和周期，再回填目标难度的增量费用。',
    },
  },
  sentiment: {
    fields: [wordCount('初估舆情优化词', 3)],
    overages: [termOverage(5, 160, '舆情优化词')],
    guidance: '先用售前 AI 诊断确认重点议题和实际优化词表，再确认对应档位的交付费用。',
  },
  'product-cards': {
    fields: [wordCount('商品卡优化词', 3)],
    overages: [termOverage(8, 150, '商品卡优化词')],
    guidance: '核对商品与优化词的对应范围，以及商品卡覆盖和归因口径。',
  },
  competitors: {
    fields: [
      { id: 'competitorCount', label: '对比竞品', unit: '家', min: 1, max: 99, default: 3 },
      { ...wordCount('竞品优化词', 3), when: advancedOnly },
    ],
    overages: [
      { field: 'competitorCount', allowance: 3, unitPrice: 200, noun: '对比竞品', unit: '家' },
      { ...termOverage(8, 160, '竞品优化词'), when: advancedOnly },
    ],
    guidance: '确认竞品名单。高阶版还需根据交集问题确认赶超目标和纳入优化的词。',
  },
  sources: {
    fields: [complexity('站点复杂度')],
    assessment: {
      key: 'complexity', label: '信源站点复杂度', button: '评估信源站点', when: values => values.complexity === 'complex',
      guidance: '核对信源站点数量、自有与第三方来源、URL 归并及引用追踪工作量，回填超出标准范围的费用。',
    },
    guidance: '核对自有与第三方信源范围、历史引用数据及追踪口径。',
  },
  creation: {
    fields: [
      options('library', '信源库', [['standard', '标准信源库'], ['custom', '定制信源库']]),
      options('content', '内容要求', [['standard', '通用内容'], ['specialist', '行业与专业内容'], ['verified', '专项资料核验']], values => values.library === 'custom'),
      options('timing', '交付时效', [['standard', '常规时效'], ['rush', '加急交付']]),
    ],
    assessment: {
      key: 'library', label: '信源库与时效', button: '评估信源库', when: values => values.library === 'custom' || values.timing === 'rush',
      guidance: '核对所需内容、信源授权、资料核验和可交付时间，回填定制或加急的增量费用。',
    },
    guidance: '确认交付范围与备料深度。标准信源库之外的定制或加急费用单列。',
  },
  website: {
    fields: [complexity('官网复杂度')],
    assessment: {
      key: 'complexity', label: '官网复杂度', button: '评估官网', when: values => values.complexity === 'complex',
      guidance: '用官网诊断核对域名、语言、页面模板、埋点与线索入口，回填超出标准范围的费用。',
    },
    guidance: '核对官网归因、页面和线索入口。复杂度增加的实施费用单列。',
  },
};

export function readPricingValue(field, value) {
  if (field.choices) return field.choices.some(([id]) => id === value) ? value : undefined;
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return undefined;
  const count = Number(value);
  return Number.isInteger(count) && count >= field.min && count <= field.max ? count : undefined;
}

export function createPricing(saved) {
  const pricing = {
    chapters: {},
    assessments: {},
    wordEstimates: {},
  };
  for (const [id, { fields }] of Object.entries(chapters)) {
    const values = {};
    for (const field of fields) {
      const value = readPricingValue(field, saved?.chapters?.[id]?.[field.id]);
      if (value !== undefined) values[field.id] = value;
    }
    if (Object.keys(values).length) pricing.chapters[id] = values;
  }
  for (const [id, entry] of Object.entries(saved?.assessments ?? {})) {
    if (typeof entry?.scope === 'string' && Number.isSafeInteger(entry.amount) && entry.amount >= 0) {
      pricing.assessments[id] = { scope: entry.scope, amount: entry.amount };
    }
  }
  for (const id of Object.keys(chapters)) {
    const entry = saved?.wordEstimates?.[id];
    if (typeof entry?.scope !== 'string' || !Array.isArray(entry.words)) continue;
    const words = entry.words.slice(0, maxWordCount).map(word => ({
      term: typeof word?.term === 'string' ? word.term.slice(0, maxKeywordLength).trim() : '',
      difficulty: wordDifficulties.find(level => level.id === word?.difficulty)?.id ?? 'standard',
    }));
    pricing.wordEstimates[id] = { scope: entry.scope, words };
  }
  // Keep the quantity of an already assessed chapter when opening a quote saved with shared defaults.
  const legacyProjectWords = readPricingValue({ min: 1, max: maxWordCount }, saved?.projectWords);
  if (legacyProjectWords !== undefined) {
    for (const [id, { fields }] of Object.entries(chapters)) {
      const assessed = pricing.wordEstimates[id] || Object.keys(pricing.assessments).some(key => key.startsWith(`${id}/`));
      if (assessed && fields.some(field => field.id === 'words') && pricing.chapters[id]?.words === undefined) {
        pricing.chapters[id] ??= {};
        pricing.chapters[id].words = id === 'sentiment' ? 5 : legacyProjectWords;
      }
    }
  }
  return pricing;
}

export function getPricingFields(id, tier, pricing) {
  const values = {};
  return chapters[id].fields.flatMap(field => {
    if (field.when && !field.when(values, tier)) return [];
    const value = pricing.chapters[id]?.[field.id] ?? field.default;
    values[field.id] = value;
    const display = field.choices
      ? field.choices.find(([key]) => key === value)[1]
      : field.unit === '%' ? `${value}%` : `${value} ${field.unit}`;
    return [{ ...field, value, display }];
  });
}

export function getWordQuoteConfig(id, tier, fields) {
  const words = fields.find(field => field.id === 'words');
  const limit = chapters[id].overages?.find(rule => rule.field === 'words');
  if (!words || !limit) return null;
  const target = fields.find(field => field.id === 'target');
  const targetRate = fields.find(field => field.id === 'targetRate');
  const targetFee = targetRate ? Math.ceil(targetRate.value / 10) * 15 : (rankingTargetFees[target?.value] ?? 0);
  return {
    count: words.value, allowance: limit.allowance, unitPrice: limit.unitPrice, targetFee,
    targetLabel: [target?.display, targetRate?.display].filter(Boolean).join(' '),
    scope: JSON.stringify([tier, words.value, target?.value, targetRate?.value]),
  };
}

export function wordDifficultyFee(config, difficulty) {
  return config.targetFee + wordDifficulties.find(level => level.id === difficulty).price;
}

export function calculateWordEstimate(config, words) {
  const unique = new Set();
  let filled = 0;
  let difficultyFee = 0;
  for (const { term, difficulty } of words) {
    const normalized = term.trim().normalize('NFKC').replace(/\s+/g, ' ').toLowerCase();
    if (normalized) {
      filled += 1;
      unique.add(normalized);
    }
    difficultyFee += wordDifficultyFee(config, difficulty);
  }
  const overageFee = Math.max(0, config.count - config.allowance) * config.unitPrice;
  return {
    filled, duplicate: filled !== unique.size,
    complete: unique.size === config.count && words.length === config.count,
    overageFee, difficultyFee, total: overageFee + difficultyFee,
  };
}

export function getChapterPricing(chapter, tier, pricing) {
  const { id, title } = chapter;
  const { assessment, guidance, overages = [] } = chapters[id];
  const fields = getPricingFields(id, tier, pricing);
  const values = Object.fromEntries(fields.map(({ id, value }) => [id, value]));

  function estimatedLine(key, label, button, instructions, scopeTier, scopeFields = fields) {
    const lineId = `${id}/${key}`;
    const scope = JSON.stringify([scopeTier, scopeFields.map(field => [field.id, field.value])]);
    const saved = pricing.assessments[lineId];
    return {
      id, label: `${title} · ${label}`, price: saved?.scope === scope ? saved.amount : null, kind: key,
      assessment: { id: lineId, scope, label, title: `${title} · ${label}`, button, instructions, fields: scopeFields },
    };
  }

  const baseFee = !chapter.included && chapter.basic.price === null
    ? estimatedLine('base', '基础费用', '评估基础费用', `${guidance} 回填基础交付费用，超额费用由系统单列。`, 'basic', getPricingFields(id, 'basic', pricing))
    : null;
  const upgradeFee = tier === 'advanced' && chapter.advanced.price === null
    ? estimatedLine('upgrade', '高阶升级', '评估升级差价', `${guidance} 回填相对基础版的升级差价，超额费用由系统单列。`, tier)
    : null;
  const limits = overages.filter(rule => !rule.when || rule.when(values, tier)).map(rule => ({
    ...rule, excess: Math.max(0, values[rule.field] - rule.allowance),
  }));
  const wordConfig = getWordQuoteConfig(id, tier, fields);
  const savedWords = pricing.wordEstimates[id];
  const currentWords = wordConfig && savedWords?.scope === wordConfig.scope ? calculateWordEstimate(wordConfig, savedWords.words) : null;
  const wordEstimate = currentWords?.complete ? currentWords : null;
  const adjustments = limits.filter(rule => rule.excess > 0 && (rule.field !== 'words' || !wordEstimate)).map(rule => ({
    id, kind: 'overage',
    label: `${title} · 超出 ${rule.excess} ${rule.unit}${rule.noun}`,
    price: rule.excess * rule.unitPrice,
    extra: true,
  }));
  if (wordEstimate) {
    adjustments.push({ id, kind: 'words', label: `${title} · ${wordConfig.count} 个词估价`, price: wordEstimate.total, extra: true });
  } else if (wordConfig && (savedWords || assessment?.when(values))) {
    const legacy = !savedWords && assessment?.when(values) &&
      estimatedLine(assessment.key, assessment.label, assessment.button, assessment.guidance, tier);
    if (legacy && legacy.price !== null) adjustments.push({ ...legacy, kind: 'assessment', extra: true });
    else adjustments.push({ id, kind: 'words', label: `${title} · 关键词难度`, price: null, wordAssessment: true });
  } else if (assessment?.when(values)) {
    adjustments.push({ ...estimatedLine(assessment.key, assessment.label, assessment.button, assessment.guidance, tier), kind: 'assessment', extra: true });
  }
  return { fields, limits, baseFee, upgradeFee, adjustments, wordConfig, wordEstimate };
}
