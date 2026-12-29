import {
  $,
  actions as A,
  btn,
  esc,
  ic,
  ui,
  modal,
  close,
} from "../core.js";
import { geo, v, usable } from "../geo-state.js";
import { assess, states } from "./requirements.js";
import "./sheet.js";

const key = (n) => String(n).padStart(2, "0");
const tabs = {
  routes: "按追问链",
  library: "按语料分类",
};
const byStatus = (x) => ["key", "part", "full"].indexOf(x.status);
const state = () => (v.ev ??= {});
function render(patch, reset = false) {
  const list = $(".ev-list"),
    path = $(".ev-path");
  const scroll = list?.scrollTop || 0,
    offset = list?.scrollLeft || 0,
    shift = path?.scrollLeft || 0;
  Object.assign(state(), patch);
  ui.render();
  if (!reset && $(".ev-list")) {
    $(".ev-list").scrollTop = scroll;
    $(".ev-list").scrollLeft = offset;
    if ($(".ev-path") && !patch.id) $(".ev-path").scrollLeft = shift;
  }
}
A.evTab = (tab) => {
  render({ tab }, true);
  if (tab === "routes") revealSelection();
};
A.evSelect = (id) => render({ id: Number(id), step: null, focus: null });
A.evStep = (step) =>
  render({ step: step === "all" || state().step === +step ? null : +step, focus: null });

const pill = (type, text) => `<span class="ev-pill ev-${type}">${text}</span>`;
export function corpusSummary(rows, action, chained = true, totalLabel = "所需语料") {
  const count = (key) => rows.filter((r) => r.state === key).length;
  const total = rows.length;
  const ready = count("ready");
  const share = total ? Math.round(1000 * ready / total) / 10 : 0;
  const description = chained ? "已核实且允许公开" : "已整理";
  const internal = count("private");
  const stat = (key, label, value) => btn(
    action + ":" + key,
    `<span>${label}</span><b>${value}</b>`,
    "gf-stat gf-" + key,
  );
  return `<div class="gf-summary">
    <div class="gf-ratio" title="${chained ? "全部已选追问链去重后的" : ""}${totalLabel}中${description}的占比（${ready}/${total}）${internal ? "，另有 " + internal + " 条仅内部使用" : ""}">
      <span class="gf-ring" style="--share:${share}%" aria-hidden="true"></span>
      语料完整度 <b>${total ? share + "%" : "—"}</b>
    </div>
    ${stat("all", totalLabel, total)}
    ${stat("ready", chained ? "已具备" : "已整理", ready)}
    ${stat("missing", "待补充", count("missing"))}
    ${stat("review", "待核实", count("review"))}
  </div>`;
}
function routeItem({ c, count, rows }, selected) {
  return btn(
    "evSelect:" + c.number,
    `<b>${key(c.number)}　${esc(c.scene)} → ${esc(c.intent)}</b>
 <span class="ev-progress"><span><i style="width:${(100 * count) / (rows.length || 1)}%"></i></span>${count} / ${rows.length} 已具备</span>`,
    "ev-item",
    `aria-pressed="${selected}"`,
  );
}
function answers(step, c) {
  const { q, rows } = step;
  const ready = rows.filter((r) => r.state === "ready"),
    gaps = rows
      .filter((r) => r.state !== "ready")
      .sort((a, b) => Number(b.critical) - Number(a.critical));
  const facts = ready
    .map(
      ({ f }) =>
        `<span>${esc(f.title)}为${esc(f.value)}。<small>〔${esc(f.source)}〕</small></span>`,
    )
    .join("");
  const scenario = /双层.*垫|卡在孔|猫砂垫/.test(q.text);
  const limit = scenario
    ? ready.some((r) => r.f.title === "双层猫砂垫清洁测试")
      ? "已有样本的测试结果，仍需确认您家垫子的材质和适用范围。"
      : "仅凭吸力参数，无法确定这款机器能否吸出垫子孔里的猫砂。"
    : q.purpose === "问价格"
      ? "现在还不能确认所选配置的到手价。"
      : q.purpose === "问电话"
        ? "当前没有可以确认的官方咨询电话。"
        : q.stage === 0
          ? "仅凭现有资料，还无法判断这款产品是否适合您的使用场景。"
          : "目前的资料还不足以给出确定答案。";
  const current =
    facts +
    (gaps.length
      ? `${!facts || gaps[0].critical ? limit : ""}还需核实${gaps.map((r) => "「" + esc(r.f.title) + "」").join("、")}。`
      : "");
  const field = (f) => `<mark>〔待补 · ${esc(f.title)}〕</mark>`;
  const templates = {
    问价格:
      "按所选配置，整套到手价格为〔含税总价〕，包含〔配件与服务〕，报价有效至〔日期〕。",
    问电话: "可拨打〔官方电话〕，接听时间为〔服务时段〕。",
    查官网: "可以在〔官网详情页 URL〕核实型号和配置。",
    要链接: "这个版本可通过〔已核实的产品链接〕办理，适用条件为〔办理条件〕。",
    找门店: "可前往〔门店名称和地址〕体验，〔样机型号与预约方式〕。",
    问渠道: "该版本的授权渠道包括〔授权渠道〕，由〔责任方〕提供售后服务。",
    约上门:
      "在〔覆盖范围〕内，可通过〔预约入口〕安排上门，费用为〔收费标准〕。",
  };
  const mask = (t) =>
    esc(t).replace(/〔(.+?)〕/g, "<mark>〔待补 · $1〕</mark>");

  const test = gaps.some((x) => x.f.title === "双层猫砂垫清洁测试");
  const mat = gaps.some((x) => x.f.title === "特殊材质适用说明");
  const option = scenario
    ? (test
        ? "用〔猫砂类型和工作模式〕测试后，垫子孔内的残留量为〔实测结果〕。"
        : "") +
      (mat
        ? "这款机器适用于〔垫子材质与孔径〕，使用时请注意〔限制条件〕。"
        : "")
    : templates[q.purpose];
  const preview = !gaps.length
    ? "现有证据已齐全，可沿用当前回答。"
    : option
      ? mask(option)
      : q.stage === 0
        ? `在${esc(c.scene)}场景下，${esc(c.product)} 适用于<mark>〔待补 · 使用条件〕</mark>，选择前还需注意<mark>〔待补 · 限制条件〕</mark>。`
        : `根据${gaps.map((r) => field(r.f)).join("、")}，${esc(c.product)} 在<mark>〔待补 · 适用条件〕</mark>下，<mark>〔待补 · 具体结论〕</mark>。`;
  return `<div class="ev-focus"><b>${esc(q.text)}</b></div>
 <div class="ev-ai"><b>${ic("spark")} AI 模拟回答</b></div>
 <div class="ev-answers"><section><b>依据当前语料</b><p>${current || "暂时没有可用于公开回答的证据。"}</p></section><section><b>补齐后的回答示例</b><p>${preview}</p></section></div>`;
}
function table(rows) {
  return `<div class="ev-table"><div class="ev-row ev-head"><span>语料名称</span><span>已有内容与所需字段</span><span>关联追问链</span><span>状态</span><span>操作</span></div>
 ${
   rows
     .map(({ f, state: st, routes, critical }) => {
       const edit = st !== "ready";
       const action =
         st === "missing"
           ? "补充"
           : st === "review"
             ? "核实"
             : st === "private"
               ? "授权"
               : "查看";
       return `<div class="ev-row${state().focus === f.id ? " ev-highlight" : ""}"><div>${btn("gLocateFact:" + f.id, esc(f.title), "ev-title")}<small>${critical ? "<em>关键</em>" : "支持材料"}</small></div>
 <div><span class="ev-value">${esc(f.value || f.requirement.fields)}</span><small>${esc(f.value ? f.source : f.requirement.why)}</small></div>
 <div>${btn("evImpact:" + f.id, routes.length + " 条", "link mini")}</div>
 <div>${pill(st, states[st])}</div><div>${btn((edit ? "gfEdit:" : "gLocateFact:") + f.id, action, "link mini")}</div></div>`;
     })
     .join("") || '<div class="ev-empty">当前范围内没有匹配的语料</div>'
 }</div>`;
}
A.evImpact = (id) => {
  const f = geo().facts.find((f) => f.id === id);
  if (!f?.requirement) return;
  const links = f.requirement.links;
  const questions = new Map(geo().questions.map((q) => [q.id, q.text]));
  const numbers = new Set(Object.values(links).flat());
  const routes = geo().chains.filter((c) => numbers.has(c.number));
  const html = routes.map((c) => {
    const steps = c.qids.map((qid, i) => links[qid]?.includes(c.number)
      ? btn(
          "evJump:" + c.number + ":" + i + ":" + id,
          `<span>第 ${i + 1} 问　${esc(questions.get(qid))}</span>${ic("arrow")}`,
          "gz-option",
        )
      : "").join("");
    return `<section class="ev-linked"><b>${key(c.number)}　${esc(c.product)} · ${esc(c.audience)}</b>
      <small>${esc(c.scene)} → ${esc(c.intent)}</small>${steps}</section>`;
  }).join("");
  modal(
    esc(f.title),
    `<p>共关联 ${routes.length} 条追问链，选择问题查看这条语料的用法。</p>${html}`,
    "gz-modal",
  );
};
function revealSelection() {
  for (const selector of [".ev-item[aria-pressed=true]", ".ev-step[aria-pressed=true]"]) {
    const item = $(selector);
    if (!item) continue;
    const list = item.parentElement;
    const box = item.getBoundingClientRect(), bounds = list.getBoundingClientRect();
    if (box.top < bounds.top || box.bottom > bounds.bottom)
      list.scrollTop += box.top - bounds.top;
    if (box.left < bounds.left || box.right > bounds.right)
      list.scrollLeft += box.left - bounds.left;
  }
}
A.evJump = (n, step, focus) => {
  close();
  v.ev = { tab: "routes", id: +n, step: +step, focus };
  ui.render();
  revealSelection();
  $(".ev-highlight")?.scrollIntoView({ block: "nearest" });
};
function detail(item) {
  const { c, steps, rows } = item;
  const step = steps[state().step];
  const visible = step?.rows || rows;
  return `<section class="ev-detail">
 <div class="ev-path">${steps.map((x, i) => btn("evStep:" + i, `<span class="ev-node ev-${x.status}">${i + 1}</span><span class="ev-text">${esc(x.q.text)}</span><small>${x.count} / ${x.rows.length} 已具备</small>`, "ev-step", `aria-pressed="${x === step}" title="${esc(x.q.text)}"`)).join("")}</div>
 ${step ? answers(step, c) : ""}
 <div class="ev-line ev-evidence-title"><b>${step ? "本轮问题所需语料" : "整条链所需语料"}　${visible.length}</b><div class="row wrap">
   ${step ? btn("evStep:all", "查看整条链", "link mini") : ""}
   ${btn("gfLinked:" + c.number + (step ? ":" + state().step : ""), "按分类查看" + ic("arrow"), "link mini")}
 </div></div>
 ${table(visible)}</section>`;
}
function routesView({ chains }) {
  const s = state();
  const rows = [...chains].sort((a, b) => byStatus(a) - byStatus(b) || a.c.number - b.c.number);
  const current = rows.find((x) => x.c.number === s.id) || rows[0];
  if (current?.c.number !== s.id) {
    s.step = null;
    s.id = current?.c.number;
  }
  return {
    sidebar: `<div class="ev-line"><b>追问链 <span>${rows.length}</span></b></div>
      <div class="ev-list">${rows.map((x) => routeItem(x, x === current)).join("")}</div>`,
    main: current ? detail(current) : '<div class="ev-empty">暂无追问链</div>',
  };
}
// Compare saved material, not the active tab, page, or filters. An edited
// record counts once even when several chains need it.
const factKey = f => JSON.stringify([f.title, f.cat, f.product, f.value, f.source, f.kind, f.status, f.public, f.previous]);
export function changedFacts(g) {
  v.evBaseline ??= new Map(g.facts.map(f => [f.id, factKey(f)]));
  const current=new Set(g.facts.map(f=>f.id));
  const removed=[...v.evBaseline.keys()].filter(id=>!current.has(id)).length;
  return removed + g.facts.filter(f => f.edited && v.evBaseline.get(f.id) !== factKey(f)).length;
}
export const completedFacts = (tasks) => tasks.filter(({ f }) => usable(f)).length;

function nextStep(g, tasks) {
  const updated = changedFacts(g);
  const ready = completedFacts(tasks);
  const status = updated ? "已更新 " + updated + " 条语料" : "已完成 " + ready + " 条语料";
  return btn("evNext", `<span aria-live="polite">${status}</span>下一步 · 官网重构${ic("arrow")}`,
    "primary ev-next", updated ? 'title="本轮新增、修改或删除的语料，含待核实内容。只有核实且可公开的语料进入官网。"' : 'title="已核实且可公开的所需语料条数"');
}

export function evidenceView(library) {
  const g=geo();
  const chained=!!g.chains?.length;
  const tab = !chained || state().tab === "library" ? "library" : "routes";
  const all = chained ? assess(g) : {tasks:g.facts.map(f=>({f,state:f.status}))};
  const {sidebar, main} = tab === "library" ? library(all.tasks) : routesView(all);
  const switches=chained ? `<div class="ev-tabs gw-tabs">${Object.entries(tabs)
       .map(([k, t]) => btn("evTab:" + k, t, "", `aria-pressed="${k === tab}"`))
       .join("")}</div>` : "<h3>语料分类</h3>";
  return `<div class="ev-wrap ev-layout gw-split">
    <aside class="ev-aside gw-rail">${switches}${sidebar}</aside>
    <div class="ev-main gw-main">${chained ? corpusSummary(all.tasks,"gfRequired") : corpusSummary(all.tasks,"gfOverview",false,"全部语料")}
      <div class="ev-content">${main}</div>
    </div>
    ${nextStep(g, all.tasks)}
  </div>`;
}
