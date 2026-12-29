import { btn, ic, esc, site } from "./core.js";
import { groups } from "./technical-results.js";
const isFile = (id) => id.includes(".");
const total = (rows) => rows.filter((r) => r.ok).length;
const status = (rows) =>
  `<span class="gt-pass ${total(rows) === rows.length ? "" : "gt-hold"}">${ic(total(rows) === rows.length ? "check-circle" : "clock")}${total(rows)} / ${rows.length} 通过</span>`;
const action = (id, label, cls = "link", more = "") => btn("gtCode:" + id, label, cls, more);
const saveFile = (path) => btn("gtDownload:" + path, ic("download") + "下载文件", "primary");
const note = "范围为重构生成的静态页面和技术文件，不含上线后的访问速度、搜索收录或 AI 引用情况。";
const allRows = (report) => [
  ...report.fileRows,
  ...report.checks.flatMap((c) => c.rows.map((r) => ({ ...r, page: c }))),
];
const applicable = (rows) => groups.filter(([key]) => rows.some((r) => r.group === key));
const countNames = (rows) => new Set(rows.map((r) => r.name)).size;
const groupName = (key) => groups.find(([id]) => key === id)?.[1];
const sum = (pages, key) => pages.reduce((n, p) => n + p[key], 0);

function rail(report, rows, path, byPage) {
  const row = (id, name, icon, count = "") =>
    action(
      id,
      ic(icon) + "<span>" + esc(name) + "</span>" + (count ? `<small>${count}</small>` : ""),
      "gw-link",
      `aria-pressed="${path === id}" title="${esc(name)}"`,
    );
  const list = (file) =>
    applicable(rows)
      .filter(([id]) => isFile(id) === file)
      .map(([id, name, icon]) =>
        row(id, name, icon, countNames(rows.filter((r) => r.group === id)) + " 项"),
      )
      .join("");
  return `<aside class="gw-rail" aria-label="技术优化目录"><div class="gw-tabs">
    ${["按优化项", "按页面"].map((name, i) => action(i ? "pages" : "", name, "", `aria-pressed="${byPage === !!i}"`)).join("")}</div>
    <div class="gw-list">${
      byPage
        ? row("pages", "全部页面", "layout", report.checks.length + " 页") +
          report.checks.map((p) => row(p.path, p.title, "file", p.rows.length + " 项")).join("")
        : row("", "全站优化总览", "layout") +
          "<h3>技术文件</h3>" +
          list(true) +
          "<h3>页面代码</h3>" +
          list(false)
    }
    </div></aside>`;
}
function headline(title, description, buttons) {
  return `<div class="gt-head"><div><h2>${esc(title)}</h2><p>${esc(description)}</p></div><div>${buttons}</div></div>`;
}
function summary(rows, counts) {
  const good = total(rows) === rows.length;
  return `<div class="gt-summary ${good ? "" : "gt-hold"}">
    <div class="gt-seal">${ic(good ? "badge-check" : "clock")}<div><strong>${good ? "全部通过" : "生成未完成"}</strong><small>${total(rows)} / ${rows.length} 次校验通过</small></div></div>
    ${counts.map(([label, n, unit]) => `<div><small>${label}</small><strong>${n} <small>${unit}</small></strong></div>`).join("")}</div>`;
}
function section(name, count, extra = "") {
  return `<div class="gt-section"><h3>${name} <small>${count}</small></h3>${extra}</div>`;
}
function groupList(rows, pages, file) {
  const parts = applicable(rows).filter(([id]) => isFile(id) === file);
  const n = pages.length;
  const descriptions = {
    "robots.txt": "声明公开目录的访问范围，并关联 sitemap.xml",
    "sitemap.xml": `已列出 ${n} 个独立页面地址，逐页与首选网址核对`,
    "llms.txt": `将企业名称和 ${n} 个页面入口整理为文本目录`,
    source: `直接输出 ${sum(pages, "sections")} 个内容板块，正文无需运行脚本即可读取`,
    meta: "为各页生成独立标题、正文摘要、首选网址和分享信息",
    content: `梳理主标题和分段层级${sum(pages, "questions") ? "，将 " + sum(pages, "questions") + " 组问题与回答配对呈现" : ""}`,
    facts: "统一页首品牌和页尾企业名称，限定可引用的公开语料",
    schema: "用 JSON-LD 标明页面类型、所属网站与发布主体",
    links: `核对 ${sum(pages, "links")} 处站内链接，追踪从首页到各页的访问路径`,
    media: "区分内容图片与装饰图形，设置文字说明或辅助阅读标识",
    mobile: "设置移动端视口、小屏样式和键盘焦点提示",
  };
  return (
    section(
      file ? "技术文件" : "页面代码",
      parts.length + (file ? " 个文件" : " 个方向"),
      file ? "" : action("pages", "按页面查看" + ic("chevron-right")),
    ) +
    `<div class="gt-list">${parts
      .map(([id, name, icon]) => {
        const subset = rows.filter((r) => r.group === id);
        return action(
          id,
          `<span class="gt-name">${ic(icon)}<b>${file ? id : name}</b></span><span class="gt-what">${descriptions[id]}</span>${status(subset)}<span class="gt-more">查看${file ? "文件" : "详情"}${ic("chevron-right")}</span>`,
          "gt-row",
        );
      })
      .join("")}</div>`
  );
}

function evidence(rows, perPage = false) {
  const keys = [...new Set(rows.map((r) => (perPage ? r.group : r.name)))];
  return `<div class="gt-list">${keys
    .map((key, i) => {
      const matches = rows.filter((r) => (perPage ? r.group : r.name) === key);
      const entries = matches
        .map(
          (r) =>
            `<div>${!perPage && r.page ? btn("gtEvidence:" + r.page.path + ":" + r.group, esc(r.page.title) + ic("chevron-right"), "link") : `<b>${esc(r.name)}</b>`}<span>${esc(r.detail)}</span></div>`,
        )
        .join("");
      return `<details class="gt-evidence" data-result="${esc(key)}" ${i === 0 || !matches.every((r) => r.ok) ? "open" : ""}><summary>${ic("chevron-right")}${esc(perPage ? groupName(key) : key)}${status(matches)}</summary><div class="gt-values">${entries}</div></details>`;
    })
    .join("")}</div>`;
}
function original(path, files) {
  const previous = site().online?.geoFiles?.[path];
  const block = (value) => `<pre tabindex="0">${esc(value)}</pre>`;
  return `<div class="gt-source">${block(files[path])}
  ${previous && previous !== files[path] ? `<details><summary>上次发布的版本</summary>${block(previous)}</details>` : ""}</div>`;
}
function fileView(report, rows, [id, name, , intro]) {
  return (
    headline(name + " · " + id, intro, saveFile(id)) +
    section("文件校验", rows.length + " 项", status(rows)) +
    `<div class="gt-values">${rows.map((r) => `<div>${ic(r.ok ? "check-circle" : "clock")}<b>${r.name}</b><span>${esc(r.detail)}</span></div>`).join("")}</div>` +
    section("文件内容", "", esc(report.origin)) +
    original(id, report.files)
  );
}
function pageList(checks) {
  return (
    section("页面明细", checks.length + " 页") +
    `<div class="gt-list">${checks.map((c) => action(c.path, `<span class="gt-name">${ic("file")}<b>${esc(c.title)}</b></span><span class="gt-what">${esc(c.path)}　·　${c.sections} 个板块　·　${c.links} 处站内链接</span>${status(c.rows)}<span class="gt-more">查看详情${ic("chevron-right")}</span>`, "gt-row")).join("")}</div>`
  );
}

export function resultsView(report, requested) {
  const { checks, files } = report,
    rows = allRows(report);
  const page = checks.find((c) => c.path === requested);
  const group = applicable(rows).find(([id]) => id === requested);
  const byPage = !!page || requested === "pages";
  const path = byPage || group ? requested : "";
  const subset = rows.filter((r) => r.group === path);
  const downloads =
    btn("gtReport", ic("doc-list") + "下载优化报告") +
    btn("gtPackage", ic("download") + "下载官网代码", "primary");
  let main;
  if (!report.ok) {
    main = headline("技术成果暂不可用", "当前方案尚未通过全部生成校验，暂不提供文件下载。", "");
  } else if (page) {
    main =
      headline(
        page.title,
        report.origin + path,
        btn("gtSource:" + path, ic("code-xml") + "查看代码") + saveFile(path),
      ) +
      summary(page.rows, [
        ["内容板块", page.sections, "个"],
        ["站内链接", page.links, "处"],
        ["优化方向", applicable(page.rows).length, "个"],
      ]) +
      section("本页优化明细", page.rows.length + " 项", action("pages", "全部页面" + ic("chevron-right"))) +
      evidence(page.rows, true);
  } else if (byPage) {
    const scoped = rows.filter((r) => r.page);
    main =
      headline("页面优化成果", "按页面查看重构后的内容结构、访问路径与代码。", downloads) +
      summary(scoped, [
        ["覆盖页面", checks.length, "页"],
        ["内容板块", sum(checks, "sections"), "个"],
        ["站内链接", sum(checks, "links"), "处"],
      ]) +
      pageList(checks);
  } else if (group) {
    main = isFile(path)
      ? fileView(report, subset, group)
      : headline(group[1], group[3], btn("gtReport", ic("doc-list") + "下载优化报告")) +
        section(
          "优化明细",
          countNames(subset) + " 项 · 覆盖 " + new Set(subset.map((r) => r.page)).size + " 页",
          status(subset),
        ) +
        evidence(subset);
  } else {
    main =
      headline("全站优化总览", "重构时已完成技术优化。每项按适用页面或文件分别校验。", downloads) +
      summary(rows, [
        ["校验项目", countNames(rows), "项"],
        ["覆盖页面", checks.length, "页"],
        ["技术文件", Object.keys(files).length - checks.length, "个"],
      ]) +
      groupList(rows, checks, true) +
      groupList(rows, checks, false);
  }
  return `<div class="gw-split gt-results">${rail(report, rows, path, byPage)}
    <div class="gw-main gw-pane gz-pad">${main}<p class="gt-note">${note}${report.origin === "https://example.com/" ? " 当前使用示例域名 example.com。" : ""}</p></div></div>`;
}

export function reportHTML(report, company) {
  const rows = allRows(report);
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(company)} · 全站技术优化报告</title><style>body{font:15px/1.7 system-ui;max-width:1060px;margin:48px auto;padding:0 3%;color:#172f52}h2{font-size:18px;color:#245eea;margin-top:32px}table{border-collapse:collapse;width:100%;table-layout:fixed}td,th{padding:9px;text-align:left;border:1px solid #dae3f2;overflow-wrap:anywhere;white-space:pre-line}th{background:#f3f6fc}th:last-child{width:52%}tr{break-inside:avoid}small{color:#506582}</style>
  <h1>${esc(company)} · 全站技术优化报告</h1><p>${esc(report.origin)} · ${report.checks.length} 页 · ${countNames(rows)} 项优化 · ${total(rows)} / ${rows.length} 次校验通过</p><small>${note}</small>
  ${applicable(rows)
    .map(
      ([id, name, , intro]) =>
        `<h2>${name}</h2><p>${intro}</p><table><tr><th>页面或文件</th><th>校验项</th><th>结果与依据</th></tr>${rows
          .filter((r) => r.group === id)
          .map(
            (r) =>
              `<tr><td>${esc(r.page?.title || id)}</td><td>${esc(r.name)}</td><td>${r.ok ? "通过" : "未通过"} · ${esc(r.detail)}</td></tr>`,
          )
          .join("")}</table>`,
    )
    .join("")}</html>`;
}
