import { dateAt, websiteDomain, websitePlatforms } from './analysis-data.mjs';

const cutoff = '2026-11-29';
export const ownedSourcePlatforms = websitePlatforms;
export const ownedSourcePeriods = [
  { id: '7d', days: 7, end: cutoff, label: '近 7 天 · 11.23–11.29' },
  { id: '14d', days: 14, end: cutoff, label: '近 14 天 · 11.16–11.29' },
  { id: 'previous', days: 7, end: '2026-11-22', label: '上一周 · 11.16–11.22' },
];
export const ownedSites = [
  { id: 'website', label: '企业官网', host: websiteDomain },
  { id: 'help', label: '企业帮助中心', host: 'help.' + websiteDomain },
  { id: 'case', label: '企业案例站', host: 'cases.' + websiteDomain },
];
const pages = [
  ['website', '/products/desks/e2', 'E2 双电机升降桌规格与配置'],
  ['website', '/guides/desk-selection', '电动升降桌选购指南'],
  ['website', '/services/team-purchase', '团队采购与安装服务'],
  ['website', '/about', '云栖办公品牌与服务介绍'],
  ['help', '/support/warranty', '保修期限与售后服务范围'],
  ['help', '/desk/height-settings', '升降桌高度设定与使用说明'],
  ['help', '/desk/assembly', '升降桌自助安装手册'],
  ['case', '/cases/small-office', '小型科技团队的工位配置案例'],
  ['case', '/cases/hybrid-office', '混合办公项目的空间配置案例'],
].map(([siteId, path, title]) => {
  const site = ownedSites.find(item => item.id === siteId);
  return { url: `https://${site.host}${path}`, title, site };
});
const externalPages = [
  ['office-guide.example', '/desk/comparison', '升降桌选购与对比'],
  ['furniture-review.example', '/desk/power', '单双电机升降桌实测'],
  ['workspace-media.example', '/layout/team', '团队工位配置指南'],
  ['office-guide.example', '/desk/service', '办公家具售后常见问题'],
  ['workspace-media.example', '/workplace/remote', '远程办公配置清单'],
  ['design-journal.example', '/workspace/cases', '办公空间改造案例'],
].map(([host, path, title]) => ({ url: `https://${host}${path}`, title, site: null }));
const pageIndex = new Map([...pages, ...externalPages].map(page => [page.url, page]));
const questions = [
  ['buy', '产品选购', '家用电动升降桌该怎么选，哪几个配置最值得看？', [0, 1, 5], 39, 25],
  ['motor', '产品选购', '单双电机升降桌有什么区别，有哪些双电机型号值得看？', [0, 1], 30, 22],
  ['budget', '产品选购', '预算 1500 元以内，适合长时间居家办公的升降桌有哪些？', [], 0, 0],
  ['bulk', '企业采购', '团队要批量采购升降桌，哪些服务商可以上门安装？', [2, 3, 6], 42, 20],
  ['space', '企业采购', '30 人左右的办公室怎样配置工位，有没有参考案例？', [7, 8, 2], 33, 17],
  ['delivery', '企业采购', '办公家具跨城市交付，采购方应提前核对哪些条件？', [], 0, 0],
  ['policy', '使用与售后', '云栖办公的升降桌保修多久，申请售后需要准备什么？', [4, 3], 43, 27],
  ['height', '使用与售后', '升降桌的常用高度如何设置和保存？', [5, 6], 29, 19],
  ['installation', '使用与售后', '第一次安装升降桌，有哪些步骤和安全要求？', [6, 5], 23, 14],
  ['maintenance', '使用与售后', '升降桌使用几年后怎么更换零件，有哪些官方配件？', [], 0, 0],
].map(([id, scene, text, relevant, base, gain]) => ({ id, scene, text, relevant, base, gain }));
export const ownedSourceScenes = [...new Set(questions.map(question => question.scene))];

function roll(id, salt) {
  let value = 2166136261;
  for (const char of `${id}/${salt}`) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) % 100;
}

function distinctCitations(urls) {
  const refs = new Map();
  for (const raw of urls) {
    const url = new URL(raw);
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (key.toLowerCase().startsWith('utm_')) url.searchParams.delete(key);
    }
    const normalized = url.href;
    const page = pageIndex.get(normalized);
    if (page) refs.set(normalized, page);
  }
  return [...refs.values()];
}

const answerFixtures = Array.from({ length: 28 }, (_, day) => dateAt(cutoff, day - 27))
  .flatMap((date, day) => ownedSourcePlatforms.flatMap((platform, engine) =>
    questions.flatMap((question, questionIndex) => [1, 2].map(run => {
      const id = `${date}:${platform}:${question.id}:${run}`;
      const urls = [];
      const weekFactor = day >= 21 ? 1 : day >= 14 ? .64 : day >= 7 ? .2 : 0;
      const probability = question.base + question.gain * weekFactor + [6, -4, 3, -5, 4, -3, 1][engine];
      if (question.relevant.length && roll(id, 1) < probability) {
        const p = pages[question.relevant[roll(id, 2) % question.relevant.length]];
        urls.push(p.url);
        if (roll(id, 3) < 24) urls.push(p.url + '?utm_source=answer#details');
        if (roll(id, 4) < 25) urls.push(pages[question.relevant[(roll(id, 2) + 1) % question.relevant.length]].url);
      }
      if (roll(id, 5) < 76) {
        urls.push(externalPages[(questionIndex + roll(id, 6)) % externalPages.length].url);
        if (roll(id, 7) < 40) urls.push(externalPages[(questionIndex + 1 + roll(id, 6)) % externalPages.length].url);
      }
      return { id, date, platform, question, run, citations: distinctCitations(urls) };
    }))));

function ratio(part, total) {
  return total ? part / total : null;
}

export function summarizeSourceAnswers(answers) {
  let citedAnswers = 0;
  let ownedAnswers = 0;
  let citations = 0;
  let ownedCitations = 0;
  const ownedUrls = new Set();
  const covered = new Set();
  const monitored = new Set();
  for (const answer of answers) {
    const own = answer.citations.filter(page => page.site);
    monitored.add(answer.question.id);
    citations += answer.citations.length;
    citedAnswers += Number(answer.citations.length > 0);
    if (own.length) {
      ownedAnswers++;
      ownedCitations += own.length;
      covered.add(answer.question.id);
      own.forEach(page => ownedUrls.add(page.url));
    }
  }
  return {
    answers: answers.length, citedAnswers, ownedAnswers, citations, ownedCitations, ownedUrls: ownedUrls.size,
    covered: covered.size, monitored: monitored.size,
    ownedRate: ratio(ownedAnswers, answers.length), ownedShare: ratio(ownedCitations, citations),
  };
}

function groupReferences(answers, match) {
  const rows = answers.filter(answer => answer.citations.some(match));
  const matchingPages = rows.flatMap(answer => answer.citations.filter(match));
  return { rows, answers: rows.length, references: matchingPages.length,
    urls: new Set(matchingPages.map(page => page.url)).size, questions: new Set(rows.map(answer => answer.question.id)).size };
}

export function ownedSourceReport({ periodId, platform, scene }) {
  const period = ownedSourcePeriods.find(item => item.id === periodId) ?? ownedSourcePeriods[0];
  const start = dateAt(period.end, 1 - period.days);
  const previousStart = dateAt(start, -period.days);
  const previousEnd = dateAt(start, -1);
  const scope = answerFixtures.filter(answer => (!platform || answer.platform === platform) && (!scene || answer.question.scene === scene));
  const range = (from, to) => scope.filter(answer => answer.date >= from && answer.date <= to);
  const current = range(start, period.end);
  const previous = range(previousStart, previousEnd);
  const currentStats = summarizeSourceAnswers(current);
  const previousStats = summarizeSourceAnswers(previous);
  const daily = Array.from({ length: period.days }, (_, offset) => {
    const date = dateAt(start, offset);
    return { date, ...summarizeSourceAnswers(current.filter(answer => answer.date === date)) };
  });
  const siteRows = ownedSites.map(site => ({
    site, current: groupReferences(current, page => page.site === site), previous: groupReferences(previous, page => page.site === site),
  })).sort((a, b) => b.current.references - a.current.references);
  const pageRows = pages.map(page => ({
    page, current: groupReferences(current, cited => cited === page), previous: groupReferences(previous, cited => cited === page),
  })).filter(row => row.current.references || row.previous.references).sort((a, b) => b.current.references - a.current.references);
  const questionRows = questions.filter(question => !scene || question.scene === scene).map(question => {
    const rows = current.filter(answer => answer.question === question);
    const stats = summarizeSourceAnswers(rows);
    const thirdOnly = stats.citedAnswers - stats.ownedAnswers;
    return { question, rows, stats, thirdOnly };
  }).sort((a, b) => Number(a.stats.ownedAnswers > 0) - Number(b.stats.ownedAnswers > 0)
    || b.thirdOnly - a.thirdOnly);
  return { start, end: period.end, previousStart, previousEnd, interval: period.days, currentStats, previousStats,
    daily, siteRows, pageRows, questionRows };
}
