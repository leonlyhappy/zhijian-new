/* Local data for the published service report. Its week runs Sunday–Saturday. */
const DAY = 86_400_000;
export const endWeeks = ['2026-11-28', '2026-11-21', '2026-11-14', '2026-11-07'];
export const latestDailyDate = '2026-12-01';
const words = [
  ['办公空间设计', 2], ['办公室装修公司', 2], ['办公室布局规划', 2],
  ['办公家具定制', 2], ['会议室设计', 2], ['云栖办公设计', 1], ['云栖办公案例', 1],
].map(([name, kw_type], index) => ({ keyword_id: index + 1, name, kw_type, is_brand: kw_type === 1 }));
const expansions = words.flatMap(word => ['怎么选更合适', '有哪些案例'].map((suffix, index) => ({
  ...word, parent_keyword_id: word.keyword_id, keyword_id: 100 + word.keyword_id * 2 + index, name: word.name + suffix,
})));
const allWords = [...words, ...expansions];
const engines = ['DeepSeek', '豆包', '千问', '文心一言', '腾讯元宝', 'Kimi']
  .map((name, index) => ({ id: index + 1, name }));
const media = ['城市商业观察', '空间设计周刊', '办公实践指南', '绿色建筑观察', '品牌与空间', '商业空间笔记'];
const titles = ['方案和预算如何比较', '采购前应核对的实施清单', '哪些细节影响项目交付', '常见问题与适用场景'];
const typeLabels = { 1: '品牌词', 2: '品类词' };
const materialLabels = { 0: '文章', 1: '视频', 2: '图文' };
const metricLabels = ['提及率', '平均提及排名', 'TOP3 率'];

function dateAt(date, days) {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
}
function daysOfWeek(end) {
  return Array.from({ length: 7 }, (_, index) => dateAt(end, index - 6));
}
function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}
function ratio(count, total) {
  return total ? count / total : null;
}

function sample(word, engine, date, week, weekIndex, day, attempt = 0) {
  const seed = (weekIndex * 11 + day * 31 + word.keyword_id * 23 + engine.id * 19 + day * word.keyword_id * 5 + attempt * 17) % 100;
  const mentioned = seed < (word.is_brand ? 91 : 80) - weekIndex * 5;
  return {
    ...word, week, date, platform: engine.name, engine_id: engine.id, mentioned,
    rank: mentioned && !word.is_brand ? 1 + (seed + word.keyword_id) % 6 : null,
    screen_shot_key: `service-${word.keyword_id}-${engine.id}-${date}-${attempt}`,
  };
}

const samples = endWeeks.flatMap((week, weekIndex) => daysOfWeek(week).flatMap((date, day) =>
  allWords.flatMap(word => engines.map(engine => sample(word, engine, date, week, weekIndex, day))),
));
const dailySamples = [
  ...samples.filter(row => !row.parent_keyword_id),
  ...[0, 1, 2].flatMap(day => words.flatMap(word => engines.flatMap(engine =>
    Array.from({ length: 10 }, (_, attempt) => sample(word, engine, dateAt(latestDailyDate, day - 2), latestDailyDate, 0, day, attempt)),
  ))),
];

function metrics(rows) {
  const category = rows.filter(row => !row.is_brand);
  const ranked = category.filter(row => row.rank != null);
  // Keep the existing category baseline when both word types are in scope.
  const mentionSamples = category.length ? category : rows;
  return {
    samples: rows.length,
    core_words: new Set(rows.map(row => row.parent_keyword_id ?? row.keyword_id)).size,
    mention_rate: ratio(mentionSamples.filter(row => row.mentioned).length, mentionSamples.length),
    avg_rank: ratio(sum(ranked.map(row => row.rank)), ranked.length),
    top3_rate: ratio(ranked.filter(row => row.rank <= 3).length, category.length),
  };
}

const contents = endWeeks.flatMap((week, weekIndex) => Array.from({ length: 26 - weekIndex * 3 }, (_, index) => {
  const word = words[(index + weekIndex) % words.length];
  return {
    article_id: weekIndex * 100 + index + 1,
    core_keyword_id: word.keyword_id,
    source_name: media[(index * 5 + weekIndex) % media.length],
    published_at: dateAt(week, -(index % 7)),
    week,
    content_type: index % 7 === 0 ? 1 : index % 3 === 0 ? 2 : 0,
    title: word.name + '｜' + titles[(index + weekIndex) % titles.length] + (index >= 18 ? '（实务案例）' : ''),
  };
})).sort((a, b) => b.published_at.localeCompare(a.published_at));

function selectedFilters(query) {
  const end = endWeeks.includes(query.period_end) ? query.period_end : endWeeks[0];
  const keyword = Number(query.core_keyword_id) || 0;
  const platforms = query.platform ? engines.filter(engine => engine.name === query.platform) : engines;
  return { end, keyword, platforms, weeks: endWeeks.filter(week => week <= end).reverse() };
}

function matchesKeyword(row, keyword) {
  return !keyword || (row.parent_keyword_id ?? row.keyword_id) === keyword || row.keyword_id === keyword;
}

function weeklySamples(scope, week = scope.end) {
  return samples.filter(row => row.week === week && matchesKeyword(row, scope.keyword) &&
    scope.platforms.some(engine => engine.id === row.engine_id));
}

function weeklyKeywords(scope) {
  const rows = weeklySamples(scope);
  const withMetrics = word => {
    const selected = rows.filter(row => row.keyword_id === word.keyword_id);
    return {
      ...word, weekly: metrics(selected),
      platforms: scope.platforms.map(engine => ({
        platform: engine.name, metric: metrics(selected.filter(row => row.engine_id === engine.id)),
      })),
    };
  };
  return {
    keywords: words.filter(word => matchesKeyword(word, scope.keyword)).map(withMetrics),
    semantics: expansions.filter(word => matchesKeyword(word, scope.keyword)).map(withMetrics),
  };
}

function mentionSnapshot(rows) {
  const rankingRows = rows.filter(row => !row.is_brand);
  const ranked = rankingRows.filter(row => row.rank != null);
  const rankable = rankingRows.length;
  const mentions = rows.filter(row => row.mentioned).length;
  const first = ranked.filter(row => row.rank === 1).length;
  const nextTwo = ranked.filter(row => row.rank >= 2 && row.rank <= 3).length;
  const fourthAndFifth = ranked.filter(row => row.rank >= 4 && row.rank <= 5).length;
  return {
    mentions,
    mentionRate: ratio(mentions, rows.length),
    firstRate: ratio(first, rankable),
    topThreeRate: ratio(first + nextTwo, rankable),
    topFiveRate: ratio(first + nextTwo + fourthAndFifth, rankable),
    avgRank: ratio(sum(ranked.map(row => row.rank)), ranked.length),
    positions: {
      first: ratio(first, rankable),
      secondToThird: ratio(nextTwo, rankable),
      fourthToFifth: ratio(fourthAndFifth, rankable),
      sixthOrLater: ratio(ranked.length - first - nextTwo - fourthAndFifth, rankable),
      unmentioned: ratio(rankable - ranked.length, rankable),
    },
  };
}

function weeklyOverview(scope) {
  const rows = weeklySamples(scope);
  const previousWeek = dateAt(scope.end, -7);
  const trend = type => scope.weeks.map(week => ({
    period_start: dateAt(week, -6), period_end: week,
    ...metrics(weeklySamples(scope, week).filter(row => !type || row.kw_type === type)),
  }));
  return {
    kpi: metrics(rows),
    trend: trend(),
    mention_dashboard: {
      current: mentionSnapshot(rows),
      previous: endWeeks.includes(previousWeek) ? mentionSnapshot(weeklySamples(scope, previousWeek)) : null,
      daily: daysOfWeek(scope.end).map(date => ({ date, ...mentionSnapshot(rows.filter(row => row.date === date)) })),
    },
    word_types: [2, 1].map(type => ({
      kw_type: type, type_name: typeLabels[type],
      word_count: words.filter(word => word.kw_type === type && matchesKeyword(word, scope.keyword)).length,
      kpi: metrics(rows.filter(row => row.kw_type === type)), trend: trend(type),
    })).filter(type => type.word_count > 0),
  };
}

function citationCount(row, week, engine) {
  if (row.week > week) return 0;
  const age = (Date.parse(week) - Date.parse(row.week)) / DAY / 7;
  const seed = row.article_id * 3 + age * 5 + engine.id * 7;
  return seed % 11 < 3 ? 1 + seed % 4 : 0;
}

function citations(row, week, platforms) {
  return sum(platforms.map(platform => citationCount(row, week, platform)));
}

function sourceStats(rows, scope) {
  const { end, weeks, platforms } = scope;
  const previous = dateAt(end, -7);
  const published = rows.filter(row => row.week <= end);
  const current = published.filter(row => row.week === end);
  const citedNow = published.filter(row => citations(row, end, platforms));
  const cited = published.filter(row => weeks.some(week => citations(row, week, platforms)));
  const citedCurrentPublish = citedNow.filter(row => row.week === end);
  return {
    source_count: new Set(current.map(row => row.source_name)).size,
    publish_this_period: current.length,
    publish_cumulative: published.length,
    cited_this_period: citedNow.length,
    cited_on_current_publish: citedCurrentPublish.length,
    cited_cumulative: cited.length,
    cumulative_platforms: platforms.filter(engine => published.some(row => weeks.some(week => citationCount(row, week, engine)))).length,
    rate_this_period: ratio(citedCurrentPublish.length, current.length),
    rate_cumulative: ratio(cited.length, published.length),
    quote_this_period: sum(citedNow.map(row => citations(row, end, platforms))),
    quote_previous: endWeeks.includes(previous) ? sum(published.map(row => citations(row, previous, platforms))) : 0,
    first_cited_articles: citedNow.filter(row => !weeks.some(week => week < end && citations(row, week, platforms))).length,
    history_articles_this_period: citedNow.filter(row => row.week < end).length,
  };
}

function sourcePerformance(rows, scope) {
  return media.map((name, index) => ({
    name, host: 'medium-' + (index + 1), ...sourceStats(rows.filter(row => row.source_name === name), scope),
  })).filter(row => row.publish_cumulative > 0);
}

function platformComparison(rows, scope) {
  const previous = dateAt(scope.end, -7);
  return scope.platforms.flatMap(engine => {
    const measure = (selected, week) => endWeeks.includes(week)
      ? sum(selected.map(row => citationCount(row, week, engine))) : 0;
    const now = measure(rows, scope.end);
    const prior = measure(rows, previous);
    return media.flatMap((name, index) => {
      const selected = rows.filter(row => row.source_name === name);
      if (!selected.some(row => row.week === scope.end)) return [];
      const quote_this_period = measure(selected, scope.end);
      const quote_previous = measure(selected, previous);
      const rate_this_period = ratio(quote_this_period, now);
      const rate_previous = ratio(quote_previous, prior);
      return [{
        engine: engine.name, name, host: 'medium-' + (index + 1), quote_this_period, quote_previous,
        rate_this_period, rate_previous,
        rate_change: rate_this_period == null || rate_previous == null ? null : rate_this_period - rate_previous,
        review: !prior ? '本期建立对照基线' : quote_this_period >= quote_previous ? '核对新增引用涉及的内容' : '复查引用变化涉及的内容',
      }];
    });
  });
}

export function enterpriseArticle(id) {
  const row = contents.find(item => item.article_id === Number(id));
  return row && { title: row.title, media_name: row.source_name };
}

function contentResponse(rows, scope) {
  const items = rows.filter(row => row.week === scope.end).map(row => ({
    ...row,
    cite_status: citations(row, scope.end, scope.platforms) ? 'cited' : 'not_cited',
    landing_page: new URL('?enterprise_article=' + row.article_id, location.href).href,
  }));
  const type_counts = {
    article: items.filter(row => row.content_type === 0).length,
    video: items.filter(row => row.content_type === 1).length,
    image_post: items.filter(row => row.content_type === 2).length,
  };
  return { items, total: items.length, type_counts };
}

function strategy(keyword) {
  const word = words.find(item => item.keyword_id === keyword);
  return {
    core_keyword_id: keyword, gen_status: 'success',
    strategy_overview: word ? `围绕「${word.name}」补齐采购问题，并检查已发布内容的引用回链。` : '本期重点覆盖办公空间规划、采购比较和项目交付问题。',
    keyword_layout: '优先覆盖常见采购问题，补充预算、工期及服务选择的长尾问法。',
    content_organization: '通过清单、对比和场景案例补充可核验的项目细节。',
    source_mix: '搭配行业资讯、专业媒体与实务案例来源，覆盖不同用户场景。',
    citation_followup: '对照引用与原文回链，复盘有效内容，补齐引用较少的场景。',
  };
}

function csv(rows) {
  return '\uFEFF' + rows.map(row => row.map(value =>
    '"' + String(value ?? '—').replaceAll('"', '""') + '"').join(',')).join('\r\n');
}
const detectionColumns = ['检测日期', '核心词 / 语义拓展词', 'AI 平台', '命中', '提及排名'];
const detectionCells = row => [row.date, row.name, row.platform, row.mentioned ? '命中' : '未命中', row.rank];
const contentColumns = ['内容标题', '素材类型', '关联核心词', '发布媒体', '发布日期', '引用情况', '发布内容链接'];
const contentCells = row => [
  row.title, materialLabels[row.content_type], words.find(word => word.keyword_id === row.core_keyword_id)?.name,
  row.source_name, row.published_at, row.cite_status === 'cited' ? '已引用' : '未引用', row.landing_page,
];
const sourceColumns = ['布控信源', '本期发布', '本期被引用内容', '累计被引用内容', '本期引用次数', '上期引用次数'];
const sourceCells = row => [
  row.name, row.publish_this_period, row.cited_this_period, row.cited_cumulative, row.quote_this_period, row.quote_previous,
];

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escapeHtml(value) {
  return String(value ?? '—').replace(/[&<>"']/g, symbol => entities[symbol]);
}
function htmlTable(heading, columns, rows) {
  const head = columns.map(cell => '<th>' + escapeHtml(cell) + '</th>').join('');
  const body = rows.map(row => '<tr>' + row.map(cell => '<td>' + escapeHtml(cell) + '</td>').join('') + '</tr>').join('');
  return `<h2>${heading}</h2><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}
function metricCells(metric) {
  const pct = value => value == null ? '—' : (value * 100).toFixed(1) + '%';
  return [pct(metric.mention_rate), metric.avg_rank?.toFixed(1), pct(metric.top3_rate)];
}
function weeklyPreview(scope, rows, data, monitored) {
  const start = dateAt(scope.end, -6);
  const selectedWord = words.find(word => word.keyword_id === scope.keyword)?.name ?? '全部核心词';
  const { keywords, semantics } = weeklyKeywords(scope);
  const sources = sourcePerformance(rows, scope);
  const overview = weeklyOverview(scope);
  const source = sourceStats(rows, scope);
  const strategyData = strategy(scope.keyword);
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>GEO 数据周报</title><style>
  body{font:14px/1.6 system-ui,sans-serif;max-width:1100px;margin:32px auto;padding-inline:16px;color:#233552}
  h2{margin-top:28px}table{border-collapse:collapse;width:100%}th,td{padding:7px 9px;border:1px solid #dfE7f3;text-align:left;overflow-wrap:anywhere}th{background:#f0f5ff}
  </style></head><body><h1>GEO 数据周报</h1><p>演示数据 · ${start} 至 ${scope.end} · 周日至周六 · ${escapeHtml(selectedWord)} · ${scope.platforms.map(engine => engine.name).join('、')}</p>
  ${htmlTable('GEO 核心指标概览', ['词类型', '词数', ...metricLabels], overview.word_types.map(type =>
    [type.type_name, type.word_count, ...metricCells(type.kpi)]))}
  ${htmlTable('周度指标趋势', ['周起始日期', ...metricLabels], overview.trend.map(row => [row.period_start, ...metricCells(row)]))}
  ${htmlTable('分核心词表现', ['核心词', '词类型', ...metricLabels], keywords.map(word =>
    [word.name, typeLabels[word.kw_type], ...metricCells(word.weekly)]))}
  ${htmlTable('语义拓展词表现', ['语义拓展词', ...metricLabels], semantics.map(word => [word.name, ...metricCells(word.weekly)]))}
  <h2>服务建设与引用概况</h2><p>本期发布 ${data.total} 条（文章 ${data.type_counts.article} 篇 · 图文 ${data.type_counts.image_post} 篇 · 视频 ${data.type_counts.video} 条）。本期被引用内容 ${source.cited_this_period} 条，引用 ${source.quote_this_period} 次。</p>
  <h2>信源选择分析</h2>
  ${htmlTable('布控信源汇总', sourceColumns, sources.map(sourceCells))}
  <h2>本期策略分析</h2><p>${escapeHtml(strategyData.strategy_overview)}</p>
  ${htmlTable('内容分析与引用明细', contentColumns, data.items.map(contentCells))}
  ${htmlTable('核心词检测明细', detectionColumns, monitored.filter(row => !row.parent_keyword_id).map(detectionCells))}
  </body></html>`;
}

export function weeklyReportResponse(path, query) {
  const scope = selectedFilters(query);
  if (path === '/weekly-report/meta') return {
    periods: endWeeks, platforms: engines.map(engine => engine.name),
    core_keywords: words, modules: { sources: true, content: true }, data_status: 'ready',
  };
  if (path === '/weekly-report/enabled') return { enabled: true };
  if (path === '/weekly-report/overview') return { overview: weeklyOverview(scope), data_status: 'ready' };
  if (path === '/weekly-report/keywords') return weeklyKeywords(scope);
  if (path === '/weekly-report/keywords/daily') {
    const daily = {};
    const rows = weeklySamples(scope);
    for (const word of words.filter(word => matchesKeyword(word, scope.keyword))) {
      daily[word.keyword_id] = daysOfWeek(scope.end).flatMap(date => scope.platforms.map(engine => ({
        date, platform: engine.name,
        metric: metrics(rows.filter(row => row.keyword_id === word.keyword_id && row.date === date && row.engine_id === engine.id)),
      })));
    }
    return { daily };
  }
  if (path.startsWith('/weekly-report/keywords/details')) {
    const items = weeklySamples(scope).filter(row =>
      (query.tab === 'semantic' ? Boolean(row.parent_keyword_id) : !row.parent_keyword_id) && (!query.date || row.date === query.date));
    return path.endsWith('/export')
      ? { filename: `GEO_${query.tab === 'semantic' ? '语义拓展词' : '核心词'}明细_${scope.end}.csv`, content: csv([detectionColumns, ...items.map(detectionCells)]) }
      : { items };
  }

  const rows = contents.filter(row => matchesKeyword(row, scope.keyword) && row.week <= scope.end);
  switch (path) {
    case '/weekly-report/sources/summary': {
      const kpi = sourceStats(rows, scope);
      return { kpi, totals: { ...kpi, publish: kpi.publish_this_period } };
    }
    case '/weekly-report/sources/list': return { rows: sourcePerformance(rows, scope) };
    case '/weekly-report/sources/trend': return {
      trend: scope.weeks.map(week => ({
        period_start: dateAt(week, -6), quote_cnt: sum(rows.map(row => citations(row, week, scope.platforms))),
      })),
    };
    case '/weekly-report/sources/by-platform': return { rows: platformComparison(rows, scope) };
    case '/weekly-report/content/strategy': return { items: words.map(word => strategy(word.keyword_id)), summary: strategy(0) };
    case '/weekly-report/content/graph': return { keyword_ids: [...new Set(rows.map(row => row.core_keyword_id))] };
    case '/weekly-report/content/articles': return contentResponse(rows, scope);
    case '/weekly-report/content/citations/export': {
      const items = contentResponse(rows, scope).items.filter(row =>
        (!query.date || row.published_at === query.date) && (!query.article_id || row.article_id === Number(query.article_id)));
      return { filename: `GEO内容引用明细_${scope.end}.csv`, content: csv([contentColumns, ...items.map(contentCells)]) };
    }
    case '/weekly-report/preview': return { html: weeklyPreview(scope, rows, contentResponse(rows, scope), weeklySamples(scope)) };
    default: return undefined;
  }
}

export function trackedCitations(query) {
  const scope = selectedFilters(query);
  const previous = scope.weeks.at(-2);
  return contents.filter(row => matchesKeyword(row, scope.keyword) && row.week <= scope.end).map(row => {
    const counts = scope.weeks.map(week => ({ week, count: citations(row, week, scope.platforms) }));
    const cited = counts.filter(point => point.count > 0);
    const current = counts.at(-1).count;
    const prior = counts.at(-2)?.count ?? 0;
    return {
      id: row.article_id, title: row.title, source: row.source_name,
      url: new URL('?enterprise_article=' + row.article_id, location.href).href,
      keyword: words.find(word => word.keyword_id === row.core_keyword_id).name,
      platforms: scope.platforms.filter(engine => citationCount(row, scope.end, engine)).map(engine => engine.name),
      current, prior, first: cited[0]?.week, last: cited.at(-1)?.week,
      status: current ? (prior ? '持续引用' : previous ? '本期新增' : '本期被引用') : (prior ? '本期消失' : '本期未引用'),
    };
  });
}

const kpiHeaders = [
  ['kw_count', '核心词数', 'integer'], ['mentions', '品牌提及次数', 'integer'],
  ['rate', '提及率', 'percent'], ['avg_rank', '平均排名', 'decimal'],
  ['top3_ratio', 'TOP3 率', 'percent'],
].map(([key, title, value_type]) => ({ key, title, value_type }));
const shotHeaders = [
  ['core_keyword', '核心词', 'text'], ['platform', '平台', 'text'], ['hit', '命中 / 检测', 'integer'],
  ['date', '检测日期', 'date'], ['s3_key', '查看截图或回答', 'image'],
].map(([key, title, value_type]) => ({ key, title, value_type }));

function dailyValues(rows) {
  const stats = metrics(rows);
  return {
    kw_count: stats.core_words, mentions: rows.filter(row => row.mentioned).length,
    rate: stats.mention_rate == null ? null : stats.mention_rate * 100,
    avg_rank: stats.avg_rank,
    top3_ratio: stats.top3_rate == null ? null : stats.top3_rate * 100,
  };
}

export function serviceScreenshotInfo(key) {
  if (!key?.startsWith('service-')) return undefined;
  const row = samples.find(item => item.screen_shot_key === key) ?? dailySamples.find(item => item.screen_shot_key === key);
  return row && { label: row.platform, keyword: row.name, mentioned: row.mentioned, date: row.date };
}

export function dailyReportResponse(path, query) {
  if (path === '/ai-engines') return { engines };
  if (path === '/dashboard/core-keywords') return { core_keywords: words.map(word => ({ id: word.keyword_id, name: word.name })) };
  if (path === '/dashboard/daily/businesses') return { enabled: false, businesses: [] };
  const end = query.end_date || query.date || latestDailyDate;
  const start = query.start_date || end;
  const ids = (query.core_keyword_ids || '').split(',').filter(Boolean).map(Number);
  const rows = dailySamples.filter(row =>
    (!query.platform || row.engine_id === Number(query.platform)) &&
    (!query.word_attr || row.kw_type === Number(query.word_attr)) &&
    (!ids.length || ids.includes(row.keyword_id)));
  const scoped = rows.filter(row => row.date >= start && row.date <= end);
  switch (path) {
    case '/dashboard/daily/kpi': return { headers: kpiHeaders, has_data: scoped.length > 0, row: dailyValues(scoped) };
    case '/dashboard/daily/trend': return {
      headers: kpiHeaders.filter(header => ['rate', 'avg_rank'].includes(header.key)), window_days: 7,
      rows: daysOfWeek(end).map(date => {
        const selected = rows.filter(row => row.date === date);
        return { date, has_data: selected.length > 0, values: dailyValues(selected) };
      }),
    };
    case '/dashboard/daily/screenshots': {
      const groups = new Map();
      for (const row of scoped) {
        const key = [row.keyword_id, row.engine_id, row.date].join('-');
        const values = { core_keyword: row.name, platform: row.engine_id, hit: Number(row.mentioned), date: row.date };
        const group = groups.get(key) ?? { values, crawls: [] };
        const evidence = row.mentioned ? { s3_key: row.screen_shot_key } : { answer_raw_s3_key: row.screen_shot_key };
        group.crawls.push({ values: { ...values, ...evidence, rank: row.rank } });
        groups.set(key, group);
      }
      return { headers: shotHeaders, rows: [...groups.values()] };
    }
    case '/dashboard/keyword-reply-markdown': return {
      markdown: '### 演示回答\n\n建议先比较项目需求、预算和交付能力。此条回答样本没有提到演示品牌。',
    };
    case '/dashboard/daily/export': return new Response(csv([detectionColumns, ...scoped.map(detectionCells)]), {
      headers: { 'Content-Type': 'text/csv;charset=utf-8' },
    });
    default: return undefined;
  }
}
