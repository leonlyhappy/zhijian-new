import { dateAt, measureCards, productBrand, productObservations, productPlatforms, products } from './analysis-data.mjs';

const cutoff = '2026-11-29';
export const commercePeriods = [
  { id: '7d', days: 7, end: cutoff, label: '近 7 天 · 11.23–11.29' },
  { id: '14d', days: 14, end: cutoff, label: '近 14 天 · 11.16–11.29' },
  { id: 'previous', days: 7, end: dateAt(cutoff, -7), label: '上一周 · 11.16–11.22' },
];
export const commercePlatforms = [...new Set(productPlatforms.map(platform => platform.name))];
export const commerceProducts = products.filter(item => item.brand === productBrand);
export const commerceBrand = productBrand;

const controlFactors = { 1: 1.08, 2: .94, 11: 1.04 };
const funnelPlatforms = new Set(commercePlatforms.filter(platform => platform !== '文心一言'));

function activitySeed(day, platform, sku, salt = 1) {
  const mixed = Math.imul((day + 13) * 3571 + (platform + 7) * 7919 + (sku + 1) * 10139 + salt * 16127, 0x45d9f3b);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

function observations(date, day) {
  return commerceProducts.flatMap((product, sku) => commercePlatforms.map((platform, engine) => {
    const sample = salt => activitySeed(day, engine, sku, salt);
    const clicks = 8 + [8, 5, 6, 2][engine] + sample(4) % 13 + (day >= 14 ? 3 : 0);
    const submitted = 1 + Math.round(clicks * (.12 + (sample(5) % 9) / 100));
    const paid = Math.max(0, submitted - sample(7) % 3);
    const impressions = funnelPlatforms.has(platform) ? clicks * (11 + sample(9) % 11) + sample(13) % 19 : null;
    const orders = Array.from({ length: paid }, (_, index) => {
      const orderNumber = String(engine * 100 + sku * 10 + index + 1).padStart(4, '0');
      const paidAmount = product.price * (91 + sample(17 + index) % 10);
      const refunded = (sample(29 + index) % 19 === 0) ? paidAmount
        : sample(41 + index) % 11 === 0 ? Math.round(paidAmount * .12) : 0;
      return { id: `GC-${date.replaceAll('-', '')}-${orderNumber}`, date, platform, product,
        paid: paidAmount, refunded, net: paidAmount - refunded };
    });
    return { product, platform, impressions, clicks, submitted, orders };
  }));
}

function storeRows(observationRows, day) {
  return commerceProducts.map((product, index) => {
    const attributed = observationRows.filter(row => row.product === product)
      .flatMap(row => row.orders).reduce((sum, order) => sum + order.net, 0);
    const sample = salt => activitySeed(day, 7, index, salt);
    const scale = product.price * 100;
    const ratio = controlFactors[product.id];
    const control = ratio ? Math.round(scale * (19 + sample(6) % 15 + day / 8)) : null;
    const expected = control == null ? null : Math.round(control * ratio);
    const lift = .11 + (sample(8) % 19 - 9) / 100 + (day >= 21 ? .04 : 0);
    const actual = expected == null ? attributed + scale * (10 + sample(19) % 11)
      : Math.max(Math.round(expected * (1 + lift)), attributed);
    return { product, actual, expected };
  });
}

const sampleDays = Array.from({ length: 28 }, (_, day) => {
  const date = dateAt(cutoff, day - 27);
  const activity = observations(date, day);
  return { date, activity, stores: storeRows(activity, day) };
});

function summarizeActivity(rows) {
  let orders = 0;
  let fullyRefunded = 0;
  let netGmv = 0;
  let clicks = 0;
  let submitted = 0;
  for (const row of rows) {
    clicks += row.clicks;
    submitted += row.submitted;
    for (const order of row.orders) {
      if (order.net > 0) {
        orders++;
        netGmv += order.net;
      } else {
        fullyRefunded++;
      }
    }
  }
  return { orders, fullyRefunded, netGmv, clicks, submitted };
}

function summarizeStores(rows) {
  const covered = rows.filter(row => row.expected != null);
  if (!covered.length) return null;
  const actual = covered.reduce((sum, row) => sum + row.actual, 0);
  const expected = covered.reduce((sum, row) => sum + row.expected, 0);
  return { actual, expected, incremental: actual - expected };
}

export function commerceReport({ periodId, platform, productId }) {
  const period = commercePeriods.find(item => item.id === periodId) ?? commercePeriods[0];
  const start = dateAt(period.end, 1 - period.days);
  const priorStart = dateAt(start, -period.days);
  const priorEnd = dateAt(start, -1);
  const matched = sampleDays.filter(day => day.date >= start && day.date <= period.end);
  const priorDays = sampleDays.filter(day => day.date >= priorStart && day.date <= priorEnd);
  const scoped = rows => rows.filter(row => (!platform || row.platform === platform) && (!productId || row.product.id === productId));
  const scopedStores = rows => rows.filter(row => !productId || row.product.id === productId);
  const activity = matched.flatMap(day => scoped(day.activity));
  const catalog = commerceProducts.filter(item => !productId || item.id === productId);
  const platformNames = platform ? [platform] : commercePlatforms;
  const coveredProducts = platform ? [] : catalog.filter(item => controlFactors[item.id] != null);
  const complete = activity.filter(row => row.impressions != null);
  const funnel = complete.length ? {
    ...summarizeActivity(complete),
    impressions: complete.reduce((sum, row) => sum + row.impressions, 0),
    platforms: [...new Set(complete.map(row => row.platform))],
  } : null;
  const daily = matched.map(({ date, activity: records, stores }) => ({
    date, ...summarizeActivity(scoped(records)), gmv: platform ? null : summarizeStores(scopedStores(stores)),
  }));
  const sampled = Array.from({ length: period.days / 7 }, (_, index) =>
    productObservations(dateAt(period.end, -index * 7))).flat()
    .filter(row => !platform || row.platform.name === platform);
  const cardSightings = measureCards(sampled, new Set(catalog.map(item => item.id)));
  const segments = catalog.flatMap(product => platformNames.map(name => {
    const rows = activity.filter(row => row.platform === name && row.product === product);
    const orders = rows.flatMap(row => row.orders).sort((a, b) => b.date.localeCompare(a.date));
    return { product, platform: name, orders, stats: summarizeActivity(rows) };
  })).sort((a, b) => b.stats.orders - a.stats.orders || b.stats.netGmv - a.stats.netGmv);

  return {
    current: summarizeActivity(activity), previous: summarizeActivity(priorDays.flatMap(day => scoped(day.activity))),
    start, end: period.end, priorStart, priorEnd, daily, coveredProducts, catalog,
    gmv: platform ? null : summarizeStores(matched.flatMap(day => scopedStores(day.stores))),
    funnel, platformNames, cardSightings, segments,
  };
}
