export const decisionPlatforms = ['豆包', 'DeepSeek', '腾讯元宝'];

export const decisionStages = [
  { name: '种草与候选', tone: 'blue', hint: '把选择缩小到几款候选机型' },
  { name: '需求验证', tone: 'teal', hint: '核实日常使用中的具体顾虑' },
  { name: '候选对比', tone: 'purple', hint: '按同一个条件比较具体机型' },
  { name: '购买决策', tone: 'orange', hint: '核对交易条件，决定是否下单' },
];

export const decisionScenarios = [
  {
    id: 'cats',
    label: '养猫家庭 · 2500 元',
    text: '我家养猫，预算 2500 元，扫拖一体机怎么挑？',
    models: ['晴禾 X2', '净野 M3'],
    discovery: [
      ['预算 2500 元，养猫家庭优先看哪几款？', '筛出预算内候选', 'hair'],
      ['哪些品牌有适合宠物家庭的机型？', '找宠物家庭适用品牌', 'carpet'],
      ['自清洁基站有必要吗？', '了解自清洁基站', 'maintenance'],
      ['选基础款还是带自动集尘的？', '筛选基础款和集尘款', 'clearance'],
      ['入门款里哪些型号口碑好？', '核对入门款口碑', 'threshold'],
    ],
  },
  {
    id: 'small-home',
    label: '小户型 · 2000 元',
    text: '小户型有低沙发和门槛，预算 2000 元，扫拖机器人怎么挑？',
    models: ['晴禾 S1', '净野 Mini'],
    discovery: [
      ['预算 2000 元，哪些机型能扫低沙发底？', '找能钻低沙发的机型', 'clearance'],
      ['小户型放不下大基站，哪些型号比较省地方？', '找体积小的基站', 'maintenance'],
      ['有高低差的房间，入门款能正常通行吗？', '找能跨门槛的机型', 'threshold'],
      ['小户型有一小块地毯，哪些机型适合？', '筛选地毯适用机型', 'carpet'],
      ['小户型入门款里哪些滚刷好打理？', '筛选容易拆洗的机型', 'hair'],
    ],
  },
  {
    id: 'carpet-home',
    label: '地毯家庭 · 3000 元',
    text: '客厅有短绒地毯，预算 3000 元，哪款扫拖一体机适合？',
    models: ['晴禾 C3', '净野 M3'],
    discovery: [
      ['3000 元内哪些扫拖机能自动识别地毯？', '筛选自动识别地毯的机型', 'carpet'],
      ['有地毯的家庭值得买带回洗基站的机型吗？', '了解回洗基站', 'maintenance'],
      ['铺了地毯之后，机身太高会进不去沙发底吗？', '对照机身高度', 'clearance'],
      ['地毯边缘有压条，哪些扫拖机能顺利上去？', '筛选越障机型', 'threshold'],
      ['挑吸地毯毛发的机型，先看吸力还是滚刷？', '了解滚刷和吸力', 'hair'],
    ],
  },
  {
    id: 'low-maintenance',
    label: '日常省维护 · 3500 元',
    text: '我想少洗拖布、少倒尘盒，预算 3500 元，扫拖机怎么选？',
    models: ['晴禾 X2 Pro', '净野 M5'],
    discovery: [
      ['3500 元内哪些基站能自动集尘和洗拖布？', '筛选省维护基站', 'maintenance'],
      ['带自动集尘的机型里，哪些滚刷也容易打理？', '筛选好打理的滚刷', 'hair'],
      ['自清洁款刷完地毯后能自动收起拖布吗？', '找地毯拖布抬升款', 'carpet'],
      ['带基站的扫拖机，机身还有足够空间钻沙发吗？', '筛选矮机身', 'clearance'],
      ['多房间使用，哪些省维护机型跨门槛更稳？', '筛选多房间通行机型', 'threshold'],
    ],
  },
  {
    id: 'room-thresholds',
    label: '多房间门槛 · 2800 元',
    text: '几个房间都有门槛，预算 2800 元，哪款扫拖一体机能整屋清扫？',
    models: ['晴禾 T2', '净野 M3'],
    discovery: [
      ['2800 元内哪些扫拖机有实测过门槛的口碑？', '找过门槛口碑好的候选', 'threshold'],
      ['能跨门槛的机型里，哪些也能进低沙发底？', '找兼顾低空间的机型', 'clearance'],
      ['过门槛以后，有哪些机型能在不同房间识别地毯？', '找分房间识别地毯的机型', 'carpet'],
      ['整屋清扫面积大，哪些机型尘盒更省心？', '筛选容量和集尘方案', 'maintenance'],
      ['多个房间地上都有头发，先挑哪种滚刷？', '筛选防缠绕滚刷', 'hair'],
    ],
  },
].map((scenario, index) => ({ ...scenario, top: index + 1, share: [30, 22, 17, 13, 9][index] }));

const needs = [
  { id: 'hair', text: '长期吸猫毛，滚刷容易缠住吗？', label: '验证是否防缠绕', compare: '哪款更防缠绕？' },
  { id: 'carpet', text: '用在短绒地毯上会把地毯拖湿吗？', label: '验证地毯避让', compare: '谁能更稳地识别和避让地毯？' },
  { id: 'clearance', text: '沙发底只有 9 厘米，能进去吗？', label: '核对低矮空间通行', compare: '哪款能完整扫到 9 厘米高的沙发底？' },
  { id: 'maintenance', text: '用完要怎么清理尘盒和拖布？', label: '核对日常维护', compare: '哪款每天需要手动清理的东西更少？' },
  { id: 'threshold', text: '过门槛会不会卡住？', label: '验证过门槛能力', compare: '哪款过门槛更稳？' },
];

const shareByRound = [
  [31, 23, 17, 12, 9],
  [32, 22, 17, 13, 8],
  [33, 21, 16, 13, 9],
  [34, 22, 15, 12, 10],
];

const metricBaselines = [
  [[68, 2.4], [55.2, 2.9], [41.6, 3.1], [37.5, 3.5], [28, 4.2]],
  [[56.7, 2.6], [36.4, 3.7], [31.8, 3.9], [48.3, 3.1], [27.8, 4.0]],
  [[43.3, 2.8], [38.5, 3.2], [30.4, 3.7], [35, 3.4], [24.2, 4.1]],
  [[51.2, 2.5], [32.6, 3.2], [40, 3.0], [29.4, 3.8], [26.7, 4.0]],
];

function prioritize(items, id) {
  return [items.find(item => item.id === id), ...items.filter(item => item.id !== id)];
}

function purchaseQuestions(model) {
  return [
    { id: 'price', text: `${model} 在哪买，到手价多少？`, label: '核对到手价' },
    { id: 'returns', text: '拆封试用后不满意能退吗？', label: '核对试用与退换' },
    { id: 'warranty', text: '主机和基站分别保修多久？', label: '核对保修时间' },
    { id: 'supplies', text: '滚刷、滤芯等耗材一年多少钱？', label: '估算年度耗材' },
    { id: 'delivery', text: '现在有现货吗，多久能送到？', label: '确认库存和配送' },
  ];
}

function compareQuestions(scenario, need) {
  const [model, alternative] = scenario.models;
  return [
    { id: 'primary', text: `${model} 和${alternative}，${need.compare}`, label: `比较 ${model} 与 ${alternative}`, purchase: 'price' },
    { id: 'brush', text: '两款的滚刷哪个更容易拆洗？', label: '对比滚刷拆洗', purchase: 'supplies' },
    { id: 'fit', text: need.id === 'carpet' ? '两款进低矮空间时，哪款更灵活？' : '哪款能兼顾地毯避让？',
      label: '对比环境适配', purchase: 'returns' },
    { id: 'station', text: '哪款的基站更省维护？', label: '对比基站维护', purchase: 'warranty' },
    { id: 'upgrade', text: '加价买升级款值不值？', label: '比较升级款性价比', purchase: 'delivery' },
  ];
}

function stageQuestions(scenario, parent, index) {
  const getQuestions = [
    () => scenario.discovery.map(([text, label, need], position) => ({ id: String(position), text, label, need })),
    () => prioritize(scenario.id === 'cats' ? needs : [
      { ...needs[0], text: '长头发卷进滚刷，拆出来麻烦吗？' }, ...needs.slice(1),
    ], parent.need),
    () => compareQuestions(scenario, parent),
    () => prioritize(purchaseQuestions(scenario.models[0]), parent.purchase),
  ];
  return getQuestions[index]().map((question, position) => ({
    ...question, round: index + 1, top: position + 1,
    share: shareByRound[index][position], baseline: metricBaselines[index][position],
  }));
}

export function buildDecisionChain(scenario, choices = []) {
  const rounds = [];
  const path = [scenario];

  for (const [index, stage] of decisionStages.entries()) {
    const parent = path.at(-1);
    const questions = stageQuestions(scenario, parent, index);
    rounds.push({ ...stage, questions });
    path.push(questions.find(question => question.id === choices[index]) ?? questions[0]);
  }
  return { rounds, path };
}

function addStats(first, second) {
  return {
    answers: first.answers + second.answers,
    mentions: first.mentions + second.mentions,
    ranked: first.ranked + second.ranked,
    rankSum: first.rankSum + second.rankSum,
  };
}

function summarize({ answers, mentions, ranked, rankSum }) {
  return { ...mentionStats({ answers, mentions }), averageRank: ranked ? rankSum / ranked : null };
}

function mentionStats({ answers, mentions }) {
  return { answers, mentions, mentionRate: answers ? mentions / answers : null };
}

const cohortDays = [7, 23, 30];
const monitoredDays = cohortDays.reduce((total, days) => total + days, 0);
const dayLength = 86_400_000;
const cutoff = Date.parse('2026-11-29');
const statGroups = ['first', 'followUp', 'last'];
const dateAtOffset = offset => new Date(cutoff - offset * dayLength).toISOString().slice(0, 10);
const offsetOf = date => Math.round((cutoff - Date.parse(date)) / dayLength);

export const latestDecisionRange = days => ({ start: dateAtOffset(days - 1), end: dateAtOffset(0) });
export const decisionDateBounds = latestDecisionRange(monitoredDays);

function rangeOffsets({ start, end }) {
  return [offsetOf(end), offsetOf(start) + 1];
}

function cohortVariation(scenario, question, path) {
  return path.slice(1, question.round ?? 0).reduce((sum, step) => sum + step.top - 1, 0) + (scenario.top - 1) * 2;
}

function cohortCoverage(question, path) {
  const followUpCoverage = [1, .48, .24, .12, .08];
  const initialCoverage = question.round === 4 ? .42 : 1;
  return path.slice(1, question.round ?? 0).reduce((coverage, step) =>
    coverage * followUpCoverage[step.top - 1], initialCoverage);
}

function scaleCohort(answers, mentions, rankSum, coverage) {
  const sampleSize = Math.max(1, Math.round(answers * coverage));
  const hits = Math.round(sampleSize * mentions / answers);
  return { answers: sampleSize, mentions: hits, ranked: hits, rankSum: mentions ? Math.round(rankSum / mentions * hits) : 0 };
}

function questionCohorts(question, variation, coverage, index) {
  const [mention, position] = question.baseline ?? [59.2, 2.1];
  const answers = question.round === 3 && question.top === 1 && !variation ? 40 : 36 + question.top + index + variation;
  const mentions = Math.round(answers * (mention - variation) / 100 + [4, 1, -4][index]);
  const rankSum = Math.round(mentions * (position + [-.52, -.02, .89][index]) + variation);
  const earlierAnswers = answers * 3 + index * 5;
  const earlierMentions = Math.round(earlierAnswers * (mention - variation - 3 + index * 2) / 100);
  const earlierRankSum = Math.round(earlierMentions * (position + .25 + index * .2));
  const previousAnswers = earlierAnswers + answers - 5;
  const previousMentions = Math.round(previousAnswers * (mention - variation - 5 + index * 2) / 100);
  const previousRankSum = Math.round(previousMentions * (position + .35 + index * .2));
  return [
    scaleCohort(answers, mentions, rankSum, coverage),
    scaleCohort(earlierAnswers, earlierMentions, earlierRankSum, coverage),
    scaleCohort(previousAnswers, previousMentions, previousRankSum, coverage),
  ];
}

// A question is counted once for each monitored conversation prefix and platform.
export function decisionMetrics(scenario, question, path, range, platform) {
  const [from, to] = rangeOffsets(range);
  const group = questionGroup(question);
  const rows = decisionPlatforms.flatMap((name, index) => {
    if (platform && name !== platform) return [];
    const samples = questionDays(scenario, question, path, group, index).slice(from, to);
    return [{ name, ...samples.reduce(addStats, emptyStats()) }];
  });
  const overall = rows.reduce(addStats, emptyStats());
  return { ...summarize(overall), platforms: rows.map(row => ({ name: row.name, ...summarize(row) })) };
}

function emptyStats() {
  return { answers: 0, mentions: 0, ranked: 0, rankSum: 0 };
}

function questionGroup(question) {
  return question.round ? (question.round === decisionStages.length ? 'last' : 'followUp') : 'first';
}

function distribute(total, weights) {
  if (!total) return weights.map(() => 0);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cumulativeWeight = 0;
  let assigned = 0;
  return weights.map(weight => {
    cumulativeWeight += weight;
    const next = Math.round(total * cumulativeWeight / totalWeight);
    const count = next - assigned;
    assigned = next;
    return count;
  });
}

function questionDays(scenario, question, path, group, platform, share = 1) {
  const variation = cohortVariation(scenario, question, path);
  const coverage = cohortCoverage(question, path);
  let offset = 0;
  return questionCohorts(question, variation, coverage, platform).flatMap((stats, cohort) => {
    const weights = Array.from({ length: cohortDays[cohort] }, (_, day) =>
      1 + .18 * Math.cos((offset + day + platform) * .9 + (scenario.top - 1) / 3));
    const hits = distribute(Math.round(stats.mentions * share), weights.map((weight, day) =>
      weight * (1 + .18 * Math.sin((offset + day) * .7 + (group === 'last' ? 2.2 : 0)))));
    const misses = distribute(Math.round((stats.answers - stats.mentions) * share), weights);
    const ranked = hits.reduce((sum, count) => sum + count, 0);
    const ranks = distribute(stats.ranked ? Math.round(stats.rankSum * ranked / stats.ranked) : 0, hits);
    offset += weights.length;
    return hits.map((mentions, day) => ({ mentions, answers: mentions + misses[day], ranked: mentions, rankSum: ranks[day] }));
  });
}

function overviewBuckets() {
  return Object.fromEntries(statGroups.map(key => [key, { answers: 0, mentions: 0 }]));
}

function overviewRates(buckets) {
  const all = statGroups.reduce((total, key) => ({
    answers: total.answers + buckets[key].answers, mentions: total.mentions + buckets[key].mentions,
  }), { answers: 0, mentions: 0 });
  return Object.fromEntries(Object.entries({ all, ...buckets }).map(([key, stats]) => [key, mentionStats(stats)]));
}

export function decisionOverview(scenario, { range, platform }) {
  const days = Array.from({ length: monitoredDays }, overviewBuckets);

  function collect(question, path, group, share = 1) {
    for (const [index, name] of decisionPlatforms.entries()) {
      if (platform && name !== platform) continue;
      const samples = questionDays(scenario, question, path, group, index, share);
      for (const [day, sample] of samples.entries()) {
        days[day][group].mentions += sample.mentions;
        days[day][group].answers += sample.answers;
      }
    }
  }

  function collectStage(path, index) {
    const questions = stageQuestions(scenario, path.at(-1), index);
    const tail = index === decisionStages.length - 1;
    const group = tail ? 'last' : 'followUp';
    for (const question of questions) {
      collect(question, path, group);
      if (!tail) collectStage([...path, question], index + 1);
    }
    // Low-frequency monitored answers contribute to the rollup outside the visible Top 5.
    const otherShare = 1 - questions.reduce((sum, question) => sum + question.share, 0) / 100;
    collect({ ...questions.at(-1), top: 6 }, path, group, otherShare);
  }

  collect(scenario, [], 'first');
  collectStage([scenario], 0);
  const [from, to] = rangeOffsets(range);
  const interval = to - from;
  const total = (start, end) => {
    const buckets = overviewBuckets();
    for (const day of days.slice(start, end)) {
      for (const key of statGroups) {
        buckets[key].answers += day[key].answers;
        buckets[key].mentions += day[key].mentions;
      }
    }
    return overviewRates(buckets);
  };
  const daily = days.slice(from, to).map((buckets, index) => ({
    date: dateAtOffset(from + index), ...overviewRates(buckets),
  })).reverse();
  const previous = to + interval <= monitoredDays ? total(to, to + interval) : null;
  return { current: total(from, to), previous, daily, interval };
}
