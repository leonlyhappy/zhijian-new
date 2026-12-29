// A delivery is an immutable set of public files. Never export workspace JSON,
// question IDs, source documents, private notes or chat history.
import { download, date } from "./core.js";
import { usable } from "./geo-state.js";

export function hasRestrictedEvidence(g, ids) {
  if (!ids?.length) return false;
  const allowed = new Set((g?.facts || []).filter(usable).map((f) => f.id));
  return ids.some((id) => !allowed.has(id));
}

export function bindDomain(files, host) {
  if (!host) return files;
  const base = "https://" + host + "/";
  const robots = "User-agent: *\nAllow: /\nSitemap: ";
  const old = files["robots.txt"]
    .slice(robots.length)
    .trim()
    .replace(/sitemap\.xml$/, "");
  if (!old.startsWith("https://") || old === base) return files;
  const next = {};
  for (const [name, text] of Object.entries(files)) {
    // Only rewrite generated URL fields, never a customer's body text.
    next[name] = name.endsWith(".html")
      ? text.replace(/<!--geo-meta-->[\s\S]*?<!--\/geo-meta-->/, (m) =>
          m.replaceAll(old, base),
        )
      : name === "llms.txt"
        ? text.replaceAll("](" + old, "](" + base)
        : text.replaceAll(old, base);
  }
  return next;
}
export function syncGeo(s) {
  if (!s.content.geoFiles) return;
  s.content.geoFiles = bindDomain(s.content.geoFiles, s.domain);
  s.content.geoSynced = new Date().toISOString();
  s.content.updated = date();
  if (s.geo)
    s.geo.logs.unshift({
      time: s.content.geoSynced,
      text: "发布官网，同步站点地图与技术文件",
    });
}
export function mountFiles(frame, files, initial, visit) {
  const show = (filename) => {
    frame.onload = () => {
      const d = frame.contentDocument;
      if (!d) return;
      d.body.dataset.section = filename;
      d.addEventListener("click", (e) => {
        const a = e.target.closest("a[href]");
        if (!a) return;
        const [path, anchor] = a.getAttribute("href").split("#");
        if (!path) return;
        if (!Object.hasOwn(files, path) || !path.endsWith(".html")) return;
        e.preventDefault();
        visit?.(path);
        if (anchor) frame.dataset.anchor = anchor;
        show(path);
      });
      if (frame.dataset.anchor) {
        d.getElementById(frame.dataset.anchor)?.scrollIntoView();
        delete frame.dataset.anchor;
      }
    };
    frame.srcdoc = files[filename];
  };
  show(
    initial?.endsWith(".html") && Object.hasOwn(files, initial)
      ? initial
      : "index.html",
  );
}
export async function zipSite(files, name) {
  const { strToU8, zipSync } = fflate;
  const data = Object.fromEntries(
    Object.entries(files).map(([k, v]) => [k, strToU8(v)]),
  );
  const resourceSet = new Set();
  for (const text of Object.values(files)) {
    for (const [, path] of text.matchAll(
      /(?:src=["']|url\(["']?)(assets\/current\/[^"'<>)]*)/g,
    )) {
      const u = new URL(path, location.href);
      if (
        u.origin === location.origin &&
        u.pathname.startsWith(
          new URL("assets/current/", location.href).pathname,
        ) &&
        !path.includes("..")
      )
        resourceSet.add(path);
    }
  }
  await Promise.all(
    [...resourceSet].map(async (path) => {
      const r = await fetch(path);
      if (!r.ok) throw Error("缺失资源 " + path);
      data[path] = new Uint8Array(await r.arrayBuffer());
    }),
  );
  data["部署说明.txt"] = strToU8(
    "把所有文件按原目录部署至网站根目录。首页为 index.html。\n请核对 robots.txt、站点地图、llms.txt 和网页中的正式域名。若仍使用 example.com，请先在官网重构的应用方案中设置导出域名并重新导出。\n此包为静态页面，不含后台、表单服务或自动同步程序。更新后请重新导出并部署。",
  );
  download(name + "-GEO静态官网.zip", zipSync(data, { level: 3 }));
}
