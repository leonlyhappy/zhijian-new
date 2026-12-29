import { geo, v, go, record } from "./geo-state.js";
import { preparedSite, acceptChanges } from "./geo-rebuild.js?v=20261229-overview";
import { zipSite, hasRestrictedEvidence } from "./geo-delivery.js?v=20261227-results";
import {
  ui,
  site,
  save,
  esc,
  ic,
  btn,
  actions as A,
  forms,
  toast,
  modal,
  close,
  snapshot,
  footer,
  field,
  download,
  date,
} from "./core.js";

import { host as outputHost, stamp } from "./rebuild-output.js";
import { resultsView, reportHTML } from "./technical-view.js";
const host = () => outputHost(geo());
export const audit = () => preparedSite(geo());
export const techView = () => resultsView(audit(), v.techPath);
A.gtCode = (path = "") => {
  v.techPath = path;
  go(4);
  document
    .querySelector('.gt-results .gw-list [aria-pressed="true"]')
    ?.scrollIntoView({ block: "nearest", inline: "nearest" });
};
A.gtEvidence = (path, group) => {
  A.gtCode(path);
  const detail = document.querySelector('.gt-results details[data-result="' + CSS.escape(group) + '"]');
  if (!detail) return;
  for (const node of document.querySelectorAll(".gt-results details.gt-evidence"))
    node.open = node === detail;
  detail.scrollIntoView({ block: "nearest" });
};
A.gtSource = (path) => {
  const output = audit();
  if (!output.ok || !Object.hasOwn(output.files, path)) return;
  const prev = site().online?.geoFiles?.[path];
  const code = (value) => `<pre tabindex="0">${esc(value.replaceAll("><", ">\n<"))}</pre>`;
  modal(
    "页面代码 · " + path,
    `<div class="gt-source">${code(output.files[path])}${prev && prev !== output.files[path] ? `<details><summary>上次发布的版本</summary>${code(prev)}</details>` : ""}</div>`,
    "gz-modal",
  );
};
A.gtDownload = (path) => {
  const output = audit();
  if (output.ok && Object.hasOwn(output.files, path)) download(path, output.files[path]);
};
A.gtReport = () => {
  const output = audit();
  if (output.ok) download("全站技术优化报告.html", reportHTML(output, geo().profile.company));
};
// Read-only downloads never accept pending decisions or apply drafts.
A.gtPackage = async () => {
  const output = audit();
  if (!output.ok) return;
  try {
    await zipSite(output.files, geo().profile.short || geo().profile.company);
  } catch (e) {
    toast(e.message);
  }
};
A.gtDomain = () =>
  modal(
    "设置导出域名",
    '<form id="gtDomain">' +
      field(
        "host",
        "域名",
        host() === "example.com" ? "" : host(),
        "text",
        'placeholder="www.example.com" required',
      ) +
      "<p>用于代码包内的页面地址和站点地图。平台发布时以实际配置为准。</p>" +
      footer() +
      "</form>",
  );
forms.gtDomain = ({ host }) => {
  const d = host
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  if (!/^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(d))
    return toast("请填写正确的域名，不含路径");
  geo().host = d;
  save();
  close();
  ui.render();
};
function evidenceIds(g) {
  return [...new Set(g.pages.flatMap((p) => p.blocks.flatMap((b) => b.fids || [])))];
}
A.gtDeliver = (mode) => {
  const g = geo();
  if (hasRestrictedEvidence(g, evidenceIds(g)))
    return modal(
      "请核实公开范围",
      "<p>方案仍引用已删除、待核实或未授权公开的语料。请先更新相关页面。</p>" +
        btn("gUpdate", "查看更新", "primary"),
    );
  if (!audit().ok) return toast("当前方案尚未通过全部生成校验");
  const count = g.reviews?.filter((r) => r.state === "pending").length || 0;
  const actions = {
    zip: "下载静态官网",
    apply: "应用到官网草稿",
    deploy: "应用并配置发布",
  };
  modal(
    actions[mode],
    `<p>当前方案包含 ${g.pages.length} 个页面。${count ? "继续将一并采纳 " + count + " 项待确认改动。" : ""}</p><p>${mode === "zip" ? "导出 HTML、图片、技术文件和部署说明。" + (host() === "example.com" ? "当前域名为 example.com。" : "") : "旧版将保存在版本管理中。应用草稿不会自动发布。"}</p><footer>${btn("close", "取消")}${count ? btn("gReview", "逐项查看") : ""}${btn("gtConfirm:" + mode, (count ? "采纳并" : "") + (mode === "zip" ? "下载" : "应用"), "primary")}</footer>`,
  );
};
A.gtConfirm = async (mode) => {
  if (!audit().ok) return toast("当前方案尚未通过全部生成校验");
  const g = geo(),
    s = site(),
    files = structuredClone(audit().files);
  close();
  if (mode === "zip") {
    const before = stamp(g);
    try {
      await zipSite(files, g.profile.short || g.profile.company);
    } catch (e) {
      return toast(e.message);
    }
    if (site() !== s || before !== stamp(g)) return;
    g.downloaded = date();
    record(g, "导出静态官网代码包");
  } else {
    snapshot(s, "应用 GEO 方案前");
    s.content.geoFiles = files;
    s.content.geoFactIds = evidenceIds(g);
    delete s.content.geoSynced;
    s.content.t = g.t;
    if (s.geoNew) {
      const { company, short, desc, phone, address, industry } = g.profile;
      Object.assign(s.content.data, {
        company,
        short,
        desc,
        phone,
        address,
        industry,
      });
      s.content.name = (short || company) + "官网";
      s.geoNew = false;
    }
    record(g, "已将 " + g.pages.length + " 个页面应用到官网草稿");
  }
  acceptChanges(g);
  save(mode === "zip" ? "已生成代码包" : "已应用到官网草稿");
  ui.render();
  if (mode === "deploy") A.deploy(s.id);
};
