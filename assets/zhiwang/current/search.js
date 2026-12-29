import {
  $,
  esc,
  ic,
  btn,
  asset,
  site,
  ui as u,
  save,
  toast,
  modal,
  actions as A,
  changes,
} from "./core.js";
const platforms = [
  [
    "百度",
    "baidu",
    "ziyuan.baidu.com/site/index",
    "ziyuan.baidu.com/linksubmit/index",
    4,
  ],
  [
    "360搜索",
    "so",
    "zhanzhang.so.com/sitetool/site_manage",
    "zhanzhang.so.com/sitetool/sitemap",
    4,
  ],
  [
    "搜狗",
    "sogou",
    "zhanzhang.sogou.com/index.php/dashboard/index",
    "zhanzhang.sogou.com/index.php/sitelink/index",
    1,
  ],
  [
    "神马",
    "shenma",
    "zhanzhang.sm.cn/open/detialPage",
    "zhanzhang.sm.cn/open/sitemap",
    4,
  ],
  [
    "头条搜索",
    "toutiao",
    "zhanzhang.toutiao.com/page/inner/site/manage",
    "zhanzhang.toutiao.com/page/inner/link/info",
    3,
  ],
];
const steps = ["下载验证文件", "上传至根目录", "验证身份", "提交地图"];
const titles = [
  steps[0],
  "上传文件至网站根目录",
  "验证网站身份",
  "提交站点地图",
];
const copy = [
  "提交站点地图前，各站长平台需先验证当前登录者是否为网站所有者。请分别下载各平台的验证文件，上传至网站根目录后，再回到各站长平台点击“验证”，完成网站管理员身份验证。",
  "请上传从各站长平台下载的全部验证文件。上传完成后，点击“下一步”，再回到各站长平台点击“验证”，完成网站管理员身份验证。",
  "请回到各站长平台的文件验证页面，点击“验证”或“完成验证”，完成网站管理员身份验证。",
  "请将下方站点地图地址分别提交至各站长平台，帮助搜索引擎发现、抓取和收录网站页面。",
];
const note = [
  "点击下方“下载文件”进入对应平台。全部下载完成后，点击“下一步”上传验证文件。",
  "",
  "平台显示验证通过后，请在下方勾选“已验证”。全部验证完成后，点击“下一步”提交站点地图。",
  "提交完成后，将对应平台状态改为“已提交”，再点击“保存提交记录”。搜狗需提交网站页面地址，是否收录及收录时间以各平台处理结果为准。",
];
const root = asset + "search/";
const logo = (i) =>
  `<img width="24" height="24" src="${root + platforms[i][1]}.png" alt=""> ${platforms[i][0]}`;
const status = ["待提交", "已提交", "暂不可用"];
function controls(s, step) {
  return platforms
    .map(([name, , url, map], i) => {
      const state = s.checks?.[step + "-" + i],
        last = step === 3;
      const label = last
        ? i === 2
          ? "提交链接"
          : "提交地图"
        : step
          ? "验证身份"
          : "下载文件";
      const check = step ? "已验证" : "已下载";
      return `<div class="engine row"><b>${logo(i)}</b><a class="push" target="_blank" rel="noopener noreferrer" href="https://${last ? map : url}">${label} ${ic("external-link")}</a>${last ? `<select name="stage" aria-label="${name}提交状态" data-i="${i}">${status.map((t) => `<option ${t === (state === true ? "已提交" : state) ? "selected" : ""}>${t}</option>`).join("")}</select>` : `<label><input type="checkbox" name="stage" data-i="${i}" aria-label="${name + check}" ${state ? "checked" : ""}>${check}</label>`}</div>`;
    })
    .join("");
}
function upload(s) {
  return `<label id="verifyDrop" class="notice">${ic("upload")} 选择文件或拖入此处<p>支持多选 · HTML / TXT · 单个不超过 10 MB</p><input name="verify" hidden type="file" multiple accept=".html,.txt" ${s.online ? "" : "disabled"}></label><p>单次最多 10 个，同名文件会被替换。仅支持已发布的平台虚拟主机网站。</p><small>上传位置为网站根目录。本地演示仅记录文件名及大小，不上传文件。</small>${(s.verification || []).map((f) => `<p>${ic("check-circle")} ${esc(f.name)}　${Math.ceil(f.size / 1024)} KB</p>`).join("")}`;
}
export function engines(s) {
  const step = u.step,
    domain = s.searchDomain || s.domain,
    disabled = domain ? "" : "disabled";
  const address =
    step === 0
      ? `<div class="notice row wrap">提交域名　${esc(domain || "尚未配置网站地址")} ${btn("copyDomain", ic("copy") + "复制", "link push", disabled)}${btn("changeDomain", "修改", "link")}</div>`
      : step === 3
        ? `<div class="notice row wrap">地图地址　${domain ? "https://" + esc(domain) + "/sitemap.xml" : "请先配置网站地址"}${btn("copyDomain:map", "复制地图地址", "link push", disabled)}${btn("copyDomain:pages", "复制页面地址（搜狗）", "link", disabled)}</div>`
        : "";
  return `<div class="searchPanel"><div class="notice">将网站提交至百度、360等站长平台，验证管理权限并提供页面地址，帮助搜索引擎发现和抓取网站内容。</div><div class="row between"><h2>搜索引擎提交</h2>${btn("guide", "操作说明", "link")}</div>
 <div class="row steps">${steps.map((t, i) => btn("searchStep:" + i, `<span>${i + 1}</span>${t}`, i === step ? "active" : "quiet")).join("")}</div>
 <h3>${titles[step]}</h3><p>${copy[step]}</p><p>${note[step]} ${step === 1 ? "" : btn("guide", "查看图片指引", "link mini")}</p>${address}
 ${step === 1 ? upload(s) : controls(s, step)}
 <footer><small role="status">${s.searchStep == null && !s.checks ? "仅记录本地进度" : "操作进度已保存至本地"}</small>${step ? btn("searchStep:" + (step - 1), "上一步", "push") : ""}${step + 1} / 4 ${step < 3 ? btn("searchStep:" + (step + 1), "下一步", "primary") : btn("saveSubmission", "保存提交记录", "primary")}</footer></div>`;
}
A.searchStep = (i) => {
  site().searchStep = u.step = +i;
  save();
  u.render();
};
A.saveSubmission = () => {
  site().submittedAt = Date.now();
  save("提交记录已保存至本地");
};
A.changeDomain = () => {
  const s = site(),
    v = prompt("提交域名", s.searchDomain || s.domain || "");
  if (v === null) return;
  const d = v
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
  if (!/^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(d))
    return toast("请输入有效域名");
  if (d !== (s.searchDomain || s.domain)) {
    s.checks = {};
    s.verification = [];
  }
  s.searchDomain = d;
  save();
  u.render();
};
A.copyDomain = async (kind) => {
  const s = site(),
    d = s.searchDomain || s.domain;
  if (!d) return;
  try {
    await navigator.clipboard.writeText(
      kind ? "https://" + d + "/" + (kind === "map" ? "sitemap.xml" : "") : d,
    );
    toast("已复制");
  } catch {
    toast("请手动复制地址");
  }
};
changes.stage = (el) => {
  (site().checks ??= {})[u.step + "-" + el.dataset.i] =
    el.type === "checkbox" ? el.checked : el.value;
  save();
  $(".searchPanel [role=status]").textContent = "操作进度已保存至本地";
};
function verify(files) {
  if (!site().online) return toast("请先发布本地网站");
  if (
    !files.length ||
    files.length > 10 ||
    files.some((f) => !/\.(html|txt)$/i.test(f.name) || f.size > 10485760)
  )
    return toast("请选择最多 10 个 10 MB 以内的 HTML 或 TXT 文件");
  const map = new Map((site().verification || []).map((f) => [f.name, f]));
  files.forEach(({ name, size }) => map.set(name, { name, size }));
  site().verification = [...map.values()];
  save("文件信息已记录");
  u.render();
}
changes.verify = (el) => verify([...el.files]);
for (const event of ["dragover", "drop"])
  document.addEventListener(event, (e) => {
    if (e.target.closest("#verifyDrop")) {
      e.preventDefault();
      if (event === "drop") verify([...e.dataTransfer.files]);
    }
  });
function pictures(i) {
  const [, key, , , count] = platforms[i],
    ext = key === "shenma" ? ".png" : ".jpg";
  if (u.step === 3)
    return Array.from({ length: count }, (_, x) => [
      key + "-map-" + x + ext,
      i === 2 ? "提交链接" : "提交地图",
    ]);
  if (u.step === 2) return [[key + "-verify" + ext, "验证身份"]];
  const add = [[key + "-add-0.jpg", "添加网站"]];
  if (key === "shenma") add.push([key + "-add-1.jpg", "添加网站"]);
  return [...add, [key + "-download" + ext, "下载文件"]];
}
A.guide = (index = "0") => {
  const i = +index;
  modal(
    platforms[i][0] + " · " + steps[u.step],
    `<div class="row wrap">${platforms.map((_, k) => btn("guide:" + k, logo(k), k === i ? "active" : "quiet")).join("")}</div><p>${u.step === 0 ? "按顺序添加网站、下载验证文件。已添加的网站可直接下载。" : copy[u.step]}</p><div class="guidePics">${pictures(
      i,
    )
      .map(
        ([file, label], j) =>
          `<section><h3>${j + 1}　${label}</h3>${btn("zoomGuide:" + i + ":" + j, `<img src="${root + file}" alt="${label}">`, "quiet", `aria-label="放大${label}截图"`)}</section>`,
      )
      .join("")}</div><footer>${btn("close", "关闭")}</footer>`,
    "guide",
    "选择站长平台　点击平台名称切换图解",
  );
};
A.zoomGuide = (i, j) => {
  const [file, label] = pictures(+i)[+j];
  modal(
    label,
    btn("guide:" + i, `<img src="${root + file}" alt="${label}">`, "quiet") +
      `<footer>${btn("guide:" + i, "返回图片指引")}</footer>`,
    "guide zoom",
  );
};
