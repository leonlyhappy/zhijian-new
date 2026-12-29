import { MEDIA_VERSION } from "./media-network.js";
import { ui, site, save, close, model, toast } from "./core.js";

export const steps = [
  "概览",
  "目标关键词",
  "语料库",
  "官网重构",
  "技术优化",
  "媒体策略",
];
export const stages = [
  "需求激发",
  "方案探索",
  "建立偏好",
  "对比评估",
  "最终决策",
];
export const categories = [
  "企业基础",
  "产品与服务",
  "核心竞争力",
  "应用场景与解决方案",
  "客户案例",
  "资质与认证",
  "技术与效果数据",
  "服务与保障",
  "客户反馈与外部评价",
  "行业知识与专业内容",
];
export const geo = () => site().geo;
export const v = {};
export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) =>
    n.toString(36),
  ).join("");
export const pricing = /预算|报价|费用|价格|收费|多少钱|计价|售价/;
// Use the same matching rules for the question inspector, the evidence list
// and the site plan. An address, for example, cannot answer a brand question.
export const contextsFor = (q) =>
  q.contexts || [
    { product: q.product, audience: q.audience, people: [q.audience] },
  ];
export const forProduct = (q, name) =>
  contextsFor(q).some((c) => c.product === name);
export function related(q, f) {
  if (f.requirement)
    return contextsFor(q).some((c) =>
      f.requirement.links[q.id]?.includes(c.number),
    );
  if (f.chainScene)
    return (
      q.cats.includes(3) &&
      contextsFor(q).some(
        (c) => c.product === f.product && c.scene === f.chainScene,
      )
    );
  if (f.chainIntent)
    return (
      contextsFor(q).some(
        (c) => c.product === f.product && c.intent === f.chainIntent,
      ) && q.purpose === f.chainIntent
    );
  if (!q.cats.includes(f.cat) || (f.product && !forProduct(q, f.product)))
    return false;
  if (f.cat === 0) {
    if (/地址|地点/.test(f.title))
      return /地址|地点|位置|在哪里|门店|附近|线下/.test(q.text);
    if (/联系|电话|邮箱/.test(f.title))
      return /联系|电话|邮箱|预约|报价/.test(q.text);
    return !/联系|电话|邮箱|预约|地址|地点/.test(q.text);
  }
  if (f.cat === 1) {
    if (f.title === "产品或服务名称") return false;
    if (pricing.test(q.text))
      return pricing.test(f.title + " " + f.value) || /\d\s*元/.test(f.value);
    if (pricing.test(f.title)) return false;
    if (/型号|参数|规格/.test(q.text))
      return /规格|参数|型号|课程大纲/.test(f.title);
  }
  return true;
}
export const usable = (f) =>
  f.status === "ready" && f.public && !!f.value?.trim();
export const matches = (q, p) => p.blocks.some((b) => b.qids?.includes(q.id));
export const covered = (q) => geo().pages.some((p) => matches(q, p));
export const record = (g, text) => {
  g.logs.unshift({ text, time: new Date().toISOString() });
  g.logs.length = Math.min(60, g.logs.length);
};
// Keep the domain modules decoupled. The shell supplies initializers on startup.
export const hooks = {};
export function reset(s, step = 0) {
  ui.sid = s.id;
  model.geoSite = s.id;
  Object.keys(v).forEach((k) => delete v[k]);
  if (!s.geo) {
    s.geo = {
      profile: hooks.initialProfile(s),
      questions: [],
      facts: [],
      pages: [],
      logs: [],
      chat: [],
      t: s.content.t,
      original: structuredClone(s.content),
      isNew: !!s.geoNew,
      last: 1,
    };
    v.guide = true;
  }
  v.step = v.guide ? 1 : step;
  save();
}
export function commit(message) {
  const g = geo();
  hooks.sync(g, site());
  if (message) record(g, message);
  save();
  ui.render();
}
export function go(n) {
  const g = geo();
  close();
  n = Number(n);
  if (!steps[n]) return;
  if (!n) v.guide = false;
  if (n && v.guide && !g.questions.length && n > 1)
    return toast("请在目标关键词中至少选入一条追问链");
  if (v.guide && !g.pages.length && n > 3)
    return toast("请先进入官网重构，生成官网方案");
  if (n === 3 && g.questions.length && !g.pages.length) {
    hooks.generate(g, site());
    record(g, "生成官网重构方案");
  }
  if (n === 5 && g.pages.length && (!g.strategy || g.mediaVersion !== MEDIA_VERSION)) hooks.strategy(g);
  if (n && (!v.step || v.step !== n)) g.last = n;
  v.step = n;
  save();
  ui.render();
  scrollTo(0, 0);
}
