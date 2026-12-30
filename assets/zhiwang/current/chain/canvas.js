// The canvas is an independent document with its own day/night palette.
if (window.frameElement) {
  const host = parent.document.documentElement;
  const syncTheme = () => {
    document.documentElement.dataset.theme = host.classList.contains("dark") ? "night" : "day";
  };
  syncTheme();
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(host, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("pagehide", () => themeObserver.disconnect(), { once: true });
}
const $ = (s) => document.getElementById(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const paths = {
  trees:
    "M12 3v5m-8 6v-3h16v3M12 8v6M2 15h4v5H2zM10 15h4v5h-4zM18 15h4v5h-4zM9 2h6v5H9z",
  rug: "M3 5h18v14H3zM7 2v3m5-3v3m5-3v3M7 19v3m5-3v3m5-3v3M12 8l5 4-5 4-5-4 5-4z",
  broom:
    "m10 11 8-8q2-1 3 2l-8 8M3 15q0-5 7-5l4 4q0 5-4 8H3q-2-3 0-7ZM5 21l1-4m2 4 1-3",
  tiles: "M3 4h8v8H3zM13 4h8v8h-8zM3 14h8v6H3zM13 14h8v6h-8z",
  bed: "M2 20V5m0 12h20v3m0-3v-5a3 3 0 0 0-3-3h-7v8m-10-4h10M6 9.5a1.8 1.8 0 1 1 3.6 0 1.8 1.8 0 0 1-3.6 0Z",
  launch: "M14 4h6v6m0-6L10 14M10 5H4v15h15v-6",
  stack: "m2 7 10-5 10 5-10 5-10-5zm1 5 9 5 9-5M3 17l9 5 9-5",
  river:
    "M3 4v16M21 3v6m0 5v7M3 9c9 0 7-4 18-4M3 12c10 0 7 5 18 5M3 15c8 0 8 5 18 5",
  speech:
    "M20 14a4 4 0 0 1-4 4h-6l-6 3v-4.3A4 4 0 0 1 2 13.3V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4zM7 9h8m-8 4h5",
  sankey:
    "M2 6c12 0 8 11 20 11M2 9c12 0 8 11 20 11M2 17c10 0 10-13 20-13M2 20c10 0 10-13 20-13",
  fork: "M3 12h5c5 0 4-7 8-7h5M8 12c5 0 4 7 8 7h5M18 2l3 3-3 3m0 8 3 3-3 3",
  focusLine: "M3 5h12M3 12h18M3 19h12M18 16l3 3-3 3",
  globe:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3c5 4 5 14 0 18-5-4-5-14 0-18",
  link: "M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 1 0-5.5-5.7L12.4 6m-.8 12-2.1 2.1A4 4 0 1 1 4 14.5l4-4a4 4 0 0 1 6 .5",
  price: "m7 4 5 6 5-6M5.5 10.5h13m-13 4h13M12 10v10",
  store:
    "M3 10v10h18V10M2 9l2-6h16l2 6q-2.5 5-5 0-2.5 5-5 0-2.5 5-5 0-2.5 5-5 0M9 20v-5h6v5",
  phone:
    "M4.5 3h4l2 5-3 2.5q1.7 4.3 6 6L16 13.5l5 2v4q0 2-2 2C9 21 3 14 2.5 5q0-2 2-2Z",
  date: "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4m-7 8 2.5 2 4-4",
  info: "M12 16v-5m0-3v-.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  help: "M9 9a3 3 0 1 1 4.3 2.7q-1.3.7-1.3 2m0 3v.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5",
  moon: "M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z",
  maximize: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  restore: "M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6",
  bag: "m4 7-1 14h18L20 7H4Zm5 2V6a3 3 0 0 1 6 0v3",
  tune: "M3 6h3m5 0h10M3 12h10m5 0h3M3 18h5m5 0h8M11 6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0M18 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0M13 18a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0",
  reset: "M3 4v6h6M3.5 10a8.6 8.6 0 1 1 2.3 8",
  filter: "M3 4h18l-7 8v6l-4 2v-8z",
  panel: "M3 3.8h18v16.4H3zM9 4v16m7-10.7L13.3 12l2.7 2.7",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M6 18 18 6",
  search: "m20.8 20.8-5-5M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  network:
    "M9.5 5a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0M2 18a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0M17 18a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0M5.8 15.7l5-8.4m2.4 0 5 8.4M7 18h10",
  list: "M3 5.5h.4M3 12h.4M3 18.5h.4M8 5.5h13M8 12h13M8 18.5h13",
  fit: "M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M8 9h8v6H8z",
  focus:
    "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M2 12h4m12 0h4M12 2v4m0 12v4M10 12h4m-2-2v4",
  product: "m3 7 9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4.5 21v-1a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v1",
  user: "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M17 5a3.5 3.5 0 0 1 0 6.8M18.5 15Q22 16 22 20",
  home: "m2 10 10-8 10 8M5 9v12h5v-7h4v7h5V9",
  tag: "M3 3h9l9 9-9 9-9-9V3Zm6.5 5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0",
  chev: "m6 9 6 6 6-6",
  arrow: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  toBottom: "M12 3v17m-7-7 7 7 7-7",
  toTop: "M12 21V4M5 11l7-7 7 7",
  check: "m4 12 5 5L20 6",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  copy: "M8 8h12v13H8zM4 16H3V3h12v1",
};
const icon = (k) =>
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
$$("[ic]").forEach((i) => (i.outerHTML = icon(i.getAttribute("ic"))));

// The host owns site data. The canvas edits a draft until generation is confirmed.
const host = window.frameElement?.chain;
const {
  base,
  N,
  R,
  topics,
  edges,
  sceneOrder,
  intents,
  jointSide,
  canvasText,
  example,
} = host?.graph || (await import("./example.js")).exampleGraph();
const decode = (s) =>
  s
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
const cases = base.map((_, i) => i);
const names = [
  "候选产品",
  "用户画像",
  "画像标签",
  "使用场景",
  "场景标签",
  "产品标签",
  "转化目标",
];
const uniq = (xs) => [...new Set(xs)],
  num = (i) => String(i + 1).padStart(2, "0"),
  mobile = () => innerWidth <= 780;
const personFor = (i) =>
  base[i].tags[1].find((v) => filters[1].has(v)) || base[i].tags[1][0];
const sceneTitle = (i) => personFor(i) + " · " + base[i].tags[3][0];
const shared = (set, values) => !set.size || values.some((v) => set.has(v));

const options = names.map((_, i) =>
  i === 6 ? uniq(Object.values(intents)) : uniq(base.flatMap((d) => d.tags[i])),
);
function ahead(i, x) {
  options[i] = uniq([...x, ...options[i]]);
}
if (example)
  ahead(1, [
    "养猫家庭",
    "养狗家庭",
    "租房首购",
    "给父母买",
    "带娃家庭",
    "旧机换新",
  ]);
if (example)
  ahead(3, [
    "全屋清扫",
    "地面清扫",
    "客厅清扫",
    "厨房去油",
    "床底清扫",
    "地毯清洁",
  ]);
const types = {
  r: "求推荐",
  k: "看排名",
  b: "选品牌",
  a: "问适配",
  c: "做比较",
  v: "核实细节",
  z: "购买咨询",
};
$("legend").innerHTML = '<strong>决策阶段</strong>' +
  Object.entries(types).map(([kind, text]) =>
    `<span class="stage-item" data-kind="${kind}">
       <i class="key ${kind}" aria-hidden="true"></i>${text}
       <span class="stage-count"></span>
     </span>`
  ).join("") + `<button id="addedKey" type="button" aria-controls="graph" aria-pressed="false" hidden>
    <i aria-hidden="true"></i>已添加${icon("filter")}</button>`;

let hoveredStage = "";
const stageItems = $$("#legend .stage-item");
function previewStage(kind) {
  if (hoveredStage === kind) return;
  hoveredStage = kind;
  paint();
}
for (const item of stageItems) {
  item.addEventListener("pointerenter", e => {
    if (e.pointerType === "mouse" && !item.classList.contains("stage-empty"))
      previewStage(item.dataset.kind);
  });
  item.addEventListener("pointerleave", () => previewStage(""));
}
window.addEventListener("blur", () => previewStage(""));
function syncStages() {
  // match is the set of unique question keys on the filtered routes.
  // frame also includes dimmed neighbouring scenes, which do not count.
  const counts = new Map();
  for (const key of match) {
    const { kind } = N.get(key);
    counts.set(kind, (counts.get(kind) || 0) + 1);
  }
  if (!counts.has(hoveredStage)) hoveredStage = "";
  for (const item of stageItems) {
    const count = counts.get(item.dataset.kind) || 0;
    item.querySelector(".stage-count").textContent = count;
    item.classList.toggle("stage-empty", !count);
  }
}

let filters = names.map(() => new Set()),
  active = cases,
  visible = [],
  match = new Set(),
  chosen = "",
  hover = "",
  actionTimer,
  history = [],
  railHidden = false,
  subset = [];
// Filters scope the graph. A question's checked routes stay local until Add.
const stash = "zj.query.canvas.v2", draft = new Set();
let choices = new Set(), reviewIds = null;
// A temporary view of the whole draft, independent of audience and product filters.
let beforeAdded = null;
const keywords = ids => new Set([...ids].flatMap(id => R[id].seq));
const source = n => intents[n.key] || types[n.kind];
const layerSlots = [
  [0, 5],
  [1, 6, 2],
  [3, 7, 9, 4],
  ["join", 8],
];
function level(k) {
  if (!example) return N.get(k).rank;
  if (k[0] === "r") return 0;
  if (k[0] === "s") return 4;
  if (k[0] === "p")
    return layerSlots.findIndex((row) => row.includes(+k.split("_")[1])) + 1;
  return 5;
}
function nodeSlot(k) {
  if (!example) return N.get(k).slot;
  if (k[0] === "s") return 0;
  if (k[0] !== "p") return 0;
  return layerSlots[level(k) - 1].indexOf(+k.split("_")[1]);
}
options[4] = uniq(base.flatMap((b) => b.tags[4]));
const E = [...edges.values()];
visible = [...N.values()].sort((a, b) => a.y - b.y || a.x - b.x);
let frame = [],
  layoutOrder = [],
  anchors = new Set(),
  peek = null;
function matchesGroup(tags, person, scene) {
  return tags[1].includes(person) && (!scene || tags[3].includes(scene));
}
function fits(r) {
  if (!filters.every((set, j) => shared(set, r.tags[j]))) return false;
  return !filters[1].size || r.tags[1].some((person) => {
    const picks = scenePicks.get(person);
    return filters[1].has(person) && (!picks || shared(picks, r.tags[3]));
  });
}
const routesFor = (k) => N.get(k).routes.filter((id) => subset.includes(id));
const available = (k) => (routesFor(k).length ? routesFor(k) : N.get(k).routes);
function updateMatches() {
  const rows = beforeAdded ? R.filter(r => draft.has(r.id)) : R.filter(fits);
  subset = rows.map((r) => r.id);
  active = sceneOrder.filter((i) => rows.some((r) => r.i === i));
  match = new Set(rows.flatMap((r) => r.seq));
  const primary = sceneOrder.filter((i) =>
    [0, 1, 5].every((j) => shared(filters[j], base[i].tags[j])),
  );
  const nearby = !mobile() && primary.length <= 3 ? primary : active;
  frame = beforeAdded || !subset.length
    ? subset : R.filter(r => nearby.includes(r.i)).map(r => r.id);
  syncStages();
  layoutOrder = sceneOrder.filter((i) => frame.some((id) => R[id].i === i));
  anchors = new Set(
    rows.flatMap((r) =>
      r.tags[4]
        .filter((tag) => filters[4].has(tag))
        .flatMap((tag) => topics[r.i][tag].filter((k) => r.seq.includes(k))),
    ),
  );
}

if (host) {
  if (host.state?.draft) {
    const keys = new Set(host.state.draft);
    for (const r of R) if (keys.has(r.key)) draft.add(r.id);
  } else {
    for (const id of host.ids) draft.add(id);
  }
  if (!example) document.documentElement.classList.add("customer");
  if (!example) $("board").setAttribute("aria-label", "目标问题追问关系图");
} else
  try {
    for (let id of JSON.parse(localStorage.getItem(stash) || "[]"))
      if (Number.isInteger(id) && R[id]) draft.add(id);
  } catch {}
function notice(s) {
  clearTimeout(actionTimer);
  $("toast").textContent = s;
  $("toast").hidden = false;
  actionTimer = setTimeout(() => ($("toast").hidden = true), 2450);
}
function ctrl(k, txt) {
  return (
    '<button class="round" aria-label="' +
    txt +
    '" title="' +
    txt +
    '" data-a="' +
    k +
    '">' +
    icon("close") +
    "</button>"
  );
}
function bind(s, fn) {
  $(s).addEventListener("click", fn);
}
if (host) {
  const full = $("fullscreen");
  full.hidden = false;
  host.onFullscreen = (active) => {
    full.title = active ? "退出全屏 (Esc)" : "全屏画布";
    full.setAttribute("aria-label", active ? "退出全屏" : "全屏画布");
    full.setAttribute("aria-pressed", String(active));
    full.innerHTML = icon(active ? "restore" : "maximize");
  };
  host.onFullscreen(false);
  bind("fullscreen", host.toggleFullscreen);
}
function hasFilter() {
  return filters.some((f) => f.size);
}
// Scene choices belong to one audience. An audience without a narrower
// selection includes every one of its scenes for the current product.
const expanded = new Set(), scenePicks = new Map();
const productSelect = $("productSelect");
options[0].forEach((value, i) => productSelect.add(new Option(decode(value), String(i))));
function audienceGroups() {
  const groups = new Map();
  for (const row of base) {
    if (!shared(filters[0], row.tags[0])) continue;
    for (const person of row.tags[1]) {
      if (!groups.has(person)) groups.set(person, new Set());
      for (const scene of row.tags[3]) groups.get(person).add(scene);
    }
  }
  return groups;
}
function clearGroups() {
  filters.slice(1).forEach((set) => set.clear());
  scenePicks.clear();
}
function resetAll() {
  filters[0].clear();
  clearGroups();
  changed();
}
function changeProduct(value) {
  filters[0].clear();
  if (value !== undefined) filters[0].add(value);
  const groups = audienceGroups();
  for (const person of filters[1]) {
    const scenes = groups.get(person);
    const selected = scenePicks.get(person);
    if (selected) {
      for (const scene of selected) if (!scenes?.has(scene)) selected.delete(scene);
    }
    if (!scenes || selected?.size === 0) {
      filters[1].delete(person);
      scenePicks.delete(person);
    } else if (selected?.size === scenes.size) scenePicks.delete(person);
  }
}
function refreshFilters() {
  const groups = audienceGroups();
  const list = $("filters");
  const scroll = list.scrollTop;
  productSelect.value = filters[0].size ? String(options[0].indexOf([...filters[0]][0])) : "";
  productSelect.title = productSelect.selectedOptions[0]?.text || "";
  $("clearAudience").disabled = !filters.slice(1).some((f) => f.size);
  list.innerHTML = options[1].map((person, index) => {
    const scenes = groups.get(person);
    if (!scenes) return "";
    const open = expanded.has(person);
    const active = filters[1].has(person);
    const picks = scenePicks.get(person);
    const children = [...scenes].map((scene) => {
      const selected = active && (!picks || picks.has(scene));
      const id = options[3].indexOf(scene);
      return `<label class="scene-row" data-person="${index}" data-scene="${id}">
        <input type="checkbox" id="scene-${index}-${id}" ${selected ? "checked" : ""}>
        ${icon("person")}<span title="${scene}">${scene}</span></label>`;
    }).join("");
    return `<section class="audience-group">
      <div class="audience-row" data-active="${active}">
        <label data-person="${index}"><input type="checkbox" id="person-${index}" ${active && !picks ? "checked" : ""}>
          ${icon("user")}<span title="${person}">${person}</span></label>
        <button data-expand="${index}" aria-label="${open ? "收起" : "展开"}${person}的场景"
          aria-expanded="${open}" aria-controls="scenes-${index}">${picks ? picks.size + "/" : ""}${scenes.size}${icon("chev")}</button>
      </div>
      <div class="scene-list" id="scenes-${index}" ${open ? "" : "hidden"}>${children}</div>
    </section>`;
  }).join("");
  for (const person of scenePicks.keys()) {
    const input = $("person-" + options[1].indexOf(person));
    if (input) input.indeterminate = true;
  }
  list.scrollTop = scroll;
}
bind("filters", (event) => {
  const button = event.target.closest("[data-expand]");
  if (!button) return;
  const index = +button.dataset.expand;
  const person = options[1][index];
  if (expanded.has(person)) expanded.delete(person);
  else expanded.add(person);
  button.setAttribute("aria-expanded", String(expanded.has(person)));
  button.setAttribute("aria-label", (expanded.has(person) ? "收起" : "展开") + decode(person) + "的场景");
  $("scenes-" + index).hidden = !expanded.has(person);
});
$("filters").addEventListener("change", (event) => {
  const input = event.target;
  const {person: index, scene} = input.closest("label").dataset;
  const person = options[1][index];
  const all = audienceGroups().get(person);
  const selected = new Set(scenePicks.get(person) || (filters[1].has(person) ? all : []));
  if (scene === undefined) {
    selected.clear();
    if (input.checked) {
      for (const value of all) selected.add(value);
      expanded.add(person);
    }
  } else if (input.checked) selected.add(options[3][scene]);
  else selected.delete(options[3][scene]);
  if (selected.size) filters[1].add(person);
  else filters[1].delete(person);
  if (selected.size && selected.size < all.size) scenePicks.set(person, selected);
  else scenePicks.delete(person);
  changed();
  $(input.id)?.focus({preventScroll: true});
});
productSelect.addEventListener("change", () => {
  changeProduct(options[0][productSelect.value]);
  filters.slice(2).forEach((set) => set.clear());
  changed();
});
bind("clearAll", resetAll);
bind("clearAudience", () => {
  clearGroups();
  changed();
});
function rail(on) {
  const compact = mobile();
  if (!compact) railHidden = !on;
  document.body.classList.toggle("collapsed", !on);
  $("shade").hidden = !compact || !on;
  $("railContent").inert = !on;
  $("railShortcuts").hidden = compact || on;
  const toggle = $("collapse");
  toggle.title = on ? "收起筛选" : "展开筛选";
  toggle.setAttribute("aria-label", toggle.title);
  toggle.setAttribute("aria-expanded", String(on));
}
bind("collapse", () => rail($("railContent").inert));
bind("showProduct", () => {
  rail(true);
  productSelect.focus();
});
bind("showAudience", () => {
  rail(true);
  $("filters").querySelector("input")?.focus();
});
bind("shade", () => rail(false));
let headY, fitSelection = false;
let endInset = 116;
let W = 1240,
  H = 800,
  dx = 0,
  dy = 0,
  z = 1,
  coords = {},
  raster = [],
  lastSize = "",
  compactDetail = false,
  pointerMap = new Map(),
  moving = false,
  maxZoom = 3.6;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)),
  reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let nodeEls = [],
  lineEls = [],
  originX = 0,
  originY = 0,
  overview = false,
  screenW,
  screenH;
// Editorial labels in the overview are a subset of the existing question nodes.
// Every branch is still backed by the same conversations and remains interactive.
const landmarks = new Set([
  "p0_0",
  "p1_2",
  "s0",
  "p2_1",
  "p3_3",
  "p4_0",
  "p5_1",
  "s2",
  "p6_0",
  "p7_1",
  "p6_3",
  "p9_0",
  "p8_2",
  "s4",
  "p10_0",
  "p11_3",
  "p12_1",
  "p13_4",
  "p14_0",
  "p15_2",
  "s7",
  "p16_0",
  "p17_1",
  "s8",
  "p18_1",
  "p19_3",
]);
const coreEdges = new Set(
  R.filter((r) => r.seq.some((k) => k[0] === "s")).flatMap((r) => r.es),
);
const levelOf = (n) =>
  n.role !== "mid"
    ? "anchor"
    : landmarks.has(n.key)
      ? "landmark"
      : n.key.endsWith("_0") || n.key.startsWith("s")
        ? "fork"
        : "minor";

const world = $("world");
const shortEntry = [
  "超薄款推荐？",
  "越障哪家好？",
  "防缠绕推荐？",
  "养宠哪家好？",
  "扫地机推荐？",
  "口碑排名？",
  "扫拖哪家好？",
  "全自动推荐？",
  "静音哪款好？",
  "大户型推荐？",
];
function sizeGraph(force = false) {
  const w = $("graph").clientWidth,
    h = $("graph").clientHeight;
  if (!w || !h) return;
  const sig = [w, h, ...subset, "f", ...frame].join(":");
  if (!force && !compactDetail && sig === lastSize) return;
  lastSize = sig;
  hover = "";
  screenW = w;
  screenH = h;
  tray.style.setProperty("--legend-height", canvas.offsetTop + "px");
  drawGraph(w, h, frame, layoutOrder);
  if (!tray.hidden) reveal(false);
}

function drawGraph(w, h, routeIds, order, detailWidth = 0) {
  compactDetail = detailWidth > 0;
  // On narrow boards the controls sit immediately below the stage legend.
  headY = (example ? 56 : 74) + (!compactDetail && canvas.offsetTop ? 22 : 0);
  const allKeys = uniq(routeIds.flatMap(id => R[id].seq));
  const using = allKeys.map(k => N.get(k));
  const perScreen = mobile() ? 1 : Math.max(1, Math.min(4, Math.floor((w + 8) / 326)));
  const starts = using.filter((n) => n.role === "start"),
    stops = using.filter((n) => n.role === "end");
  fitSelection = !compactDetail && (!!beforeAdded || filters[1].size > 1 ||
    (filters[1].size === 1 && active.length > 1));
  const endpointWidth = Math.max(starts.length * 224, stops.length * 134);
  const packed = compactDetail || (fitSelection && (order.length > perScreen || endpointWidth > w));
  const count = packed ? 1 : order.length,
    large = count > 3;
  const owners = (n) =>
    order.filter((i) =>
      n.routes.some((id) => routeIds.includes(id) && R[id].i === i),
    );
  const center = (n) => {
    const a = owners(n);
    return a.reduce((s, i) => s + order.indexOf(i), 0) / Math.max(1, a.length);
  };
  const byScene = (a, b) => center(a) - center(b);
  starts.sort(byScene);
  stops.sort(byScene);
  const unit = mobile()
    ? Math.max(384, w)
    : Math.max(360, Math.min(w / perScreen, 606));
  const fitCount = Math.max(count, 1);
  W = Math.round(
    Math.max(
      endpointWidth,
      count <= perScreen
        ? Math.min(w, Math.max(810, fitCount * 620))
        : fitCount * unit,
    ),
  );
  if (packed) {
    // Pack all scenes into shared ranks so even a sparse scene gets no empty column.
    const widest = Math.max(...[1, 2, 3, 4].map(rank =>
      using.filter(n => n.role === "mid" && level(n.key) === rank).length));
    W = Math.round(Math.max(detailWidth || w, 350, starts.length * 142,
      stops.length * (compactDetail ? 106 : 92), widest * (compactDetail ? 80 : 64) + 18));
  }
  endInset = innerWidth <= 600 ? 154 : 116;
  const shortDetail = compactDetail && h < 490;
  H = shortDetail
    ? headY + clamp(h - 70, 336, 424) + endInset
    : Math.max(headY + 424 + endInset, Math.min(710, Math.round(h * 0.893)));
  // Spread the ranks vertically when fitting a wide selection into the viewport.
  if (fitSelection && W > w) {
    const stretch = Math.min(2.75, W / w);
    H = Math.max(H, Math.min(1650, h * stretch));
    headY *= stretch;
    endInset = Math.min(H * .24, 105 * stretch);
  }
  const lane = (W - 18) / fitCount,
    mid = (j) => 9 + lane * (j + 0.5);
  const endY = H - endInset;
  const spacing = (endY - headY) / 5;
  const first = headY + (fitSelection ? spacing : shortDetail ? 80 : 96),
    last = endY - (fitSelection ? spacing : shortDetail ? 55 : 80);
  const step = (last - first) / 3;
  coords = {};
  function distribute(arr, role) {
    const width = large
      ? W - 10
      : Math.min(
          W - 8,
          arr.length *
            (role === "start" ? Math.max(410, lane) : Math.max(246, lane)),
        );
    arr.forEach((n, j) => {
      const x = W / 2 + ((j + 0.5) / arr.length - 0.5) * width;
      const y = role === "start" ? headY : endY;
      coords[n.key] = { x, y, width: Math.min(256, width / arr.length - 7) };
    });
  }
  distribute(starts, "start");
  distribute(stops, "end");
  const mids = using.filter((n) => n.role === "mid");
  for (const [index, i] of order.slice(0, count).entries()) {
    const cells = packed ? mids : mids.filter((n) => owners(n)[0] === i);
    for (const rank of [1, 2, 3, 4]) {
      const row = cells
        .filter((n) => level(n.key) === rank)
        .sort(
          (a, b) =>
            (packed && byScene(a, b)) ||
            (rank === 4 && jointSide[i] ? -1 : 1) *
            (nodeSlot(a.key) - nodeSlot(b.key)),
        );
      const col = lane / Math.max(1, row.length);
      row.forEach((n, j) => {
        const u = (j + 0.5) / row.length - 0.5,
          split = owners(n).length > 1;
        let x =
          mid(index) +
          u * lane * (rank === 1 ? 0.954 : rank === 4 ? 0.93 : 0.996);
        let y = first + step * (rank - 1);
        y +=
          row.length > 1
            ? Math.min(7, Math.max(1, (step - 69) / 2)) * (j % 2 ? 1 : -1)
            : 0;
        coords[n.key] = {
          x,
          y,
          width: Math.min(
            245,
            col * (rank === 1 ? 0.954 : rank === 4 ? 0.93 : 0.996) - 4,
          ),
        };
      });
    }
  }
  if (count >= 2) {
    const joins = mids.filter((n) => level(n.key) === 4);
    if (joins.some((n) => owners(n).length > 1)) {
      joins.sort(
        (a, b) => center(a) - center(b) || coords[a.key].x - coords[b.key].x,
      );
      const width = (W - 12) / joins.length;
      joins.forEach(
        (n, j) =>
          (coords[n.key] = {
            x: 6 + (j + 0.5) * width,
            y:
              last +
              (j % 2 ? 1 : -1) * Math.min(8, Math.max(1, (step - 69) / 2)),
            width: width - 4,
          }),
      );
    }
  }
  world.classList.add("readable");
  world.classList.toggle("many", large);
  world.style.width = W + "px";
  world.style.height = H + "px";
  maxZoom = 2.8;
  const lines = E.filter(
    (e) =>
      coords[e.a] &&
      coords[e.b] &&
      e.rs.some((i) => routeIds.includes(i)),
  );
  const activeColors = Object.fromEntries(
    Object.keys(types).map((t) => [
      t,
      getComputedStyle(document.documentElement)
        .getPropertyValue(
          t === "c" ? "--compare" : t === "r" ? "--rec" : "--" + t,
        )
        .trim(),
    ]),
  );
  let def = "",
    svg = "";
  for (let e of lines) {
    const { x, y } = coords[e.a],
      b = coords[e.b],
      d = b.x - x,
      l = b.y - y;
    let gx = 0.42,
      gy = 0.33,
      from = N.get(e.a),
      to = N.get(e.b);
    if (to.role === "end") {
      gx = 0.52;
      gy = 0.16;
    }
    const curve =
      "M" +
      x +
      " " +
      y +
      " C" +
      (x + d * (Math.abs(d) > 370 ? 0.27 : 0.07)) +
      " " +
      (y + l * gx) +
      " " +
      (b.x - d * (Math.abs(d) > 370 ? 0.23 : 0.12)) +
      " " +
      (b.y - l * gy) +
      " " +
      b.x +
      " " +
      b.y;
    const token = "s" + e.id;
    def +=
      '<linearGradient id="' +
      token +
      '" gradientUnits="userSpaceOnUse" x1="0" y1="' +
      y +
      '" x2="0" y2="' +
      b.y +
      '"><stop stop-color="' +
      activeColors[from.kind] +
      '"/><stop offset="1" stop-color="' +
      activeColors[to.kind] +
      '"/></linearGradient>';
    const st = 'stroke="url(#' + token + ')" d="' + curve + '"';
    svg +=
      '<g class="edge' +
      (coreEdges.has(e.id) ? " spine" : " branch") +
      (Math.abs(d) > 485 ? " long" : "") +
      (to.role === "end" ? " endLink" : "") +
      '" id="e' +
      e.id +
      '"><path class="beam" stroke-width="7" ' +
      st +
      '/><path class="rail" stroke-width="1.5" ' +
      st +
      '/><path class="flow" d="' + curve + '"/></g>';
  }
  const edgeBox = $("edges");
  edgeBox.setAttribute("width", W);
  edgeBox.setAttribute("height", H);
  edgeBox.innerHTML = "<defs>" + def + "</defs>" + svg;
  $("points").innerHTML = using
    .map((n) => {
      const p = coords[n.key];
      return (
        '<button class="point ' +
        n.kind +
        " " +
        n.role +
        " " +
        levelOf(n) +
        '" data-id="' +
        n.key +
        '" style="left:' +
        p.x +
        "px;top:" +
        p.y +
        'px" aria-label="' +
        source(n) +
        "，" +
        n.q +
        '"><i class="orb"></i><span class="tag">' +
        n.short +
        "</span></button>"
      );
    })
    .join("");
  nodeEls = $$(".point");
  lineEls = lines.map((e) => [$("e" + e.id), e]);
  originX = Math.max(0, (w - W) / 2);
  originY = Math.max(0, (h - H) / 2);
  z = 1;
  dx = originX;
  dy = originY;
  overview = false;
  stats();
  project();
  paint();
}
// Keep the current question in place while bringing its routes forward.
function labelFit() {
  const lane = (W - 18) / (compactDetail ? 1 : Math.max(1, layoutOrder.length));
  const size = compactDetail ? 12 : clamp(lane / 34, 11.5, 12);
  // Keep labels and target markers readable in a fitted multi-audience view.
  const textSize = fitSelection ? clamp(10 / z, size, 18) : size;
  const dotScale = fitSelection ? clamp(.8 / z, 1, 2.2) : 1;
  world.style.setProperty("--fs", textSize + "px");
  world.style.setProperty("--dotscale", dotScale);
  for (const el of nodeEls) {
    const n = N.get(el.dataset.id),
      p = coords[n.key],
      label = el.querySelector(".tag");
    label.style.maxWidth = p.width + "px";
    const copy = canvasText[n.key] || n.short;
    const text = example ? copy : decode(copy);
    if (label.textContent !== text) label.textContent = text;
  }
}
function mapView() {
  const y = clamp(-dy / z / H, 0, 1);
  const scroller = $("across");
  scroller.hidden = W * z <= screenW + 2 || !layoutOrder.length;
  if (!scroller.hidden) {
    const width = (100 * screenW) / (W * z);
    scroller.style.setProperty("--w", width + "%");
    scroller.style.setProperty(
      "--x",
      clamp((-100 * dx) / (W * z), 0, 100 - width) + "%",
    );
    scroller.setAttribute(
      "aria-valuenow",
      Math.round(clamp((-100 * dx) / (W * z - screenW), 0, 100)),
    );
  }
  const indicator = $("scrollGuide");
  indicator.hidden = H * z <= screenH + 16 || overview || !tray.hidden;
  const pct = Math.max(2, Math.min(100, (screenH / (H * z)) * 100));
  indicator.style.setProperty("--top", clamp(y * 100, 0, 100 - pct) + "%");
  indicator.style.setProperty("--size", pct + "%");
}
function fit() {
  closeDetail();
  offHover();
  if (overview) {
    sizeGraph(true);
    if (!fitSelection) fitMatches();
    return;
  }
  z = Math.min((screenW - 32) / W, (screenH - 100) / H, 1);
  dx = (screenW - W * z) * 0.5;
  dy = (screenH - H * z) * 0.5;
  overview = true;
  project(true);
  if (z < 0.55) notice("点击图中任意位置，放大阅读该区域");
}
bind("fit", fit);
bind("zoomVal", () => sizeGraph(true));
bind("minus", () => scale(z / 1.22, undefined, undefined, true));
bind("plus", () => scale(z * 1.22, undefined, undefined, true));
function goToEdge(bottom) {
  offHover();
  const role = bottom ? "end" : "start";
  const candidates = visible
    .filter((n) => n.role === role && coords[n.key] && match.has(n.key))
    .map((n) => coords[n.key]);
  const offset = (p) => Math.abs(dx + p.x * z - screenW / 2);
  const nearest = candidates.sort((a, b) => offset(a) - offset(b))[0];
  if (W * z <= screenW + 1) dx = (screenW - W * z) / 2;
  else if (nearest && offset(nearest) > screenW * 0.5 - 102)
    dx = clamp(screenW * 0.5 - nearest.x * z, screenW - W * z, 0);
  dy = bottom ? screenH - endInset - (H - endInset) * z : headY * (1 - z);
  project(true, false);
}
function syncRelated(key, ids) {
  for (const label of $$("#filters [data-person]")) {
    const person = options[1][label.dataset.person];
    const scene = options[3][label.dataset.scene];
    label.classList.toggle("connect", !!key && ids.some((id) => matchesGroup(R[id].tags, person, scene)));
  }
}

function detailRoutes() {
  if (reviewIds) return [...choices];
  if (pane === "routes") return available(chosen);
  return pane === "profile" ? nowIds() : [detailId];
}
function paint() {
  const highlightingStage = !!hoveredStage && tray.hidden;
  const t = highlightingStage ? "" : chosen || hover;
  const ids = highlightingStage ? subset.filter(id => R[id].seq.some(key => N.get(key).kind === hoveredStage))
    : !tray.hidden ? detailRoutes()
    : peek || (hover ? available(hover) : subset);
  world.classList.toggle("inspect", !!(t || reviewIds || highlightingStage || peek || anchors.size));
  world.classList.toggle("stage-active", highlightingStage);
  // Scope whole routes first. Hidden routes can share both questions and
  // edges with visible ones, so filtering individual marks would leak fragments.
  const selection = tray.hidden ? draft : choices;
  const selected = new Set(ids.filter(id => selection.has(id)));
  const marked = keywords(selected);
  // A shared mark stays solid while any of its visible routes is already confirmed.
  const trial = !tray.hidden && !reviewIds;
  const confirmed = trial ? new Set([...selected].filter(id => draft.has(id))) : null;
  const confirmedPoints = trial ? keywords(confirmed) : null;
  world.classList.toggle("show-targets", selected.size > 0);
  syncRelated(t, ids);
  let related = new Set(ids.flatMap((i) => R[i].seq)),
    relatedEdges = new Set(ids.flatMap((i) => R[i].es)),
    filtered = highlightingStage || !tray.hidden || !!beforeAdded || filters[1].size > 0 || ids.length < R.length;
  if (chosen && !highlightingStage) related.add(chosen);
  for (const el of nodeEls) {
    let k = el.dataset.id,
      on = related.has(k) && (!highlightingStage || N.get(k).kind === hoveredStage);
    el.classList.toggle("added", marked.has(k));
    el.classList.toggle("fresh", trial && marked.has(k) && !confirmedPoints.has(k));
    if (marked.has(k)) el.setAttribute("aria-description", tray.hidden ? "已添加到目标关键词" : "当前已勾选");
    else el.removeAttribute("aria-description");
    el.classList.toggle("lit", filtered && on);
    el.classList.toggle("faded", !!t && !on);
    el.classList.toggle("dormant", !t && !on);
    el.classList.toggle("spot", !t && !highlightingStage && anchors.has(k));
    el.classList.toggle("hot", highlightingStage ? on : k === t);
  }
  for (const [el, e] of lineEls) {
    const on = relatedEdges.has(e.id);
    const added = e.rs.some(id => selected.has(id));
    el.classList.toggle("added", added);
    el.classList.toggle("fresh", trial && added && !e.rs.some(id => confirmed.has(id)));
    el.classList.toggle("lit", filtered && on);
    el.classList.toggle("dormant", !on);
  }
}
function shine() {
  if (reduced() || !hasFilter()) return;
  for (const k of anchors) {
    const el = $("points").querySelector('[data-id="' + k + '"] .orb');
    el?.animate([{ transform: "scale(1.62)" }, { transform: "scale(1.13)" }], {
      duration: 320,
      easing: "ease-out",
    });
  }
}
function project(smooth = false, labels = true) {
  world.classList.toggle("smooth", smooth && !reduced());
  world.classList.toggle("atlas", z < 0.55);
  world.style.transform =
    "translate(" + dx + "px," + dy + "px) scale(" + z + ")";
  $("zoomVal").textContent = Math.round(z * 100) + "%";
  $("minus").disabled = z <= Math.min(0.32, (screenW - 25) / W);
  $("plus").disabled = z >= maxZoom;
  mapView();
  if (labels) labelFit();
}
function clampPos() {
  let w = $("graph").clientWidth,
    h = $("graph").clientHeight;
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
    dx = originX;
    dy = originY;
  }
  if (tray.hidden) {
    if (W * z > w) dx = clamp(dx, w - W * z, 0);
    if (H * z > h) dy = clamp(dy, h - H * z, 0);
  }
}
function scale(
  to,
  x = $("graph").clientWidth / 2,
  y = $("graph").clientHeight / 2,
  smooth = false,
) {
  overview = false;
  const next = clamp(to, Math.min(0.32, (screenW - 25) / W), maxZoom);
  dx = x - ((x - dx) * next) / z;
  dy = y - ((y - dy) * next) / z;
  z = next;
  clampPos();
  offHover();
  project(smooth);
}

function offHover() {
  if (hover) {
    hover = "";
    paint();
    labelFit();
  }
}
function over(k) {
  if (
    z < (fitSelection ? .4 : .55) ||
    !k ||
    !match.has(k) ||
    moving ||
    hover === k ||
    $("drawer").hidden === false
  )
    return;
  hover = k;
  paint();
  labelFit();
}
const canvas = $("graph");
canvas.addEventListener("pointerover", (e) => {
  if (e.pointerType === "mouse" && !pointerMap.size)
    over(e.target.closest(".point")?.dataset.id);
});
canvas.addEventListener("pointerout", (e) => {
  if (!e.target.closest(".point")?.contains(e.relatedTarget)) offHover();
});
canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    if (chosen) return;
    const rect = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) {
      scale(
        z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.002)),
        e.clientX - rect.left,
        e.clientY - rect.top,
      );
      return;
    }
    offHover();
    const unit = e.deltaMode === 1 ? 17 : e.deltaMode === 2 ? screenH * 0.8 : 1;
    const side =
      e.shiftKey ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.35 ||
      (W * z > screenW && H * z <= screenH + 2);
    if (side) {
      const delta =
        e.shiftKey || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 0.35
          ? e.deltaY
          : e.deltaX;
      if (W * z > screenW) dx = clamp(dx - unit * delta, screenW - W * z, 0);
      project(false, false);
    } else scrollDiagram(unit * e.deltaY);
  },
  { passive: false },
);
const across = $("across");
let offsetAcross = 0;
function shiftAcross(e, initial) {
  const rect = across.getBoundingClientRect(),
    pos = e.clientX - rect.left;
  const left = (-dx / (W * z)) * rect.width,
    thumb = (screenW / (W * z)) * rect.width;
  if (initial)
    offsetAcross = pos >= left && pos <= left + thumb ? pos - left : thumb / 2;
  dx = clamp((-(pos - offsetAcross) / rect.width) * W * z, screenW - W * z, 0);
  project(false, false);
}
across.onpointerdown = (e) => {
  across.setPointerCapture(e.pointerId);
  shiftAcross(e, true);
};
across.onpointermove = (e) => {
  if (across.hasPointerCapture(e.pointerId)) shiftAcross(e, false);
};
across.onkeydown = (e) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  e.preventDefault();
  e.stopPropagation();
  dx = clamp(
    e.key === "Home"
      ? 0
      : e.key === "End"
        ? screenW - W * z
        : dx +
          (((e.key === "ArrowLeft" ? 1 : -1) * W) / layoutOrder.length) * z,
    screenW - W * z,
    0,
  );
  project(true, false);
};
const guide = $("scrollGuide");
let railOffset = 0;
function moveGuide(e) {
  const track = guide.getBoundingClientRect();
  dy = clamp(
    ((track.top + railOffset - e.clientY) * H * z) / track.height,
    screenH - H * z,
    0,
  );
  offHover();
  project(false, false);
}
guide.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const track = guide.getBoundingClientRect(),
    start = track.top - (dy / (H * z)) * track.height,
    thumb = (track.height * screenH) / (H * z);
  railOffset =
    e.clientY >= start && e.clientY <= start + thumb
      ? e.clientY - start
      : thumb / 2;
  guide.setPointerCapture(e.pointerId);
  moveGuide(e);
});
guide.addEventListener("pointermove", (e) => {
  if (guide.hasPointerCapture(e.pointerId)) moveGuide(e);
});
function scrollDiagram(distance, smooth = false) {
  if (H * z > screenH + 1) dy = clamp(dy - distance, screenH - H * z, 0);
  else if (tray.hidden) dy = (screenH - H * z) / 2;
  project(smooth, false);
}
let dragBase = null,
  pinch = null,
  cancelClick = false;
function distance() {
  const [a, b] = [...pointerMap.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  pointerMap.set(e.pointerId, { x: e.clientX, y: e.clientY });
  cancelClick = false;
  dragBase = { x: e.clientX, y: e.clientY, dx, dy };
  if (pointerMap.size === 2) {
    pinch = { len: distance(), z };
    cancelClick = true;
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (!pointerMap.has(e.pointerId) || !dragBase) return;
  pointerMap.set(e.pointerId, { x: e.clientX, y: e.clientY });
  let mx = e.clientX - dragBase.x,
    my = e.clientY - dragBase.y;
  if (pointerMap.size === 1 && Math.hypot(mx, my) < 5 && !moving) return;
  cancelClick = true;
  moving = true;
  offHover();
  canvas.setPointerCapture(e.pointerId);
  if (pointerMap.size > 1 && pinch?.len) {
    let [a, b] = [...pointerMap.values()],
      r = canvas.getBoundingClientRect();
    scale(
      (pinch.z * distance()) / pinch.len,
      (a.x + b.x) / 2 - r.left,
      (a.y + b.y) / 2 - r.top,
    );
    return;
  }
  dx = dragBase.dx + mx;
  dy = dragBase.dy + my;
  clampPos();
  project(false, false);
});
function release(e) {
  pointerMap.delete(e.pointerId);
  pinch = null;
  if (pointerMap.size === 1)
    dragBase = { ...[...pointerMap.values()][0], dx, dy };
  if (!pointerMap.size) {
    moving = false;
    dragBase = null;
  }
}
for (let k of ["pointerup", "pointercancel"])
  window.addEventListener(k, release);
bind("graph", (e) => {
  if (cancelClick && e.detail) {
    cancelClick = false;
    return;
  }
  if (!tray.hidden) return closeDetail();
  let k = e.target.closest(".point")?.dataset.id;
  if (!k && z < 0.55 && !chosen) {
    const rect = canvas.getBoundingClientRect();
    const anchorX = (e.clientX - rect.left - dx) / z,
      anchorY = (e.clientY - rect.top - dy) / z;
    z = 1;
    overview = false;
    dx =
      W <= screenW
        ? (screenW - W) / 2
        : clamp(screenW / 2 - anchorX, screenW - W, 0);
    dy =
      H <= screenH
        ? (screenH - H) / 2
        : clamp(screenH / 2 - anchorY, screenH - H, 0);
    offHover();
    project(true);
    return;
  }
  if (k) openDetail(k, detailCase, "routes", detailId);

});

// Measure question labels in graph coordinates, including during a zoom.
function detailBounds() {
  const origin = world.getBoundingClientRect();
  const scale = origin.width / W;
  const items = world.querySelectorAll(".point.lit, .point.lit .tag");
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const item of items) {
    const box = item.getBoundingClientRect();
    left = Math.min(left, box.left);
    right = Math.max(right, box.right);
    top = Math.min(top, box.top);
    bottom = Math.max(bottom, box.bottom);
  }
  return {
    width: (right - left) / scale,
    height: (bottom - top) / scale,
    x: ((left + right) / 2 - origin.left) / scale,
    y: ((top + bottom) / 2 - origin.top) / scale,
  };
}

function reveal(animate = true) {
  if (tray.hidden) return;
  // Both offsets are relative to the workspace. The drawer's entrance
  // animation must not change the final bounds used for fitting.
  const width = mobile() ? screenW : Math.min(screenW, tray.offsetLeft - $("main").offsetLeft);
  const height = mobile() ? tray.offsetTop - canvas.offsetTop : screenH;
  if (width <= 0 || height <= 0) return;
  const inset = Math.min(30, width * .065, height * .065);
  const usableWidth = width - 2 * inset;
  const ids = detailRoutes();
  if (reviewIds && !ids.length) return;
  // Keep the existing layout as context when the last route is unchecked.
  const layout = ids.length ? ids : [detailId];
  let bounds = reviewIds || compactDetail ? null : detailBounds();
  // Omit unrelated columns when fitting the full graph would make the text tiny.
  if (!bounds || bounds.width * .74 > usableWidth ||
      bounds.height * .74 > height - 2 * inset || !coords[chosen] ||
      ids.some(id => R[id].seq.some(key => !coords[key]))) {
    drawGraph(screenW, height, layout, uniq(layout.map(id => R[id].i)), usableWidth);
    bounds = detailBounds();
    animate = false;
  }
  z = Math.min(.95, usableWidth / bounds.width, (height - 2 * inset) / bounds.height);
  dx = width / 2 - bounds.x * z;
  dy = height / 2 - bounds.y * z;
  project(animate, false);
}

function stats() {
  const count = keywords(draft).size;
  const toggle = $("addedKey");
  toggle.hidden = !count;
  toggle.setAttribute("aria-pressed", String(!!beforeAdded));
  toggle.title = beforeAdded ? "恢复原视图" : "只看已添加到目标关键词的决策链";
  $("wordCount").textContent = "已选 " + count + " 个词";
  $("gcNext").disabled = !count;
  $("gcNext").title = count ? "确认目标关键词后生成语料库" : "请点击画布中的问题，添加目标关键词";
  $("empty").hidden = !!subset.length;
  $("emptyText").textContent = "这组条件没有交集，请减少一项筛选。";
}
function changed() {
  beforeAdded = null;
  renderView();
}
function renderView() {
  offHover();
  closeDetail(false);
  peek = null;
  updateMatches();
  refreshFilters();
  stats();
  sizeGraph(true);
  paint();
  fitMatches();
  shine();
}
function restoreView() {
  const saved = beforeAdded;
  changed();
  if (saved.width === screenW && saved.height === screenH) {
    ({ dx, dy, z, overview } = saved);
    project();
  }
}
bind("addedKey", () => {
  if (!tray.hidden || !draft.size) return;
  if (beforeAdded) return restoreView();
  beforeAdded = { dx, dy, z, overview, width: screenW, height: screenH };
  renderView();
});
function fitMatches() {
  if (!layoutOrder.length || !tray.hidden || !screenW) return;
  if (fitSelection) {
    z = Math.min(1, screenW / W, screenH / H);
    overview = z < 1;
    dx = (screenW - W * z) / 2;
    dy = (screenH - H * z) / 2;
    project();
    return;
  }
  z = 1;
  overview = false;
  dy = originY;
  dx = originX;
  if (W > screenW && active.length) {
    const col = layoutOrder.indexOf(active[0]);
    dx = clamp(
      screenW / 2 - 9 - ((col + 0.5) * (W - 18)) / layoutOrder.length,
      screenW - W,
      0,
    );
    if (!col) dx = 0;
  }
  project();
}
function endPeek() {
  if (peek) {
    peek = null;
    paint();
  }
}
function startPeek(ids) {
  if (!tray.hidden || !ids.length) return;
  peek = ids;
  paint();
}
{
  const el = $("filters");
  const target = (e) => e.target.closest("[data-person]");
  el.addEventListener("pointerover", (e) => {
    const t = target(e);
    if (!t || t.contains(e.relatedTarget) || e.pointerType === "touch") return;
    // A freshly rendered checkbox can get a new pointerover immediately after selection.
    // Only preview a single row when there is no active audience selection.
    if (beforeAdded || filters[1].size) return;
    const person = options[1][t.dataset.person];
    const scene = options[3][t.dataset.scene];
    startPeek(subset.filter((id) => matchesGroup(R[id].tags, person, scene)));
  });
  el.addEventListener("pointerout", (e) => {
    const t = target(e);
    if (t && !t.contains(e.relatedTarget)) endPeek();
  });
  el.addEventListener("pointerleave", endPeek);
}
let anchor = null,
  oldPosition = null,
  detailCase = -1,
  detailId = -1,
  pane = "routes";
const reason = (n, i) => {
  const d = base[i];
  if (n.role === "end") return d.dest[n.key];
  if (!example) return n.why;
  if (n.role === "start") {
    if (n.key === "r2" && i === 6)
      return "两只猫掉毛，旧机还会把猫砂甩到柜底。先用防缠绕缩小范围，再确认同一台机器能不能清理不同颗粒。";
    if (n.key === "r2" && i === 20)
      return "布偶猫每天趴在短绒毯上。想找一台既能从绒毛里吸出猫毛，又不需要经常剪开滚刷缠毛的机器。";
    const reasons = {
      k: "型号太多，想先借口碑榜缩小候选，再弄清榜单的评判标准和自家需求是否一致。",
      b: "先问哪家好，是想从品牌中筛出能处理自家麻烦的几家，再看具体机型。",
      r: "还没定品牌，想先听两三个能解决眼前问题的选项，再逐个问清楚。",
    };
    return d.qs[0][3] + reasons[n.kind];
  }
  if (n.key === "s12") return n.why[i];
  return Array.isArray(n.why) ? n.why[i % 2] : n.why;
};
const tray = $("drawer");
// Consume the dismissing click before it can change a filter or open another node.
const outsideDetail = e => chosen && !tray.hidden && !tray.contains(e.target);
document.addEventListener("click", e => {
  if (!outsideDetail(e)) return;
  e.preventDefault();
  e.stopPropagation();
  closeDetail();
}, true);
document.addEventListener("pointerdown", e => {
  if (!outsideDetail(e)) return;
  e.preventDefault();
  e.stopPropagation();
}, true);
function nowIds() {
  return available(chosen).filter((id) => R[id].i === detailCase);
}
function openDetail(k, i = null, p = "routes", rid = null, previousChoices = null) {
  if (!N.has(k)) return;
  if (!chosen) {
    anchor = document.activeElement;
    oldPosition = [dx, dy, z, overview];
    history = [];
  } else if (chosen !== k && !previousChoices)
    history.push([chosen, detailCase, pane, detailId, choices]);
  offHover();
  chosen = k;
  const ids = available(k);
  choices = previousChoices ?? new Set(ids.filter(id => draft.has(id)));
  const rid0 = ids.includes(rid) ? rid
    : ids.find(id => R[id].i === i) ?? choices.values().next().value ?? ids[0];
  detailCase = R[rid0].i;
  detailId = rid0;
  pane = p;
  renderDetail();
  tray.querySelector("[data-a=close]").focus({ preventScroll: true });
}
function routeChoices(ids) {
  const tools = ids.length > 1
    ? `<label class="routeCheck chainTools"><input type="checkbox" data-all>${reviewIds ? "全选决策链" : "全选相关链路"}</label>` : "";
  return tools + ids.map((id, index) => {
    const route = R[id], label = "决策链 " + num(index);
    const steps = route.seq.map(key => {
      const text = reviewIds ? N.get(key).q : canvasText[key] || N.get(key).short;
      return key === chosen ? `<strong>${text}</strong>` : text;
    }).join('<span class="chainArrow"> → </span>');
    return `<div class="chainRow">
      <label class="chainChoice routeCheck">
        <span class="chainHead"><input type="checkbox" data-check="${id}" aria-label="${label}">${label}<small>${route.seq.length} 问</small>${!reviewIds && draft.has(id) ? '<small class="savedRoute">已添加</small>' : ""}</span>
        <span class="chainSteps">${steps}</span>
      </label>
      ${ids.length > 1 ? `<button class="flat" data-only="${id}" aria-label="仅选${label}">仅选此条</button>` : ""}
    </div>`;
  }).join("");
}
function choiceFooter() {
  const action = reviewIds
    ? '<button class="primary" id="confirmGenerate" data-a="generate">生成语料库</button>'
    : '<button class="primary" data-a="add">添加到目标关键词</button>';
  return `<div class="detailFoot"><span class="choiceCount" aria-live="polite"></span>${action}</div>`;
}
// Only modify routes in the current drawer. Other filters may hide selected routes.
function routeChanges(ids) {
  const added = ids.filter(id => choices.has(id) && !draft.has(id));
  const removed = ids.filter(id => !choices.has(id) && draft.has(id));
  const summary = [added.length && "新增 " + added.length + " 条", removed.length && "取消 " + removed.length + " 条"].filter(Boolean).join("，");
  return {added, removed, summary};
}
function syncChoices(ids) {
  const count = choices.size, terms = keywords(choices).size;
  tray.querySelector(".choiceCount").textContent = `已选 ${count} 条决策链，${terms} 个核心词`;
  const action = tray.querySelector(".detailFoot button");
  if (reviewIds) action.disabled = !count;
  else {
    const {added, removed, summary} = routeChanges(ids);
    action.disabled = !summary;
    action.textContent = added.length && removed.length ? "保存变更"
      : added.length ? "添加到目标关键词" : removed.length ? "取消添加"
      : count ? "已添加" : "请选择链路";
    if (summary) tray.querySelector(".choiceCount").textContent = summary;
  }
  for (const input of tray.querySelectorAll("[data-check]"))
    input.checked = choices.has(+input.dataset.check);
  const all = tray.querySelector("[data-all]");
  if (all) {
    all.checked = count === ids.length;
    all.indeterminate = count > 0 && !all.checked;
  }
}
function updateRoutes(ids, preferred) {
  if (reviewIds) stats();
  else {
    detailId = preferred ?? (choices.has(detailId) ? detailId : choices.values().next().value ?? detailId);
    detailCase = R[detailId].i;
  }
  syncChoices(ids);
  paint();
  if (reviewIds) reveal();
}
tray.addEventListener("change", e => {
  const input = e.target;
  if (input.matches(".chatRoute")) {
    detailId = Number(input.value);
    detailCase = R[detailId].i;
    renderDetail();
    return;
  }
  if (!input.matches("[data-check], [data-all]")) return;
  const ids = reviewIds ?? available(chosen);
  const targets = input.hasAttribute("data-all") ? ids : [+input.dataset.check];
  for (const id of targets) {
    if (input.checked) choices.add(id);
    else choices.delete(id);
  }
  updateRoutes(ids, input.checked && targets.length === 1 ? targets[0] : null);
});

function profileView(n, owners) {
  const i = detailCase, d = base[i];
  const picker = owners.length > 1
    ? `<div class="whoSelect"><button class="who" data-a="profiles">${icon("user")}
        <span>${sceneTitle(i)}</span><small>${owners.indexOf(i) + 1} / ${owners.length}</small>${icon("chev")}
      </button></div>
      <div class="whoList" hidden>${owners.map(j =>
        `<button data-c="${j}" aria-pressed="${j === i}">${sceneTitle(j)}</button>`).join("")}</div>`
    : `<div class="singleWho">${icon("user")}${sceneTitle(i)}</div>`;
  const next = uniq(nowIds().map(id => {
    const seq = R[id].seq;
    return seq[seq.indexOf(chosen) + 1];
  }).filter(Boolean));
  const sections = [
    ["客群特征", d.bio],
    ["使用场景", d.scene],
    ["提问目的", [n.goal, reason(n, i)].filter(Boolean).join("。").replace(/。。/g, "。")],
    ["最在意的事", `<div class="profileTags">${d.criteria.map(t => `<span>${t}</span>`).join("")}</div>`],
    ["接下来可能问", next.length ? `<div class="profileTags">${next.map(key =>
      `<button data-to="${key}" title="${N.get(key).q}">${canvasText[key] || N.get(key).short}</button>`).join("")}</div>` : "这条链路已结束。"],
  ];
  return picker + `<div class="profileSections">${sections.map(([title, body]) =>
    `<section><h3>${title}</h3><div>${body}</div></section>`).join("")}</div>`;
}

function conversation(ids) {
  const name = personFor(detailCase);
  const choices = ids.length > 1
    ? `${icon("chev")}<select class="chatRoute" aria-label="切换对话链路">${ids.map((id, index) =>
        `<option value="${id}" ${id === detailId ? "selected" : ""}>${personFor(R[id].i)} · 链路 ${num(index)}</option>`).join("")}</select>`
    : "";
  const messages = R[detailId].seq.map(key => {
    const q = N.get(key);
    const customer = `<div class="message customerMessage">
      <span class="avatar" role="img" aria-label="客户">${icon("person")}</span>
      <p class="bubble" ${key === chosen ? 'aria-current="true"' : ""}>${q.q}</p>
    </div>`;
    const reply = q.ans ? `<div class="message aiMessage">
      <span class="avatar" role="img" aria-label="AI 助手">AI</span>
      <p class="bubble">${q.ans}</p>
    </div>` : "";
    return customer + reply;
  }).join("");
  return `<div class="chatName">${icon("user")}<b>${name}</b>${choices}</div>
    <div class="transcript">${messages}</div>`;
}
function renderDetail() {
  const n = N.get(chosen),
    ids = available(chosen),
    owners = uniq(ids.map(id => R[id].i));
  const head =
    '<div class="cap">' +
    (history.length
      ? '<button class="back" aria-label="返回上一问" data-a="back">' +
        icon("back") +
        "</button>"
      : "") +
    '<b>问题详情</b><span class="sm ' +
    n.kind +
    '">' +
    source(n) +
    '</span><span class="grow"></span>' +
    ctrl("close", "关闭详情") +
    "</div>";
  const context =
    '<div class="subject"><h2>' +
    n.q +
    '</h2>' + (routesFor(chosen).length ? "" : '<div class="muted">筛选范围外</div>') + '</div>';
  const tabs =
    '<div class="dTabs">' +
    [
      ["routes", "相关链路"],
      ["profile", "客群画像"],
      ["chat", "完整对话"],
    ]
      .map(
        ([k, t]) =>
          '<button data-tab="' +
          k +
          '" aria-pressed="' +
          (pane === k) +
          '">' +
          t +
          "</button>",
      )
      .join("") +
    "</div>";
  const body = pane === "routes" ? routeChoices(ids)
    : pane === "profile" ? profileView(n, owners) : conversation(ids);
  const foot = pane === "routes" ? choiceFooter() : "";
  tray.setAttribute("aria-label", "问题详情");
  tray.innerHTML = head + context + tabs + '<div class="detail">' + body + '</div>' + foot;
  tray.hidden = false;
  tray.scrollTop = 0;
  if (pane === "routes") syncChoices(ids);
  paint();
  reveal();
}
function closeDetail(recover = true) {
  if (tray.hidden) return;
  const editedTargets = beforeAdded &&
    (subset.length !== draft.size || subset.some(id => !draft.has(id)));
  reviewIds = null;
  choices = new Set();
  chosen = "";
  detailCase = detailId = -1;
  pane = "routes";
  tray.hidden = true;
  history = [];

  if (recover && editedTargets) {
    if (draft.size) renderView();
    else restoreView();
  } else if (recover && oldPosition) {
    const redraw = compactDetail;
    if (redraw) sizeGraph(true);
    [dx, dy, z, overview] = oldPosition;
    project(!redraw);
    paint();
  }
  if (anchor && !anchor.isConnected && anchor.dataset.id)
    anchor = nodeEls.find(el => el.dataset.id === anchor.dataset.id);
  if (anchor?.isConnected) anchor.focus({ preventScroll: true });
  anchor = null;
  oldPosition = null;
}
bind("drawer", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { a, tab, to, c, only } = b.dataset;
  if (only !== undefined) {
    const ids = reviewIds ?? available(chosen);
    choices.clear();
    choices.add(+only);
    updateRoutes(ids, +only);
    return;
  }
  if (a === "add") {
    const {added, removed, summary} = routeChanges(available(chosen));
    for (const id of removed) draft.delete(id);
    for (const id of added) draft.add(id);
    stats();
    closeDetail();
    notice(`已更新清单，${summary}，共 ${keywords(draft).size} 个核心词`);
    return;
  }
  if (a === "generate") {
    const ids = [...draft];
    if (!ids.length) return;
    closeDetail();
    if (host) host.generate(ids);
    else {
      try {
        localStorage.setItem(stash, JSON.stringify(ids));
        notice("已确认目标关键词");
      } catch { notice("无法在此浏览器中保存目标关键词"); }
    }
    return;
  }
  if (reviewIds && tab) {
    renderReview(tab);
    return;
  }
  if (a === "close") {
    closeDetail();
    return;
  }
  if (a === "back") {
    openDetail(...history.pop());
    return;
  }
  if (to) {
    const next = nowIds().filter(id => R[id].es.includes(chosen + "-" + to));
    const id = next.includes(detailId) ? detailId : next.find(id => choices.has(id)) ?? next[0];
    openDetail(to, detailCase, "profile", id);
    return;
  }
  if (a === "profiles") {
    const list = tray.querySelector(".whoList");
    list.hidden = !list.hidden;
    return;
  }
  if (c !== undefined) {
    detailCase = +c;
    const ids = nowIds();
    detailId = ids.find(id => choices.has(id)) ?? ids[0];
  }
  if (tab) pane = tab;
  renderDetail();
});
// Freeze the list order during review so unchecked items can be restored.
function renderReview(tab) {
  const routes = tab === "routes";
  const body = routes ? routeChoices(reviewIds) : `<ol class="review-list" aria-label="去重后的核心词">
    ${[...keywords(choices)].map((key, index) => {
      const n = N.get(key);
      return `<li><span class="word-index">${num(index)}</span>
        <span class="word-text">${n.q}</span><span class="word-type ${n.kind}">${source(n)}</span></li>`;
    }).join("") || "<li>暂无已选核心词</li>"}</ol>`;
  tray.setAttribute("aria-label", "确认目标关键词");
  tray.innerHTML = `<div class="cap"><b>确认目标关键词</b><span class="grow"></span>${ctrl("close", "关闭确认")}</div>
    <div class="dTabs">
      <button data-tab="routes" aria-pressed="${routes}">已选决策链</button>
      <button data-tab="words" aria-pressed="${!routes}">核心词</button>
    </div><div class="detail">${body}</div>${choiceFooter()}`;
  tray.hidden = false;
  syncChoices(reviewIds);
}
bind("gcNext", () => {
  if (!draft.size) return;
  offHover();
  anchor = $("gcNext");
  oldPosition = [dx, dy, z, overview];
  reviewIds = [...draft];
  choices = draft;
  renderReview("routes");
  paint();
  reveal();
  tray.querySelector("[data-a=close]").focus({ preventScroll: true });
});
document.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.key === "Escape") {
    if (!tray.hidden) closeDetail();
    else if (mobile() && !$("shade").hidden) rail(false);
    else if ($("fullscreen").getAttribute("aria-pressed") === "true") host.toggleFullscreen();

    return;
  }
  if (chosen || e.target.matches("input, select") || e.ctrlKey || e.metaKey || e.altKey)
    return;
  if (e.key === "=" || e.key === "+") $("plus").click();
  if (e.key === "-") $("minus").click();
  if (e.key === "0") fit();
  if (tray.hidden && ["PageDown", "PageUp", "Home", "End"].includes(e.key)) {
    e.preventDefault();
    offHover();
    if (e.key === "Home" || e.key === "End") goToEdge(e.key === "End");
    else
      scrollDiagram((e.key === "PageDown" ? 1 : -1) * screenH * 0.69, true);
  }
  if (e.target === canvas && e.key.startsWith("Arrow")) {
    e.preventDefault();
    dx += { ArrowLeft: 80, ArrowRight: -80 }[e.key] || 0;
    dy += { ArrowUp: 80, ArrowDown: -80 }[e.key] || 0;
    clampPos();
    project(false, false);
  }
});
let wasMobile = mobile();
window.addEventListener("resize", () => {
  if (wasMobile !== mobile()) {
    wasMobile = mobile();
    rail(!wasMobile && !railHidden);
    renderView();
  }
});
// Rebuild the graph once at the end of a rail transition, not on every frame.
function resizeGraph() {
  if ($("rail").getAnimations().some(a => a.transitionProperty === "width")) return;
  const prev = lastSize;
  sizeGraph();
  if (prev !== lastSize) fitMatches();
}
$("rail").addEventListener("transitionend", e => {
  if (e.propertyName === "width") resizeGraph();
});
new ResizeObserver(resizeGraph).observe(canvas);
if (host?.state) {
  host.state.filters.forEach((xs, i) =>
    xs.filter((x) => options[i].includes(x)).forEach((x) => filters[i].add(x)),
  );
  const groups = audienceGroups();
  for (const [person, scenes] of host.state.scenes || []) {
    const valid = scenes.filter((scene) => groups.get(person)?.has(scene));
    if (filters[1].has(person) && valid.length) scenePicks.set(person, new Set(valid));
  }
  railHidden = !!host.state.collapsed;
} else if (draft.size) {
  const groups = audienceGroups();
  for (const id of draft) {
    const { tags } = R[id];
    for (const person of tags[1]) {
      filters[1].add(person);
      if (!scenePicks.has(person)) scenePicks.set(person, new Set());
      for (const name of tags[3]) scenePicks.get(person).add(name);
    }
  }
  for (const [person, picks] of scenePicks)
    if (picks.size === groups.get(person)?.size) scenePicks.delete(person);
} else if (example) filters[1].add("养猫家庭");
else if (options[1].length) filters[1].add(options[1][0]);
rail(!mobile() && !railHidden);
for (const person of host?.state?.expanded ?? filters[1]) expanded.add(person);
changed();
if (host) {
  host.snapshot = () => ({
    filters: filters.map((s) => [...s]),
    expanded: [...expanded],
    draft: [...draft].map(id => R[id].key),
    scenes: [...scenePicks].map(([person, scenes]) => [person, [...scenes]]),
    collapsed: railHidden,
  });
  if (host.locate) {
    const id =
      host.route ?? host.ids.find((i) => R[i].seq.includes(host.locate));
    if (id !== undefined) {
      if (!fits(R[id])) {
        filters[0].clear();
        clearGroups();
      }
      changed();
      openDetail(host.locate, R[id].i, "chat", id);
    } else if (N.has(host.locate)) {
      const n = N.get(host.locate);
      if (!routesFor(host.locate).length) {
        filters[0].clear();
        clearGroups();
        filters[1].add(R[n.routes[0]].tags[1][0]);
        changed();
      }
      openDetail(host.locate);
    }
  }
  document.addEventListener("keydown", (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "k"
    ) {
      e.preventDefault();
      host.search();
    }
  });
}
