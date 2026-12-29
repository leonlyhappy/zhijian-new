import { MEDIA_VERSION, networkRecipes, platforms, ecosystem } from "./media-network.js";
import { purpose } from "./media-purpose.js?v=20261229-media8";
import { usable, uid, forProduct } from "./geo-state.js";
import { dimensions, outlets, recipes, sector } from "./media-catalog.js?v=20261229-media8";
export const refKey = (t) => t.page + "|" + t.block;
const distinct = (xs) => [...new Set(xs)];
export function products(g) {
  return distinct(
    g.questions.flatMap((q) => q.contexts?.map((c) => c.product) || [q.product]).filter(Boolean),
  );
}
export function mediaInfo(t) {
  const base = outlets[t.outlet] || outlets.zhihu;
  if (t.outlet === "zhihu" && /清扫|扫地|扫拖|清洁/.test(t.product))
    return { ...base, link: "https://zhuanlan.zhihu.com/p/676537544", label: "选购问答参考" };
  return base;
}
export function sources(g) {
  const allowed = new Map(g.facts.filter(usable).map((f) => [f.id, f]));
  return g.pages.flatMap((p) =>
    p.blocks.flatMap((b) => {
      const facts = (b.fids || []).map((id) => allowed.get(id));
      if (
        facts.some(
          (f) =>
            !f ||
            (g.materialSnapshot?.[f.id] && g.materialSnapshot[f.id] !== JSON.stringify([f.title, f.value])),
        )
      )
        return [];
      return [{ p, b, facts, key: p.id + "|" + b.id }];
    }),
  );
}
function fits(r, product) {
  return !r.p.id.startsWith("product-") || r.p.title === product;
}
function rank(r, t, target) {
  const relevant = r.facts.filter((f) => !f.product || f.product === t.product);
  if (r.facts.length && !relevant.length) return -1;
  if (!fits(r, t.product)) return -1;
  const related = (r.b.qids || []).some((id) => t.qids.includes(id));
  const specific = relevant.some((f) => f.product === t.product);
  const cat = relevant.some((f) => dimensions[t.dim][1].includes(f.cat));
  const exact = target === "detail" ? r.p.id.startsWith("product-") : r.p.id === target;
  if (r.b.id === "contact" || (r.b.id === "group-5" && t.dim !== 1)) return -1;
  if (!specific && !related && !exact && !cat) return -1;
  if (t.dim !== 5 && relevant.length && relevant.every((f) => f.cat === 4)) return -1;
  return (
    (exact ? 50 : 0) +
    (specific ? 15 : 0) +
    (cat ? 20 : 0) +
    (related ? 6 : 0) +
    (relevant.length ? 3 : 0) +
    (r.b.id === "group-1" ? 2 : 0) +
    (t.dim === 4 && r.b.id.includes("fit") ? 2 : 0)
  );
}
export function citation(g, t, options = sources(g)) {
  const row = options.find((s) => s.key === refKey(t) && fits(s, t.product));
  if (!row) return;
  const { p, b } = row;
  const facts = row.facts.filter(
    (f) => (!f.product || f.product === t.product) && !["联系方式", "联系地址"].includes(f.title),
  );
  return { p, b, facts };
}
function revision(g) {
  const state = JSON.stringify([
    g.profile.company,
    g.profile.industry,
    g.profile.short,
    g.questions.map((q) => [q.id, q.text, q.product, q.stage, q.audience, q.contexts]),
    g.chains?.map((c) => c.key),
    g.facts.map((f) => [f.id, f.product, f.cat, usable(f) ? [f.title, f.value] : null]),
    g.pages.map((p) => [
      p.id,
      p.title,
      p.blocks.map((b) => [b.id, b.title, b.text, b.fields, b.fids, b.qids]),
    ]),
  ]);
  // Store a change marker without duplicating page contents or fact text in the plan.
  let n = 0;
  for (let i = 0; i < state.length; i++) n = (Math.imul(n, 31) + state.charCodeAt(i)) | 0;
  return state.length + "-" + n;
}
export function mediaOutdated(g) {
  return !!g.strategy && g.mediaRevision !== revision(g);
}
const byScore = (items, score) =>
  items
    .map((x) => [x, score(x)])
    .filter(([, n]) => n >= 0)
    .sort((a, b) => b[1] - a[1])
    .map(([x]) => x);
function titledMatch(format, text) {
  const patterns = {
    技术对照: /区别|对比|相比/,
    验证方法: /验证|实测|评测/,
    采购问答: /报价|预算|售后/,
    项目方访谈: /可核实|案例/,
    企业访谈: /企业介绍|主营|提供哪些|品牌有哪些/,
  };
  return patterns[format]?.test(text) ? 12 : 0;
}
function build(g) {
  const refs = sources(g),
    list = [];
  for (const [position, product] of products(g).entries()) {
    const qs = g.questions.filter((q) => forProduct(q, product));
    const kind = sector(g, product);
    const ideas = [
      ...recipes(g, product, qs),
      ...networkRecipes(g, product, qs, kind, position === 0, refs),
    ];
    for (const [outlet, dim, stage, target, format, title, hint, scene] of ideas) {
      const preferred = scene ? qs.filter((q) => (q.text + q.audience).includes(scene)) : qs;
      const pool = preferred.length ? preferred : qs;
      const matching = pool.filter((q) => q.stage === stage);
      const ranked = byScore(matching.length ? matching : pool, (q) => {
        const patterns = [
          /公司|品牌|企业/,
          /地位/,
          /参数|规格|选型|电机|适用/,
          /技术|参数|电机|原理/,
          /场景|适合|工况|地毯|毛/,
          /项目|案例|客户/,
          /效果|成本|能耗|实测|对比|电费/,
          /价格|报价|预算|售后|服务/,
        ];
        const specific = [
          /公司|企业介绍|主营/,
          /行业/,
          /选型|参数|电机/,
          /技术|参数|电机|区别/,
          /生产线|工况/,
          /可核实|案例/,
          /验证|效果数据|电费/,
          /报价|费用/,
        ][dim];
        const match = titledMatch(format, q.text);
        return (
          match +
          (specific.test(q.text) ? 6 : 0) +
          (q.text.includes(product) ? 2 : 0) +
          (patterns[dim].test(q.text) ? 5 : 0) +
          Math.max(0, 4 - Math.abs(stage - q.stage)) +
          (q.cats.some((c) => dimensions[dim][1].includes(c)) ? 2 : 0)
        );
      });
      const q = ranked[0];
      if (!q) continue;
      const ctx =
        q.contexts?.find((c) => c.product === product && (!scene || c.audience.includes(scene))) ||
        q.contexts?.find((c) => c.product === product);
      const t = {
        id: uid(),
        key: JSON.stringify([product, outlet, dim, format]),
        product,
        outlet,
        dim,
        format,
        title: title || q.text,
        hint,
        stage: q.stage,
        audience: ctx?.audience || q.audience,
        scene: ctx?.scene || "",
        qids: ranked.slice(0, 3).map((x) => x.id),
        channel: outlets[outlet].type,
        priority: (kind === "industrial"
          ? ["gong", "ca"]
          : kind === "clean"
            ? ["zol", "zhihu"]
            : ["zhihu"]
        ).includes(outlet)
          ? 0
          : [4, 5, 6].includes(outlets[outlet].type) || ["kr", "caixin", "qqnews"].includes(outlet)
            ? 2
            : 1,
      };
      const pick = byScore(refs, (r) => rank(r, t, target))[0];
      t.page = pick?.p.id || "";
      t.block = pick?.b.id || "";
      list.push(t);
    }
  }
  return list;
}
export function strategy(g) {
  const prior = g.strategy || [],
    next = build(g);
  // Keep custom choices and planned items across source refreshes, including the previous UI.
  for (const old of prior) {
    const match = old.key && next.find((x) => x.key === old.key);
    if (match && old.id) match.id = old.id;
    if (!old.edited && !old.planned && !old.custom) continue;
    if (!match) {
      const copy = {
        ...old,
        dim: old.dim ?? [4, 2, 5, 6, 7][old.stage],
        format: old.format || "自定义选题",
        priority: old.priority ?? 1,
        custom: true,
      };
      if (!Object.hasOwn(outlets, copy.outlet))
        copy.outlet =
          (g.mediaVersion !== MEDIA_VERSION &&
            ["gong", "elec", "zhihu", "tex", "vascat", "zol", "kr", "smzdm"][old.channel]) ||
          next.find((t) => t.channel === old.channel && t.product === old.product)?.outlet ||
          Object.keys(outlets).find((k) => outlets[k].type === old.channel) ||
          "zhihu";
      copy.channel = outlets[copy.outlet].type;
      delete copy.quote;
      next.push(copy);
    } else {
      for (const k of ["id", "planned", "date", "edited"]) match[k] = old[k];
      if (old.edited) {
        for (const k of [
          "title",
          "hint",
          "priority",
          "format",
          "dim",
          "product",
          "audience",
          "scene",
          "stage",
          "qids",
        ])
          match[k] = old[k];
        if (Object.hasOwn(outlets, old.outlet)) match.outlet = old.outlet;
        match.channel = outlets[match.outlet].type;
        if (old.manualRef) Object.assign(match, { manualRef: true, page: old.page, block: old.block });
      }
    }
  }
  g.strategy = next;
  g.mediaRevision = revision(g);
  g.mediaVersion = MEDIA_VERSION;
}
export function priority(rows) {
  return Math.min(...rows.map((t) => t.priority));
}
const platformOrder = Object.keys(platforms);
export function grouped(rows) {
  const keys = distinct(rows.map((t) => t.outlet));
  return keys
    .map((key) => rows.filter((t) => t.outlet === key))
    .sort(
      (a, b) =>
        a[0].channel - b[0].channel ||
        (a[0].channel === ecosystem
          ? platformOrder.indexOf(mediaInfo(a[0]).platform) -
            platformOrder.indexOf(mediaInfo(b[0]).platform)
          : 0) ||
        priority(a) - priority(b),
    );
}
export function guidance(g, t, ref) {
  const q = t.qids
    .map((id) => g.questions.find((x) => x.id === id))
    .find((q) => q && forProduct(q, t.product));
  const reason = purpose(t, ref, mediaInfo(t));
  return {
    ...reason,
    q,
    outline: [
      q ? `从「${q.text}」切入，说明${t.audience}的实际需求。` : "目标问题已变化，需更新本选题。",
      t.hint,
      reason.point
        ? `文末链接至「${ref.p.title}」，将官网说明与现场记录分开标注。`
        : "给读者一份核对清单，取得材料后再补充结论。",
    ],
  };
}
