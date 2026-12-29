import { actions as A, btn, esc, ic, modal, site, ui } from "./core.js";
import { geo, go, v, steps, covered } from "./geo-state.js";
import { assess } from "./chain/requirements.js";
import { preparedSite, originalSource, pendingUpdates } from "./geo-rebuild.js?v=20261229-overview";
import { hasRestrictedEvidence } from "./geo-delivery.js?v=20261227-results";
import { running, currentPhase } from "./rebuild-progress.js?v=20261229-overview";
import { strategy, mediaOutdated, mediaInfo, grouped } from "./media-model.js?v=20261229-media8";
import { MEDIA_VERSION } from "./media-network.js";
import { waves, waveOf, categoryRank } from "./media-order.js";

const distinct = (xs) => new Set(xs.filter(Boolean)).size;
const link = (action, label) => btn(action, esc(label) + ic("chevron-right"), "link go-link");
const primary = (action, label) => btn(action, esc(label) + ic("arrow"), "primary go-primary");
const percent = (n, d) => (d ? Math.round((n * 1000) / d) / 10 + "%" : "—");
const batch = (action, title, desc, label) => ({ action, title, desc, label });

function summary(g) {
  const q = g.questions.length;
  const chains = g.chains?.length || 0;
  const tasks = !q ? [] : chains ? assess(g).tasks : g.facts.map((f) => ({ f, state: f.status }));
  const count = (k) => tasks.filter((t) => t.state === k).length;
  const busy = !!(q && g.pages.length && running());
  const pages = q && !busy ? g.pages : [];
  const report = pages.length ? preparedSite(g) : null;
  const checks = report ? [...report.fileRows, ...report.checks.flatMap((c) => c.rows)] : [];
  const changed = pages.length ? pendingUpdates(g) : [];
  const restricted = pages.some((p) =>
    hasRestrictedEvidence(
      g,
      p.blocks.flatMap((b) => b.fids || []),
    ),
  );
  // A first visit to the overview must not commit a media plan or overwrite an edited one.
  let plan = g;
  if (report && (!g.strategy || g.mediaVersion !== MEDIA_VERSION)) {
    plan = { ...g };
    strategy(plan);
  }
  const articles = report ? plan.strategy : [];
  return {
    q,
    chains,
    ready: count("ready"),
    missing: count("missing"),
    review: count("review"),
    internal: count("private"),
    total: tasks.length,
    first: tasks.find((t) => ["review", "missing"].includes(t.state)),
    busy,
    pages,
    report,
    coverage: report ? g.questions.filter(covered).length : 0,
    changed,
    restricted,
    checkCount: distinct(checks.map((c) => c.name)),
    verified: checks.filter((c) => c.ok).length,

    articles,
    media: distinct(articles.map((t) => t.outlet)),
    stale: !!report && mediaOutdated(plan),
    applied:
      !!report &&
      Object.entries(report.files).every(([path, html]) => site().content.geoFiles?.[path] === html),
  };
}

function indicators(d) {
  const waiting = d.busy ? "等待重构完成" : "待生成";
  const metric = (i, icon, value, unit, note, action, extra = "") =>
    btn(
      action,
      `<span class="go-caption">${ic(icon)}${steps[i]}${ic("chevron-right")}</span>
 <span class="go-amount"><b>${value}</b>${unit}${extra}</span><small>${note}</small>`,
      "go-metric",
      `aria-label="${steps[i]}，${value}${unit}，${note}"`,
    );
  const ready = percent(d.ready, d.total);
  const target = d.q ? "gTab:2" : "gTab:1";
  return `<section class="go-metrics go-card" aria-label="五个环节的优化成果">
 ${metric(1, "search-chart", d.chains || d.q, d.chains || !d.q ? "条追问链" : "个目标问题", d.chains ? `${d.q} 个去重核心词` : d.q ? "已选目标问题" : "选择目标问题", "gTab:1")}
 ${metric(2, "db", ready, d.total ? "完整度" : "", d.total ? `已具备 ${d.ready} / ${d.total} 条语料` : "尚未生成语料清单", target, d.total ? `<i class="go-ring" style="--ready:${ready}"></i>` : "")}
 ${metric(3, "site-window", d.pages.length || "—", d.pages.length ? "个页面" : "", d.pages.length ? `覆盖 ${d.coverage} / ${d.q} 个问题` : d.busy ? "官网重构中" : waiting, d.report || d.busy ? "gTab:3" : target)}
 ${metric(4, "code-xml", d.report?.ok ? d.checkCount : "—", d.report?.ok ? "项优化" : "", d.report?.ok ? `${d.verified} 次校验全部通过` : d.report ? "等待方案校验通过" : waiting, d.report ? "goTech" : d.busy ? "gTab:3" : target, d.report?.ok ? ic("check-circle") : "")}
 ${metric(5, "newspaper", d.articles.length || "—", d.articles.length ? "篇文章" : "", d.articles.length ? `${d.media} 家媒体 · ${d.stale ? "建议更新" : distinct(d.articles.map(waveOf)) + " 批发布建议"}` : waiting, d.report ? "gmOverview:0" : d.busy ? "gTab:3" : target)}
 </section>`;
}

function guidance(g, d) {
  const todo = [];
  if (!d.q)
    todo.push(
      batch(
        !g.finished && g.last === 1 ? "gResume" : "gTab:1",
        "选择目标追问链",
        "从客户关注的问题出发，选好决策链后生成语料清单。",
        "选择目标关键词",
      ),
    );
  if (d.busy && !d.first)
    todo.push(
      batch("gTab:3", "等待重构完成", "当前阶段会自动更新。完成后可查看原新版对比和技术成果。", "查看进度"),
    );
  if (d.changed.length)
    todo.push(
      batch(
        "gUpdate",
        `${d.changed.length} 个页面可更新`,
        d.restricted
          ? "部分引用资料的公开范围已变化，请先更新相关页面。"
          : "目标问题或语料已变化，可按页面选择要更新的内容。",
        "查看更新",
      ),
    );
  const f = d.first;
  if (f) {
    const review = f.state === "review";
    const why = f.routes ? `关联 ${f.routes.length} 条追问链、${f.ids.length} 个目标问题。` : "";
    todo.push(
      batch(
        "goFact:" + f.f.id,
        (review ? "核实" : "补充") + "「" + f.f.title + "」",
        why +
          (d.busy
            ? "当前重构完成后，可用新资料更新相关页面。"
            : review
              ? "请核对内容出处和公开范围。"
              : "补充并核实后，可用于更新官网回答。"),
        review ? "核实语料" : "补充语料",
      ),
    );
  }
  if (d.q && !d.busy && !d.pages.length)
    todo.push(
      batch(
        "evNext",
        "生成官网重构方案",
        "根据已选问题和可公开的资料，重新安排各页内容和版式。",
        "开始重构",
      ),
    );
  if (d.report && !d.report.ok)
    todo.push(batch("gTab:3", "查看官网重构方案", "技术成果将在当前方案通过校验后展示。", "查看重构"));
  if (d.stale)
    todo.push(
      batch(
        "gmOverview:0",
        "媒体策略可更新",
        "官网资料有变化，请在媒体策略中更新关联选题。",
        "查看媒体策略",
      ),
    );
  if (d.review) todo.push(batch("gfFilter:review", d.review + " 条语料待核实", "", "查看语料"));
  if (d.missing) todo.push(batch("gfFilter:missing", d.missing + " 条语料待补充", "", "查看缺口"));
  if (d.report && d.q > d.coverage)
    todo.push(
      batch(
        "gzSearch:gaps",
        d.q - d.coverage + " 个问题未关联官网页面",
        "查看这些问题所需的语料，确定哪些适合补入官网。",
        "查看问题",
      ),
    );
  if (d.report?.ok && !d.restricted && !d.changed.length && !d.applied)
    todo.push(
      batch("gzApply", "官网方案已生成", "可先对照原版查看改动，再将新版应用到官网草稿。", "应用方案"),
    );
  if (!g.finished && d.q && !d.busy)
    todo.push(batch("gResume", "继续首次优化", "回到上次查看的环节，继续完成首次优化。", "继续引导"));
  const [first, ...rest] = todo.length
    ? todo
    : [
        batch(
          "gmOverview:0",
          "查看文章投放计划",
          "按发布顺序查看推荐媒体、选题和官网依据。",
          "查看媒体策略",
        ),
      ];
  return `<section class="go-card go-next"><header><h2>下一步建议</h2>${btn("goHistory", ic("history") + "最近记录", "link go-link")}</header>
 <div class="go-focus"><h3>${esc(first.title)}</h3><p>${esc(first.desc)}</p>${primary(first.action, first.label)}</div>
 <div class="go-actions">${rest
   .slice(0, 4)
   .map((r) =>
     btn(
       r.action,
       `<span>${esc(r.title)}</span><small>${r.label}${ic("chevron-right")}</small>`,
       "go-task",
     ),
   )
   .join("")}</div>
 </section>`;
}

// Inert desktop thumbnails never need scripts or event handlers from the site.
function staticMarkup(html) {
  const template = document.createElement("template");
  template.innerHTML = html || "";
  template.content
    .querySelectorAll("script,iframe,object,embed,meta[http-equiv]")
    .forEach((n) => n.remove());
  for (const el of template.content.querySelectorAll("*"))
    for (const a of el.getAttributeNames()) if (/^on/i.test(a)) el.removeAttribute(a);
  return (
    "<!doctype html><html><head><meta charset=utf-8></head><body>" + template.innerHTML + "</body></html>"
  );
}
function shot(label, source, tag) {
  const { html, src, text } = source;
  const preview = text
    ? `<span class="go-excerpt">${esc(text.slice(0, 350))}</span>`
    : `<iframe sandbox inert tabindex="-1" title="${label}缩略图" ${src ? 'src="' + esc(src) + '"' : 'srcdoc="' + esc(staticMarkup(html)) + '"'}></iframe>`;
  return `<div class="go-shot"><div><b>${label}</b><small>${esc(tag)}</small></div>${btn("goCompare", preview, "go-screen", 'aria-label="从' + label + '打开完整对比"')}</div>`;
}
function compare(g, d) {
  const p = d.pages.find((p) => p.id === v.goPage) || d.pages[0];
  const original = originalSource(g, p);
  if (original.label === "原站参考") original.label = "原站首页参考";
  const options = d.pages
    .map((x) => `<option value="${esc(x.id)}" ${x === p ? "selected" : ""}>${esc(x.title)}</option>`)
    .join("");
  const facts = p.blocks.flatMap((b) => b.fids || []);
  const qs = new Set(p.blocks.flatMap((b) => b.qids || []));
  const coverage = g.questions.filter((q) => qs.has(q.id)).length;
  const restricted = hasRestrictedEvidence(g, facts);
  const next = restricted
    ? { text: "本页有引用资料需要更新，暂不展示缩略图。" }
    : { html: d.report.files[p.id + ".html"] };
  return `<section class="go-card go-compare">
 <header><h2>官网重构对比</h2><select id="go-select" aria-label="选择对比页面">${options}</select>${link("goCompare", "完整对比")}</header>
 <div class="go-shots">${shot("原版", original, original.label)}${shot("新版", next, d.changed.includes(p.id) ? "可更新" : d.applied ? "已应用到草稿" : "当前方案")}</div>
 <footer><div>${p.blocks.length} 个板块<span>${coverage} 个关联问题</span>${link("gzCoverage", "全站覆盖率 " + percent(d.coverage, d.q))}</div>${link("goNotes", "改动说明")}</footer>
 </section>`;
}
function preparation(g, d) {
  if (d.busy) {
    const phase = currentPhase();
    return `<section class="go-card go-prep go-busy"><header><h2>官网重构中</h2><small>演示进度 · 第 ${phase.index + 1} / ${phase.count} 阶段</small>${link("gTab:3", "查看进度")}</header>
   <div class="go-progress">${ic("refresh")}<h3>${phase.title}</h3><p>${phase.detail}</p>
   <div class="go-segments">${Array.from({ length: phase.count }, (_, i) => `<i class="${i <= phase.index ? "on" : ""}"></i>`).join("")}</div><small>预计需要 1 小时以上，可稍后回来查看</small></div></section>`;
  }
  const route = g.chains?.[0];
  const qs = route
    ? route.qids.map((id) => g.questions.find((q) => q.id === id)).filter(Boolean)
    : g.questions.slice(0, 6);
  return `<section class="go-card go-prep"><header><h2>${d.q ? "目标问题预览" : "开始官网优化"}</h2>${d.q ? link("gTab:1", "全部追问链") : ""}</header>
 ${
   d.q
     ? `<ol>${qs.map((q, i) => `<li>${btn("gLocateQuestion:" + q.id, `<small>${i + 1}</small>${esc(q.text)}`, "go-question")}</li>`).join("")}</ol>`
     : `<div class="go-progress">${ic("search-chart")}<h3>客户会怎样一步步了解你的产品？</h3><p>先确定产品、目标客群和使用场景，再从追问链中选择官网需要回答的问题。</p></div>`
 }
 </section>`;
}
function plan(d) {
  if (!d.report || !d.articles.length) return "";
  const list = waves
    .map(({ name, reason }, i) => {
      const n = i + 1;
      const rows = d.articles.filter((t) => waveOf(t) === n);
      const groups = grouped(rows).sort(
        ([a], [b]) => categoryRank(a.channel, n) - categoryRank(b.channel, n),
      );
      if (!groups.length) return "";
      const outlets =
        groups
          .slice(0, 2)
          .map(([t]) => mediaInfo(t).name)
          .join("、") + (groups.length > 2 ? "等" : "");
      return btn(
        "gmOverview:" + n,
        `<span><i>${n}</i>${name}${ic("chevron-right")}</span><b>${groups.length} 家媒体 · ${rows.length} 篇</b><small>${esc(outlets)}</small>`,
        "go-wave",
        `title="${esc(reason)}"`,
      );
    })
    .join("");
  return `<section class="go-card go-plan"><header><h2>建议发布顺序</h2>${d.stale ? "<small>官网内容有变化，建议更新选题</small>" : ""}${link("gmOverview:0", "全部媒体")}</header><div>${list}</div></section>`;
}

export function overview() {
  const g = geo(),
    d = summary(g);
  return `<div class="go-overview">${indicators(d)}
 <div class="go-middle">${d.report ? compare(g, d) : preparation(g, d)}${guidance(g, d)}</div>
 ${plan(d)}</div>`;
}
A.goFact = (id) => {
  const f = geo().facts.find((x) => x.id === id);
  if (!f) return;
  A.gfFilter(f.status);
  A.gfEdit(id);
};
A.goHistory = () => {
  const g = geo();
  const entries = g.logs
    .map(
      (item) =>
        `<div class="gz-log"><time>${esc(new Date(item.time).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }))}</time>${esc(item.text)}</div>`,
    )
    .join("");
  modal(
    "最近优化记录",
    `<div class="go-history">${entries || "<p>暂无记录。保存优化操作后，记录会显示在这里。</p>"}</div>`,
    "gz-modal",
  );
};
A.goTech = () => {
  v.techPath = "";
  go(4);
};
function openPage(notes) {
  const p = geo().pages.find((p) => p.id === v.goPage) || geo().pages[0];
  if (!p || running()) return go(3);
  v.grPage = p.id;
  v.grSingle = false;
  v.grNotes = notes;
  v.grBlock = v.grFocus = undefined;
  v.grScroll = v.grBeforeScroll = 0;
  v.grClosed = v.grClosed?.filter((key) => key !== p.channel);
  go(3);
}
A.goCompare = () => openPage(false);
A.goNotes = () => openPage(true);
export function mountOverview() {
  const select = document.getElementById("go-select");
  if (!select) return;
  select.onchange = () => {
    v.goPage = select.value;
    ui.render();
    document.getElementById("go-select")?.focus({ preventScroll: true });
  };
  const observer = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries)
      target.style.setProperty("--fit", contentRect.width / 1280);
  });
  document.querySelectorAll(".go-screen").forEach((el) => observer.observe(el));
  ui.geoCleanup = () => observer.disconnect();
}
