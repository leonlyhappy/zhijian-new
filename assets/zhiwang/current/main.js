import { geoView, enterGeo, afterGeo } from "./geo.js?v=20261229-chain-selection";
import { pageCount } from "./site.js";
import {
  $,
  esc,
  ic,
  btn,
  field,
  asset,
  templates,
  model as m,
  ui as u,
  site,
  save,
  snapshot,
  build,
  ready,
  toast,
  modal,
  close,
  footer,
  actions as A,
  forms,
  changes,
  load,
} from "./core.js";
import { knowledge } from "./knowledge.js";
import { editor, preview, deploy } from "./editor.js";
import { navigate } from "../routes.mjs";
document.body.prepend($("#icon-sprite").content.cloneNode(true));
document.body.insertAdjacentHTML(
  "beforeend",
  '<dialog id="modal"></dialog><div id="toast" role="status" hidden></div>',
);
function sites() {
  return `<main class="sites"><div class="row bottom"><div><b class="eyebrow">官网资产</b><h1>我的官网 <small>(${m.sites.length})</small></h1><p>点击“创建官网”新建官网，也可以进入已有官网继续修改页面、内容和发布配置。</p></div>${btn("create", ic("plus") + "创建官网", "gradient big push")}</div>
<div class="grid sites-grid"><article class="add" data-act="create"><i>${ic("plus")}</i><h3>添加官网</h3><p>基于企业知识库创建一个新的企业官网。</p><footer>${btn("create", "创建官网" + ic("arrow"), "gradient", 'aria-label="添加官网"')}</footer></article>
${m.sites.map((s) => `<article><div class="row between"><span class="badge ${s.online ? "green" : "orange"}">${s.online ? (s.dirty ? "有未发布的改动" : "已发布") : ["待配置域名", "待实名认证", "待备案", "待解析", "待上线"][s.step]}</span><small>企业官网</small></div><div class="row name"><h3>${esc(s.content.name)}</h3>${btn("rename:" + s.id, ic("edit"), "quiet", 'aria-label="修改官网名称"')}</div><p>${esc(s.content.data.desc)}</p>${s.domain ? `<div class="notice green">正式域名　<b>${esc(s.domain)}</b></div>` : ""}<div class="meta"><strong>${pageCount(s.content)}</strong> 页面　<strong>${m.leads.filter((x) => x.sid === s.id).length}</strong> 留资<time>${s.content.updated}</time></div><footer>${btn("deploy:" + s.id, s.domain ? "查看配置" : "发布上线", "primary")}${btn("go:edit/" + s.id, "编辑官网")}${btn("remove:" + s.id, ic("trash"), "danger", 'aria-label="删除官网"')}</footer></article>`).join("")}</div></main>`;
}

function render() {
  u.geoCleanup?.();
  delete u.geoCleanup;
  const page = u.page;
  const view = { knowledge, sites, edit: editor, geo: geoView }[page] || sites;
  $("#app").innerHTML = view();
  u.after?.();
  if (page === "geo") afterGeo();
}
u.render = render;
function route() {
  close();
  const [page = "sites", id] = location.hash.slice(1).split("/");
  u.detail = null;
  u.stack = [];
  u.page = page || "sites";
  u.changed = false;
  document.title = "360智网｜AI建站与SEO/GEO优化平台";
  if (["preview", "template", "published"].includes(page)) {
    preview(page, id);
    return;
  }
  if (u.page === "geo") enterGeo(id);
  if (page === "edit") {
    const s = m.sites.find((x) => x.id === id);
    if (!s) {
      navigate("sites", true);
      return;
    }
    Object.assign(u, {
      sid: id,
      mode: "预览",
      manage: "资讯管理",
      device: "移动端",
      draft: structuredClone(s.content),
      inner: "",
      viewState: null,
      scroll: 0,
      file: "site.html",
      changed: false,
      step: s.searchStep || 0,
    });
  }
  render();
  scrollTo(0, 0);
}
A.go = (path) => {
  if (u.page === "edit" && u.changed) {
    if (!confirm("修改尚未保存，确定离开吗？")) return;
    u.changed = false;
  }
  if (u.page === "knowledge" && !A.keepCompany()) return;
  // Leave the frame through the host so its selected tabs and history stay in sync.
  navigate(path);
};
A.close = close;
A.rename = (id) => {
  u.sid = id;
  u.render();
  const row = document
    .querySelector(`[data-act="rename:${id}"]`)
    .closest(".name");
  row.outerHTML = `<form id="rename"><input aria-label="官网名称" name="name" required maxlength="30" value="${esc(site().content.name)}"><div class="row"><button class="primary">保存</button>${btn("cancelRename", "取消")}<small class="push"></small></div></form>`;
  const input = $("#rename input");
  input.oninput = () => {
    $("#rename small").textContent = input.value.length + "/30字";
    $("#rename button").disabled =
      !input.value.trim() || input.value.length > 30;
  };
  input.onkeydown = (e) => {
    if (e.key === "Escape" && !e.isComposing) A.cancelRename();
  };
  input.oninput();
  input.select();
};
A.cancelRename = () => u.render();
forms.rename = ({ name }) => {
  if (!name.trim() || name.length > 30) return toast("请输入官网名称");
  let s = site();
  snapshot(s, "修改官网名称");
  s.content.name = name.trim();
  save("已修改官网名称");
  close();
  render();
};
A.remove = (id) => {
  u.sid = id;
  modal(
    "删除官网",
    `<p>确定删除「${esc(site().content.name)}」和该站点的本地版本记录？</p><footer>${btn("close", "取消")}${btn("deleteSite", "确认删除", "danger")}</footer>`,
  );
};
A.deleteSite = () => {
  m.sites = m.sites.filter((s) => s.id !== u.sid);
  save("已删除官网");
  close();
  render();
};
A.create = () =>
  modal(
    "创建官网",
    `<section class="notice blue"><h3>${ic("refresh")} 更新当前已有官网</h3><p>使用选中官网自己的知识库内容，覆盖更新该官网的原有页面。</p><div class="radios">${m.sites.map((s) => `<label><input type="radio" name="existing" value="${s.id}">${esc(s.content.name)}</label>`).join("") || "暂无官网"}</div>${btn("generate", "确认并生成", "primary block", "disabled")}</section><section class="notice"><h3>＋ 新建官网</h3><p>消耗 1 个官网额度，从零搭建全新官网。</p>剩余可新建官网额度　${m.quota}个${btn("templates", "选择模板创建", "primary block", m.quota ? "" : "disabled")}</section>`,
    "create",
    "更新已有官网的页面内容，或使用剩余额度创建全新官网。",
  );
changes.existing = () => {
  $("[data-act=generate]").disabled = false;
};
A.templates = (filter = "全部行业") => {
  u.filter = filter;
  modal(
    ic("spark") + " 选择网站模板",
    `<div class="row wrap">${["全部行业", "企业服务", "零售电商", "本地生活"].map((s) => btn("templates:" + s, s, s === filter ? "black" : "soft")).join("")}</div><div class="gallery grid">${templates.map(([img, cat, name, desc], i) => (filter !== "全部行业" && cat !== filter ? "" : `<article><div class="thumb"><img src="${asset + img}" alt="${name}模板缩略图"><span class="badge">${cat}</span><div>${btn("previewTemplate:" + i, "预览")}${btn("use:" + i, "使用模板", "primary")}</div></div><section><h3>${name}</h3><p>${desc}</p></section></article>`)).join("")}</div>`,
    "templates",
    "选择与品牌气质匹配的模板。系统将读取官网知识库并自动填充页面内容。",
  );
};
A.previewTemplate = (i) => window.open("#template/" + i, "_blank", "noopener");
A.use = (i) => {
  if (!ready(m.kb))
    return modal(
      "企业知识尚未完善",
      "<p>请补全公司名称、业务介绍、联系方式、联系地址。</p>" +
        btn("go:knowledge", "去补全", "primary"),
    );
  modal(
    "确认创建官网",
    `<form id="newSite"><p>${templates[i][2]} · 本次消耗 1 个本地官网额度</p><input type="hidden" name="t" value="${i}">${field("name", "官网名称", m.kb.company + "官网", "text", 'required maxlength="80"')}${footer("确认并生成", btn("templates", "重选模板"))}</form>`,
  );
};
forms.newSite = ({ name, t }) => {
  if (!m.quota || !name.trim()) return toast("请检查名称和剩余额度");
  const s = {
    id: String(Date.now()),
    history: [],
    content: { ...build(m.kb, +t, name.trim()), native: true },
    step: 0,
  };
  m.kb.news.forEach((x) => {
    if (x.status !== "草稿") x.used = true;
  });
  m.sites.unshift(s);
  m.quota--;
  snapshot(s, "初始建站");
  finish(s, "新建官网");
};
A.generate = () => {
  u.sid = $("[name=existing]:checked").value;
  const s = site();
  if (
    !confirm("将覆盖所选官网的页面内容，原版本可在版本管理中恢复。确定生成？")
  )
    return;
  snapshot(s, "重新生成前");
  s.content = {
    ...build(s.content.data, s.content.t, s.content.name),
    native: true,
  };
  finish(s, "更新官网");
};
function finish(s, op) {
  m.logs.unshift({
    time: new Date().toISOString(),
    name: s.content.name,
    type: "AI Native 官网生成",
    op,
  });
  save().addEventListener("complete", () => {
    close();
    A.go("edit/" + s.id);
  });
}
A.deploy = deploy;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b || b.disabled) return;
  const [a, ...args] = b.dataset.act.split(":");
  if (a === "create" && !A.keepCompany()) return;
  if (
    ["delAward", "unpic", "contactImage"].includes(a) &&
    b.closest("#company")
  )
    $("#company").dataset.modified = "1";
  if (a === "delAward") {
    b.closest(".award").remove();
    return;
  }
  A[a]?.(...args);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  forms[f.id]?.(Object.fromEntries(new FormData(f)), f, e.submitter);
});
document.addEventListener("change", (e) => changes[e.target.name]?.(e.target));
$("#modal").addEventListener("click", (e) => {
  if (e.target === $("#modal")) {
    const r = e.target.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
});
window.addEventListener("hashchange", route);
window.addEventListener("beforeunload", (e) => {
  if ((u.page === "edit" && u.changed) || $("#company[data-modified]")) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener("focus", async () => {
  if (!["preview", "template", "published"].includes(u.page)) {
    const latest = await load();
    if (JSON.stringify(m.leads) !== JSON.stringify(latest.leads)) {
      m.leads = latest.leads;
      if (u.page === "sites") render();
    }
  }
});
route();
if (u.page === "sites" && new URLSearchParams(location.search).get("create") === "1") A.create();
