import {
  geo,
  v,
  covered,
  related,
  stages,
  categories,
  go,
} from "./geo-state.js";
import { $, ic, ui, btn, esc, actions as A, modal, toast } from "./core.js";
import { audit } from "./geo-tech.js?v=20261227-results";

const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[\s\p{P}]+/gu, "");
const result = (action, name, sub) =>
  btn(
    action,
    "<span>" +
      esc(name) +
      "<small>" +
      esc(sub) +
      "</small></span>" +
      ic("chevron-right"),
    "gz-option",
  );
function groups() {
  const g = geo();
  const paths = new Map(
    g.chains?.map((c) => [
      c.number,
      [...c.features, ...c.traits, ...c.topics].join(" "),
    ]),
  );
  return [
    [
      "目标问题",
      g.questions.map((q) => ({
        action: "gQuestion:" + q.id,
        name: q.text,
        extra: [
          q.purpose,
          q.goal,
          ...(q.contexts || []).map((c) =>
            [c.scene, c.intent, paths.get(c.number), "支线 " + c.number].join(
              " ",
            ),
          ),
        ].join(" "),
        sub: [
          q.product,
          q.audience,
          stages[q.stage],
          covered(q) ? "页面已关联" : "未关联页面",
        ].join(" · "),
        uncovered: !covered(q),
      })),
    ],
    [
      "语料",
      g.facts.map((f) => ({
        action: "gLocateFact:" + f.id,
        name: f.title,
        sub: (f.product || "企业通用") + " · " + categories[f.cat],
        extra: f.value,
      })),
    ],
    [
      "页面与板块",
      g.pages.flatMap((p) =>
        p.blocks.map((b) => ({
          action: "gLocatePage:" + p.id + ":" + b.id,
          name: p.title + " / " + b.title,
          sub: p.channel,
          extra: b.text,
        })),
      ),
    ],
    [
      "技术文件",
      g.pages.length
        ? Object.keys(audit().files).map((path) => ({
            action: "gtCode:" + path,
            name: path,
            sub: "技术优化",
          }))
        : [],
    ],
    [
      "媒体选题",
      (g.strategy || []).map((t) => ({
        action: "gmOpen:" + t.id,
        name: t.title,
        sub: t.product + " · " + t.audience,
        extra: t.hint,
      })),
    ],
  ];
}
function rank(row, query) {
  const title = norm(row.name),
    all = title + norm(row.sub) + norm(row.extra);
  if (!query) return 1;
  if (title === query) return 100;
  if (title.includes(query)) return 50;
  if (all.includes(query)) return 30;
  if (query.length < 3) return 0;
  let pairs = 0;
  for (let i = 0; i < query.length - 1; i++)
    if (all.includes(query.slice(i, i + 2))) pairs++;
  return pairs >= Math.max(2, (query.length - 1) * 0.42)
    ? (pairs / (query.length - 1)) * 20
    : 0;
}
export function findQuestions(text) {
  const q = norm(text);
  return geo()
    .questions.map((r) => ({
      r,
      n: rank({ name: r.text, sub: r.product + r.audience }, q),
    }))
    .filter((r) => r.n)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.r);
}
function draw() {
  const input = $("#gzSearchInput"),
    query = norm(input.value);
  v.term = input.value;
  const out = groups()
    .map(([label, items], i) => {
      if (v.onlyGaps && i !== 0) return "";
      const results = items
        .filter((r) => !v.onlyGaps || r.uncovered)
        .map((r) => ({ ...r, n: rank(r, query) }))
        .filter((r) => r.n)
        .sort((a, b) => b.n - a.n);
      if (!results.length) return "";
      const limit = v.more[i] ? Infinity : query ? 12 : 5;
      return (
        "<h3>" +
        label +
        " <small>" +
        results.length +
        "</small></h3>" +
        results
          .slice(0, limit)
          .map((r) => result(r.action, r.name, r.sub))
          .join("") +
        (limit < results.length
          ? btn(
              "gzMore:" + i,
              "展开其余 " + (results.length - limit) + " 项",
              "link",
            )
          : "")
      );
    })
    .join("");
  $("#gzResults").innerHTML =
    out ||
    '<p class="empty">' +
      (geo().questions.length
        ? "没有找到匹配内容，换个关键词试试"
        : "生成目标问题后，可在这里跨环节查询") +
      "</p>";
}
A.gzMore = (i) => {
  v.more[i] = true;
  draw();
};
A.gzSearch = (mode = "") => {
  v.onlyGaps = mode === "gaps" || (mode === "back" && v.onlyGaps);
  if (mode !== "back") v.term = "";
  v.more = {};
  modal(
    v.onlyGaps ? "未覆盖问题" : "全局搜索",
    `<input type="search" id="gzSearchInput" placeholder="搜索问题、语料、页面、技术文件或选题" value="${esc(v.term)}" aria-label="搜索本站全部优化内容"><div id="gzResults"></div>`,
    "gz-modal",
  );
  const input = $("#gzSearchInput");
  input.oninput = () => {
    v.more = {};
    draw();
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing)
      $("#gzResults .gz-option")?.click();
  };
  draw();
  input.focus();
};
document.addEventListener("keydown", (e) => {
  if (
    ui.page === "geo" && !v.grExample &&
    (e.metaKey || e.ctrlKey) &&
    e.key.toLowerCase() === "k" &&
    !$("#modal").open
  ) {
    e.preventDefault();
    A.gzSearch();
  }
});
A.gQuestion = (id) => {
  const g = geo(),
    q = g.questions.find((q) => q.id === id);
  if (!q) return toast("该目标问题已移除");
  const back = $("#gzResults")
    ? btn("gzSearch:back", ic("back") + "返回搜索结果", "link")
    : "";
  const fs = g.facts.filter((f) => related(q, f)),
    missing = fs.filter((f) => f.status !== "ready");
  const pages = g.pages.flatMap((p) =>
    p.blocks.filter((b) => b.qids.includes(id)).map((b) => ({ p, b })),
  );
  const checks = audit().checks.filter((c) =>
    pages.some(({ p }) => p.id === c.id),
  );
  const topics = g.strategy?.filter((t) => t.qids.includes(id)) || [];
  modal(
    "目标问题详情",
    `${back}<section class="gz-media-summary"><small>${esc(q.product)}　/　${esc(q.audience)}　/　${stages[q.stage]}</small><h3>${esc(q.text)}</h3>${btn("gLocateQuestion:" + id, "定位到目标关键词 " + ic("arrow"), "link")}</section>
  ${q.contexts ? `<details open><summary>关联追问链 · ${q.contexts.length}　${esc(q.goal || q.purpose || "")}</summary><div class="gf-linked">${q.contexts.map((c) => btn("gcRoute:" + c.number + ":" + id, `<small>支线 ${c.number} · ${esc(c.product)} · ${esc(c.audience)}</small>${esc(c.scene)} → ${esc(c.intent)} ${ic("arrow")}`)).join("")}</div></details>` : ""}
  <h3>语料依据 <small>已整理 ${fs.length - missing.length} · 待补充或核实 ${missing.length}</small></h3>
  <p>需要 ${q.cats.map((c) => categories[c]).join("、")}</p>
  ${fs.map((f) => result("gLocateFact:" + f.id, f.title, { ready: "已整理" + (f.public ? "" : " · 仅内部"), missing: "待补充", review: "待核实" }[f.status] + "　" + (f.source || "暂无来源"))).join("") || btn("gTab:2", "查看语料库", "link")}
  <h3>关联页面与板块 <small>${pages.length}</small></h3>
  ${pages.map(({ p, b }) => result("gLocatePage:" + p.id + ":" + b.id, p.title + " / " + b.title, b.text?.slice(0, 68))).join("") || "<p>当前方案没有直接关联的板块。</p>" + btn(g.pages.length ? "gUpdate" : "gTab:3", g.pages.length ? "复核官网更新" : "生成官网方案", "link")}
  <h3>技术检查</h3>
  ${checks.map((c) => result("gtCode:" + c.path, c.title, (c.ok ? "静态检查通过" : "有检查项待处理") + " · " + c.path)).join("") || "<p>有关联页面后可查看检查结果。</p>"}
  <h3>媒体选题</h3>${topics.map((t) => result("gmOpen:" + t.id, t.title, t.hint)).join("") || btn("gTab:5", "查看媒体策略", "link")}`,
    "gz-modal",
  );
};
