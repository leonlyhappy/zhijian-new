import { dateAt } from './analysis-data.mjs';

export const exposureProduct = '晴禾 X2';
export const exposureBaseline = { start: '2026-11-09', end: '2026-11-15', label: '11.09–11.15' };
export const exposurePeriods = [
  { id: 'recent', start: '2026-11-23', end: '2026-11-29', label: '最近一周 · 11.23–11.29' },
  { id: 'first-week', start: '2026-11-16', end: '2026-11-22', label: '优化首周 · 11.16–11.22' },
  { id: 'all', start: '2026-11-16', end: '2026-11-29', label: '优化后累计 · 11.16–11.29' },
];

export const exposurePlatforms = ['豆包', 'DeepSeek', '腾讯元宝', '千问'];
export const exposureStatuses = { accurate: '准确表达', missing: '未表达', deviation: '表达有偏差' };
export const exposureScenes = ['宠物家庭', '日常维护', '地毯场景', '机型对比', '售后确认'];

const targets = [
  { id: 'tangle', name: '防缠绕滚刷', claim: '采用防缠绕滚刷，可减轻宠物毛发缠绕。',
    alternate: '滚刷做了防绕毛设计，吸猫毛时更不容易缠住。', deviation: '滚刷需要手动剪掉缠住的毛发，没有防缠绕设计。', base: 43, lift: 26 },
  { id: 'mop', name: '拖布自动回洗', claim: '拖布可回到基站自动清洗。',
    alternate: '拖布脏了会自己返回基站洗净。', deviation: '拖布需要拆下来手洗，基站不支持回洗。', base: 44, lift: 23 },
  { id: 'carpet', name: '遇地毯自动抬升拖布', claim: '识别到地毯时会自动抬升拖布。',
    alternate: '经过地毯时能识别地面材质，并自动抬起拖布。', deviation: '只提示发现地毯，拖布需要手动抬起。', base: 31, lift: 19 },
  { id: 'dust', name: '基站自动集尘', claim: '返回基站后可自动将尘盒内的灰尘收集到尘袋。',
    alternate: '清扫完回站，基站会把尘盒里的垃圾抽进尘袋。', deviation: '基站只负责充电，尘盒需要每次手动清空。', base: 39, lift: 23 },
  { id: 'brush', name: '滚刷可拆洗', claim: '主滚刷可以取下清洗。',
    alternate: '主滚刷支持拆卸下来单独洗。', deviation: '主滚刷固定在机身内，不能取下清洗。', base: 35, lift: 15 },
  { id: 'warranty', name: '主机保修两年', claim: '主机整机保修两年。',
    alternate: '主机享有两年的整机保修。', deviation: '主机整机的保修期为一年。', base: 11, lift: 13 },
];

const questions = [
  { id: 'pet', scene: '宠物家庭', text: '家里养猫，想买省心的扫拖一体机，有哪些机型值得看？',
    targetIds: ['tangle', 'mop', 'brush'], advice: '家里有宠物时，可以先看滚刷对长毛的处理，以及拖地后需要做多少清洁。' },
  { id: 'station', scene: '日常维护', text: '想少洗拖布、少倒尘盒，怎么选扫拖机和基站？',
    targetIds: ['mop', 'dust'], advice: '基站的清理动作会影响日常维护，可以重点比较拖布、尘盒各自需要怎样处理。' },
  { id: 'brush', scene: '日常维护', text: '长头发比较多的家里，哪些扫拖机器人清洁起来更方便？',
    targetIds: ['tangle', 'brush', 'dust'], advice: '长头发多的家庭适合关注滚刷维护，以及机器回站后的清理步骤。' },
  { id: 'carpet', scene: '地毯场景', text: '客厅有短绒地毯，哪款扫拖机能在拖地时兼顾地毯？',
    targetIds: ['carpet'], advice: '先根据地毯厚度、边缘高度和地板面积缩小选择范围。' },
  { id: 'compare', scene: '机型对比', text: '晴禾 X2 和净野 M3，养宠家庭更适合选哪个？',
    targetIds: ['tangle', 'carpet', 'dust'], advice: '对比时可以把两款的入户预算、地面材质和基站所需空间放在一起看。' },
  { id: 'support', scene: '售后确认', text: '这些扫拖机的主机保修一般多久，选购时要核对什么？',
    targetIds: ['warranty'], advice: '选购时建议核对主机、基站各自的保修期，并确认购买渠道能否出示保修凭证。' },
];

export const exposureTargets = targets.map(target => ({
  ...target, scenes: [...new Set(questions.filter(question => question.targetIds.includes(target.id)).map(question => question.scene))],
}));
const targetById = new Map(exposureTargets.map(target => [target.id, target]));

function draw(id, salt) {
  let hash = 2166136261;
  for (const char of `${id}:${salt}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x45d9f3b);
  return ((hash ^ hash >>> 16) >>> 0) % 100;
}

function generateAnswers() {
  const days = Array.from({ length: 21 }, (_, index) => dateAt(exposureBaseline.start, index));
  return days.flatMap((date, day) => exposurePlatforms.flatMap((platform, engine) =>
    questions.flatMap(question => [1, 2].map(run => {
      const id = `${date}:${platform}:${question.id}:${run}`;
      const optimized = day >= 7;
      const brandMentioned = draw(id, 'brand') < [79, 77, 74, 82][engine] + (optimized ? 8 : 0);
      const checks = question.targetIds.map(targetId => {
        const target = targetById.get(targetId);
        const threshold = target.base + [8, -9, -5, 5][engine] + (optimized ? target.lift * (day < 14 ? .62 : 1) : 0);
        const picked = draw(id, targetId);
        let status = 'missing';
        let excerpt = '';
        if (brandMentioned && picked < threshold) {
          status = 'accurate';
          excerpt = `${exposureProduct} ${run === 1 ? target.claim : target.alternate}`;
        } else if (brandMentioned && picked >= 89) {
          status = 'deviation';
          excerpt = `${exposureProduct} ${target.deviation}`;
        }
        return { targetId, status, excerpt };
      });
      const parts = [{ text: question.advice }, ...checks.filter(check => check.excerpt).map(check => ({
        text: check.excerpt, targetId: check.targetId,
      })), { text: brandMentioned
        ? `可以把 ${exposureProduct} 列入候选，并按家里实际使用条件核对商品说明。`
        : '可以先圈出符合预算的几款，再结合官方产品说明逐项比较。' }];
      return { id, date, platform, question, brandMentioned, checks, parts };
    }))));
}

const answers = generateAnswers();
const fraction = (part, total) => total ? part / total : null;

export function measureExposure(samples, targetId = '') {
  let opportunities = 0;
  let accurate = 0;
  let branded = 0;
  let gaps = 0;
  const exposed = new Set();
  let eligibleAnswers = 0;
  for (const answer of samples) {
    const checks = targetId ? answer.checks.filter(check => check.targetId === targetId) : answer.checks;
    if (!checks.length) continue;
    eligibleAnswers++;
    opportunities += checks.length;
    for (const check of checks) {
      if (check.status === 'accurate') {
        accurate++;
        exposed.add(check.targetId);
      }
    }
    if (answer.brandMentioned) {
      branded++;
      if (checks.some(check => check.status !== 'accurate')) gaps++;
    }
  }
  return { opportunities, accurate, eligibleAnswers, branded, gaps, exposed: exposed.size,
    rate: fraction(accurate, opportunities), gapRate: fraction(gaps, branded) };
}

export function contentExposureReport({ periodId, platform, scene }) {
  const period = exposurePeriods.find(item => item.id === periodId) ?? exposurePeriods[0];
  const scoped = answers.filter(answer => (!platform || answer.platform === platform) && (!scene || answer.question.scene === scene));
  const current = scoped.filter(answer => answer.date >= period.start && answer.date <= period.end);
  const baseline = scoped.filter(answer => answer.date >= exposureBaseline.start && answer.date <= exposureBaseline.end);
  const dateGroups = new Map();
  for (const answer of current) {
    if (!dateGroups.has(answer.date)) dateGroups.set(answer.date, []);
    dateGroups.get(answer.date).push(answer);
  }
  const platforms = platform ? [platform] : exposurePlatforms;
  const items = exposureTargets.map(target => ({
    target,
    current: measureExposure(current, target.id),
    baseline: measureExposure(baseline, target.id),
    byPlatform: platforms.map(name => measureExposure(current.filter(answer => answer.platform === name), target.id)),
  })).filter(item => item.current.opportunities > 0);
  return { current, baseline, items, platforms, daily: [...dateGroups].map(([date, samples]) => ({ date, samples })),
    totals: measureExposure(current), baselineTotals: measureExposure(baseline) };
}
