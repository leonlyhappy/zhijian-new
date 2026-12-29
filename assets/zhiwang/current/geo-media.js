import { waves, waveOf, waveName, categoryRank } from "./media-order.js";
import { MEDIA_VERSION, types, platforms, ecosystem } from "./media-network.js";
import { host } from "./rebuild-output.js";
import { pageAddress, pageDirectory, findPages } from "./media-pages.js";
import { geo, v, stages, commit, go } from "./geo-state.js";
import { btn, ic, esc, actions as A, forms, ui, modal, close, toast, download } from "./core.js";
import { preparedSite } from "./geo-rebuild.js?v=20261229-overview";
import { outlets } from "./media-catalog.js?v=20261229-media8";
import {
  products,
  mediaInfo,
  citation,
  sources,
  priority,
  grouped,
  mediaOutdated,
  strategy,
  guidance,
} from "./media-model.js?v=20261229-media8";
export { mediaOutdated, strategy };
const uniq = (xs) => [...new Set(xs)];
const levels = ["优先", "建议", "备选"];
const byId = (id) => geo().strategy?.find((t) => t.id === id);
const image = (k) => {
  const m = outlets[k];
  if (m.icon) return `<img class="gm-mark" src="${esc(m.icon)}" alt="">`;
  return m.mark
    ? `<span aria-hidden="true" class="gm-mark gm-${k}">${m.mark}</span>`
    : `<img class="gm-mark" src="current/media-icons/${k}.${m.logo || "ico"}" alt="">`;
};
const linked = (url, label) =>
  `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)}${ic("external-link")}</a>`;
const badge = (i) => `<span class="gm-level gm-l${i}">批内${levels[i]}</span>`;
const nameCell = (t) =>
  `<span class="gm-brand">${image(t.outlet)}<span><b>${mediaInfo(t).name}</b><small>${mediaInfo(t).domain}</small></span></span>`;
const empty = () =>
  `<div class="gm-empty">${filterKeys.some((k) => v[k]) ? "没有符合筛选条件的建议。" + btn("gmClear", "重置筛选", "link") : "当前没有关联选题。" + btn("gmHome", "查看推荐媒体", "link")}</div>`;
const title = (s, more = "") => `<div class="gm-section"><h3>${esc(s)}</h3>${more}</div>`;
const option = (key, label, selected) =>
  `<option value="${esc(key)}" ${String(selected) === String(key) ? "selected" : ""}>${esc(label)}</option>`;
const select = (key, label, values, chosen) =>
  `<select aria-label="${label}" name="${key}">${option("", label, chosen) + values.map(([k, name]) => option(k, name, chosen)).join("")}</select>`;
const index = (arr) => arr.map((x, i) => [i, x]);
const filterKeys = ["gmProduct", "gmChannel", "gmStage", "gmLevel", "gmQuestion"];
function clear() {
  v.gmWave = 0;
  for (const k of filterKeys) v[k] = "";
}
function pageList(directory) {
  const searching = !!v.gmQuery?.trim();
  const nodes = searching ? findPages(directory, v.gmQuery) : directory.roots;
  function row(node, depth) {
    const { page: p, url, count, children } = node;
    const key = encodeURIComponent(p.id);
    const opened = !v.gmClosed?.has(p.id);
    const branch = !searching && children.length > 0;
    const arrow = branch
      ? btn(
          "gmBranch:" + key,
          ic("chevron-right"),
          "gm-branch",
          `aria-label="${opened ? "收起" : "展开"}${esc(p.title)}的子页面" aria-expanded="${opened}"`,
        )
      : "";
    const content = `${ic(branch ? "folder" : "file")}<span class="gm-page-label"><span class="gm-page-title">${esc(p.title)}</span>${searching ? `<small>${esc(new URL(url).pathname)}</small>` : ""}</span><small>${count}</small>`;
    const link = btn(
      "gmPage:" + key,
      content,
      "gw-link",
      `aria-pressed="${pageScopeId() === p.id}" title="${esc(p.title + " · " + url)}"`,
    );
    return `<li><div class="gm-page-row" style="--depth:${Math.min(depth, 5)}">${arrow}${link}</div>
  ${branch && opened ? `<ul>${children.map((child) => row(child, depth + 1)).join("")}</ul>` : ""}</li>`;
  }
  return nodes.length
    ? `<ul>${nodes.map((n) => row(n, 0)).join("")}</ul>`
    : `<p role="status">没有匹配的页面</p>`;
}
function sidebar(g) {
  const open = v.gmPages ?? !matchMedia("(max-width:820px)").matches;
  const all = btn(
    "gmHome",
    ic("newspaper") + "<span>推荐投放媒体</span>",
    "gw-link",
    `aria-pressed="${!pageScope(g)}"`,
  );
  const pages = btn(
    "gmPages",
    "<span>按官网页面查看</span>" + ic("chevron-down"),
    "gw-link gm-pages",
    `aria-expanded="${open}" aria-controls="gm-pages"`,
  );
  return `<aside class="gw-rail" aria-label="媒体策略目录">
 <div class="gm-views">${all}${pages}</div>
 <div id="gm-pages" ${open ? "" : "hidden"}>
 <div class="gm-search">${ic("search")}<input type="search" placeholder="搜索页面名称或 URL" aria-label="搜索页面名称或 URL" value="${esc(v.gmQuery)}" aria-controls="gm-results" autocomplete="off">${btn("gmSearchClear", ic("close"), "gm-search-clear", `aria-label="清空页面搜索" ${v.gmQuery ? "" : "hidden"}`)}</div>
 <div class="gw-list" id="gm-results" aria-label="官网页面"></div>
 </div></aside>`;
}
const pageScopeId = () => v.gmPage || "";
function pageScope(g) {
  return g.pages.find((p) => p.id === pageScopeId());
}
function scopedRows(g) {
  const page = pageScope(g);
  return g.strategy.filter(
    (t) =>
      (!page || t.page === page.id) &&
      (!v.gmProduct || t.product === v.gmProduct) &&
      (!v.gmChannel || t.channel === +v.gmChannel) &&
      (!v.gmStage || t.stage === +v.gmStage) &&
      (!v.gmLevel || t.priority === +v.gmLevel) &&
      (!v.gmQuestion || t.qids.includes(v.gmQuestion)),
  );
}

function activeRows(g, rows = scopedRows(g)) {
  return v.gmWave ? rows.filter((t) => waveOf(t) === v.gmWave) : rows;
}
function waveBar(rows) {
  const counts = waves.map((_, i) => rows.filter((t) => waveOf(t) === i + 1).length);
  const all = btn(
    "gmWave:0",
    "全部",
    "gm-wave-all",
    `aria-pressed="${!v.gmWave}" aria-label="查看全部批次"`,
  );
  const steps = waves
    .map(({ name, reason }, i) => {
      const n = i + 1;
      const label = `<span class="gm-order">${n}</span><span>${name}</span><small>${counts[i]} 篇</small>`;
      return btn(
        "gmWave:" + n,
        label,
        "gm-wave",
        `aria-pressed="${v.gmWave === n}" aria-label="${waveName(n)}，${counts[i]} 篇" title="${reason}" ${counts[i] ? "" : "disabled"}`,
      );
    })
    .join(ic("chevron-right"));
  return `<nav class="gm-waves" aria-label="建议发布顺序"><div class="gm-wave-label">建议发布顺序${all}</div><div class="gm-steps">${steps}</div></nav>`;
}
A.gmWave = (value) => {
  const n = Number(value);
  if (!v.gmWave) v.gmBeforeWave = v.gmFocus;
  v.gmWave = v.gmWave === n ? 0 : n;
  v.gmFocus = v.gmWave ? "" : v.gmBeforeWave;
  if (matchMedia("(max-width:820px)").matches) v.gmPages = false;
  redraw();
  document.querySelector(`[data-act="gmWave:${v.gmWave}"]`)?.focus({ preventScroll: true });
};
function filterForm(g) {
  const rows = g.strategy,
    qs = new Set(rows.flatMap((t) => t.qids));
  const pick = (key, label, items) =>
    `<label>${label}${select(key, "全部" + label, items, v[key])}</label>`;
  return `<form id="gm-filter-form">
 ${pick(
   "gmProduct",
   "产品",
   products(g).map((p) => [p, p]),
 )}
 ${pick(
   "gmChannel",
   "媒体类型",
   index(types).filter(([i]) => rows.some((t) => t.channel === i)),
 )}
 ${pick("gmStage", "决策阶段", index(stages))}
 ${pick("gmLevel", "批内优先级", index(levels))}
 ${pick(
   "gmQuestion",
   "目标问题",
   g.questions.filter((q) => qs.has(q.id)).map((q) => [q.id, q.text]),
 )}
 <footer>${btn("gmClear", "重置", "link")}${btn("close", "取消")}<button type="submit" class="primary">应用筛选</button></footer></form>`;
}

const relatedPlatforms = (k) =>
  Object.entries(platforms)
    .filter(([key, p]) => outlets[k].platform === key || p.open?.includes(k))
    .map(([, p]) => p);
const familyIcons = [
  "briefcase-business",
  "bot",
  "message-square",
  "chart-bars",
  "users",
  "badge-check",
  "building-2",
  "globe",
];
function directory(groups, selected) {
  const families = index(types)
    .sort(([a], [b]) => categoryRank(a, v.gmWave) - categoryRank(b, v.gmWave))
    .map(([id, label]) => {
      const rows = groups.filter(([t]) => t.channel === id);
      if (!rows.length) return null;
      const total = rows.reduce((n, ts) => n + ts.length, 0);
      const active = rows.some(([t]) => t.outlet === selected);
      const expanded = active || v.gmFamilies?.has(id);
      const name = label + " · " + total + " 篇";
      const head = btn(
        "gmToggle:" + id,
        ic("chevron-right") + ic(familyIcons[id]) + `<span>${label}</span><small>${total} 篇</small>`,
        "gm-family-title",
        `aria-expanded="${expanded}" aria-controls="gm-family-${id}"`,
      );
      const items = rows.map((ts) => {
        const t = ts[0],
          m = mediaInfo(t),
          key = t.outlet;
        const platform = id === ecosystem ? platforms[m.platform]?.name : "";
        const content = `${image(key)}<span>${esc(m.name)}${platform ? `<em>${platform}</em>` : ""}</span><small>${ts.length} 篇</small>`;
        return {
          button: btn(
            "gmPick:" + key,
            content,
            "gm-pick",
            `aria-pressed="${key === selected}" aria-controls="gm-reader"`,
          ),
          option: option(
            key,
            m.name + (platform ? " · " + platform : "") + " · " + ts.length + " 篇",
            selected,
          ),
        };
      });
      return {
        desktop: `<div class="gm-family">${head}<div id="gm-family-${id}" ${expanded ? "" : "hidden"}>${items.map((x) => x.button).join("")}</div></div>`,
        mobile: `<optgroup label="${name}">${items.map((x) => x.option).join("")}</optgroup>`,
      };
    })
    .filter(Boolean);
  return `<nav class="gm-directory" aria-label="推荐媒体列表">${families.map((f) => f.desktop).join("")}</nav>
 <div class="gm-mobile">${groups.length ? `<select aria-label="选择推荐媒体">${families.map((f) => f.mobile).join("")}</select>` : ""}</div>`;
}
A.gmToggle = (id) => {
  const group = document.getElementById("gm-family-" + id);
  group.hidden = !group.hidden;
  group.previousElementSibling.setAttribute("aria-expanded", String(!group.hidden));
  v.gmFamilies = new Set(
    [...document.querySelectorAll('.gm-family-title[aria-expanded="true"]')].map((b) =>
      Number(b.dataset.act.split(":")[1]),
    ),
  );
};
const leads = {
  cctv: "哪些试验步骤能让人看懂生产现场？",
  gmw: "怎样把控制原理讲清楚？",
  tmt: "从采购到维护，钱花在了哪里？",
  toutiao: "先讲一个常见误区，让读者对号入座。",
  douyin: "让人看清操作过程，也看清演示条件。",
  wx: "客户咨询前，可以先备好哪些资料？",
  qqnews: "项目从立项到验收，谁负责哪一步？",
  aliyun: "接入现有系统，需要哪些条件？",
  dayu: "哪项配置真正影响日常使用？",
  baijia: "查到型号后，怎样确认适不适用？",
  wenku: "一张表核对规格、单位和版本。",
  caixin: "哪些业务信息可以从公开披露中核实？",
  kuai: "报价里容易漏看哪些条件？",
  people: "企业实践能说明哪些行业共性问题？",
  xinhua: "生产现场发生了哪些可核实的变化？",
  sina: "从客户的需求看懂企业的主营业务。",
  sohu: "询价前先把需求写清楚。",
  netease: "哪些情况需要先试用？",
  yicai: "企业在产业链中承担哪部分工作？",
  jiemian: "项目方是怎么做采购决定的？",
  bilibili: "一次可复现的对照演示要拍哪些细节？",
  red: "家里的哪些尺寸会影响使用体验？",
  caa: "控制方案有哪些适用边界？",
  cis: "同样的设备，为什么测出来的读数不同？",
  gong: "工程师选型时，最关心电机能不能用。",
  ca: "产线要改造，现有设备还能不能用？",
  elec: "电机选好了，参数怎么配、效果怎么测？",
  tex: "纺机频繁启停，变频器能跟得上吗？",
  vascat: "电机试验中，两台变频器各做了什么？",
  zol: "清扫效果如何，放在同一块地面上比。",
  ithome: "日常用起来，哪些细节会影响体验？",
  smzdm: "买齐配件、算上耗材，一共要花多少？",
  zhihu: "购买前，先把适用条件和费用问清楚。",
  kr: "这家企业为谁解决了什么问题？",
};
function headline(t, m) {
  if (["gong", "ca", "elec", "tex"].includes(t.outlet) && !/变频/.test(t.product))
    return "选型前，" + m.reader.split("、")[0] + "关心哪些条件？";
  if (m.type === 6) return "企业在当地提供哪些产品和服务？";
  return leads[t.outlet] || m.reader + "关心什么？";
}
function storyList(g, ts, refs) {
  return ts
    .map((t, i) => {
      const ref = citation(g, t, refs);
      const a = guidance(g, t, ref);
      const source = a.claim
        ? btn(
            "gLocatePage:" + ref.p.id + ":" + ref.b.id,
            ic("file") + "官网依据",
            "gm-source",
            `title="${esc(ref.p.title + " · " + ref.b.title)}"`,
          )
        : `<span class="gm-missing">${ic("file")}待补材料</span>`;
      return `<div class="gm-story">
   <span class="gm-index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
   <div class="gm-story-body">
   ${btn("gmOpen:" + t.id, `<span>${esc(t.title)}</span>${ic("chevron-right")}`, "gm-topic", `aria-label="查看提纲 · ${esc(t.title)}"`)}
   <p class="gm-why">${esc(a.why === mediaInfo(t).reason ? t.hint : a.why)}</p>
   <div class="gm-proof">${source}<span>${esc(a.claim || a.material)}</span></div>
   </div></div>`;
    })
    .join("");
}
function mediaReading(g, ts, refs) {
  const t = ts[0],
    m = mediaInfo(t);
  const wave = waveOf(t);
  return `<div class="gm-profile">
 <div class="gm-profile-head">
 ${btn("gmOutlet:" + t.outlet, `${image(t.outlet)}<span><b>${esc(m.name)}</b><small>${types[m.type]} · ${m.platform ? platforms[m.platform].name + " · " : ""}${m.sector}</small></span>${ic("chevron-right")}`, "gm-identity", `title="查看媒体详情" aria-label="${esc(m.name)} · 查看媒体详情"`)}
 <span class="gm-current-wave" title="${waves[wave - 1].reason}">${waveName(wave)}</span></div>
 <div class="gm-intro"><h3>${esc(headline(t, m))}</h3><p>${esc(m.reason)}</p>${m.home && ([4, 5, 6].includes(m.type) || ["caixin", "qqnews"].includes(t.outlet)) ? `<small class="gm-terms">${esc(m.method)}</small>` : ""}</div>
 <div class="gm-count"><h3>文章投放计划 <small>建议投放 ${ts.length} 篇</small></h3>${btn("gmSingle", ic("download") + "<span>导出本媒体计划</span>", "link", `aria-label="导出本媒体计划" title="导出${esc(m.name)}的 ${ts.length} 篇文章"`)}</div>
 ${storyList(g, ts, refs)}
 </div>`;
}
function reading(g, groups, selected) {
  const items = groups.find((ts) => ts[0].outlet === selected);
  return items ? mediaReading(g, items, sources(g)) : empty();
}
export function mediaView() {
  const g = geo(),
    page = pageScope(g);
  const scope = scopedRows(g);
  if (v.gmWave && !scope.some((t) => waveOf(t) === v.gmWave)) v.gmWave = 0;
  const rows = activeRows(g, scope),
    groups = grouped(rows).sort(
      ([a], [b]) => categoryRank(a.channel, v.gmWave) - categoryRank(b.channel, v.gmWave),
    );
  const selected = groups.some(([t]) => t.outlet === v.gmFocus) ? v.gmFocus : groups[0]?.[0].outlet;
  if (selected) v.gmFocus = selected;
  const filtered = filterKeys.filter((k) => v[k]).length;
  const exporting = rows.length;
  const reduced = exporting !== g.strategy.length;
  const summary = `共 ${groups.length} 家媒体 · ${rows.length} 篇文章`;
  const exportName = reduced && exporting ? `导出 ${exporting} 篇` : "导出计划";
  return `<div class="gw-split gm">${sidebar(g)}
 <div class="gm-work">
 <header class="gm-head">
 <h2>${esc(page?.title || "推荐投放媒体")}</h2><span class="gm-totals">${summary}</span>${page ? btn("gmPageFacts", "本页资料", "link") : ""}
 <div class="gm-tools">
 ${btn("gmPlatforms", "AI 平台", "gm-platforms", 'aria-haspopup="dialog" title="查看 AI 平台与推荐媒体"')}
 ${filtered ? btn("gmClear", "重置", "link") : ""}
 ${btn("gmFilters", ic("funnel") + (filtered || ""), "gm-filter", `aria-label="筛选" aria-haspopup="dialog" title="筛选" aria-pressed="${!!filtered}"`)}
 ${btn("gmExport", ic("download") + exportName, "primary", `title="导出 ${exporting} 篇文章" ${exporting ? "" : "disabled"}`)}
 </div></header>
 ${mediaOutdated(g) ? `<div class="notice">官网或语料有变化，建议更新选题。${btn("gmReset", "更新策略", "link")}</div>` : ""}
 ${scope.length ? waveBar(scope) : ""}
 <div class="gm-body">
 ${directory(groups, selected)}
 <div class="gm-reader" id="gm-reader" tabindex="0" aria-label="媒体推荐理由及文章投放计划">
 ${reading(g, groups, selected)}
 </div></div></div></div>`;
}

const dialog = (name, body) =>
  modal(
    esc(name),
    `<div class="gm gm-dialog-body" tabindex="0" role="region" aria-label="${esc(name)}">${body}</div>`,
    "gz-modal gm-modal",
  );
function redraw() {
  close();
  ui.render();
}
function mountPages() {
  const panel = document.querySelector("#gm-pages");
  if (!panel || panel.hidden) return;
  const g = geo(),
    directory = pageDirectory(g, "https://" + host(g) + "/");
  // Keep a long site navigable on first visit without hiding search hits.
  if (!v.gmClosed) {
    v.gmClosed = new Set();
    if (g.pages.length > 30) {
      for (const node of directory.nodes.values()) if (node.children.length) v.gmClosed.add(node.page.id);
    }
  }
  const results = panel.querySelector("#gm-results"),
    input = panel.querySelector("input");
  function update(reveal = false) {
    if (reveal) {
      for (let a = directory.nodes.get(pageScopeId())?.parent; a; a = a.parent)
        v.gmClosed?.delete(a.page.id);
    }
    results.innerHTML = pageList(directory);
    if (reveal) results.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest" });
    else results.scrollTop = 0;
  }
  input.oninput = () => {
    v.gmQuery = input.value;
    panel.querySelector(".gm-search-clear").hidden = !input.value;
    update(!input.value.trim());
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      results.querySelector(".gw-link")?.click();
    }
  };
  update(true);
}
export function mountMedia() {
  if (!document.querySelector(".gm-directory")) return;
  mountPages();
  const mobile = document.querySelector(".gm-mobile select");
  if (mobile) mobile.onchange = () => A.gmPick(mobile.value);
  document
    .querySelector('.gm-pick[aria-pressed="true"]')
    ?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
A.gmPages = () => {
  const panel = document.querySelector("#gm-pages");
  v.gmPages = panel.hidden;
  panel.hidden = !v.gmPages;
  document.querySelector(".gm-pages").setAttribute("aria-expanded", v.gmPages);
  mountPages();
};
A.gmSearchClear = () => {
  const input = document.querySelector(".gm-search input");
  input.value = "";
  input.oninput();
  input.focus();
};
A.gmBranch = (key) => {
  const id = decodeURIComponent(key);
  if (v.gmClosed.has(id)) v.gmClosed.delete(id);
  else v.gmClosed.add(id);
  const results = document.querySelector("#gm-results");
  const offset = results.scrollTop;
  results.innerHTML = pageList(pageDirectory(geo(), "https://" + host(geo()) + "/"));
  results.scrollTop = offset;
  results.querySelector(`[data-act="gmBranch:${key}"]`)?.focus({ preventScroll: true });
};
// A direct overview link always opens the whole site, independent of old page filters.
A.gmOverview = (wave) => {
  clear();
  v.gmPage = v.gmQuery = v.gmFocus = v.gmBeforeWave = "";
  v.gmFamilies = undefined;
  v.gmWave = Number(wave) || 0;
  go(5);
};
A.gmHome = () => {
  v.gmPage = "";
  v.gmQuery = "";
  clear();
  redraw();
};
A.gmPage = (key) => {
  v.gmPage = decodeURIComponent(key);
  if (matchMedia("(max-width:820px)").matches) v.gmPages = false;
  clear();
  redraw();
};
A.gmPick = (outlet) => {
  const g = geo();
  v.gmFocus = outlet;
  const family = document.getElementById("gm-family-" + outlets[outlet].type);
  if (family?.hidden) A.gmToggle(outlets[outlet].type);
  const mobile = document.querySelector(".gm-mobile select");
  if (mobile) mobile.value = outlet;
  const reader = document.querySelector("#gm-reader");
  reader.innerHTML = reading(g, grouped(activeRows(g)), outlet);
  reader.scrollTop = 0;
  for (const el of document.querySelectorAll(".gm-pick")) {
    const chosen = el.dataset.act === "gmPick:" + outlet;
    el.setAttribute("aria-pressed", chosen);
    if (chosen) el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
};
A.gmPageFacts = () => {
  const g = geo(),
    p = pageScope(g);
  const facts = uniq(
    sources(g)
      .filter((r) => r.p === p)
      .flatMap((r) => r.facts),
  ).filter((f) => !["联系方式", "联系地址"].includes(f.title));
  dialog(
    p.title,
    `${title("本页可引用的资料", btn("gLocatePage:" + p.id + ":" + p.blocks[0].id, "查看官网原文" + ic("external-link"), "link"))}
 ${facts.map((f) => btn("gLocateFact:" + f.id, `<b>${esc(f.title)}</b><span>${esc(f.value)}</span>`, "gz-option")).join("") || "<p>当前页面暂无可引用的公开资料。</p>"}`,
  );
};
A.gmFilters = () => modal("筛选", filterForm(geo()), "gz-modal gm-filter-modal");
forms["gm-filter-form"] = (values) => {
  for (const k of filterKeys) v[k] = values[k] || "";
  redraw();
};
A.gmClear = () => {
  clear();
  redraw();
};

A.gmPlatforms = () => {
  const groups = grouped(activeRows(geo()));
  const cards = Object.entries(platforms)
    .map(([key, p]) => {
      const matches = groups.filter(([t]) => relatedPlatforms(t.outlet).includes(p));
      const links = matches
        .map((ts) =>
          btn(
            "gmFromPlatform:" + ts[0].outlet,
            esc(mediaInfo(ts[0]).name) + " · " + ts.length + " 篇",
            "mini",
          ),
        )
        .join("");
      return `<div class="gm-platform-row"><div><img alt="" src="../report-fusion/platforms/${p.icon}"><b>${p.name}</b><small>${p.relation}</small>${linked(p.source, "公开资料")}</div>
 <p>${p.note}</p><div>${links || "<small>当前范围暂无匹配选题</small>"}</div></div>`;
    })
    .join("");
  dialog(
    "AI 平台与推荐媒体",
    `<p>按当前页面和筛选条件展示。点击媒体查看选题，跨平台推荐只计一次。平台关联不保证收录或引用。</p>${cards}`,
  );
};
A.gmFromPlatform = (k) => {
  close();
  A.gmPick(k);
};
A.gmOutlet = (k) => {
  const g = geo(),
    all = g.strategy.filter((t) => t.outlet === k);
  if (!all.length) return toast("已更新媒体策略");
  const visible = activeRows(g).filter((t) => t.outlet === k);
  const ts = visible.length ? visible : all,
    m = mediaInfo(ts[0]);
  const qs = uniq(ts.flatMap((t) => t.qids))
    .map((id) => g.questions.find((q) => q.id === id))
    .filter(Boolean);
  dialog(
    m.name + " · 媒体策略",
    `<div class="gm-site">${nameCell(ts[0])}${badge(priority(ts))}${linked(m.home || "https://www." + m.domain + "/", "进入网站")}</div>
 <p>${types[m.type]}　·　${m.sector}　·　${m.reader}</p>
 ${title(waveName(waveOf(ts[0])))}<p>${waves[waveOf(ts[0]) - 1].reason}</p>
 ${title("为什么推荐")}<p>${m.reason}</p>
 <div class="gm-box">${m.method}<div>${linked(m.link, m.label)} ${m.sample ? linked(m.sample, "栏目参考") : ""}</div></div>
 ${m.platform ? `${title(platforms[m.platform].name + " · " + platforms[m.platform].relation, linked(platforms[m.platform].source, "公开资料"))}<p>${platforms[m.platform].note} 不保证收录或引用。</p>` : ""}
 ${title("相关目标问题")}${qs
   .slice(0, 4)
   .map((q) => btn("gQuestion:" + q.id, esc(q.text), "gz-option"))
   .join("")}
`,
  );
};
function address(g, ref) {
  if (!ref) return "";
  const output = preparedSite(g);
  return pageAddress(output.origin, ref.p) + "#" + ref.b.id;
}
A.gmOpen = (id) => {
  const g = geo();
  if (g.mediaVersion !== MEDIA_VERSION) {
    strategy(g);
    if (!byId(id)) {
      go(5);
      return toast("已按最新官网方案更新选题");
    }
  }
  const t = byId(id);
  if (!t) return toast("选题已更新");
  v.topic = id;
  const ref = citation(g, t),
    { outline, why, claim, material, point, subject } = guidance(g, t, ref);
  dialog(
    t.title,
    `<div class="gm-site">${nameCell(t)}${badge(t.priority)}${btn("gmOutlet:" + t.outlet, "媒体详情", "link")}</div>
  <p>${esc(t.format)}　·　${esc(t.audience)}　·　${stages[t.stage]}${t.date ? "　·　建议日期 " + esc(t.date) : ""}</p>
  ${title(waveName(waveOf(t)))}<p>${waves[waveOf(t) - 1].reason}</p>
  ${title("为什么在这里发")}<p>${esc(why)}</p>
  ${title(point ? "要佐证的官网信息" : "还需要哪些材料", point ? btn("gLocatePage:" + ref.p.id + ":" + ref.b.id, "查看官网原文" + ic("external-link"), "link") : "")}
  <div class="gm-box">${
    point
      ? `<b>${esc(ref.p.title)}${ref.p.title === ref.b.title ? "" : " / " + esc(ref.b.title)}</b><p>${esc(claim)}</p><small>建议用${esc(material)}核对。</small>
  <div>${btn("gLocateFact:" + point.id, "语料 · " + esc(point.title), "mini")}</div>`
      : `<b>${esc(subject)}</b><p>目前没有可引用的官网原文。要佐证这项说法，需要${esc(material)}。</p>`
  }</div>
  ${title("写作提纲")}<ol>${outline.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
 ${title("对应目标问题")}${t.qids
   .map((id) => g.questions.find((q) => q.id === id))
   .filter(Boolean)
   .map((q) => btn("gQuestion:" + q.id, esc(q.text), "gz-option"))
   .join("")}
`,
  );
};
A.gmReset = () =>
  modal(
    "更新媒体策略",
    "<p>按当前目标问题、官网与公开语料重新匹配建议，同步更新各媒体的建议篇数与文章内容。</p><footer>" +
      btn("close", "取消") +
      btn("gmRefresh", "更新策略", "primary") +
      "</footer>",
  );
A.gmRefresh = () => {
  strategy(geo());
  clear();
  close();
  commit("更新媒体策略");
};
A.gmExport = () => exportPlan(activeRows(geo()));
A.gmSingle = () => exportPlan(activeRows(geo()).filter((t) => t.outlet === v.gmFocus));
function exportPlan(ts) {
  const g = geo();
  if (!ts.length) return toast("当前没有可导出的选题");
  const rows = [
    [
      "媒体",
      "媒体分类",
      "关联 AI 平台（仅供选题参考）",
      "该媒体建议篇数",
      "篇序",
      "选题",
      "为什么在这里发",
      "拟佐证的官网信息",
      "官网原文",
      "建议核对的材料",
      "写作重点",
      "官网域名",
      "建议发布顺序",
      "发布目的",
      "批内优先级",
      "媒体推荐理由",
      "建议方式",
      "类型",
      "产品",
      "受众",
      "目标问题",
      "用户决策阶段",
      "写作提纲",
      "官网页面",
      "板块",
      "方案地址（发布前核对）",
      "建议日期",
    ],
  ];
  const refs = sources(g);
  const plan = grouped(ts).sort(
    ([a], [b]) =>
      waveOf(a) - waveOf(b) || categoryRank(a.channel, waveOf(a)) - categoryRank(b.channel, waveOf(b)),
  );
  for (const group of plan)
    for (const [i, t] of group.entries()) {
      const m = mediaInfo(t),
        ref = citation(g, t, refs),
        a = guidance(g, t, ref);
      rows.push([
        m.name,
        types[m.type],
        relatedPlatforms(t.outlet)
          .map((p) => p.name + "（" + p.relation + "）")
          .join("、"),
        group.length,
        i + 1,
        t.title,
        a.why,
        a.subject,
        a.claim || "暂无可引用原文",
        a.material,
        t.hint,
        m.domain,
        waveName(waveOf(t)),
        waves[waveOf(t) - 1].reason,
        levels[t.priority],
        m.reason,
        m.method,
        t.format,
        t.product,
        t.audience,
        a.q?.text || "",
        stages[t.stage],
        a.outline.join(" "),
        a.point ? ref.p.title : "",
        a.point ? ref.b.title : "",
        a.point ? address(g, ref) : "",
        t.date,
      ]);
    }
  const cell = (x) => {
    const val = String(x ?? "");
    return '"' + (/^[\s]*[=+@-]/.test(val) ? "'" : "") + val.replaceAll('"', '""') + '"';
  };
  download("文章投放计划.csv", "\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n"));
}
