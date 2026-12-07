import { dateAt, websiteDomain, websiteObservations, websitePages, websitePlatforms } from './analysis-data.mjs';

const cutoff = '2026-11-29';
const sampleStart = dateAt(cutoff, -27);
export const growthPeriods = [
  { id: '7d', days: 7, end: cutoff, label: '近 7 天 · 11.23–11.29' },
  { id: '14d', days: 14, end: cutoff, label: '近 14 天 · 11.16–11.29' },
  { id: 'previous', days: 7, end: dateAt(cutoff, -7), label: '上一周 · 11.16–11.22' },
];
export { websiteDomain, websitePlatforms };
export const initialWebsiteGoals = { citationRate: .55, pv: 940, leads: 75 };

function numberFor(id, salt) {
  let value = 2166136261;
  for (const char of `${id}/${salt}`) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) % 100;
}

const answers = websiteObservations({ start: sampleStart, end: cutoff }).map((row, index) => {
  const id = `AI-${index + 1}`;
  const isRecent = row.date >= '2026-11-23';
  const isCitation = row.page && numberFor(id, 'citation') < (isRecent ? 95 : 80);
  const citedPage = isCitation ? websitePages.find(page => page.id === row.page) : null;
  return { id, date: row.date, platform: row.platform, query: row.query, citedPage };
});

function siteSessions() {
  const leadTypes = ['官网表单', '预约咨询', '有效来电'];
  const landingIds = ['home', 'product', 'guide', 'support', 'contact'];
  return Array.from({ length: 28 }, (_, day) => dateAt(sampleStart, day)).flatMap((date, day) =>
    websitePlatforms.flatMap((platform, engine) => {
      const count = 3 + (engine % 4) + numberFor(date + platform, 'traffic') % 7 + (day >= 21 ? 2 : 0);
      return Array.from({ length: count }, (_, index) => {
        const id = `V-${date.replaceAll('-', '')}-${engine + 1}-${String(index + 1).padStart(2, '0')}`;
        const draw = salt => numberFor(id, salt);
        const landing = landingIds[draw('landing') % landingIds.length];
        const depth = 1 + draw('pages') % 3 + Number(landing === 'guide');
        const views = [landing, ...Array.from({ length: depth - 1 }, (_, step) => landingIds[draw('step' + step) % landingIds.length])];
        const leadChance = { home: 7, product: 19, guide: 4, support: 2, contact: 29 }[landing] + (day >= 21 ? 3 : 0);
        const lead = draw('lead') < leadChance ? { id: id.replace('V-', 'L-'), channel: leadTypes[draw('channel') % leadTypes.length] } : null;
        return { id, date, platform, landing, views, lead, attribution: draw('source') < 62 ? '来源参数' : '可识别引荐域' };
      });
    }));
}

const sessions = siteSessions();
const ratio = (part, total) => total ? part / total : null;

export function measureWebsiteGrowth(sampleAnswers, sampleSessions) {
  const cited = sampleAnswers.filter(answer => answer.citedPage);
  const pv = sampleSessions.reduce((sum, session) => sum + session.views.length, 0);
  const leadSessions = sampleSessions.filter(session => session.lead);
  const leads = new Set(leadSessions.map(session => session.lead.id)).size;
  return {
    answers: sampleAnswers.length, citedAnswers: cited.length, citationRate: ratio(cited.length, sampleAnswers.length),
    citedPages: new Set(cited.map(answer => answer.citedPage.id)).size,
    citedQueries: new Set(cited.map(answer => answer.query.id)).size,
    queries: new Set(sampleAnswers.map(answer => answer.query.id)).size,
    pv, sessions: sampleSessions.length, leads, leadRate: ratio(leadSessions.length, sampleSessions.length),
  };
}

export function websiteGrowthReport({ periodId, platform }) {
  const period = growthPeriods.find(item => item.id === periodId) ?? growthPeriods[0];
  const start = dateAt(period.end, 1 - period.days);
  const priorStart = dateAt(start, -period.days);
  const priorEnd = dateAt(start, -1);
  const slice = (rows, from, to) => rows.filter(row => row.date >= from && row.date <= to && (!platform || row.platform === platform));
  const currentAnswers = slice(answers, start, period.end);
  const currentSessions = slice(sessions, start, period.end);
  const priorAnswers = slice(answers, priorStart, priorEnd);
  const priorSessions = slice(sessions, priorStart, priorEnd);
  const daily = Array.from({ length: period.days }, (_, index) => {
    const date = dateAt(start, index);
    const priorDate = dateAt(priorStart, index);
    return { date, priorDate,
      current: measureWebsiteGrowth(currentAnswers.filter(answer => answer.date === date), currentSessions.filter(visit => visit.date === date)),
      previous: measureWebsiteGrowth(priorAnswers.filter(answer => answer.date === priorDate), priorSessions.filter(visit => visit.date === priorDate)),
    };
  });
  const detail = (sampleAnswers, sampleSessions) => ({
    stats: measureWebsiteGrowth(sampleAnswers, sampleSessions),
    citations: sampleAnswers.filter(answer => answer.citedPage),
    sessions: sampleSessions,
  });
  const platforms = (platform ? [platform] : websitePlatforms).map(name => ({
    name, ...detail(currentAnswers.filter(answer => answer.platform === name), currentSessions.filter(visit => visit.platform === name)),
  })).sort((a, b) => b.stats.pv - a.stats.pv);
  const landing = websitePages.map(page => ({
    page, ...detail(currentAnswers.filter(answer => answer.citedPage?.id === page.id), currentSessions.filter(visit => visit.landing === page.id)),
    eligibleAnswers: currentAnswers.filter(answer => answer.query.pages.includes(page.id)).length,
  })).sort((a, b) => b.stats.pv - a.stats.pv);
  return {
    interval: period.days, start, end: period.end, priorStart, priorEnd, daily, platforms, landing,
    current: measureWebsiteGrowth(currentAnswers, currentSessions), previous: measureWebsiteGrowth(priorAnswers, priorSessions),
  };
}
