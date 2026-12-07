const dayMs = 86_400_000;
export const dateAt = (date, days) => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);

function sample(day, platform, query, run, salt) {
  let value = (day + 1) * 57331 + (platform + 3) * 76103
    + (query + 5) * 39251 + (run + 7) * 121289 + (salt + 1) * 2654435761;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) % 100;
}

export const productPeriods = [
  ['2026-11-29', '11.23 — 11.29'],
  ['2026-11-22', '11.16 — 11.22'],
  ['2026-11-15', '11.09 — 11.15'],
];
export const productPlatforms = [
  { id: 'doubao-mobile', name: '豆包', device: '移动端', likelihood: 57 },
  { id: 'yuanbao-web', name: '腾讯元宝', device: '网页端', likelihood: 63 },
  { id: 'yuanbao-mobile', name: '腾讯元宝', device: '移动端', likelihood: 38 },
  { id: 'qwen-mobile', name: '千问', device: '移动端', likelihood: 73 },
  { id: 'wenxin-web', name: '文心一言', device: '网页端', likelihood: 49 },
];
export const platformLabel = ({ name, device }) => `${name} · ${device}`;
export const productQuestions = [
  { id: 'small-room', text: '小户型办公空间适合用哪款升降桌？' },
  { id: 'budget', text: '预算 1500 元以内有哪些电动升降桌值得买？' },
  { id: 'dual-motor', text: '双电机升降桌怎么选，有哪些具体型号推荐？' },
  { id: 'home-office', text: '居家办公用什么升降桌比较安静？' },
  { id: 'purchase', text: '给团队批量采购升降桌，哪些品牌更合适？' },
];
export const productBrand = '云栖办公';
export const products = [
  ['云栖轻型电动升降桌 E1', productBrand, 1199, '京东商城'],
  ['云栖双电机升降桌 E2', productBrand, 1799, '天猫商城'],
  ['云栖静音升降桌 E3', productBrand, 1599, '抖音商城'],
  ['青栈紧凑型升降桌 S1', '青栈家具', 999, '京东商城'],
  ['青栈双电机办公桌 S5', '青栈家具', 1899, '天猫商城'],
  ['格原居家升降桌 H2', '格原办公', 1299, '天猫商城'],
  ['格原商用升降桌 H4', '格原办公', 1499, '京东商城'],
  ['序木轻享升降桌 T1', '序木家居', 1099, '抖音商城'],
  ['序木舒适办公桌 T3', '序木家居', 1699, '京东商城'],
  ['简矩无线控升降桌 M5', '简矩办公', 1469, '天猫商城'],
  ['云栖标准升降桌 S2', productBrand, 1399, '京东商城'],
  ['格原狭桌面升降桌 H1', '格原办公', 899, '抖音商城'],
].map(([name, brand, price, source], index) => ({ id: String(index + 1), name, brand, price, source }));
export const productBrands = [...new Set(products.map(item => item.brand))];
export const productSources = [...new Set(products.map(item => item.source))];

export function productObservations(period) {
  return productQuestions.flatMap((question, q) => productPlatforms.flatMap((platform, p) =>
    Array.from({ length: 14 }, (_, index) => {
      const date = dateAt(period, Math.floor(index / 2) - 6);
      const day = Math.round((Date.parse(date) - Date.parse('2026-11-09')) / dayMs);
      const random = salt => sample(day, p, q, index % 2, salt);
      const hasCards = random(0) < platform.likelihood + [9, -9, 6, -16, 2][q];
      const sorted = products.map((item, i) => ({
        item, score: random(i + 11) + (i === q % 3 ? 18 : 0) + (item.brand === productBrand ? 6 : 0),
      })).sort((a, b) => b.score - a.score);
      const cards = hasCards ? sorted.slice(0, 2 + random(1) % 4).map(({ item }) => item) : [];
      return {
        id: `${date}-${question.id}-${platform.id}-${index % 2}`, date, question, platform, cards,
        textMentions: new Set([...sorted.slice(0, 3 + random(2) % 4).map(({ item }) => item.id),
          ...cards.map(item => item.id)]),
      };
    }),
  ));
}

export function measureCards(rows, target) {
  let hits = 0, top1 = 0, top3 = 0, rankSum = 0, totalCards = 0, ownCards = 0, textHits = 0;
  for (const row of rows) {
    const rank = row.cards.findIndex(item => target.has(item.id)) + 1;
    const mentioned = [...row.textMentions].some(id => target.has(id));
    totalCards += row.cards.length;
    ownCards += row.cards.filter(item => target.has(item.id)).length;
    textHits += Number(mentioned);
    if (rank) {
      hits++;
      rankSum += rank;
      top1 += Number(rank === 1);
      top3 += Number(rank <= 3);
    }
  }
  return { dialogs: rows.length, hits, ownCards, top1: rateOf(top1, rows.length), top3: rateOf(top3, rows.length),
    mention: rateOf(hits, rows.length), sov: rateOf(ownCards, totalCards), rank: rateOf(rankSum, hits), mount: rateOf(hits, textHits) };
}

const rateOf = (part, whole) => whole ? part / whole : null;

export const websitePeriods = [
  { id: 'history', label: '累计 · 09.24–11.29', start: '2026-09-24', end: '2026-11-29' },
  { id: '30d', label: '近 30 天 · 10.31–11.29', start: '2026-10-31', end: '2026-11-29' },
  { id: '7d', label: '近 7 天 · 11.23–11.29', start: '2026-11-23', end: '2026-11-29' },
];
export const websiteDomain = 'yunqi-office.example';
export const websitePlatforms = ['豆包', 'DeepSeek', 'Kimi', '腾讯元宝', '文心一言', '千问', '智谱清言'];
export const websitePages = [
  { id: 'home', name: '首页', path: '/' },
  { id: 'product', name: '升降桌产品页', path: '/products/desks' },
  { id: 'guide', name: '办公桌选购指南', path: '/guides/desks' },
  { id: 'support', name: '售后与保修', path: '/support' },
  { id: 'contact', name: '联系我们', path: '/contact' },
];
export const websiteQueries = [
  { id: 'official', text: '云栖办公官网在哪里？', intent: '品牌导航', pages: ['home'] },
  { id: 'review', text: '云栖的电动升降桌怎么样？', intent: '品牌评估', pages: ['product', 'home'] },
  { id: 'compact', text: '小户型升降桌推荐哪些型号？', intent: '选购决策', pages: ['guide', 'product'] },
  { id: 'dual', text: '双电机升降桌怎么选？', intent: '选购决策', pages: ['product', 'guide'] },
  { id: 'maintain', text: '云栖升降桌如何清洁和保养？', intent: '使用与售后', pages: ['support', 'guide'] },
  { id: 'warranty', text: '云栖升降桌保修多久？', intent: '使用与售后', pages: ['support'] },
  { id: 'phone', text: '云栖办公的客服电话是多少？', intent: '联系品牌', pages: ['contact', 'support'] },
];

export function websiteObservations(period, platformFilter, queryFilter) {
  const offset = Math.round((Date.parse(period.start) - Date.parse(websitePeriods[0].start)) / dayMs);
  const days = Math.round((Date.parse(period.end) - Date.parse(period.start)) / dayMs) + 1;
  return Array.from({ length: days }, (_, index) => {
    const date = dateAt(period.start, index);
    return websitePlatforms.flatMap((platform, p) => {
      if (platformFilter && platform !== platformFilter) return [];
      return websiteQueries.flatMap((query, q) => {
        if (queryFilter && query.id !== queryFilter) return [];
        return Array.from({ length: 1 + (index + offset + p + q) % 3 }, (_, run) => {
          const random = salt => sample(index + offset, p, q, run, salt);
          const shown = random(0) < [63, 48, 37, 51, 33, 57, 41][p] + [19, 8, -12, -8, 5, 9, 16][q];
          const page = shown ? query.pages[random(1) < 76 ? 0 : query.pages.length - 1] : '';
          const visit = shown && random(2) < [34, 28, 25, 31, 21, 33, 24][p];
          const attributed = visit && random(3) < [89, 80, 77, 87, 82, 92, 84][p];
          return { date, platform, query, page, visit, attributed,
            visitor: attributed ? (19 * (index + offset) + q * 13 + run * 7 + (p % 3) * 41) % 617 : null,
            phone: attributed && random(4) < (q === 6 ? 24 : 6),
            inquiry: attributed && random(5) < (q === 6 ? 15 : 4) };
        });
      });
    });
  }).flat();
}

export function measureWebsite(rows, page = '') {
  const linked = rows.filter(row => row.page && (!page || page === row.page));
  const attributed = linked.filter(row => row.attributed);
  return {
    answers: rows.length,
    links: linked.length,
    visits: attributed.length,
    uv: new Set(attributed.map(row => row.visitor)).size,
    phone: attributed.filter(row => row.phone).length,
    inquiry: attributed.filter(row => row.inquiry).length,
    unattributed: linked.filter(row => row.visit && !row.attributed).length,
  };
}
