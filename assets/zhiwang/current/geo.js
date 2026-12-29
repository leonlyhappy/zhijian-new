import { MEDIA_VERSION } from "./media-network.js";
import {
  model,
  mediaExample,
  ui,
  site,
  btn,
  ic,
  actions as A,
  esc,
  close,
  modal,
  save,
  toast,
  forms,
  build,
  empty,
  field,
  footer,
} from "./core.js";
import {
  steps,
  geo,
  v,
  go,
  reset,
  hooks,
  covered,
  record,
  uid,
} from "./geo-state.js";
import { overview, mountOverview } from "./geo-overview.js?v=20261229-fast";
import { mountChain, rebuildBank } from "./chain/workbench.js?v=20261229-fast";
import { sampleData } from "./chain/model.js?v=20261229-fast";
export { loadExample } from "./chain/model.js?v=20261229-fast";
import { initialProfile, questionsView, categories } from "./geo-questions.js?v=20261229-fast";
import { syncFacts, factsView } from "./geo-facts.js?v=20261227-stages";
import { upgradeExample, generate, rebuildView, mountRebuild } from "./geo-rebuild.js?v=20261229-fast";
import { techView } from "./geo-tech.js?v=20261229-fast";
import { strategy, mediaView, mountMedia } from "./geo-media.js?v=20261229-fast";
import { stateSwitch, progressView, mountProgress, running } from "./rebuild-progress.js?v=20261229-overview";
import "./geo-search.js?v=20261229-fast";

const icons = [
  "layout",
  "search-chart",
  "db",
  "site-window",
  "code-xml",
  "newspaper",
];
const pct = (n, total) =>
  total ? ((n * 100) / total).toFixed(1).replace(/\.0$/, "") + "%" : "—";
const stepIcon = (i) =>
  '<i class="gz-icon gz-tone' + i + '">' + ic(icons[i]) + "</i>";
const name = (s) =>
  s.geoNew && s.geo?.profile.company ? s.geo.profile.company : s.content.name;

Object.assign(hooks, {
  initialProfile,
  categories,
  generate,
  strategy,
  sync(g, s) {
    const key = JSON.stringify(["chain-12", g.profile, g.questions]);
    if (key !== g.lastSync) {
      syncFacts(g, s);
      g.lastSync = key;
    }
  },
});
function newSite(name) {
  const s = {
    id: uid(),
    history: [],
    step: 0,
    geoNew: true,
    content: build({ ...empty(), company: "" }, 0, name),
  };
  model.sites.unshift(s);
  return s;
}
export function enterGeo(id) {
  if (id === "media-demo" && mediaExample) {
    const s = model.sites[0];
    const first = !s.geo;
    reset(s, 5);
    const g = s.geo;
    v.guide = false;
    if (first) {
      s.content.name = "汇川技术 · 媒体策略示例";
      questionsView();
      const graph = rebuildBank(g);
      g.chains = graph.R.filter(r => r.tags[0][0].includes("MD520")).map(r=>({key:r.key}));
      rebuildBank(g);
      hooks.sync(g,s);
      generate(g);
      strategy(g);
      g.finished = true;
    }
    if (g.pages.length && g.mediaVersion !== MEDIA_VERSION) strategy(g);
    const showOverview = new URLSearchParams(location.search).get("view") === "overview";
    v.step = showOverview ? 0 : g.pages.length ? 5 : 1;
    save();
    document.title = showOverview ? "汇川技术 · GEO 优化概览" : "汇川技术 · 媒体策略示例";
    return;
  }
  if (new URLSearchParams(location.search).get("example") === "ielts") {
    v.grExample = v.directSample = true;
    v.step = 3;
    return;
  }
  if (id === "chain-demo" && !model.sites.some((s) => s.id === id)) {
    const data = sampleData();
    model.sites.push({
      id,
      history: [],
      step: 0,
      content: build({ ...empty(), ...data }, 0, "扫地机器人 · 追问链示例"),
    });
  }
  const s =
    model.sites.find((x) => x.id === (id || model.geoSite)) ||
    model.sites[0] ||
    newSite("新建官网");
  reset(s, id && s.geo?.pages.length ? 3 : 0);
  if (s.id === "chain-demo") {
    s.geo.chainExample = true;
    s.geo.isNew = true;
    s.geo.chains ??= [];
    if (id === "chain-demo") {
      v.step = 1;
      v.guide = false;
    }
    save();
  }
  if (s.geo.chains?.length) {
    hooks.sync(s.geo, s);
    upgradeExample(s.geo);
    save();
  }
  if (s.geo.pages.length && s.geo.strategy && s.geo.mediaVersion !== MEDIA_VERSION) {
    strategy(s.geo);
    save();
  }
  document.title = "GEO 优化工作台 · 360智网";
}
A.gzSites = () =>
  modal(
    "切换官网",
    `<p>不同官网分别保存目标问题、语料、重构方案和对话。</p>${model.sites.map((s, i) => btn("gzSite:" + s.id, "<span>" + esc(name(s)) + "<small>" + (s.domain ? esc(s.domain) + " · " : "") + "官网 " + (i + 1) + " · " + (s.geo?.questions.length ? s.geo.questions.length + " 个目标问题" : "待生成问题") + "</small></span>" + ic(s === site() ? "check-circle" : "chevron-right"), "gz-option")).join("")}<footer>${btn("gzNew", ic("plus") + "从零新建或导入外部官网", "primary")}</footer>`,
    "gz-modal",
  );
A.gzNew = () =>
  modal(
    "新增官网",
    '<form id="gzNew">' +
      field("name", "官网名称", "", "text", 'required maxlength="80"') +
      field(
        "url",
        "外部官网地址（选填）",
        "",
        "text",
        'placeholder="https://www.example.com"',
      ) +
      "<p>留空即可从零新建，已有网站可在下一步读取资料。</p>" +
      footer("开始优化") +
      "</form>",
  );
forms.gzNew = ({ name, url }) => {
  if (!name.trim()) return toast("请输入官网名称");
  if (!model.quota) return toast("当前没有剩余建站额度");
  model.quota--;
  const s = newSite(name.trim());
  A.gzSite(s.id);
  geo().profile.url = url.trim();
  save();
  ui.render();
};
A.gzSite = (id) => {
  close();
  if (id === ui.sid) return;
  const s = model.sites.find((s) => s.id === id);
  if (!s) return;
  // A deep link to a site should not override the new selection on refresh.
  if (window.frameElement) {
    const url = new URL(parent.location.href);
    url.searchParams.delete("site");
    parent.history.replaceState(parent.history.state, "", url);
  }
  reset(s);
  if (s.geo.chains?.length) {
    hooks.sync(s.geo, s);
    upgradeExample(s.geo);
    save();
  }
  ui.render();
  scrollTo(0, 0);
};
A.gTab = (n) => {
  if (+n === 1) v.gqEditing = false;
  if (+n === 2) {
    v.gf = undefined;
    v.ev = undefined;
  }
  go(n);
};
A.gResume = () => {
  v.guide = true;
  go(geo().last || 1);
};
A.gDone = () => {
  geo().finished = true;
  record(geo(), "完成首次五步引导");
  go(0);
  toast("方案已保存，可随时回到各环节继续优化");
};
A.gUpdate = () => {
  go(3);
  A.grUpdate();
};
A.gReview = () => {
  go(3);
  A.grReview();
};
A.gzFail = () => {
  v.grRunning = false;
  go(3);
};
A.gzCoverage = () => {
  const g = geo();
  modal(
    "官网内容覆盖率",
    `<p>按关联到当前方案板块的目标问题去重统计，不代表 AI 平台实际提及或引用。</p>
  ${g.profile.products
    .map((p) => {
      const q = g.questions.filter(
          (x) =>
            x.contexts?.some((c) => c.product === p.name) ??
            x.product === p.name,
        ),
        n = q.filter(covered).length;
      return `<div class="gz-line gz-checkrow"><b>${esc(p.name)}</b><small>${n} / ${q.length}</small>${pct(n, q.length)}</div>`;
    })
    .join("")}
  <footer>${btn("gzSearch:gaps", "查看未覆盖问题", "primary")}</footer>`,
    "gz-modal",
  );
};
const renderers = [
  overview,
  questionsView,
  factsView,
  rebuildView,
  techView,
  mediaView,
];
function content(g, i) {
  const needs =
    !g.questions.length && i > 1 ? 1 : !g.pages.length && i > 3 ? 3 : 0;
  if (needs)
    return `<div class="gz-box gz-empty">${stepIcon(i)}<h2>${steps[i]}</h2><p>${needs === 1 ? "请先在目标关键词中选入追问链。" : "生成官网方案后，可基于具体页面开展" + steps[i] + "。"}</p>${btn("gTab:" + needs, needs === 1 ? "选择追问链" : "生成官网方案", "primary")}</div>`;
  if (i === 3 && running()) return progressView();
  if (i === 4 && g.pages.length && running()) {
    return `<div class="gw-split">
      <aside class="gw-rail"><div class="gw-list">
        ${btn("gTab:3", ic("back") + "返回官网重构", "gw-link")}
      </div></aside>
      <div class="gw-main">${progressView()}</div>
    </div>`;
  }
  return renderers[i]();
}
export function geoView() {
  if (v.grExample) {
    return `<main class="gz gc-page gr-page" aria-label="官网重构示例">
      <div class="gz-nav gr-sample-nav">
        ${btn("grExitExample", ic("back") + "返回工作台", "quiet")}
        <b>官网重构 · 澄页英语</b><small>虚构课程示例</small>
      </div>
      <div class="gz-content">${rebuildView()}</div></main>`;
  }
  const g = geo(),
    s = site(),
    i = v.step,
    guide = v.guide;
  const body = content(g, i),
    canvas = i === 1 && body.includes('id="gcCanvas"'),
    rebuild = i === 3 && g.questions.length && g.pages.length,
    split = i>=4 && g.pages.length;
  return `<main class="gz ${canvas || (i === 2 && g.questions.length) ? "gc-page" : rebuild || split ? "gc-page gr-page" : ""} ${guide ? "gz-guide" : ""}" aria-label="${guide ? "GEO 优化向导" : "GEO 优化工作台"}">
  <div class="gz-nav">
  ${btn("gzSites", ic("globe") + "<span>" + esc(name(s)) + "</span>" + ic("chevron-down"), "gz-switch", `aria-label="切换官网" title="${esc(name(s))}"`)}
  <div class="gz-tabs" role="navigation" aria-label="GEO 优化环节">
  ${steps.map((step, k) => (guide && !k ? "" : btn("gTab:" + k, (guide ? '<span class="gz-step-index">' + (i > k ? "✓" : k) + "</span>" : ic(icons[k])) + step, i === k ? "gz-current" : i > k ? "gz-prev" : "", i === k ? 'aria-current="step"' : ""))).join("")}</div>
  ${guide ? btn("gTab:0", ic("log-out") + "<span>保存并退出引导</span>", "quiet gz-exit", 'aria-label="保存并退出引导" title="保存并退出引导"') : ""}
  ${rebuild ? stateSwitch() : ""}
  </div>
  <div class="gz-content">${body}</div>
  ${guide && g.questions.length && i !== 1 && !(i === 2 && g.questions.length) ? `<div class="gz-guidefoot"><small>第 ${i} 步，共 5 步</small>${i > 1 ? btn("gTab:" + (i - 1), "上一步") : ""}${i === 5 ? btn("gDone", "完成并进入工作台 " + ic("arrow"), "primary") : btn("gTab:" + (i + 1), "下一步 · " + steps[i + 1] + ic("arrow"), "primary")}</div>` : ""}
  </main>`;
}
A.gzApply = () =>
  modal(
    "应用重构方案",
    `<p>查看草稿后再决定是否发布。所有操作仅保存在当前浏览器。</p><div class="gz-dialoglist">${btn("gtDeliver:apply", "应用到官网草稿")}${btn("gtDeliver:deploy", "应用并配置发布", "primary")}${btn("gtDomain", "设置导出域名")}${btn("gtDeliver:zip", "下载静态代码包")}${site().online ? btn("visit", "查看已发布版本") : ""}</div>`,
  );
// Canvas and preview documents cannot inherit the workspace scrollbar rules.
// Apply them only to the embedded previews, never to the exported website.
function syncFrameScrollbars(frame) {
  const doc = frame.contentDocument;
  if (!doc?.head) return;
  let sheet = doc.getElementById("geo-frame-scrollbars");
  if (!sheet) {
    sheet = doc.createElement("style");
    sheet.id = "geo-frame-scrollbars";
    doc.head.append(sheet);
  }
  const thumb = getComputedStyle(document.documentElement).getPropertyValue("--geo-thumb");
  sheet.textContent = `:root{scrollbar-color:${thumb} transparent} :where(*){scrollbar-width:thin}`;
}
document.addEventListener("load", ({target}) => {
  if (target.matches?.(".gz iframe")) syncFrameScrollbars(target);
},true);
new MutationObserver(() => {
  document.querySelectorAll(".gz iframe").forEach(syncFrameScrollbars);
}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});

export function afterGeo() {
  mountChain();
  mountRebuild();
  mountProgress();
  mountMedia();
  const tab = document.querySelector(".gz-tabs .gz-current");
  if (tab) {
    const bar = tab.parentElement;
    bar.scrollLeft =
      tab.getBoundingClientRect().left -
      bar.getBoundingClientRect().left +
      bar.scrollLeft -
      (bar.clientWidth - tab.offsetWidth) / 2;
  }
  if (v.step === 0) mountOverview();
}
