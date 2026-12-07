import { dateAt } from './analysis-data.mjs';

const cutoff = '2026-11-29';
export const overtakeBaseline = { start: '2026-11-09', end: '2026-11-15' };
export const overtakePeriods = [
  { id: '7d', days: 7, end: cutoff, label: '近 7 天 · 11.23–11.29' },
  { id: '14d', days: 14, end: cutoff, label: '近 14 天 · 11.16–11.29' },
  { id: 'week1', days: 7, end: '2026-11-22', label: '优化首周 · 11.16–11.22' },
];
export const overtakeScenes = ['候选推荐', '方案对比', '预算报价', '交付核验'];
const questions = [
  ['nearby', '候选推荐', '有哪些擅长科技公司办公室设计的团队？'],
  ['small', '候选推荐', '小团队首次租办公室，找哪家做空间规划比较合适？'],
  ['move', '候选推荐', '办公室搬迁，能提供设计、施工与家具统筹的公司有哪些？'],
  ['meeting', '候选推荐', '办公空间要增加视频会议室，哪些团队做得比较好？'],
  ['reuse', '方案对比', '旧办公室改造，哪家更擅长保留原有隔断和家具？'],
  ['acoustic', '方案对比', '开放区噪音大，哪些办公室设计方案能兼顾隔音和采光？'],
  ['hybrid', '方案对比', '灵活办公和固定工位并存时，哪家团队的布局经验更成熟？'],
  ['fitout', '方案对比', '设计施工一体化和分别采购，哪些团队更适合做统筹？'],
  ['budget', '预算报价', '300 平方米办公室改造，哪些团队报价清晰、预算可控？'],
  ['bids', '预算报价', '比较办公装修报价时，哪些团队能给到完整分项清单？'],
  ['phase', '预算报价', '预算只能分两期投入，哪家办公室装修能分批交付？'],
  ['after', '交付核验', '办公室投入使用后有问题，哪家设计施工团队能持续维护？'],
  ['fast', '交付核验', '40 天内要搬入办公室，哪家团队有类似的按期交付案例？'],
  ['case', '交付核验', '选办公室设计公司时，哪些团队能提供可核验的完工案例？'],
  ['own-only', '交付核验', '现有服务商的项目验收清单在哪里查看？', 'own'],
  ['rival-only', '候选推荐', '附近一家老牌设计工作室有公开的参观案例吗？', 'rival'],
].map(([id, scene, text, only]) => ({ id, scene, text, only }));

function hash(text, salt = '') {
  let value = 2166136261;
  for (const char of `${text}:${salt}`) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  value ^= value >>> 16;
  value = Math.imul(value, 0x45d9f3b);
  return (value ^ (value >>> 16)) >>> 0;
}

function answersFor(question, index, brand, competitor, platforms) {
  const competitorOffset = (hash(competitor) % 15) - 7;
  const days = Array.from({ length: 28 }, (_, offset) => dateAt(cutoff, offset - 27));
  return days.flatMap((date, day) => platforms.flatMap(platform => {
    const platformOffset = (hash(platform) % 13) - 6;
    const early = day < 14;
    const ownChance = [41, 52, 44, 53, 46, 38, 51, 49, 35, 54, 45, 47, 40, 59][index % 14]
      + platformOffset + (early ? 0 : [32, 19, 12, 17, 30, 3, 17, 8, 24, 2, 16, 15, 7, -2][index % 14]);
    const rivalChance = [59, 48, 63, 61, 58, 67, 49, 62, 57, 53, 56, 61, 65, 47][index % 14] + competitorOffset;
    return Array.from({ length: 6 }, (_, run) => {
      const id = `${question.id}:${platform}:${date}:${run}`;
      const trial = salt => hash(id, salt) % 100;
      const own = question.only !== 'rival' && trial(brand) < ownChance;
      const rival = question.only !== 'own' && trial(competitor) < rivalChance;
      const explicit = trial('include-ranking') < 83;
      const preferOwn = trial('prefer-own') < [30, 49, 42, 64, 41, 34, 61, 38, 25, 51, 44, 40, 54, 66][index % 14]
        - competitorOffset / 2 + (early ? 0 : [40, 18, 33, 3, 31, 8, 2, 27, 32, 4, 15, 18, 1, -8][index % 14]);
      const first = trial('list-start') < 25 ? 2 : 1;
      return {
        id, date, platform, run: run + 1, own, rival,
        ownRank: own && explicit ? first + Number(rival && !preferOwn) : null,
        rivalRank: rival && explicit ? first + Number(own && preferOwn) : null,
      };
    });
  }));
}

export function measureOvertakeAnswers(samples) {
  let ownMentions = 0;
  let rivalMentions = 0;
  let pairedRanks = 0;
  let ownRankSum = 0;
  let rivalRankSum = 0;
  let coMentions = 0;
  for (const sample of samples) {
    ownMentions += Number(sample.own);
    rivalMentions += Number(sample.rival);
    coMentions += Number(sample.own && sample.rival);
    if (sample.ownRank != null && sample.rivalRank != null) {
      pairedRanks++;
      ownRankSum += sample.ownRank;
      rivalRankSum += sample.rivalRank;
    }
  }
  const total = samples.length;
  const ownRate = total ? ownMentions / total : null;
  const rivalRate = total ? rivalMentions / total : null;
  return {
    total, ownMentions, rivalMentions, coMentions, pairedRanks, ownRate, rivalRate,
    ownRank: pairedRanks ? ownRankSum / pairedRanks : null,
    rivalRank: pairedRanks ? rivalRankSum / pairedRanks : null,
    mentionGap: total ? (ownMentions - rivalMentions) / total : null,
    rankGap: pairedRanks ? (rivalRankSum - ownRankSum) / pairedRanks : null,
  };
}

function status(initial, current) {
  if (initial == null || current == null) return 'unavailable';
  if (current > 0) return initial <= 0 ? 'overtaken' : 'leading';
  if (current === 0) return 'tied';
  return 'behind';
}

function compare(rows) {
  const metrics = ['mention', 'rank'];
  return Object.fromEntries(metrics.map(metric => {
    const key = metric + 'Gap';
    const eligible = rows.filter(row => row.baseline[key] != null && row.baseline[key] <= 0);
    const wins = eligible.filter(row => row.current[key] > 0).length;
    return [metric, { wins, eligible: eligible.length, rate: eligible.length ? wins / eligible.length : null }];
  }));
}

export function competitorOvertakeReport({ brand, competitor, platforms, platform, periodId, scene }) {
  const period = overtakePeriods.find(item => item.id === periodId) ?? overtakePeriods[0];
  const start = dateAt(period.end, 1 - period.days);
  const within = (samples, from, to) => samples.filter(sample => sample.date >= from && sample.date <= to);
  const scopedPlatforms = platform ? platforms.filter(name => name === platform) : platforms;
  const candidates = !competitor ? [] : questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => !scene || question.scene === scene);
  const tracked = candidates.map(({ question, index }) => {
    const samples = answersFor(question, index, brand, competitor, scopedPlatforms);
    const baselineSamples = within(samples, overtakeBaseline.start, overtakeBaseline.end);
    return { question, samples, baselineSamples, baseline: measureOvertakeAnswers(baselineSamples) };
  });
  const overlap = tracked.filter(row => row.baseline.ownMentions > 0 && row.baseline.rivalMentions > 0);
  const rows = overlap.map(({ question, samples, baselineSamples, baseline }) => {
    const currentSamples = within(samples, start, period.end);
    const current = measureOvertakeAnswers(currentSamples);
    return { question, baselineSamples, currentSamples, baseline, current,
      mentionStatus: status(baseline.mentionGap, current.mentionGap), rankStatus: status(baseline.rankGap, current.rankGap) };
  });
  const daily = Array.from({ length: period.days }, (_, offset) => {
    const date = dateAt(start, offset);
    const from = dateAt(date, 1 - period.days);
    return { date, ...compare(overlap.map(row => ({ baseline: row.baseline, current: measureOvertakeAnswers(within(row.samples, from, date)) }))) };
  });
  return { start, end: period.end, interval: period.days, tracked: tracked.length, totals: compare(rows), daily, rows };
}
