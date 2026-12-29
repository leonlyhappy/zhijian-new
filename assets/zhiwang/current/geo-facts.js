import { planNeeds, stateOf, states } from "./chain/requirements.js";
import { evidenceView } from "./chain/evidence.js?v=20261227-stages";
import {
  $,
  actions as A,
  btn,
  changes,
  close,
  esc,
  footer,
  forms,
  ic,
  modal,
  plain,
  toast,
  ui,
} from "./core.js";
import {
  categories,
  commit,
  geo,
  go,
  pricing,
  related,
  contextsFor,
  forProduct,
  stages,
  uid,
  usable,
  v,
} from "./geo-state.js";
import { importFile } from "./office.js";
import { hasSearch, request } from "./geo-provider.js";

const labels = { ready: "已整理", missing: "待补充", review: "待核实" };
const kinds = [
  "企业自主陈述",
  "企业内部数据",
  "客户实际数据",
  "第三方独立证明",
  "外部媒体信息",
];
const checks = [
  "保留原始表述，涉及效果的主张需要数据支持。",
  "核对型号、测试方法、统计区间及适用范围。",
  "核对项目工况、比较基准、统计周期和客户公开授权。",
  "核对出具机构、检测对象、报告有效期及结论范围。",
  "核对原始出处，同一份材料的转载不重复计为独立证明。",
];
const tips = [
  "补充企业定位、主要业务、资历和联系方式，帮助核实企业身份。",
  "补充具体型号、主要规格、服务范围和适用条件，帮助客户判断是否适用。",
  "说明与其他方案的具体差异，并附上可核实的依据。",
  "说明适用行业、客户痛点、实施条件、方案和步骤。",
  "补充客户行业、原有问题、采用产品、实施方案、前后效果及客户授权。",
  "补充证书名称、颁发机构、编号、范围和有效期。",
  "提供测试条件、基准、样本、时间和结果，说明量化效果的适用范围。",
  "说明交付周期、售后服务范围、响应时间、质保和限制条款。",
  "提供可追溯的客户反馈或第三方评测，核实身份、出处和公开授权。",
  "补充选型指南、行业标准或常见问题，说明适用前提及参考来源。",
];
const icons = [
  "building-2",
  "box",
  "spark",
  "layout",
  "briefcase-business",
  "badge-check",
  "chart-bars",
  "shield",
  "message-square",
  "book2",
];
const asText = (x) => String(x ?? "").trim();
const uniq = (a) => [...new Set(a.filter(Boolean))];
const productNames = (g) =>
  g.chains
    ? uniq(g.chains.map((c) => c.product))
    : uniq([
        ...g.profile.products.map((p) => p.name),
        ...g.questions.flatMap(contextsFor).map((c) => c.product),
      ]);
const findFact = (id) => geo().facts.find((f) => f.id === id);
const statusTag = (f) => {
  const key = geo().chains?.length ? stateOf(f) : f.status;
  const label = geo().chains?.length ? states[key] : labels[key];
  return `<span class="gf-status gf-${key}">${label || "待核实"}</span>`;
};

// A stable origin key lets us refresh generated rows without replacing edits or
// resurrecting deleted evidence. Manual entries keep their own IDs.
export function syncFacts(g, site) {
  const p = g.profile,
    data = site?.content?.data || {};
  g.facts ||= [];
  const requirements = planNeeds(g);
  for (const f of g.facts) delete f.requirement;
  const removed = new Set(g.removedFactKeys || []),
    existing = new Map(g.facts.map((f) => [f.originKey, f]));
  const matched = new Set();
  function add(
    originKey,
    cat,
    title,
    text,
    product = "",
    source = p.source || "企业资料",
    kind = kinds[0],
    verify = false,
  ) {
    matched.add(originKey);
    if (removed.has(originKey) && !requirements.has(originKey)) return;
    if (g.chains && !text && !requirements.has(originKey)) return;
    const value = asText(text),
      old = existing.get(originKey);
    if (old?.edited) {
      if (value && value !== old.originValue && value !== old.value) {
        old.status = "review";
        old.previous = { value, source, label: "新来源" };
      }
      old.originValue = value;
      return;
    }
    if (
      old &&
      old.value === value &&
      old.title === title &&
      old.product === product
    )
      return;
    const row = {
      id: old?.id || uid(),
      originKey,
      originValue: value,
      cat,
      title,
      value,
      product,
      source: value ? source : "",
      kind,
      status: !value ? "missing" : verify ? "review" : "ready",
      public: !!value && !verify,
    };
    if (old) Object.assign(old, row);
    else if (
      !g.facts.some(
        (f) => f.cat === cat && f.product === product && f.title === title,
      )
    )
      g.facts.push(row);
  }
  const needs = (cat, prod = "") =>
    g.questions.some(
      (q) => q.cats.includes(cat) && (!prod || forProduct(q, prod)),
    );
  add("about", 0, "企业介绍", p.desc || p.company);
  add(
    "phone",
    0,
    "联系方式",
    p.phone,
    "",
    p.source,
    kinds[0],
    p.phone !== data.phone,
  );
  add(
    "address",
    0,
    "联系地址",
    p.address,
    "",
    p.source,
    kinds[0],
    p.address !== data.address,
  );
  const education = /学校|教育|培训/.test(p.industry + " " + p.desc);
  for (const product of p.products) {
    const n = product.name,
      source = product.source || p.source || "产品资料";
    if (!n || (g.chains && !g.chains.some((c) => c.product === n))) continue;
    const entry = (cat, key, title, val = "", kind = kinds[0]) => {
      if (!val && !needs(cat, n)) return;
      add(key + ":" + n, cat, title, val, n, source, kind);
    };
    // A confirmed name is usable even when the description is still missing.
    if (!product.body && !product.params) entry(1, "name", "产品或服务名称", n);
    entry(1, "product", education ? "课程介绍" : "产品介绍", product.body);
    entry(1, "spec", education ? "课程大纲与课时" : "规格参数", product.params);
    if (
      g.questions.some((q) => forProduct(q, n) && pricing.test(q.text)) &&
      !pricing.test([product.params, product.body].join(" "))
    )
      entry(
        1,
        "pricing",
        education ? "收费标准与计费条件" : "报价范围与计价条件",
      );
    entry(2, "strength", education ? "师资与课程特色" : "差异化优势");
    if (!g.chains)
      entry(
        3,
        "scenario",
        education ? "适学人群与教学安排" : "适用场景与实施方案",
      );
    entry(
      6,
      "effect",
      education ? "学习成果与评估标准" : "实测效果与条件",
      "",
      kinds[1],
    );
    entry(
      8,
      "review",
      education ? "学员反馈与授权" : "客户评价与授权",
      "",
      kinds[2],
    );
    entry(9, "faq", education ? "报名与常见问题" : "选型与常见问题");
  }
  const sameCompany = !data.company || p.company === data.company;
  const cases = [...(sameCompany ? data.cases || [] : []), ...(p.cases || [])],
    awards = [...(sameCompany ? data.awards || [] : []), ...(p.awards || [])];
  for (const c of cases) {
    const title = c.name || "客户案例";
    const product = p.products.find((x) => {
      const serial = x.name.match(/^[a-zA-Z]+[\w-]*\d[\w-]*/)?.[0];
      return x.name && (title + " " + c.body).includes(serial || x.name);
    });
    add(
      "case:" + title,
      4,
      title,
      plain(c.body || ""),
      product?.name || "",
      c.source || "官网案例",
    );
  }
  if (!cases.length && needs(4)) add("case", 4, "客户项目案例", "");
  for (const a of awards)
    if (a.name)
      add(
        "award:" + a.name,
        5,
        "资质与荣誉 · " + a.name,
        a.name,
        "",
        a.source || "企业资料",
      );
  if (!awards.length && needs(5))
    add("credential", 5, "资质证明与报告", "", "", "", kinds[3]);
  if (needs(7))
    add("service", 7, education ? "服务与退费政策" : "交付与售后政策", "");
  if (!p.products.length)
    categories.forEach((name, cat) => {
      if (
        needs(cat) &&
        !g.facts.some((f) => f.cat === cat && f.originKey !== "gap:" + cat)
      )
        add("gap:" + cat, cat, name, "");
    });
  for (const [key, item] of requirements) {
    const { product, cat, title, fields, why, links, critical } = item;
    if (!matched.has(key))
      add(
        key,
        cat,
        title,
        "",
        product,
        "",
        kinds[cat === 6 || cat === 3 ? 1 : cat === 4 ? 2 : cat === 8 ? 3 : 0],
      );
    const f =
      g.facts.find((f) => f.originKey === key) ||
      g.facts.find(
        (f) => f.product === product && f.cat === cat && f.title === title,
      );
    if (!f) continue;
    if (f.originKey) matched.add(f.originKey);
    f.requirement = { fields, why, links, critical };
    if (key.startsWith("chainScene:"))
      f.chainScene = JSON.parse(key.slice(11))[1];
    if (key.startsWith("chainIntent:"))
      f.chainIntent = JSON.parse(key.slice(12))[1];
  }
  // Changing the selection must not invalidate the evidence in an existing
  // draft. Keep the original IDs until the customer updates those pages.
  const cited = new Set(
    g.pages.flatMap((page) => page.blocks.flatMap((block) => block.fids)),
  );
  g.facts = g.facts.filter(
    (f) =>
      !f.originKey ||
      f.edited ||
      matched.has(f.originKey) ||
      (g.chains &&
        cited.has(f.id) &&
        p.products.some((product) => product.name === f.product) &&
        !g.chains.some((path) => path.product === f.product)),
  );
}

const state = () =>
  (v.gf ||= {
    cat: -1,
    filter: "all",
    product: "",
    stage: "",
    scene: "",
    intent: "",
    audience: "",
    term: "",
    page: 0,
  });
const options = (arr, selected) =>
  arr
    .map(
      ([value, name]) =>
        `<option value="${esc(value)}" ${String(value) === String(selected) ? "selected" : ""}>${esc(name)}</option>`,
    )
    .join("");
const menu = (name, text, entries, choice) =>
  `<select name="gf${name}" aria-label="${text}">${options([["", text], ...entries], choice)}</select>`;
function priority(n, top) {
  return n === 0
    ? "低"
    : n >= top * 0.65
      ? "高"
      : n >= top * 0.25
        ? "中"
        : "低";
}
const pageSize = 8;
function scopedQuestion(q, s) {
  if (s.question && s.question !== q.id) return null;
  if (s.stage !== "" && q.stage !== Number(s.stage)) return null;
  const contexts = contextsFor(q).filter(
    (c) =>
      (s.chain == null || s.chain === c.number) &&
      (!s.product || c.product === s.product) &&
      (!s.audience || c.people.includes(s.audience)) &&
      (!s.scene || c.scene === s.scene) &&
      (!s.intent || c.intent === s.intent),
  );
  return contexts.length ? { ...q, contexts } : null;
}
export function factsView() {
  return evidenceView(categoryView);
}
function categoryView(requiredRows) {
  const g = geo(),
    s = state(),
    products = productNames(g);
  if (!products.includes(s.product)) s.product = "";
  const contexts = g.questions
    .flatMap(contextsFor)
    .filter((c) => !s.product || c.product === s.product);
  const audiences = uniq(contexts.flatMap((c) => c.people));
  if (!audiences.includes(s.audience)) s.audience = "";
  const selected = contexts.filter(
    (c) => !s.audience || c.people.includes(s.audience),
  );
  const scenes = uniq(selected.map((c) => c.scene).filter(Boolean));
  if (!scenes.includes(s.scene)) s.scene = "";
  const intents = uniq(
    selected
      .filter((c) => !s.scene || c.scene === s.scene)
      .map((c) => c.intent)
      .filter(Boolean),
  );
  if (!intents.includes(s.intent)) s.intent = "";
  const questions = g.questions
    .map((q) => scopedQuestion(q, s))
    .filter(Boolean);
  const scoped = !!(
    s.chain != null ||
    s.audience ||
    s.product ||
    s.scene ||
    s.intent ||
    s.stage !== ""
  );
  const chained = !!g.chains?.length;
  // Reuse the chain view's deduplication and critical-evidence ordering.
  const source = s.required && requiredRows ? requiredRows : g.facts.map((f) => ({
    f, state: chained ? stateOf(f) : f.status,
  }));
  const all = source
    .map((row) => ({
      ...row,
      n: questions.filter((q) => related(q, row.f)).length,
    }))
    .filter((row) => !scoped || row.n > 0);
  const total = all.length;
  const statusNames = chained ? states : labels;
  const filters = ["all", "ready", "missing", "review"];
  if (s.filter === "private" || all.some((r) => r.state === "private"))
    filters.push("private");
  const rows = all.filter(
    ({ f }) =>
      (s.cat < 0 || s.cat === f.cat) &&
      (!s.term ||
        [f.title, f.product, f.value, f.source, f.requirement?.fields]
          .join(" ")
          .toLowerCase()
          .includes(s.term.toLowerCase())),
  );
  const list = rows.filter(
    (row) => s.filter === "all" || s.filter === row.state,
  );
  if (!s.required && (s.filter === "missing" || s.filter === "review"))
    list.sort((a, b) => b.n - a.n);
  const top = Math.max(1, ...all.map((row) => row.n));
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  s.page = Math.min(Math.max(0, s.page), pages - 1);
  const scope = s.chain == null ? "全部追问链所需语料"
    : `追问链 ${String(s.chain).padStart(2, "0")}${s.question ? " · 第 " + (s.step + 1) + " 问" : " · 整条链"}`;
  const folder = (cat, name) =>
    btn(
      "gfCategory:" + cat,
      `${ic(icons[cat] || "folder")}<span>${name}</span><small>${cat < 0 ? total : all.filter((r) => r.f.cat === cat).length}</small>`,
      cat === s.cat ? "gf-picked" : "",
      `aria-pressed="${s.cat === cat}"`,
    );
  const sidebar = `<div class="gf-cats" aria-label="语料分类">${folder(-1, s.required || scoped ? "筛选范围" : "全库语料")}${categories.map((n, i) => folder(i, n)).join("")}</div>`;
  const toolbar = `${s.required ? `<div class="gf-scope">
      ${btn("gfReset", scope + ic("close"), "mini", 'aria-label="清除追问链筛选"')}
      <span>${esc(questions.find((q) => q.id === s.question)?.text || "")}</span>
    </div>` : ""}
    <div class="gf-toolbar">
      <div class="gf-filters">
        ${menu(
          "Product",
          "全部产品",
          products.map((n) => [n, n]),
          s.product,
        )}
        ${menu(
          "Audience",
          "全部客群",
          audiences.map((n) => [n, n]),
          s.audience,
        )}
        ${
          scenes.length
            ? menu(
                "Scene",
                "全部场景",
                scenes.map((n) => [n, n]),
                s.scene,
              )
            : ""
        }
        ${
          intents.length
            ? menu(
                "Intent",
                "全部转化意图",
                intents.map((n) => [n, n]),
                s.intent,
              )
            : ""
        }
        ${menu(
          "Stage",
          "全部决策阶段",
          stages.map((n, i) => [i, n]),
          s.stage,
        )}
      </div>
      <div class="row wrap">${hasSearch ? btn("gfSearchWeb", ic("globe") + "检索公开资料") : ""}${btn("gfImport", ic("upload") + "导入资料")}${chained ? btn("evExport", ic("download") + "导出收集表", "", 'title="导出全部待补充与待核实任务"') : ""}${btn("gfEdit", ic("plus") + "新增语料", "primary")}</div>
    </div>`;
  const main = `<div class="gf-main">
        <div class="gf-tabs">
          <div class="gf-tablist">${filters.map((k) => btn("gfStatus:" + k, `${statusNames[k] || "全部"} <small>${k === "all" ? rows.length : rows.filter((row) => row.state === k).length}</small>`, s.filter === k ? "gf-current" : "", `aria-pressed="${s.filter === k}"`)).join("")}</div>
          <form id="gfSearch" role="search"><input name="gfTerm" aria-label="搜索语料" placeholder="搜索语料或来源" value="${esc(s.term)}" type="search">${s.term ? btn("gfClear", ic("close"), "quiet", 'aria-label="清除搜索"') : '<button class="quiet" aria-label="搜索语料">' + ic("search-chart") + "</button>"}</form>
        </div>
        <div class="gf-list">
          <div class="gf-row gf-head"><span>语料与来源</span><span>内容摘要</span><span>${chained ? "关联范围" : "关联问题"}</span><span>状态</span><span>操作</span></div>
          ${
            list
              .slice(s.page * pageSize, (s.page + 1) * pageSize)
              .map(({ f, n }) => renderRow(f, n, priority(n, top)))
              .join("") ||
            `<div class="gf-empty">${ic("folder")}<p>${s.term || scoped || s.filter !== "all" ? "当前筛选条件下没有语料" : "这个分类暂时没有内容"}</p>${s.term || scoped || s.filter !== "all" ? btn("gfReset", "重置筛选", "link") : btn("gfEdit", "新增语料", "link")}</div>`
          }
        </div>
        <div class="gf-bottom"><small>${s.required ? "优先展示关键证据和关联追问链较多的语料。" : s.filter === "missing" ? "已按关联问题数量排序。" : "仅已核实且允许公开的内容可用于官网。"}缺少部分语料也可继续。</small>
          ${pages > 1 ? `<div class="row">${btn("gfPage:-1", ic("back"), "mini", 'aria-label="上一页" ' + (!s.page ? "disabled" : ""))}<small>${s.page + 1} / ${pages}</small>${btn("gfPage:1", ic("arrow"), "mini", 'aria-label="下一页" ' + (s.page + 1 >= pages ? "disabled" : ""))}</div>` : ""}
        </div>
      </div>`;
  return {sidebar, main: `<div class="gf-view">${toolbar}${main}</div>`};
}

function renderRow(f, n, rank) {
  const action = "gLocateFact:" + f.id;
  const missing = f.status === "missing";
  const routes = f.requirement ? new Set(Object.values(f.requirement.links).flat()).size : 0;
  const internal = geo().chains?.length && stateOf(f) === "private";
  return `<div class="gf-row">
    <div>${btn(action, esc(f.title), "gf-title")}<small title="${esc(f.source)}">${esc([categories[f.cat], f.source].filter(Boolean).join(" · "))}</small></div>
    <div class="gf-abstract">${f.product ? `<small>${esc(f.product)}</small>` : ""}<span>${esc(f.value || f.requirement?.fields || tips[f.cat])}</span></div>
    <div class="gf-links">
      ${btn(action + ":scope", n + " 个问题", "link mini")}
      ${routes ? btn("evImpact:" + f.id, routes + " 条链", "link mini", 'title="查看全部关联追问链"') : ""}
    </div>
    <div>${statusTag(f)}${missing ? `<small>${rank}优先级</small>` : !internal && !usable(f) && f.status === "ready" ? "<small>仅内部</small>" : ""}</div>
    ${btn(f.status === "ready" && !internal ? action : "gfEdit:" + f.id, internal ? "授权" : missing ? "补充" : f.status === "review" ? "核实" : "查看", "gf-open " + (missing ? "active" : "link") + " mini")}
  </div>`;
}

function refresh(values = {}) {
  Object.assign(state(), { page: 0, ...values });
  ui.render();
}
A.gfOverview = (filter) => refresh({ cat: -1, term: "", filter });
function openLibrary(scope) {
  v.gf = undefined;
  Object.assign(state(), { required: true }, scope);
  A.evTab("library");

}
A.gfRequired = (filter) => openLibrary({ filter });
A.gfLinked = (number, step) => {
  const chain = geo().chains.find((c) => c.number === +number);
  if (!chain) return;
  const scope = { chain: chain.number };
  if (step != null) Object.assign(scope, { step: +step, question: chain.qids[step] });
  openLibrary(scope);
};
A.gfFilter = (filter) => {
  v.ev = { tab: "library" };
  v.gf = undefined;
  state().required = !!geo().chains?.length;
  state().filter = labels[filter] ? filter : "all";
  close();
  go(2);
};
A.gfCategory = (cat) => refresh({ cat: Number(cat), filter: state().required ? state().filter : "all", term: "" });
A.gfStatus = (filter) => refresh({ filter });
A.gfReset = () => {
  v.gf = undefined;
  ui.render();
};
A.gfPage = (dir) => refresh({ page: state().page + Number(dir) });
A.gfClear = () => refresh({ term: "" });
forms.gfSearch = ({ gfTerm }) => refresh({ term: gfTerm.trim() });
changes.gfProduct = (el) => refresh({ product: el.value, audience: "" });
changes.gfAudience = (el) => refresh({ audience: el.value });
changes.gfScene = (el) => refresh({ scene: el.value, intent: "" });
changes.gfIntent = (el) => refresh({ intent: el.value });
changes.gfStage = (el) => refresh({ stage: el.value });

function itemInfo(f) {
  const source = /^https?:\/\//i.test(f.source)
    ? `<a href="${esc(f.source)}" target="_blank" rel="noopener noreferrer">${esc(f.source)} ${ic("external-link")}</a>`
    : esc(f.source || "待提供");
  return `<div class="gf-info">
    <div><small>语料出处</small>${source}</div>
    <div><small>适用范围</small>${esc(f.product || "企业通用")}</div>
    <div><small>证据性质</small>${esc(f.kind)}</div>
    <div><small>公开权限</small>${usable(f) ? "允许用于官网" : f.public ? "核实后可公开" : "仅内部使用"}</div>
  </div>`;
}
A.gLocateFact = (id, filter) => {
  const f = findFact(id);
  if (!f) return toast("该语料已移除");
  const qs = geo().questions.filter((q) => {
    const row = filter === "scope" ? scopedQuestion(q, state()) : q;
    return row && related(row, f);
  });
  const pages = (geo().pages || []).flatMap((p) => {
    const block = p.blocks.find((b) => b.fids?.includes(id));
    return block
      ? [
          btn(
            "gLocatePage:" + p.id + ":" + block.id,
            esc(p.title) + ic("chevron-right"),
            "mini",
          ),
        ]
      : [];
  });
  modal(
    esc(f.title),
    `
    <div class="row wrap">${statusTag(f)} <small>${esc(categories[f.cat])}</small></div>
    <div class="gf-body">${esc(f.value || f.requirement?.fields || tips[f.cat])}</div>
    ${itemInfo(f)}
    <p class="gf-tip">${ic("shield")}${esc(checks[kinds.indexOf(f.kind)] || "请核实资料出处与适用条件。")}</p>
    ${f.previous ? `<div class="gf-previous">${esc(f.previous.label || "原记录")} · ${esc(f.previous.source)}<p>${esc(f.previous.value)}</p></div>` : ""}
    ${pages.length ? `<div class="gf-refs"><h3>关联页面</h3>${pages.join("")}</div>` : ""}
    <h3>关联问题 <small>${qs.length}</small></h3>
    <div class="gf-linked">${qs.map((q) => btn("gQuestion:" + q.id, `<small>${esc(q.audience)} · ${esc(stages[q.stage])}</small>${esc(q.text)}`)).join("") || "<small>当前范围内还没有关联问题。</small>"}</div>
    <footer>${btn("gfDelete:" + id, "删除", "danger link")}${btn("gfEdit:" + id, ic("edit") + (f.status === "ready" ? "编辑语料" : f.status === "missing" ? "补充语料" : "核实语料"), "primary push")}</footer>`,
    "gf-dialog",
  );
};
A.gfDelete = (id) => {
  const f = findFact(id);
  if (
    !f ||
    !confirm(
      f.requirement
        ? "清除这项语料内容并恢复为待补充？所有关联追问链的状态将同步更新。"
        : "确认从当前语料库删除这条语料？已生成的官网不会自动更新。",
    )
  )
    return;
  const g = geo();
  if (f.requirement) {
    Object.assign(f, {
      status: "missing",
      value: "",
      source: "",
      edited: true,
      public: false,
      previous: null,
    });
    close();
    commit("清除语料内容 · " + f.title);
    return;
  }
  if (f.originKey) (g.removedFactKeys ||= []).push(f.originKey);
  g.facts = g.facts.filter((x) => x.id !== id);
  close();
  commit("删除语料 · " + f.title);
};

function controls(f) {
  const g = geo(),
    names = uniq([...productNames(g), f.product]);
  return `<div class="gf-fields"><label>语料分类<select name="gfCat">${options(
    categories.map((x, i) => [i, x]),
    f.cat,
  )}</select></label>
    <label>适用范围<select name="gfTarget">${options([["", "企业通用"], ...names.map((n) => [n, n])], f.product)}</select></label></div>
    <div class="gf-tip" id="gfCatTip">${esc(f.requirement?.fields || tips[f.cat])}</div>
    <label>语料名称<input name="gfTitle" required maxlength="160" placeholder="填写清晰的字段名或案例标题" value="${esc(f.title)}"></label>
    <label>具体内容<textarea name="gfText" required maxlength="24000" placeholder="填写可验证的事实、适用条件与数据依据">${esc(f.value)}</textarea></label>
    <div class="gf-fields"><label>证据性质<select name="gfKind">${options(
      kinds.map((x) => [x, x]),
      f.kind,
    )}</select></label>
    <label>信息来源<input required name="gfSource" placeholder="网址、文件名或资料提供方" value="${esc(f.source || "")}"></label></div>
    <p class="gf-tip" id="gfKindTip">${checks[kinds.indexOf(f.kind)] || checks[0]}</p>
    <div class="gf-flags">
      <label><input name="gfVerified" type="checkbox" ${f.status === "ready" ? "checked" : ""}>已核实内容和来源</label>
      <label><input name="gfPublic" type="checkbox" ${f.public ? "checked" : ""}>允许用于公开官网</label>
    </div>
    <small>未核实的内容将列入待核实清单。保存后需主动选择更新官网。</small>`;
}
A.gfEdit = (id = "", seed = {}) => {
  const item = id && findFact(id);
  if (id && !item) return toast("该语料已移除");
  const isImport = !!seed.source;
  const f = {
    cat: Math.max(0, state().cat),
    product: state().product,
    kind: kinds[0],
    ...item,
    ...seed,
  };
  const original = isImport && item?.value ? item : f.previous;
  modal(
    isImport
      ? "确认提取内容"
      : !item
        ? "新增语料"
        : f.status === "missing"
          ? "补充语料"
          : f.status === "review"
            ? "核实语料"
            : "编辑语料",
    `<form id="gfSave" data-id="${esc(id)}">
      <div class="gf-load">${btn("gfImport:" + id, ic("upload") + "从资料中提取", "link mini")}${hasSearch ? btn("gfSearchWeb:" + id, ic("globe") + "检索公开资料", "link mini") : ""}<small>${isImport ? "已读取文字，请核实摘录、来源及授权" : "可读取文档或公开网页"}</small></div>
      ${item?.requirement ? `<div class="gf-tip">${esc(item.requirement.why)}。需提供 ${esc(item.requirement.fields)}。</div>` : ""}
      ${!id ? gapChooser(f) : ""}
      ${original ? `<details class="gf-previous" data-source="${esc(original.source)}" open><summary>${esc(original.label || "原记录")} · ${esc(original.source)}</summary><p>${esc(original.value)}</p>${btn("gfAdopt", "采用此内容", "mini")}</details>` : ""}
      ${controls(f)}
      ${footer("保存语料", id ? btn("gfDelete:" + id, "删除", "link danger") : "")}
    </form>`,
    "gf-dialog",
  );
};
A.gfAdopt = () => {
  const form = $("#gfSave");
  const clicked = form.querySelector(".gf-previous");
  form.elements.gfText.value = clicked.querySelector("p").textContent;
  form.elements.gfSource.value = clicked.dataset.source;
  form.elements.gfVerified.checked = false;
  form.elements.gfPublic.checked = false;
};
function gapChooser(f) {
  const gaps = geo().facts.filter((row) => row.status === "missing");
  if (!gaps.length) return "";
  const ranked = gaps.sort(
    (a, b) => Number(b.cat === f.cat) - Number(a.cat === f.cat),
  );
  const fields = ranked.map((row) => [
    row.id,
    [row.product || "企业通用", row.title].join(" · "),
  ]);
  return `<label>填写到<select name="gfGap">${options([["", "新增独立语料"], ...fields], "")}</select></label>`;
}
changes.gfGap = (el) => {
  const form = el.form,
    row = findFact(el.value);
  if (!row) {
    form.elements.gfTitle.value = form.elements.gfTitle.defaultValue;
    return;
  }
  form.elements.gfCat.value = String(row.cat);
  form.elements.gfTarget.value = row.product;
  form.elements.gfTitle.value = row.title;
  form.elements.gfKind.value = row.kind;
  changes.gfKind(form.elements.gfKind);
  changes.gfCat(form.elements.gfCat);
};
changes.gfCat = (el) => ($("#gfCatTip").textContent = tips[Number(el.value)]);
changes.gfKind = (el) =>
  ($("#gfKindTip").textContent = checks[kinds.indexOf(el.value)]);
forms.gfSave = (data, form) => {
  const g = geo(),
    old = findFact(form.dataset.id || data.gfGap);
  const row = {
    cat: Number(data.gfCat),
    product: data.gfTarget,
    title: data.gfTitle.trim(),
    value: data.gfText.trim(),
    source: data.gfSource.trim(),
    kind: data.gfKind,
    status: data.gfVerified ? "ready" : "review",
    public: !!data.gfPublic,
    edited: true,
  };
  if (!row.value || !row.title || !row.source)
    return toast("请完整填写名称、内容与来源");
  if (old?.requirement && (row.product !== old.product || row.cat !== old.cat))
    return toast("此任务已绑定产品和分类，请新增独立语料");
  const conflict = g.facts.find(
    (x) =>
      x !== old &&
      x.cat === row.cat &&
      x.product === row.product &&
      x.title === row.title,
  );
  if (conflict && old) return toast("该分类和产品下已有同名语料，请改名后保存");
  if (conflict && conflict.value === row.value)
    return toast("相同内容已存在，请直接编辑原条目");
  const dest = old || conflict;
  if (dest?.value && dest.value !== row.value) {
    if (
      conflict &&
      !confirm("存在同名语料，是否将新内容与原记录合并，并列为待核实？")
    )
      return;
    if (conflict) row.status = "review";
    if (row.status === "review")
      row.previous = { value: dest.value, source: dest.source };
  }
  if (row.status === "ready") row.previous = null;
  if (dest) Object.assign(dest, row);
  else g.facts.unshift({ id: uid(), ...row });
  close();
  if (!dest?.requirement || !state().required) {
    v.gf = undefined;
    state().cat = row.cat;
    const inCat = g.facts.filter((x) => x.cat === row.cat);
    state().page = Math.max(0, Math.floor(inCat.indexOf(dest) / pageSize));
  }
  commit((dest ? "更新语料" : "新增语料") + " · " + row.title);
  toast(
    row.status === "review"
      ? "已加入待核实清单"
      : row.public
        ? "语料已保存，官网尚未更新"
        : "已保存为内部语料",
  );
};

A.gfImport = (id = "") => {
  const f = findFact(id);
  modal(
    "导入资料",
    `<form id="gfRead" data-id="${esc(id)}">
    <p>${f ? "补充「" + esc(f.title) + "」" : "从原始资料中读取文字，选择分类并核实后入库。"}</p>
    ${!id && geo().chains?.length ? btn("evImport", ic("upload") + "批量导入已填写的收集表（XLSX）") : ""}
    <label class="gf-drop">${ic("file-up")}<b>选择本地文件</b><small>DOCX、PPTX、XLSX、TXT、HTML 或 CSV，最大 16 MB</small>
      <input name="gfFile" type="file" accept=".docx,.pptx,.xlsx,.csv,.txt,.html"></label>
    <label>或输入公开网页链接<input name="gfURL" type="url" placeholder="https://"></label>
    <small>文档按模板抽取，普通正文最多读取 4,000 字。仅可读取允许跨域访问的网页。也可复制资料后手动录入。</small>
    ${footer("提取内容", btn("gfEdit:" + id, "手动录入", "link"))}
  </form>`,
    "gf-dialog",
  );
};
function extract(data) {
  const values = [
    data.company,
    data.industry,
    data.desc,
    data.phone,
    data.address,
    data.email,
    ...["products", "cases", "news"].flatMap((k) =>
      (data[k] || []).map((f) =>
        [f.name, f.body, f.params].filter(Boolean).join(" · "),
      ),
    ),
  ];
  return uniq(values).join("\n").slice(0, 24000);
}
async function getPage(url) {
  const target = new URL(url);
  if (!["http:", "https:"].includes(target.protocol))
    throw Error("请输入 HTTP 或 HTTPS 地址");
  const response = await fetch(target, {
    credentials: "omit",
    signal: AbortSignal.timeout(12000),
  });
  if (
    !response.ok ||
    !/text\/(?:html|plain)/i.test(response.headers.get("content-type") || "")
  )
    throw Error("该网址没有返回可读的网页或文本");
  const html = (await response.text()).slice(0, 2000000);
  const value = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "br", "li", "div", "tr"],
    ALLOWED_ATTR: [],
  })
    .replace(/<[^>]+>/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n/g, "\n")
    .trim();
  return {
    source: response.url || url,
    value: value.slice(0, 24000),
    kind: kinds[4],
  };
}
forms.gfRead = async ({ gfFile, gfURL }, form, submitter) => {
  const id = form.dataset.id,
    record = findFact(id),
    g = geo();
  if (!gfFile?.name && !gfURL) return toast("请选择文件或填写网址");
  if (gfFile?.name && gfURL) return toast("一次请选择一种资料来源");
  const button = submitter || form.querySelector(".primary");
  button.disabled = true;
  button.textContent = "提取中…";
  try {
    const result = gfURL
      ? await getPage(gfURL)
      : {
          source: gfFile.name,
          value: extract(await importFile(gfFile)),
          kind: record?.kind || kinds[0],
        };
    if (!form.isConnected || !$("#modal").open || geo() !== g) return;
    if (!result.value) throw Error("未能提取文字，请手动录入或使用其他资料");
    const prefix = result.source.replace(/\.[^.]+$/, "");
    const title =
      record?.title || (gfURL ? new URL(gfURL).hostname : prefix).slice(0, 160);
    const cat = classify(title, result.value);
    const product = productNames(g).filter((name) =>
      result.value.includes(name),
    );
    if (!record && cat >= 0) result.cat = cat;
    if (!record && product.length === 1) result.product = product[0];
    A.gfEdit(id, { ...result, title, status: "review", public: false });
  } catch (error) {
    if (form.isConnected)
      toast(
        gfURL ? "页面无法读取。可改用本地文件或手动录入资料。" : error.message,
      );
  } finally {
    button.disabled = false;
    button.textContent = "提取内容";
  }
};

A.gfSearchWeb = (id = "") => {
  const g = geo(),
    f = findFact(id),
    s = state();
  const query = [
    g.profile.company,
    f?.product || s.product,
    f?.title || categories[s.cat] || "产品 案例 资质",
  ]
    .filter(Boolean)
    .join(" ");
  modal(
    "检索公开资料",
    `<form id="gfWeb" data-id="${esc(id)}">
    <p>只将下方检索词发送到已配置的搜索服务。选中的摘要须核实来源和授权，默认不会公开。</p>
    <label>检索词<input name="query" required maxlength="300" value="${esc(query)}"></label>
    ${footer("开始检索")}
    </form><div id="gfHits" aria-live="polite"></div>`,
    "gf-dialog",
  );
};
forms.gfWeb = async ({ query }, form) => {
  if (!query.trim()) return toast("请输入检索词");
  const g = geo(),
    submit = form.querySelector(".primary"),
    results = $("#gfHits");
  if (submit.disabled) return;
  submit.disabled = true;
  submit.textContent = "检索中…";
  results.replaceChildren();
  try {
    const hits = await webResults(query.trim());
    if (!form.isConnected || !$("#modal").open || geo() !== g) return;
    v.webHits = hits;
    results.innerHTML =
      v.webHits
        .map(
          (hit, i) => `<article>
      <a href="${esc(hit.url)}" target="_blank" rel="noopener noreferrer">${esc(hit.title || hit.url)} ↗</a>
      <small>${esc(new URL(hit.url).hostname)}</small>
      <p>${esc(hit.text || "暂无摘要，请打开原文核实。")}</p>
      ${btn("gfUseHit:" + i, "引用并核实", "mini")}
    </article>`,
        )
        .join("") || "<p>没有找到可用的公开来源，试试其他检索词。</p>";
  } catch {
    if (form.isConnected && $("#modal").open)
      toast("检索暂时不可用，请稍后重试或导入资料");
  } finally {
    submit.disabled = false;
    submit.textContent = "开始检索";
  }
};
A.gfUseHit = (i) => {
  const id = $("#gfWeb").dataset.id,
    hit = v.webHits[+i];
  A.gfEdit(id, {
    source: hit.url,
    title: findFact(id)?.title || hit.title || new URL(hit.url).hostname,
    value: hit.text,
    kind: kinds[4],
    status: "review",
    public: false,
  });
  delete v.webHits;
};

function classify(title, value) {
  const signals = [
    /企业简介|发展历程|企业介绍/,
    /产品手册|产品介绍|规格参数/,
    /优势|核心竞争力/,
    /解决方案|应用场景/,
    /客户案例|项目验收|成功案例/,
    /检测报告|企业资质|认证证书/,
    /性能测试|实测|效果数据/,
    /质保|售后保障|服务承诺/,
    /客户评价|回访|客户反馈/,
    /常见问题|选型指南|行业标准/,
  ];
  return signals.findIndex((re) => re.test(title + " " + value.slice(0, 200)));
}
async function webResults(query) {
  const hits = await request("search", { query });
  return hits.filter((hit) => {
    try {
      const url = new URL(hit.url);
      return (
        ["https:", "http:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  });
}

// New leads stay separate from verified claims and never populate a page by themselves.
export async function discoverFacts(profile, existing) {
  const { company, products } = profile;
  const queries = [
    company + " 资质 认证 客户案例",
    ...products.map((p) => company + " " + p.name + " 规格参数 应用场景"),
  ];
  const results = [];
  for (let i = 0; i < queries.length; i += 4)
    results.push(
      ...(await Promise.allSettled(queries.slice(i, i + 4).map(webResults))),
    );
  const sources = new Set(existing.map((f) => f.source));
  const body = new Set(existing.map((f) => f.value));
  const found = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    for (const hit of r.value) {
      const value = hit.text.trim();
      if (!value || sources.has(hit.url) || body.has(value)) continue;
      sources.add(hit.url);
      body.add(value);
      const title = hit.title.trim() || new URL(hit.url).hostname;
      const cat = classify(title, value);
      const matches = products.filter((p) =>
        (title + " " + value).includes(p.name),
      );
      found.push({
        id: uid(),
        title,
        value,
        source: hit.url,
        kind: kinds[4],
        product: matches.length === 1 ? matches[0].name : "",
        cat: cat < 0 ? 8 : cat,
        status: "review",
        public: false,
        edited: true,
      });
    }
  }
  return {
    found,
    failed: results.filter((r) => r.status === "rejected").length,
  };
}
