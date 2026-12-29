import {
  $,
  esc,
  ic,
  btn,
  field,
  select,
  model as m,
  ui as u,
  site,
  save,
  snapshot,
  ready,
  required,
  empty,
  toast,
  modal,
  close,
  footer,
  actions as A,
  forms,
  changes,
  fileData,
  plain,
  clean,
  asset,
} from "./core.js";
import { importFile, template } from "./office.js";
const names = {
    company: "企业信息",
    products: "产品信息",
    cases: "行业案例",
    news: "新闻资讯",
  },
  items = { products: "产品", cases: "案例", news: "资讯" };
const props = {
  company: "公司名称",
  phone: "联系方式",
  email: "E-mail",
  industry: "所属行业",
  address: "联系地址",
  contact: "联系人姓名",
  short: "公司简称",
};
const source = [
  "全部来源",
  "人工录入",
  "Word 导入",
  "Excel 导入",
  "HTML 导入",
  "官网抓取",
  "官网文章",
];
const reset = () =>
  Object.assign(u, {
    query: "",
    src: source[0],
    status: "全部状态",
    size: "20 条/页",
    num: 1,
  });
reset();
export function knowledge() {
  const k = m.kb,
    done = required.filter((x) => k[x]?.trim()).length;
  return `<main class="kb wide"><div class="row between"><h2>官网知识库</h2>${btn("clear", ic("trash") + "一键清空", "danger mini")}</div><p>先填写基础资料、输入官网或上传 PPT/文档；解析完成后将生成对应导航、页面与楼层内容。</p>
 <div class="row between notice blue"><div><h3>${ready(k) ? "信息提取已完成" : "企业知识尚未完善"}</h3><p>建站必填 ${done}/4 · 内容模块 ${Number(!!done) + Object.keys(items).filter((x) => k[x].length).length}/4</p></div>${btn("create", ic("spark") + "下一步：创建官网", "primary")}</div>
 <div class="tabs">${btn("manual", ic("edit") + "录入信息", "on")}</div>
 <div class="row tools"><label class="upload">${ic("file-up")}上传Excel/Word文档解析<input hidden type="file" name="import" accept=".xlsx,.docx,.pptx,.txt,.html,.csv"></label>${btn("excel", "Excel 模板")}</div>
 <div class="split"><aside class="panel"><small>资料分类</small>${Object.entries(
   names,
 )
   .map(([id, t], i) =>
     btn(
       "category:" + id,
       ic(["building-2", "box", "briefcase-business", "newspaper"][i]) +
         t +
         `<span class="push">${(i ? k[id].length : ready(k)) ? ic("check-circle") : ic("circle")}</span>`,
       id === u.category ? "primary" : "quiet",
     ),
   )
   .join("")}</aside>
 <div class="panel">${u.category === "company" ? company(k) : list(k)}</div></div></main>`;
}
function picture(key, img, label = "上传图片") {
  return `<div class="pic"><label>${img ? `<img src="${esc(img)}">` : ic("upload")}${label}<input hidden type="file" name="image" data-key="${key}" accept="image/png,image/jpeg,image/webp"></label><input type="hidden" name="${key}" value="${esc(img)}">${btn("unpic:" + key, "删除", "link danger", img ? "" : "hidden")}</div>`;
}
function company(k) {
  return `<section>${btn("webIntake", ic("globe") + "输入官网", "right link")}<h3>1）企业信息　<span class="badge blue">结构化标准字段</span></h3><p>公司名称、业务介绍、联系方式、联系地址、联系人姓名、所属行业、企业Logo、公司图片等。</p></section><form id="company" class="padded"><h3 class="sub">${ic("doc-list")} 企业核心字段　<small>公司名称、业务介绍、联系方式、联系地址为必填</small></h3><div class="cols">${Object.entries(
    props,
  )
    .map(
      ([id, name]) =>
        `<div>${field(id, name + (required.includes(id) ? "<em>*（必填）</em>" : id === "contact" ? "<small> 选填，支持中英文，最多 10 个字符</small>" : ""), k[id], id === "email" ? "email" : "text", required.includes(id) ? "required" : id === "contact" ? 'maxlength="10"' : "")}${k[id] && k.source ? `<small class="origin">${name}来源：${k.source}</small>` : ""}</div>`,
    )
    .join("")}</div>
 <h3>企业Logo</h3><p>官网导航栏与页脚展示的品牌标识图（单图，支持更换/删除）</p>${picture("logo", k.logo, "上传Logo")}
 ${field("desc", "业务介绍<em>*</em>　<small>简要介绍公司主营业务、核心产品或服务</small>", k.desc, "area", "required")}
 <div class="row"><h3>公司图片</h3>${btn("contactImage", "图片添加联系方式", "push")}${btn("photo", "添加图片")}</div><div class="row wrap" id="photos">${(k.photos.length ? k.photos : [""]).map((x, i) => picture("photo" + i, x)).join("")}</div>
 <div class="row"><h3>荣誉资质</h3>${btn("qualifications", "导入账号资质", "push")}${btn("award", "新增荣誉")}</div><div id="awards">${k.awards.map(award).join("")}</div>
 <footer><button class="primary">保存企业信息</button></footer></form>`;
}
function award(x = {}, i = Date.now()) {
  return `<div class="row award">${field("honor" + i, "荣誉或资质名称", x.name)}${picture("cert" + i, x.img)}${btn("delAward", ic("trash"), "danger", 'aria-label="删除荣誉"')}</div>`;
}
A.award = () => $("#awards").insertAdjacentHTML("beforeend", award());

A.qualifications = () => toast("演示账号暂无可导入的资质");
A.photo = () =>
  $("#photos").insertAdjacentHTML("beforeend", picture("photo" + Date.now()));
A.contactImage = () => {
  let img = $("#photos img");
  if (!img) return toast("请先上传公司图片");
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  ctx.fillStyle = "#000a";
  ctx.fillRect(0, c.height * 0.85, c.width, c.height * 0.15);
  ctx.fillStyle = "white";
  ctx.font = `${c.width / 34}px sans-serif`;
  ctx.fillText(
    $("#company [name=company]").value +
      "　" +
      $("#company [name=phone]").value,
    c.width * 0.04,
    c.height * 0.94,
    c.width * 0.92,
  );
  $("#photos").insertAdjacentHTML(
    "beforeend",
    picture("photo" + Date.now(), c.toDataURL("image/jpeg", 0.85)),
  );
};
changes.image = async (el) => {
  const f = el.files[0];
  if (!f) return;
  if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 6e6)
    return toast("请使用 6MB 以内的 PNG、JPG 或 WebP 图片");
  el.closest(".pic").outerHTML = picture(
    el.dataset.key,
    await fileData(f),
    "更换图片",
  );
};
A.unpic = (key) => {
  $('[name="' + key + '"]').closest(".pic").outerHTML = picture(key);
};
forms.company = (v, f) => {
  if (!ready(v)) return toast("请补全企业必填信息");
  const k = m.kb;
  for (let key of [...Object.keys(props), "desc", "logo"])
    k[key] = v[key].trim();
  k.source = "人工录入";
  k.photos = Object.keys(v)
    .filter((x) => x.startsWith("photo"))
    .map((x) => v[x])
    .filter(Boolean);
  k.awards = Object.keys(v)
    .filter((x) => x.startsWith("honor"))
    .map((x) => ({ name: v[x], img: v[x.replace("honor", "cert")] }))
    .filter((x) => x.name || x.img);
  save("企业信息已保存");
  u.render();
};
document.addEventListener("input", (e) => {
  const form = e.target.closest("#company");
  if (form) form.dataset.modified = "1";
});
A.keepCompany = () => {
  const f = $("#company[data-modified]");
  if (!f) return true;
  if (!confirm("企业资料有修改，保存后继续？取消将保留当前输入。"))
    return false;
  if (!f.reportValidity()) return false;
  f.requestSubmit();
  return !$("#company[data-modified]");
};
A.manual = () => A.category("company");
A.category = (x) => {
  if (!A.keepCompany()) return;
  u.category = x;
  reset();
  u.render();
};
A.clear = () => {
  if (confirm("清空当前官网知识库？已创建官网会保留各自的内容。")) {
    if ($("#company")) delete $("#company").dataset.modified;
    m.kb = empty();
    save("知识库已清空");
    A.manual();
  }
};
A.excel = template;
changes.import = async (el) => {
  const f = el.files[0];
  if (!f) return;
  el.value = "";
  if (!A.keepCompany()) return;
  try {
    const k = await importFile(f);
    u.importSource =
      {
        xlsx: "Excel 导入",
        csv: "Excel 导入",
        docx: "Word 导入",
        html: "HTML 导入",
      }[f.name.split(".").pop().toLowerCase()] || "文档导入";
    reviewImport(k);
  } catch (e) {
    toast(e.message);
  }
};
function reviewImport(k) {
  u.imported = k;
  modal(
    "确认导入",
    `<p>核对解析结果，确认后填写企业字段并追加内容。</p>${Object.entries(k)
      .map(
        ([key, v]) =>
          `<p>${props[key] || names[key] || "业务介绍"}　${esc(Array.isArray(v) ? v.length + " 条" : v)}</p>`,
      )
      .join(
        "",
      )}<footer>${btn("close", "取消")}${btn("accept", "确认导入", "primary")}</footer>`,
  );
}
A.accept = () => {
  for (const [key, v] of Object.entries(u.imported)) {
    if (Array.isArray(v)) m.kb[key].push(...v);
    else m.kb[key] = v;
  }
  m.kb.source = u.importSource;
  save("资料已导入");
  close();
  A.manual();
};
function list(k) {
  let id = u.category,
    news = id === "news";
  return `<section><div class="row"><h3>${Object.keys(names).indexOf(id) + 1}）${names[id]}　<small>共 ${k[id].length} 条</small></h3>${btn("record:" + id, ic("plus") + "新增" + items[id], "primary push")}</div><p>${{ products: "产品名称、图片、描述与参数描述。", cases: "案例信息、案例描述、案例相关图片，全部为选填。", news: "企业新闻、行业动态等。保存后的资讯可用于网站生成，草稿不会参与生成。" }[id]}</p></section>
<div class="padded"><div class="row filters"><input type="search" name="query" placeholder="搜索名称" value="${esc(u.query)}">${select("src", source, u.src)}${select("status", news ? ["全部状态", "已保存", "草稿", "历史已发布", "未用于生成"] : ["全部状态", "有效", "草稿", "已发布", "已下线"], u.status)}${select("size", ["20 条/页", "50 条/页"], u.size)}</div><div id="records">${records()}</div></div>`;
}
function records() {
  const id = u.category,
    size = parseInt(u.size),
    rows = m.kb[id]
      .map((x, i) => ({ ...x, i }))
      .filter(
        (x) =>
          x.name.toLowerCase().includes(u.query.toLowerCase()) &&
          (u.src === source[0] || u.src === x.source) &&
          (u.status === "全部状态" ||
            (x.status || "有效") === u.status ||
            (u.status === "未用于生成" && !x.used && x.status !== "草稿")),
      );
  return (
    rows
      .slice((u.num - 1) * size, u.num * size)
      .map(
        (x) =>
          `<section class="record"><div class="recordImg">${x.img ? `<img src="${esc(x.img)}">` : ic("image-plus")}</div><div><div class="row"><h3>${esc(x.name)}</h3>${btn("record:" + id + ":" + x.i, ic("edit"), "quiet push", 'aria-label="编辑"')}${btn("delRecord:" + id + ":" + x.i, ic("trash"), "link danger", 'aria-label="删除"')}</div><small class="badge blue">${esc(x.source)}</small>　<small>${esc(x.status)}　${esc(x.day)}</small><div class="notice"><b>${items[id]}${id === "news" ? "正文" : "描述"}</b><p>${esc(plain(x.body)) || "—"}</p>${x.params ? `<b>参数范围</b><p>${esc(x.params)}</p>` : ""}</div></div></section>`,
      )
      .join("") +
      (rows.length > size
        ? `<footer>${btn("page:-1", "上一页", "", u.num === 1 ? "disabled" : "")}${u.num} / ${Math.ceil(rows.length / size)}${btn("page:1", "下一页", "", u.num * size >= rows.length ? "disabled" : "")}</footer>`
        : "") || '<p class="empty">暂无内容，点击右上角新增</p>'
  );
}
A.page = (d) => {
  u.num += +d;
  $("#records").innerHTML = records();
};
for (const key of ["query", "src", "status", "size"])
  changes[key] = (el) => {
    u[key] = el.value;
    u.num = 1;
    $("#records").innerHTML = records();
  };
document.addEventListener("input", (e) => {
  if (e.target.name === "query") changes.query(e.target);
});
const collection = (id) =>
  id === "articles" ? site().content.data.news : m.kb[id];
function touch(id) {
  if (id === "articles") snapshot(site(), "资讯变更前");
}
function updated(id) {
  if (id === "articles") u.draft = structuredClone(site().content);
  save("内容已更新");
  close();
  u.num = 1;
  u.render();
}
A.delRecord = (id, i) => {
  if (confirm("确定删除这条内容？")) {
    touch(id);
    collection(id).splice(+i, 1);
    updated(id);
  }
};
const commands = {
  H1: "formatBlock",
  H2: "formatBlock",
  H3: "formatBlock",
  B: "bold",
  I: "italic",
  U: "underline",
  S: "strikeThrough",
  "•": "insertUnorderedList",
  "1.": "insertOrderedList",
  引用: "formatBlock",
  分割线: "insertHorizontalRule",
  链接: "createLink",
};
Object.assign(commands, { p: "formatBlock", 清除格式: "removeFormat" });
function editorBody(x, article) {
  const tools = {
    B: ["bold", "加粗"],
    I: ["italic", "斜体"],
    "•": ["list", "无序列表"],
    "1.": ["list-ordered", "有序列表"],
    链接: ["link-2", "插入链接"],
    清除格式: ["eraser", "清除格式"],
  };
  const keys = article
    ? Object.keys(tools)
    : Object.keys(commands).filter((k) => k !== "p");
  return `<div class="row"><b>${article ? "正文内容" : "文章正文"} <em>*</em></b><small class="push" id="counter"></small></div><div class="rich"><div class="row wrap">${article ? select("format", ["正文", "二级标题", "三级标题", "引用"]) : ""}${keys.map((k) => btn("cmd:" + k, tools[k] ? ic(tools[k][0]) : k, "mini quiet", `title="${tools[k]?.[1] || k}" aria-label="${tools[k]?.[1] || k}"`)).join("")}<label class="filebtn">${ic("image")} 插入图片<input hidden name="inline" type="file" accept="image/png,image/jpeg,image/webp"></label>${article ? "" : `<div class="switch push">${["可视化", "排版预览", "HTML"].map((v, i) => btn("view:" + v, v, "mini " + (i ? "" : "chosen"))).join("")}</div>`}</div><div contenteditable="true" id="body" role="textbox" aria-label="文章正文编辑器">${clean(x.body || "")}</div><textarea hidden id="html" aria-label="HTML"></textarea></div>`;
}
changes.format = (el) => A.cmd(["p", "H2", "H3", "引用"][el.selectedIndex]);
function covers() {
  const { id, photos } = u.record,
    article = id === "articles",
    multi = id === "cases",
    news = id === "news";
  return `<div id="covers" class="row wrap ${article ? "articleImg" : ""}">${photos.map((url, i) => `<div><img src="${esc(url)}" alt="图片 ${i + 1}">${multi ? btn("clearCover:" + i, ic("close"), "mini danger", 'aria-label="删除图片"') : ""}</div>`).join("") || (article ? `<img src="${asset}article-cover.png" alt="默认封面">` : `<span>${ic("image-plus")}</span>`)}<label class="upload">${ic("upload")} ${article || news ? "上传封面" : "上传图片"}<input hidden name="cover" type="file" ${multi ? "multiple" : ""} accept="image/png,image/jpeg,image/webp"></label>${article || multi ? "" : btn("clearCover:0", news ? "删除封面" : "删除图片", "danger", photos.length ? "" : "disabled")}</div>`;
}
function redrawCovers() {
  $("#covers").outerHTML = covers();
  validateRecord();
}
A.clearCover = (i) => {
  u.record.photos.splice(+i, 1);
  redrawCovers();
};
changes.cover = async (el) => {
  const files = [...el.files],
    r = u.record;
  if (!files.length) return;
  if (
    files.some((f) => !/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 6e6)
  )
    return toast("请使用 6MB 以内的 PNG、JPG 或 WebP 图片");
  const imgs = await Promise.all(files.map(fileData));
  if (!el.isConnected || r !== u.record) return;
  r.photos = r.id === "cases" ? [...r.photos, ...imgs] : imgs;
  redrawCovers();
};
function validateRecord() {
  const f = $("#record"),
    id = u.record.id,
    name = f.elements.namedItem("name").value;
  let valid = !!name.trim();
  if (id === "cases")
    valid ||= !!(
      u.record.photos.length || f.elements.namedItem("body").value.trim()
    );
  if ($("#body")) {
    const h = html(),
      body = plain(h).trim();
    $("#counter").textContent = body.length + " 字";
    valid &&= !!(body || h.includes("<img"));
    if ($("#titleCount")) $("#titleCount").textContent = name.length + "/120";
  }
  for (const b of f.querySelectorAll("footer button:not([type=button])"))
    b.disabled = !valid;
  return valid;
}
A.record = (id, i) => {
  const x = collection(id)[i] || {},
    article = id === "articles",
    news = id === "news",
    isCase = id === "cases",
    type = article ? "文章" : items[id];
  u.record = {
    id,
    i,
    photos: x.photos?.length ? [...x.photos] : x.img ? [x.img] : [],
  };
  const intro = article
    ? i == null
      ? "新文章保存后默认展示在列表第一位。"
      : "保存后同步更新官网文章。"
    : news
      ? "支持富文本编辑、插入图片、排版预览和 HTML 源码编辑。草稿不会参与官网生成。"
      : isCase
        ? "所有信息均为选填，至少填写一项。"
        : "";
  const content = article
    ? `<div class="articleFields"><div>封面图（限 1 张）${covers()}</div><div><label>所属菜单 <em>*</em>${select("menu", ["新闻资讯"], x.menu)}</label><small>仅展示当前网站已有菜单，文章保存后会发布到所选栏目。</small>${field("name", '文章标题 <em>*</em><small id="titleCount" class="right"></small>', x.name, "text", 'required maxlength="120" placeholder="请输入文章标题"')}${field("day", "发布时间", x.day, "date")}<label><input type="checkbox" name="original" ${x.original ? "checked" : ""}> 确认这是本企业原创，且从未对外发表</label><small>正式上线成功后记录首发日。</small>${field("summary", "摘要（选填）", x.summary, "area", 'placeholder="用于文章列表展示，未填写时将自动取正文内容"')}</div></div>${editorBody(x, true)}`
    : news
      ? `${btn("draftAI", ic("spark") + "一键 AI 生文（草稿）", "active")}<div class="cols">${field("name", "标题 <em>*</em>", x.name, "text", "required")}${field("day", "文章日期", x.day, "date")}</div>封面图片${covers()}${editorBody(x, false)}`
      : isCase
        ? field("name", "案例信息", x.name) +
          field("body", "案例描述", x.body, "area") +
          "相关图片" +
          covers()
        : field("name", "产品名称 <em>*</em>", x.name, "text", "required") +
          "产品图片" +
          covers() +
          field("body", "产品描述", x.body, "area") +
          field("params", "参数描述", x.params, "area");
  modal(
    (i == null ? "新增" : "编辑") + type,
    `<form id="record">${content}${footer(article ? "保存文章" : "保存", news ? '<button value="draft">保存草稿</button>' : "")}</form>`,
    (article || news ? "large " : "") +
      (article ? "articleForm" : "recordForm"),
    intro,
  );
  $("#record").oninput = validateRecord;
  $("#record .rich .row")?.addEventListener("mousedown", (e) => {
    if (e.target.closest("[data-act^=cmd]")) e.preventDefault();
  });
  validateRecord();
};
function html() {
  return clean($("#html").hidden ? $("#body").innerHTML : $("#html").value);
}
A.view = (v) => {
  let h = html();
  $("#html").value = h;
  $("#body").innerHTML = h;
  $("#body").contentEditable = v === "可视化";
  $("#body").hidden = v === "HTML";
  $("#html").hidden = v !== "HTML";
  document
    .querySelectorAll(".rich .switch button")
    .forEach((b) => b.classList.toggle("chosen", b.textContent === v));
  validateRecord();
};
A.cmd = (s) => {
  if ($("#body").contentEditable !== "true" || $("#body").hidden)
    return toast("请切换到可视化模式");
  let arg =
    s === "引用"
      ? "blockquote"
      : s === "链接"
        ? prompt("请输入 https:// 链接")
        : s;
  if (s === "链接" && !/^https?:\/\//.test(arg)) return;
  $("#body").focus();
  document.execCommand(commands[s], false, arg);
};
changes.inline = async (el) => {
  if (el.files[0] && /^image\/(png|jpeg|webp)$/.test(el.files[0].type)) {
    const src = await fileData(el.files[0]);
    A.view("可视化");
    $("#body").focus();
    document.execCommand("insertImage", false, src);
  }
};
A.draftAI = () => {
  const k = u.record.id === "articles" ? site().content.data : m.kb;
  const name = $("#record [name=name]");
  if (html() && !confirm("以企业资料生成草稿并替换正文？")) return;
  name.value ||= (k.short || k.company || "企业") + "产品与服务动态";
  A.view("可视化");
  $("#body").innerHTML =
    `<h2>${esc(name.value)}</h2><p>${esc(k.desc)}</p>` +
    k.products
      .map((p) => `<h3>${esc(p.name)}</h3><p>${esc(p.body)}</p>`)
      .join("");
  validateRecord();
  toast("已根据本地资料整理草稿，请核对后保存");
};
forms.record = (v, f, b) => {
  const { id, i } = u.record,
    n = ["news", "articles"].includes(id);
  if (!validateRecord()) return toast("请补全内容后保存");
  delete v.cover;
  delete v.format;
  v.img = u.record.photos[0] || "";
  if (id === "cases") v.photos = u.record.photos;
  if (id === "articles") v.original = !!v.original;
  delete v.image;
  delete v.inline;
  if (n) {
    v.body = html();
    if (!plain(v.body).trim() && !v.body.includes("<img"))
      return toast("请填写文章正文");
    v.status =
      b?.value === "draft" ? "草稿" : id === "news" ? "已保存" : "已发布";
  }
  if (!v.name.trim() && id !== "cases") return toast("请输入名称");
  v.name = v.name.trim();
  v.source = id === "articles" ? "官网文章" : "人工录入";
  touch(id);
  const rows = collection(id);
  if (i === undefined) rows.unshift(v);
  else rows[i] = { ...rows[i], ...v };
  updated(id);
};

A.webIntake = () => {
  if (!A.keepCompany()) return;
  modal(
    "输入官网",
    `<form id="webIntake">${field("url", "官网地址", "", "url", 'placeholder="https://www.example.com"')}${field("copy", "官网正文（可选）", "", "area", 'placeholder="也可以直接粘贴公司介绍和联系方式"')}<p>仅能直接读取允许跨域访问的公开页面。无法读取时可以粘贴官网文字或上传 HTML。</p>${footer("解析资料")}</form>`,
    "medium",
  );
};
forms.webIntake = async ({ url, copy }, form, b) => {
  let content = copy.trim(),
    title = "";
  if (!content && !url) return toast("请输入官网地址或粘贴正文");
  if (!content) {
    if (!/^https?:\/\//i.test(url)) return toast("请输入 http 或 https 地址");
    b.disabled = true;
    b.textContent = "正在读取…";
    try {
      const r = await fetch(url, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw Error();
      const raw = await r.text();
      const template = document.createElement("template");
      template.innerHTML = raw;
      title = template.content
        .querySelector("title")
        ?.textContent.split(/[|｜–—]/)[0]
        .trim();
      template.content
        .querySelectorAll("script,style,nav,svg,noscript,head,title")
        .forEach((x) => x.remove());
      content = template.content.textContent.replace(/\s+/g, " ").trim();
    } catch {
      return toast("无法读取该页面，请粘贴官网正文继续");
    } finally {
      b.disabled = false;
      b.textContent = "解析资料";
    }
  }
  if (!form.isConnected || !$("#modal").open) return;
  if (!content) return toast("未提取到有效正文，请手动粘贴");
  const k = { desc: content.slice(0, 2000) };
  const company =
    content.match(/(?:公司名称|企业名称)[：: ]+([^\n，。]{2,64})/)?.[1] ||
    title;
  if (company) k.company = company;
  for (const [key, re] of [
    ["phone", /(?:1[3-9]\d{9}|0\d{2,3}[- ]?\d{7,8}|400[- ]?\d{3}[- ]?\d{4})/],
    ["email", /[\w.-]+@[\w.-]+\.[a-z]+/i],
    ["address", /(?:联系)?地址[：: ]+([^\n。]{3,70})/],
  ]) {
    const hit = content.match(re);
    if (hit) k[key] = hit[1] || hit[0];
  }
  u.importSource = "官网抓取";
  reviewImport(k);
};
