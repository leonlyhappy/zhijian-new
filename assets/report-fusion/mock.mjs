/* Local fixtures for the published Lite report interfaces. */
import { weeklyReportResponse, dailyReportResponse, serviceScreenshotInfo } from './enterprise.mjs?v=20261206-22';

const DAY_MS = 86_400_000;
const FIRST_DATE = '2026-08-11';
const LAST_DATE = '2026-11-29';
const FIRST_WEEK = '2026-08-10';
const DEFAULT_WEEK = '2026-11-23';
const CORP_ID = 1;

export const geoDemoProfile = {
  id: 1,
  corp_id: CORP_ID,
  corp_level: 3,
  user_type: 1,
  name: 'GEO演示企业',
  corp_name: 'GEO演示企业',
  account: 'design-demo',
  impersonator_id: 1,
  impersonator_account: '演示管理员',
  feature_control: { aitab_keyword: 1, aitab_content: 1, daily_report: 1 },
};

const modules = {
  home: 'dashboard',
  company: 'company',
  knowledge: 'knowledge',
  enterpriseQualification: 'qualification',
  keywords: 'keywords',
  articles: 'articles',
  publishTaskManagement: 'schedule',
  marketing: 'marketing',
  marketingInsight: 'insight',
  jikeAgent: 'agent',
  wallet: 'wallet',
};

export function geoNavigate(tab) {
  if (tab !== 'analysis' && modules[tab]) location.assign('./lite-' + modules[tab] + '.html');
}

export function geoOfficialDemoURL() {
  return '?tab=company&focus=website';
}

const platformCatalog = [
  ['deepseek', 'DeepSeek', 1, 13],
  ['doubao', '豆包', 2, 17],
  ['qwen', '千问', 3, 21],
  ['wenxin', '文心一言', 4, 10],
  ['zhipu', '智谱清言', 5, 14],
  ['yuanbao', '腾讯元宝', 6, 13],
  ['kimi', 'Kimi', 7, 8],
  ['quark', '夸克AI', 8, 2],
  ['nami', '纳米AI', 9, 1],
  ['wechat', '微信AI', 10, 1],
  ['douyin', '抖音AI', 11, 1],
].map(([key, label, id, weight]) => ({ key, label, id, weight, devices: id >= 10 ? ['mob'] : ['mob', 'pc'] }));

const keywords = [
  '办公空间设计', '办公室装修公司', '办公室布局规划', '办公家具定制',
  '会议室设计', '写字楼装修', '办公室改造', '企业展厅设计',
  '品牌空间策划', '商务办公照明', '前台接待区设计', '小型办公室装修',
];
const targets = keywords.map((target_keyword, index) => ({ target_id: index + 1, target_keyword }));
const media = [
  ['城市商业观察', '新闻资讯', 302], ['空间设计周刊', '专业媒体', 113],
  ['办公实践指南', '行业资讯', 92], ['绿色建筑观察', '综合资讯', 76],
  ['品牌与空间', '新闻资讯', 54], ['商业空间笔记', '自媒体', 46],
  ['办公美学', '专业媒体', 32], ['城市更新简报', '新闻资讯', 24],
  ['行业采购参考', '行业资讯', 19], ['工作场所评论', '综合资讯', 14],
  ['企业案例库', '综合资讯', 8], ['设计与材料', '自媒体', 6],
].map(([media_name, media_type, count], index) => ({ media_id: index + 1, media_name, media_type, count }));

const website = {
  display_mode: 'ai_official',
  actions: { can_manage_ai_official: true, can_create_monitoring: false },
  ai_official: { state: 'connected' },
};

const dayIndex = date => Math.round((Date.parse(date) - Date.parse(FIRST_DATE)) / DAY_MS);
const addDays = (date, count) => new Date(Date.parse(date) + count * DAY_MS).toISOString().slice(0, 10);
const dates = Array.from({ length: dayIndex(LAST_DATE) + 1 }, (_, index) => addDays(FIRST_DATE, index));
const makePeriod = (start, end) => ({ start_date: start, end_date: end });
const capAt = (date, max) => date < max ? date : max;
const sum = values => values.reduce((total, value) => total + value, 0);

function distribution(total, weights) {
  const weightTotal = sum(weights);
  let allocated = 0;
  let through = 0;
  return weights.map(weight => {
    through += weight;
    const end = Math.round(total * through / weightTotal);
    const amount = end - allocated;
    allocated = end;
    return amount;
  });
}

const metricDefinitions = {
  core_keywords:       { unit: '个', kind: 'stock', total: 12 },
  expanded_keywords:   { unit: '个', kind: 'stock', total: 19_846 },
  published_articles:  { unit: '篇', kind: 'stock', total: 786, jitter: 2 },
  source_coverage:      { unit: '家', kind: 'stock', total: 148, jitter: 5 },
  brand_mentions:      { unit: '次', kind: 'stock', total: 196_840, jitter: 7 },
  search_volume:       { unit: '次', total: 29_460, begins: '2026-09-21', jitter: 3 },
  website_ai_exposure: { unit: '次', total: 2_814, begins: '2026-11-02', jitter: 1 },
  website_pv:          { unit: '次', total: 427, begins: '2026-11-02', jitter: 2 },
  phone_ai_exposure:   { unit: '次', total: 3_180, begins: '2026-11-02', jitter: 4 },
  address_ai_exposure: { unit: '次', total: 2_460, begins: '2026-11-02', jitter: 6 },
  product_ai_exposure: { unit: '次', total: 72, begins: '2026-11-09', jitter: 2 },
  phone_clicks:        { unit: '次', total: 12, begins: '2026-11-09', jitter: 5 },
  consultations:       { unit: '次', total: 8, begins: '2026-11-09', jitter: 6 },
};

const journeys = Object.fromEntries(Object.entries(metricDefinitions).map(([key, metric]) => {
  const weights = dates.map((date, index) => date < (metric.begins ?? FIRST_DATE)
    ? 0
    : (7 + ((index * 9 + (metric.jitter ?? 0)) % 19)) * (0.36 + 1.5 * (index / (dates.length - 1)) ** 1.5));
  const daily = distribution(metric.total ?? 0, weights);
  let accumulated = 0;
  const points = dates.map((date, index) => {
    accumulated += daily[index];
    const ready = metric.total != null && date >= (metric.begins ?? FIRST_DATE);
    return {
      date,
      value: ready ? (metric.kind === 'stock' ? accumulated : daily[index]) : null,
      status: ready ? 'ready' : 'no_data',
      quality: ready ? 'complete' : 'unknown',
    };
  });
  return [key, points];
}));

function boundWeek(week) {
  if (!/^2026-\d{2}-\d{2}$/.test(week ?? '')) return DEFAULT_WEEK;
  if (!Number.isInteger(dayIndex(week)) || week < FIRST_WEEK || week > DEFAULT_WEEK) return DEFAULT_WEEK;
  return (dayIndex(week) + 1) % 7 === 0 ? week : DEFAULT_WEEK;
}

function journeyResponse(query) {
  const week = boundWeek(query.week_start);
  const cutoff = capAt(addDays(week, 6), LAST_DATE);
  const period = { ...makePeriod(FIRST_DATE, cutoff), mode: 'week', selected_week_start: week, selected_week_end: cutoff };
  const metrics = Object.fromEntries(Object.entries(metricDefinitions).map(([key, metric]) => {
    const points = journeys[key].slice(0, dayIndex(cutoff) + 1);
    const kind = metric.kind ?? 'flow';
    const stock = kind === 'stock';
    const value = key === 'product_ai_exposure' && !productNames.length ? null : stock
      ? points.at(-1)?.value ?? 0
      : sum(points.map(point => point.value ?? 0));
    return [key, {
      unit: metric.unit,
      kind,
      value,
      status: value == null ? 'no_data' : 'ready',
      points,
      ...(stock ? { comparison: { kind: 'stock_net_change', value } } : {}),
    }];
  }));
  return { period, metrics, website, industry_id: 53, platforms: platformCatalog };
}

const history = makePeriod(FIRST_DATE, LAST_DATE);
function scopedPeriod(range) {
  if (range === '7d' || range === '30d') return makePeriod(addDays(LAST_DATE, range === '7d' ? -6 : -29), LAST_DATE);
  return history;
}

function analysisData({ range }) {
  const period = scopedPeriod(range);
  const points = journeys.brand_mentions;
  const baseline = points[dayIndex(period.start_date) - 1]?.value ?? 0;
  const trend = points.filter(point => point.date >= period.start_date).map(point => {
    const total = point.value - baseline;
    const values = distribution(total, platformCatalog.map(platform => platform.weight));
    const platform_counts = Object.fromEntries(platformCatalog.map((platform, index) => [platform.key, values[index]]));
    return { date: point.date, total, platform_counts };
  });
  const last = trend.at(-1);
  const platforms = platformCatalog.map(platform => ({
    ...platform,
    count: last.platform_counts[platform.key],
    status: 'ready',
    proportion: last.total ? last.platform_counts[platform.key] / last.total : 0,
  }));
  const mediaCounts = new Map();
  for (const item of media) mediaCounts.set(item.media_type, (mediaCounts.get(item.media_type) ?? 0) + item.count);
  const ranking = targets.slice(0, 5).map((target, index) => ({
    ...target,
    count: Math.round(([2496, 1420, 918, 672, 552][index]) * (range === '7d' ? 0.18 : range === '30d' ? 0.45 : 1)),
  }));
  return {
    status: 'ready', period, trend, platforms, top_targets: ranking,
    media: {
      period: history, status: 'ready', covered_media_count: metricDefinitions.source_coverage.total,
      media_type_distribution: [...mediaCounts].map(([media_type, count]) => ({ media_type, count })),
      media_ranking: media.slice(0, 10),
    },
  };
}

const entryPhrases = ['怎么选更合适', '有哪些实用方案', '要注意哪些细节', '预算如何分配', '有什么案例可以参考', '怎样比较供应商', '如何规划交付周期', '适合小型企业的方案'];
const entries = Array.from({ length: 240 }, (_, index) => {
  const target = targets[Math.floor(index / 4) % targets.length];
  const platform = platformCatalog[(index * 7 + Math.floor(index / 12)) % platformCatalog.length];
  return {
    ...target,
    id: index + 1,
    entry_type: 'expansion',
    expansion_keyword: target.target_keyword + entryPhrases[Math.floor(index / 3) % entryPhrases.length],
    word_type: ['search', 'brand', 'intent'][Math.floor(index / 13) % 3],
    platform: { id: platform.id, key: platform.key, name: platform.label },
    device: platform.devices.length === 1 || index % 2 ? 'mob' : 'pc',
    answer_availability: index % 5 === 0 ? {} : { measured: true },
    updated_at: addDays(LAST_DATE, -Math.floor(index / 5)),
  };
});

const articleTopics = ['如何兼顾设计与预算', '从需求到落地的实用清单', '五个容易忽略的细节', '一份可参考的方案指南', '企业采购如何比较供应商'];
const creations = Array.from({ length: 50 }, (_, index) => {
  const keyword = keywords[index % keywords.length];
  const medium = media[index % media.length];
  return {
    source_id: index + 1,
    title: keyword + '｜' + articleTopics[index % articleTopics.length],
    media_name: medium.media_name,
    media_type: medium.media_type,
    core_keyword: keyword,
    original_url: new URL('?mock_article=' + (index + 1), location.href).href,
  };
});

function pageOf(list, query, period, fallbackSize = 10) {
  const page = Math.max(1, Number(query.page) || 1);
  const page_size = [10, 20, 50, 100].includes(Number(query.page_size)) ? Number(query.page_size) : fallbackSize;
  return {
    status: 'ready', period, page, page_size, total: list.length,
    total_pages: Math.ceil(list.length / page_size),
    list: list.slice((page - 1) * page_size, page * page_size),
  };
}

function snapshots(type) {
  return Array.from({ length: 6 }, (_, index) => ({
    slot: index + 1,
    entry_type: type,
    available: true,
    keyword: keywords[index] + (type === 'expansion' ? entryPhrases[index] : ''),
    screenshot_s3_key: type + '-' + index,
    updated_at: addDays(LAST_DATE, -Math.floor(index / 2)),
  }));
}

const screenshotCache = new Map();
function snapshotImage(key) {
  if (screenshotCache.has(key)) return screenshotCache.get(key);
  const service = serviceScreenshotInfo(key);
  const match = /^(target|expansion)-([0-5])$/.exec(key);
  if (!match && !service) return null;
  const index = Number(match?.[2] ?? 0);
  const label = service?.label ?? platformCatalog[index].label;
  const keyword = service?.keyword ?? (keywords[index] + (match?.[1] === 'expansion' ? entryPhrases[index] : ''));
  const canvas = document.createElement('canvas');
  canvas.width = 780;
  canvas.height = 560;
  const context = canvas.getContext('2d');
  context.fillStyle = '#f6f8fc';
  context.fillRect(0, 0, 780, 560);
  context.fillStyle = '#fff';
  context.fillRect(30, 24, 720, 512);
  context.fillStyle = '#f1efff';
  context.fillRect(58, 95, 664, 64);
  context.font = '600 24px sans-serif';
  context.fillStyle = '#29364c';
  context.fillText(label + ' · 模拟回答快照', 58, 65);
  context.font = '20px sans-serif';
  context.fillText(keyword, 80, 133, 620);
  context.font = '19px sans-serif';
  const lines = [
    '可以先从使用需求、预算与交付周期三个方面对比。',
    '1. 梳理使用人数、协作方式和日常动线。',
    '2. 比较方案中的材料、施工周期和服务报价。',
    '3. 参考类似项目，核对交付清单和售后范围。',
    service ? `${service.date} · 模拟品牌${service.mentioned ? '命中' : '未命中'}` : '以上为演示内容，用于预览报告中的回答快照。',
  ];
  for (const [row, line] of lines.entries()) context.fillText(line, 70, 213 + row * 51, 640);
  const image = canvas.toDataURL('image/png');
  screenshotCache.set(key, image);
  return image;
}

let productNames = ['组合办公工位'];
try {
  const savedProducts = JSON.parse(sessionStorage.getItem('geo-fusion-demo-products') ?? 'null');
  if (Array.isArray(savedProducts)) productNames = savedProducts.filter(name => typeof name === 'string').slice(0, 6);
} catch {}

const eventTypes = {
  website_pv: 'site_visit', phone_clicks: 'phone_click', consultations: 'consultation', product_ai_exposure: 'product_card',
};
const cities = ['北京', '上海', '深圳', '杭州'];
const events = Object.entries(eventTypes).flatMap(([metric, type]) => journeys[metric].flatMap(({ date, value }) =>
  Array.from({ length: value ?? 0 }, (_, index) => ({
    event_type: type === 'consultation' ? (index % 2 ? 'consult' : 'collect') : type,
    entry_label: type === 'consultation' ? '数字员工' : type === 'product_card' ? 'AI 平台' : '官网',
    event_time: `${date}T${String(10 + index % 8).padStart(2, '0')}:${String(index % 60).padStart(2, '0')}:00+08:00`,
    city: cities[(dayIndex(date) + index) % cities.length],
    device_type: index % 2 ? 'mobile' : 'desktop', browser: index % 2 ? 'Safari' : 'Chrome', os: index % 2 ? 'iOS' : 'Windows',
    keyword: keywords[(dayIndex(date) + index) % keywords.length],
    visitor_id: 'demo-' + date + '-' + index, phone: '演示号码', wechat: '演示微信', intent: '咨询办公空间设计方案',
    screen_shot_s3_key: 'expansion-' + index % 6,
  })),
)).sort((a, b) => b.event_time.localeCompare(a.event_time));

const exampleCompetitorNames = ['森屿空间设计', '序点办公设计', '明禾空间'];
let competitorNames = exampleCompetitorNames;
let competitorSource = 'auto';

function answerData(query) {
  const item = entries.find(entry => entry.id === Number(query.entry_id));
  if (!item) return undefined;
  const answer = '可以先比较办公人数、空间动线与项目预算。采购前建议核对团队的同类案例、材料清单、施工周期和售后安排。';
  return {
    platform: item.platform, device: item.device === 'pc' ? 'PC' : 'mob', collected_at: item.updated_at,
    question: item.expansion_keyword, answer_content: answer,
    answer_markdown: '### 选型建议\n\n' + answer + '\n\n以上为演示回答。', answer_markdown_kind: 'measured',
  };
}

export function demoDiagnosis({ example = false } = {}) {
  const platforms = platformCatalog.slice(0, 7).map(({ id, label }) => ({ id, name: label }));
  const names = example ? exampleCompetitorNames : competitorNames;
  const competitorCount = names.length;
  const competitors = [geoDemoProfile.corp_name, ...names].map((brand, index) => ({
    rank: index + 1, brand, is_self: index === 0,
    brand_inclusion_rate: 0.64 - index * 0.09,
    previous_brand_inclusion_rate: 0.57 - index * 0.075,
    source_share_rate: 0.26 - index * 0.045, gap_to_self: index === 0 ? null : index * 0.09,
  }));
  const sentimentGroups = [{ key: 'self', label: '本品品牌' }, { key: 'competitors', label: '配置竞品' }];
  const topics = ['预算与报价', '项目交付', '团队经验', '设计能力', '售后服务'];
  const sentiments = sentimentGroups.map((group, index) => {
    const concerns = platforms.flatMap((platform, platformIndex) => [0, 1].map((_, rowIndex) => {
      const total = 440 + platformIndex * 19 + rowIndex * 24;
      return {
        platform_id: platform.id, platform_name: platform.name, group_key: group.key,
        topic: topics[(platformIndex + rowIndex * 3) % topics.length],
        question: keywords[(platformIndex + rowIndex) % keywords.length] + '怎么选？',
        total_char_count: total, neutral_positive_char_count: Math.round(total * (0.91 + ((platformIndex + rowIndex) % 7 - index * 2) / 100)),
      };
    }));
    const total_char_count = sum(concerns.map(row => row.total_char_count));
    const neutral_positive_char_count = sum(concerns.map(row => row.neutral_positive_char_count));
    return {
      group: { ...group, total_char_count, neutral_positive_char_count, neutral_positive_rate: neutral_positive_char_count / total_char_count },
      platforms: platforms.map(platform => ({
        platform_id: platform.id, platform_name: platform.name, group_key: group.key, neutral_positive_rate: 0.91 + (platform.id % 7 - index * 2) / 100,
      })),
      concerns,
    };
  });
  const sourceHosts = media.slice(0, 10).map((item, index) => ({
    rank: index + 1, host: 'medium-' + item.media_id, platform_name: item.media_name, media_type: item.media_type,
    quote_count: 162 - index * 14, industries: [index % 2 ? '办公家具' : '空间设计'],
  }));
  const sourceArticles = creations.slice(0, 10).map((item, index) => ({
    rank: index + 1, host: sourceHosts[index].host, platform_name: item.media_name, media_type: item.media_type,
    title: item.title, url: item.original_url, core_keywords: [item.core_keyword], industries: sourceHosts[index].industries,
    citation_platforms: [platforms[index % platforms.length].name], quote_count: 31 - index * 2,
  }));
  const sourceScope = (platform_name, industry_name, hosts, articles) => ({
    platform_name, industry_name, source_hosts: hosts, source_articles: articles,
    total_quote_count: sum(hosts.map(host => host.quote_count)) + 66,
  });
  const scopeOptions = ['', ...platforms.map(platform => platform.name)].flatMap((platform, index) => {
    const hosts = index ? sourceHosts.filter(host => (host.rank + index) % 3 !== 0) : sourceHosts;
    const articles = sourceArticles.filter(article => hosts.some(host => host.host === article.host));
    return [sourceScope(platform, '', hosts, articles), ...['空间设计', '办公家具'].map(industry =>
      sourceScope(platform, industry, hosts.filter(host => host.industries.includes(industry)),
        articles.filter(article => article.industries.includes(industry))))];
  });
  return {
    id: 1, corp_name: geoDemoProfile.corp_name, cutoff_date: LAST_DATE, platforms,
    diagnostics: {
      diagnostics_cutoff_date: LAST_DATE, brand_mention_count: 13_460,
      visibility: {
        brand_inclusion_rate: 0.64, source_share_rate: 0.26, neutral_positive_rate: 0.94,
        valid_answer_count: 21_031, previous_brand_inclusion_rate: 0.57, brand_inclusion_delta: 0.07,
        negative_screen_share: 0.06, published_article_citation_count: 76,
        source_total_quote_count: scopeOptions[0].total_quote_count,
      },
      diagnosis: {
        status: 'ready', conclusion: '品牌收录持续增长，可优先补齐办公空间采购类内容。',
        actions: [{ priority: 'P2', title: '补齐办公空间采购词条', analysis: '预算和交付类场景的回答样本仍可扩展。',
          evidence: '对照平台收录和信源文章的关联场景。', suggestion: '围绕方案选择、预算和交付周期补充内容。',
          acceptance_target: '下一周期复查新增场景的有效收录样本。' }],
      },
      source_hosts: sourceHosts, source_articles: sourceArticles, source_scopes: scopeOptions,
      platform_performance: platforms.map((platform, index) => ({
        platform_id: platform.id, platform_name: platform.name, current_inclusion_rate: 0.49 + index * 0.043,
        previous_inclusion_rate: 0.45 + index * 0.035, inclusion_rate_delta: 0.04 + index * 0.008,
      })),
      competitor_scope: { count: competitorCount, configured: competitorCount > 0 }, competitors,
      sentiment: { groups: sentiments.map(item => item.group), platforms: sentiments.flatMap(item => item.platforms),
        concerns: sentiments.flatMap(item => item.concerns) },
    },
  };
}

function respond(path, query) {
  switch (path) {
    case '/data-report/overview': return { share_key: 'geo-local-demo', period: history };
    case '/lite-weekly-report/latest': return { phase: 'ready', state: 'ready', report: demoDiagnosis() };
    case '/lite-weekly-report/entries': return pageOf(entries, query, history);
    case '/lite-weekly-report/entry-answer': return answerData(query);
    case '/lite-weekly-report/competitors': {
      if (Array.isArray(query.items)) {
        competitorNames = query.items.map(item => String(item.brand ?? item).trim()).filter(Boolean).slice(0, 5);
        competitorSource = 'manual';
      }
      return { configured: competitorNames.length > 0, source: competitorSource,
        items: competitorNames.map(brand => ({ brand })) };
    }
    case '/data-report/journey/meta': return {
      cold_start: false, website, industry_id: 53,
      bounds: { earliest_date: FIRST_DATE, latest_date: LAST_DATE, version: 'demo-2026-11-29' },
    };
    case '/data-report/journey/query': return journeyResponse(query);
    case '/data-report/journey/products/status': return { has_products: productNames.length > 0, product_names: productNames };
    case '/data-report/journey/products': {
      const names = query.product_names;
      if (!Array.isArray(names) || names.length > 6 ||
          names.some(name => typeof name !== 'string' || !name.trim() || name.length > 200)) {
        return undefined;
      }
      productNames = names.map(name => name.trim());
      try { sessionStorage.setItem('geo-fusion-demo-products', JSON.stringify(productNames)); } catch {}
      return { persisted: true, product_names: productNames };
    }
    case '/data-report/analysis-meta': return {
      status: 'ready', report_id: 1, version: 'local-sample', cold_start: false,
      statistics_start_date: FIRST_DATE, statistics_end_date: LAST_DATE,
      platform_options: platformCatalog, targets,
      snapshots: { core: snapshots('target'), expansion: snapshots('expansion') },
    };
    case '/data-report/analysis': return analysisData(query);
    case '/data-report/entries': {
      const period = scopedPeriod(query.range);
      const filtered = entries.filter(entry =>
        entry.updated_at >= period.start_date && entry.updated_at <= period.end_date &&
        (!query.target_id || entry.target_id === Number(query.target_id)) &&
        (!query.word_type || entry.word_type === query.word_type) &&
        (!query.platform_key || entry.platform.key === query.platform_key) &&
        (!query.device || entry.device === query.device));
      return { ...pageOf(filtered, query, period), answer_content_enabled: true };
    }
    case '/data-report/creations': {
      const filtered = creations.filter(article =>
        (!query.media_type || article.media_type === query.media_type) &&
        (!query.title || article.title.includes(query.title.trim())));
      return { ...pageOf(filtered, query, history), media_types: [...new Set(media.map(item => item.media_type))] };
    }
    case '/data-report/events': {
      const period = scopedPeriod(query.range);
      const type = query.event_type || 'all';
      const selected = events.filter(event => event.event_time.slice(0, 10) >= period.start_date &&
        event.event_time.slice(0, 10) <= period.end_date && (event.event_type !== 'product_card' || productNames.length) &&
        (type === 'all' || type === event.event_type || type === 'consultation' && ['consult', 'collect'].includes(event.event_type)));
      return pageOf(selected, query, period, 20);
    }
    case '/corp/' + CORP_ID: return { corp: { company_address: '' }, knowledge_base: { websites: [] } };
    case '/dashboard/keyword-screenshot':
    case '/dashboard/daily/keyword-screenshot': return { image: snapshotImage(query.s3_key) };
    case '/auth/ai-official/login': return { redirect_url: geoOfficialDemoURL() };
    case '/user/logout': return {};
    default: return path.startsWith('/weekly-report/') ? weeklyReportResponse(path, query) : dailyReportResponse(path, query);
  }
}

export async function mockFetch(input, init = {}) {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, location.href);
  const query = Object.fromEntries(url.searchParams);
  if (typeof init.body === 'string') {
    try { Object.assign(query, JSON.parse(init.body)); } catch {}
  }
  const match = /^\/api\/v1(\/.*)$/.exec(url.pathname);
  const data = url.origin === location.origin && match ? respond(match[1], query) : undefined;
  if (data instanceof Response) return data;
  return Response.json(data === undefined
    ? { code: 404, message: '此操作暂无本地演示数据' }
    : { code: 0, data });
}

export function demoArticle(id) {
  return creations.find(article => article.source_id === Number(id));
}
