import { edition } from "../routes.mjs";
import { mountFiles, syncGeo, hasRestrictedEvidence } from "./geo-delivery.js";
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
  toast,
  modal,
  close,
  footer,
  actions as A,
  forms,
  changes,
  plain,
  date,
  recordLead,
} from "./core.js";
import { engines } from "./search.js";
import { bindCanvas } from "./canvas.js";
import { decorate } from "./content.js";
import {
  page,
  projectFiles,
  exportProject,
  templatePath,
  contentModel,
} from "./site.js";
const modes = ["管理", "预览", "编辑"],
  menus = ["资讯管理", "代码", "版本管理", "搜索引擎提交"];
const removed = (c) =>
  c.hidden.length ||
  Object.values(c.changes || {}).some((group) =>
    Object.values(group).some((x) => x.hidden),
  );
const tabs = (key, arr) =>
  arr
    .map((t) =>
      btn(
        key + ":" + t,
        (key === "mode"
          ? ic(["doc-list", "eye", "edit"][modes.indexOf(t)])
          : "") + t,
        u[key] === t ? "chosen" : "",
        `role="tab" aria-selected="${u[key] === t}"`,
      ),
    )
    .join("");
export function editor() {
  const s = site(),
    manage = u.mode === "管理";
  return `<div class="studio"><div class="row top">${btn("go:sites", ic("back"), "quiet", 'aria-label="返回官网列表"')}<b>${esc(s.content.name)}</b><small>${u.changed ? "尚未保存" : s.online && !s.dirty ? "已发布" : "有未发布的改动"}</small>${btn("deploy:" + s.id, "域名发布配置", "gradient mini push")}${btn("leads", ic("bell") + "留资信息", "link mini")}<span class="user">${ic("user")} 智网演示账号</span>${btn("logout", ic("log-out"), "quiet", 'aria-label="退出登录"')}</div>
 <div class="row toolbar"><div class="switch" role="tablist" aria-label="页面操作模式">${tabs("mode", modes)}</div>${u.mode === "编辑" && removed(u.draft) ? btn("restoreBlocks", "恢复删除") : ""}
 ${btn("saveDraft", "保存", "primary push", u.changed ? "" : "disabled")}${manage ? "" : btn("openPreview", ic("external-link") + "新窗口打开") + `<div class="switch devices" role="tablist" aria-label="编辑器预览设备">${tabs("device", ["移动端", "PC端"])}</div>`}</div>
 ${manage ? `<div class="management panel"><aside><strong>${esc(s.content.name)}</strong>${menus.map((x, i) => btn("manage:" + x, ic(["doc-list", "code-xml", "history", "globe"][i]) + x, u.manage === x ? "active" : "quiet")).join("")}</aside><div class="managed">${management(s)}</div></div>` : `<div class="viewport ${u.device === "移动端" ? "mobile" : "desktop"}" role="tabpanel" aria-label="${u.device}"><iframe title="官网画布" class="canvas"></iframe></div>`}</div>`;
}
function mark() {
  u.changed = true;
  $("[data-act=saveDraft]").disabled = false;
  $(".top small").textContent = "尚未保存";
  if (removed(u.draft) && !$("[data-act=restoreBlocks]"))
    $("[data-act=saveDraft]").insertAdjacentHTML(
      "beforebegin",
      btn("restoreBlocks", "恢复删除"),
    );
}
let resize;
u.after = () => {
  resize?.disconnect();
  const frame = $(".canvas");
  if (!frame) return;
  const box = frame.parentElement;
  function fit() {
    const width = box.classList.contains("desktop") ? 1440 : 390;
    const scale = Math.min(1, box.clientWidth / width);
    if (!scale) return;
    Object.assign(frame.style, {
      width: width + "px",
      height: Math.ceil(box.clientHeight / scale) + "px",
      transform: `scale(${scale})`,
    });
  }
  fit();
  resize = new ResizeObserver(fit);
  resize.observe(box);
  mount(frame, u.draft, u.mode === "编辑", site().id);
};
function remember() {
  const w = $(".canvas")?.contentWindow;
  if (!w) return;
  if (!w.document.body) return;
  u.scroll = w.scrollY;
  const d = w.document;
  u.viewState = {
    tab: d
      .querySelector(".questions [role=tab][aria-selected=true]")
      ?.getAttribute("aria-controls"),
    open: Array.from(d.querySelectorAll("details"), (el) => el.open),
  };
  u.inner = u.draft.native
    ? w.location.hash
    : w.document.body.dataset.section || "home";
}
function mount(frame, c, edit, id, tracking) {
  const initial = tracking
    ? new URLSearchParams(location.search).get("view") || ""
    : u.inner;
  if (c.geoFiles) {
    mountFiles(frame, c.geoFiles, initial, (path) => {
      if (tracking) track(id, tracking, path);
      else u.inner = path;
    });
    return;
  }
  let first = true;
  frame.onload = () => {
    const d = frame.contentDocument,
      w = frame.contentWindow;
    if (!d?.body || !frame.isConnected) return;
    const data = contentModel(c);
    const helpers = edit || c.native ? decorate(w, data) : w.siteDecorations;
    if (!c.native && initial) w.openSection?.(initial);
    if (first && !tracking && u.viewState) {
      const { tab, open } = u.viewState;
      if (tab && initial === "faq") {
        const active = Array.from(
          d.querySelectorAll(".questions [role=tab]"),
        ).find((el) => el.getAttribute("aria-controls") === tab);
        active?.click();
      }
      d.querySelectorAll("details").forEach((el, i) => {
        if (i < open.length) el.open = open[i];
      });
      const y = u.scroll;
      w.requestAnimationFrame(() => w.scrollTo(0, y));
    }
    first = false;
    const route = () => {
      if (!tracking)
        u.inner = c.native ? w.location.hash : d.body.dataset.section;
    };
    route();
    w.addEventListener("hashchange", route);
    w.addEventListener("sectionchange", route);
    if (edit) {
      bindCanvas(frame, c, helpers, mark);
    }
    w.addEventListener(
      "click",
      (e) => {
        const a = e.target.closest("a[href]");
        if (tracking && a)
          track(id, tracking, a.innerText || a.title || "官网");
      },
      true,
    );
    w.addEventListener(
      "submit",
      async (e) => {
        const f = e.target;
        if (f.matches("[data-query-form],.booking-form,[role=search]")) return;
        const read = (selector) =>
          f.querySelector(selector)?.value?.trim() || "";
        const contact =
          "input[type=tel],input[name*=phone i],input[name*=mobile i],input[placeholder*=电话],input[placeholder*=手机],input[placeholder*=联系方式]";
        const email =
          "input[type=email],input[name=email],input[placeholder*=邮箱]";
        if (!f.querySelector(contact + "," + email)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (edit) return toast("请切换到预览模式提交");
        if (f.dataset.sending) return;
        const fields = Object.fromEntries(new FormData(f));
        const phone = read(contact),
          mail = read(email);
        if (!phone && !mail) {
          const field = f.querySelector(contact + "," + email);
          field.setCustomValidity("请填写联系方式");
          field.reportValidity();
          field.setCustomValidity("");
          return;
        }
        const lead = {
          name:
            read(
              "input[name=name],input[name=fullName],input[name=contactName],input[placeholder*=姓名],input[placeholder*=称呼],input[placeholder*=联系人]",
            ) || "访客",
          phone,
          email: mail,
          company: read(
            "input[name=company],input[placeholder*=公司],input[placeholder*=企业]",
          ),
          body:
            [
              fields.topic || fields.subject || fields.service || fields.type,
              fields.body || fields.message || fields.brief || read("textarea"),
            ]
              .filter(Boolean)
              .join(" · ") || "官网咨询",
          sid: id,
          source: c.name,
          time: new Date().toLocaleString(),
        };
        f.dataset.sending = "1";
        try {
          await recordLead(lead);
        } catch {
          return toast("留资保存失败，请检查本地空间");
        } finally {
          delete f.dataset.sending;
        }
        toast("咨询已记录到本地留资列表");
        f.reset();
        const output = f.querySelector("output") || d.createElement("output");
        if (!output.isConnected) f.append(output);
        output.textContent = "已提交，感谢您的咨询。";
        if (tracking) track(id, tracking, "联系我们", true);
      },
      true,
    );
  };
  if (c.native)
    frame.src = templatePath(c.t) + (initial.startsWith("#") ? initial : "");
  else frame.srcdoc = page(c, edit);
}
function track(id, key, title, lead = false) {
  const k = "zhiwang:" + edition + ":" + key + ":" + id,
    rows = JSON.parse(localStorage.getItem(k) || "[]");
  rows.unshift({
    time: new Date().toISOString(),
    title,
    lead,
    device: innerWidth < 780 ? "移动端" : "PC端",
  });
  localStorage.setItem(k, JSON.stringify(rows.slice(0, 500)));
}
export function preview(type, id) {
  const s = m.sites.find((x) => x.id === id),
    tpl = type === "template",
    t = templates[id];
  if (tpl && t) {
    document.title = t[2];
    $("#app").innerHTML =
      `<iframe class="full" title="${esc(t[2])} 预览" src="${asset}templates/${+id}/index.html"></iframe>`;
    return;
  }
  const c = type === "published" ? s?.online : s?.content;
  if (!c) {
    $("#app").innerHTML = '<p class="empty">暂无可用页面</p>';
    return;
  }
  document.title = c.name;
  $("#app").innerHTML = '<iframe title="官网预览" class="full"></iframe>';
  track(id, type, "首页");
  mount($(".full"), c, false, id, type);
}
function confirmSave(next, label) {
  modal(
    "保存修改",
    `<p>本次编辑尚未保存，保存后${label}？</p><footer>${btn("close", "取消")}${btn("saveAnd:" + next, "保存并继续", "primary")}</footer>`,
  );
}
A.saveAnd = (next) => {
  close();
  A.saveDraft(false);
  if (next === "manage") u.mode = "管理";
  else openSaved();
  u.render();
};
A.mode = (v) => {
  if (v === "编辑" && site().content.geoFiles) return A.go("geo/" + site().id);
  remember();
  if (v === "管理" && u.changed) {
    return confirmSave("manage", "进入管理");
  }
  u.mode = v;
  u.render();
};
A.device = (v) => {
  remember();
  u.device = v;
  u.render();
};
A.manage = (v) => {
  u.manage = v;
  u.render();
};
A.saveDraft = (render = true) => {
  remember();
  if (!u.changed) return;
  const s = site();
  snapshot(s, "编辑前");
  s.content = structuredClone(u.draft);
  s.content.updated = date();
  u.changed = false;
  save("修改已保存");
  if (render) u.render();
};
A.openPreview = () => {
  remember();
  if (u.changed) {
    return confirmSave("preview", "在新窗口打开");
  }
  openSaved();
};
function openSaved() {
  window.open(
    "?mode=" + edition + "&view=" + encodeURIComponent(u.inner || "") + "#preview/" + site().id,
    "_blank",
    "noopener",
  );
}
A.restoreBlocks = () => {
  remember();
  u.draft.hidden = [];
  for (const group of Object.values(u.draft.changes || {}))
    for (const item of Object.values(group)) delete item.hidden;
  mark();
  u.render();
};
function management(s) {
  const c = s.content,
    rows = c.data.news;
  switch (u.manage) {
    case "资讯管理":
      if (c.geoFiles) return `<h2>GEO 官网</h2><p>此版本的页面内容由 GEO 工作台管理，旧版资讯保留在原始资料中。</p>${btn("go:geo/" + s.id, "进入官网重构","primary")}`;
      return `<div class="row"><div><b class="eyebrow">资讯管理</b><h2>新闻资讯文章</h2><p>所有文章统一在新闻资讯展示，支持拖拽或输入序号排序。</p></div>${btn("refresh", ic("refresh") + "刷新", "push")}${btn("record:articles", ic("plus") + "新增文章", "primary")}</div><div class="notice green">文章数据和网站页面属于同一内容版本。</div><div class="notice">文章栏目　｜　新闻资讯　${rows.length}</div>
 <div class="scroll"><table><thead><tr><th>封面</th><th>标题</th><th>栏目 / 状态</th><th>发布时间</th><th>排序</th><th>操作</th></tr></thead><tbody>${rows.map((x, i) => `<tr draggable="true" data-index="${i}"><td>⠿ ${x.img ? `<img src="${esc(x.img)}">` : `<img src="${asset}article-cover.png" alt="默认封面">`}</td><td><b>${esc(x.name)}</b><p>${esc((x.summary || plain(x.body)).slice(0, 42))}</p></td><td>${esc(x.menu || "新闻资讯")}${x.original ? " · 原创" : ""}<br>${esc(x.status)}</td><td>${esc(x.day || "未设置")}</td><td><input name="sort" type="number" min="1" max="${rows.length}" value="${i + 1}"></td><td>${btn("record:articles:" + i, "编辑", "link")}${btn("delRecord:articles:" + i, "删除", "link danger")}</td></tr>`).join("")}</tbody></table></div>${rows.length ? "" : '<p class="empty">暂无文章，点击右上角新增</p>'}`;
    case "代码":
      return codePanel(c);
    case "版本管理":
      return `<div class="row between"><h2>网站版本</h2>${btn("refresh", ic("refresh") + "刷新列表")}</div><p>每次重要修改前都会自动保存，选择任一历史版本即可一键回滚。</p><div class="notice blue row between wrap"><div><b>当前版本　${esc(c.name)}</b><p>${templates[c.t][2]}</p></div><div>网站状态　${s.online ? (s.dirty ? "有未发布的改动" : "已发布") : "待发布"}<p>最后更新　${c.updated}</p></div></div><h3>历史版本　<small>共 ${s.history.length} 个版本</small></h3>${s.history.map((x, i) => `<div class="notice row"><div><b>版本 #${s.history.length - i}　${x.why}</b><p>${x.time}　模板　${templates[x.content.t][2]}</p></div>${btn("restore:" + i, "一键回滚", "push")}</div>`).join("")}`;
    default:
      return engines(s);
  }
}
A.refresh = () => {
  u.render();
  toast("已刷新");
};
function codePanel(c) {
  const files = projectFiles(c),
    paths = Object.keys(files);
  const file = paths.includes(u.file) ? u.file : paths[0];
  function tree(prefix = "") {
    const names = paths
      .filter((p) => p.startsWith(prefix))
      .map((p) => p.slice(prefix.length).split("/")[0]);
    return [...new Set(names)]
      .map((name) => {
        const p = prefix + name;
        return paths.includes(p)
          ? btn("file:" + p, ic("file") + name, p === file ? "active" : "quiet")
          : `<details open><summary>${ic("folder")} ${name}</summary>${tree(p + "/")}</details>`;
      })
      .join("");
  }
  return `<div class="row wrap"><h2>页面代码</h2>${btn("export:react", ic("download") + (c.geoFiles ? "下载静态官网" : "下载 React 源码工程"), "primary push")}</div><div class="codePanel panel"><div>${tree()}</div><div><div class="row">${file}${btn("copyCode", ic("copy") + "复制", "link push")}</div><pre>${esc(files[file])}</pre></div></div>`;
}
A.file = (path) => {
  u.file = path;
  const files = projectFiles(site().content);
  $(".codePanel pre").textContent = files[path];
  $(".codePanel pre").scrollTo(0, 0);
  $(".codePanel .row").firstChild.textContent = path;
  document
    .querySelectorAll(".codePanel [data-act^='file:']")
    .forEach(
      (b) =>
        (b.className = b.dataset.act === "file:" + path ? "active" : "quiet"),
    );
};
A.copyCode = async () => {
  try {
    await navigator.clipboard.writeText($(".codePanel pre").textContent);
    toast("代码已复制");
  } catch {
    toast("复制失败，请手动复制");
  }
};
function canDeliver(s) {
  if (!s.content.geoFiles || !hasRestrictedEvidence(s.geo, s.content.geoFactIds)) return true;
  modal("请核实公开范围",
    "<p>当前草稿使用的部分语料已删除、待核实或已取消公开。请在 GEO 优化中更新涉及的页面，重新应用方案后再交付。</p>" +
    btn("go:geo/" + s.id, "进入官网重构", "primary"));
  return false;
}
A.export = async (type) => {
  if (!canDeliver(site())) return;
  try {
    await exportProject(site().content, type === "react");
    toast("代码包已生成");
  } catch {
    toast("代码包生成失败，请检查本地素材");
  }
};
A.restore = (i) => {
  const s = site(),
    v = s.history[i];
  if (!v) return;
  modal(
    "回滚网站版本",
    `<p>确定回滚到版本 #${s.history.length - i} 吗？当前内容也会保留在历史版本中。</p><div class="notice">${esc(v.time)}　${esc(v.why)}<br>${esc(v.content.name)}</div><footer>${btn("close", "取消")}${btn("restoreVersion:" + i, "确认回滚", "primary")}</footer>`,
  );
};
A.restoreVersion = (i) => {
  close();
  u.inner = "";
  u.scroll = 0;
  u.viewState = null;
  let s = site(),
    old = structuredClone(s.history[i].content);
  snapshot(s, "回滚前");
  s.content = old;
  s.content.updated = date();
  sync("已恢复历史版本");
};
function sync(msg) {
  u.draft = structuredClone(site().content);
  save(msg);
  u.render();
}
function sort(from, to) {
  let s = site(),
    rows = s.content.data.news;
  if (from === to || to < 0 || to >= rows.length) return;
  snapshot(s, "文章排序前");
  rows.splice(to, 0, ...rows.splice(from, 1));
  sync("排序已保存");
}
changes.sort = (el) => sort(+el.closest("tr").dataset.index, el.value - 1);
document.addEventListener("dragstart", (e) => {
  let tr = e.target.closest("tr[data-index]");
  if (tr) e.dataTransfer.setData("text/sort", tr.dataset.index);
});
document.addEventListener("dragover", (e) => {
  if (e.target.closest("tr[data-index]")) e.preventDefault();
});
document.addEventListener("drop", (e) => {
  let row = e.target.closest("tr[data-index]"),
    i = e.dataTransfer.getData("text/sort");
  if (row && i !== "") {
    e.preventDefault();
    sort(+i, +row.dataset.index);
  }
});
export function deploy(id) {
  if (u.page === "edit" && u.changed) {
    if (!confirm("保存修改并继续发布配置？")) return;
    A.saveDraft();
  }
  u.sid = id;
  modal(
    "请选择部署方式",
    `<form id="deploy"><label class="notice option"><input type="radio" name="method" value="host" checked><div>使用平台服务器<p>由平台开通并托管服务器，自动完成域名配置、备案协助与部署上线。</p></div></label><label class="notice option"><input type="radio" name="method" value="self"><div>使用我自己已有服务器<p>下载官网代码包，自行部署到你的服务器。</p></div></label>${footer("确认选择")}</form>`,
    "",
    "选择官网的上线方式，可稍后在配置流程中调整。",
  );
}
forms.deploy = ({ method }) =>
  method === "self"
    ? modal(
        "使用我自己已有服务器",
        `<p>下载静态官网代码包，解压后将 index.html 和资源目录一起部署到服务器。留资表单需另接服务。</p><footer>${btn("deploy:" + site().id, "重新选择")}${btn("export:static", "下载官网代码包", "primary")}</footer>`,
      )
    : host();
const flow = ["配置域名", "实名认证", "ICP备案", "DNS 解析", "部署上线"];
function host(i = site().step) {
  const s = site();
  u.hostStep = i;
  modal(
    "域名发布配置",
    `<p>${esc(s.content.name)}　·　本地模拟，不会提交到服务商</p><div class="row steps wrap">${flow.map((t, j) => btn("backStep:" + j, (j < i ? "✓ " : "") + t, i === j ? "primary" : "soft", j > i ? "disabled" : "")).join("")}</div>
 <form id="host"><h3>${flow[i]}</h3>${i === 0 ? field("domain", "正式域名", s.domain, "text", 'required placeholder="www.example.com"') : `<div class="notice blue">${esc(s.domain)}</div>`}
 ${["", "核对企业主体信息，模拟完成实名认证。", "模拟完成资料审核、短信核验和备案。", "模拟检测域名解析并配置 SSL 证书。", "将在本地生成独立的发布快照，编辑草稿不会影响此版本。"][i]}
 ${i > 0 && i < 4 ? `<label class="notice"><input type="checkbox" required>确认完成本步模拟操作</label>` : ""}
 ${s.online ? btn("visit", "查看本地发布版", "link") : ""}${footer(i === 4 ? "发布到本地" : "下一步", btn("deploy:" + s.id, "更换部署方式"))}</form>`,
    "medium",
  );
}
A.backStep = (i) => {
  host(+i);
};
forms.host = (v) => {
  let s = site();
  if (u.hostStep === 0) {
    if (!/^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(v.domain.trim()))
      return toast("请输入有效域名，不包含协议和路径");
    s.domain = v.domain.trim();
  }
  if (u.hostStep < 4) {
    s.step = u.hostStep + 1;
    save();
    host();
    u.render();
    return;
  }
  if (!canDeliver(s)) return;
  for (const a of s.content.data.news)
    if (a.original && !a.firstPublished) a.firstPublished = date();
  syncGeo(s);
  s.online = structuredClone(s.content);
  s.dirty = false;
  m.logs.unshift({
    time: new Date().toISOString(),
    name: s.content.name,
    type: "部署与上线",
    op: "本地发布",
  });
  save();
  u.render();
  modal(
    "本地发布完成",
    `<p>${esc(s.content.name)}</p>${btn("visit", "查看本地发布版", "primary")}`,
  );
};
A.visit = () => window.open("#published/" + site().id, "_blank", "noopener");
