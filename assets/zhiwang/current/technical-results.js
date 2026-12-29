import { usable } from "./geo-state.js";

export const groups = [
  ["robots.txt", "爬虫访问规则", "globe", "为公开页面声明访问范围，并提供站点地图入口。"],
  ["sitemap.xml", "站点地图", "list", "按当前方案生成页面清单，核对遗漏、重复和地址格式。"],
  ["llms.txt", "AI 内容索引", "book", "用简明的文本目录列出企业和页面入口，供支持该格式的工具读取。"],
  ["source", "正文与渲染", "code-xml", "把关键内容直接写入 HTML，读取正文无需先运行脚本。"],
  ["meta", "标题与页面地址", "site-window", "让每页都有独立标题、内容摘要和唯一的首选网址。"],
  ["content", "内容结构与问答", "doc-list", "按访客阅读顺序组织主标题、分段、对比表和问答。"],
  ["facts", "企业与语料依据", "building-2", "统一企业身份，核对每页所引用语料的公开范围。"],
  ["schema", "结构化数据", "db", "把页面、网站和所属企业关联起来，让程序能读出它们之间的关系。"],
  ["links", "内链与页面路径", "link-2", "从首页沿真实链接逐页查找入口，确认跨页链接和页内定位都有落点。"],
  ["media", "图片与图形", "image", "为内容图片提供文字说明，标记装饰图形，减少重复朗读。"],
  ["mobile", "移动端与交互", "phone", "为小屏浏览、键盘操作和表单控件提供相应的页面设置。"],
];
const text = (node) => (node?.textContent || "").replace(/\s+/g, " ").trim();
const unique = (a) => new Set(a).size === a.length;
const sameSet = (a, b) => a.length === b.length && unique(a) && b.every((x) => a.includes(x));
const records = (rows) => (group, name, ok, detail) =>
  rows.push({ group, name, ok: !!ok, detail: String(detail || "未生成") });
const pageFiles = (pages) => pages.map((p) => p.id + ".html");

function inspectFiles(g, files, origin) {
  const rows = [],
    test = records(rows);
  const paths = pageFiles(g.pages),
    urls = paths.map((p) => origin + p);
  const robots = files["robots.txt"] || "",
    map = files["sitemap.xml"] || "",
    index = files["llms.txt"] || "";
  const rules = robots.trim().split(/\r?\n/);
  test(
    "robots.txt",
    "通用爬虫分组",
    rules.filter((x) => /^User-agent:/i.test(x)).length === 1 && rules[0] === "User-agent: *",
    rules[0],
  );
  test(
    "robots.txt",
    "公开路径访问",
    rules.includes("Allow: /") && !rules.some((x) => /^Disallow:/i.test(x)),
    "公开目录 " + rules.filter((x) => /allow:/i.test(x)).join(" · "),
  );
  test(
    "robots.txt",
    "地图入口",
    rules.includes("Sitemap: " + origin + "sitemap.xml"),
    rules.find((x) => /^Sitemap:/i.test(x)),
  );
  const xml = new DOMParser().parseFromString(map, "application/xml"),
    root = xml.documentElement;
  const locs = [...xml.querySelectorAll("url > loc")].map(text);
  test(
    "sitemap.xml",
    "XML 格式与编码",
    root.localName === "urlset" &&
      root.namespaceURI === "http://www.sitemaps.org/schemas/sitemap/0.9" &&
      map.startsWith('<?xml version="1.0" encoding="UTF-8"?>'),
    root.localName + " · " + root.namespaceURI + " · UTF-8",
  );
  test(
    "sitemap.xml",
    "页面覆盖",
    sameSet(locs, urls) && locs.length === root.children.length,
    locs.length + " 个地址 / " + paths.length + " 个页面",
  );
  test("sitemap.xml", "地址去重", unique(locs), new Set(locs).size + " 个独立网址");
  test(
    "sitemap.xml",
    "规范地址一致",
    locs.length > 0 &&
      locs.every(
        (url) =>
          url.startsWith(origin) &&
          files[url.slice(origin.length)]?.includes('rel="canonical" href="' + url + '"'),
      ),
    locs.join("\n"),
  );
  const links = index.split("\n").filter((x) => x.startsWith("- ")),
    targets = links.map((x) => x.match(/\]\(([^)]+)\)$/)?.[1]);
  test(
    "llms.txt",
    "企业名称",
    index.split("\n")[0] === "# " + g.profile.company.replace(/\s+/g, " ").trim(),
    index.split("\n")[0],
  );
  test(
    "llms.txt",
    "页面标题与入口",
    g.pages.every(
      (p, i) =>
        links[i] ===
        "- [" +
          p.title
            .replace(/\s+/g, " ")
            .trim()
            .replace(/[\\[\]]/g, "\\$&") +
          "](" +
          urls[i] +
          ")",
    ),
    links.join("\n"),
  );
  test(
    "llms.txt",
    "地图与索引同步",
    sameSet(targets, locs) && sameSet(targets, urls),
    targets.length + " 个索引入口 · " + locs.length + " 条地图记录",
  );
  return rows;
}

function read(path, html) {
  const d = new DOMParser().parseFromString(html || "", "text/html");
  const all = (q) => [...d.querySelectorAll(q)],
    one = (q) => d.querySelector(q);
  const links = all("a[href]").map((a) => {
    const [target, hash] = a.getAttribute("href").split("#");
    return { target: target || path, hash, label: text(a) };
  });
  return { d, all, one, links, path, title: text(one("title")), heading: text(one("h1")) };
}

export function inspect(g, files, origin) {
  const paths = pageFiles(g.pages);
  const docs = new Map(paths.map((path) => [path, read(path, files[path])]));
  const publicIds = new Set(g.facts.filter(usable).map((f) => f.id));
  const trails = new Map([["index.html", ["index.html"]]]);
  for (const [path, trail] of trails) {
    for (const { target } of docs.get(path)?.links || []) {
      if (docs.has(target) && !trails.has(target)) trails.set(target, [...trail, target]);
    }
  }
  const fileRows = inspectFiles(g, files, origin);
  const checks = g.pages.map((page, i) => {
    const rows = [],
      test = records(rows);
    const { all, one, d, path, links, title, heading } = docs.get(paths[i]);
    const url = origin + path;
    const sections = all("main section"),
      ids = all("[id]").map((el) => el.id);
    const content = all("main p,main td,main li,main label,main article").map(text).filter(Boolean);
    test(
      "source",
      "文档模式与编码",
      d.doctype?.name === "html" && one("meta[charset]")?.getAttribute("charset").toLowerCase() === "utf-8",
      d.doctype?.name + " · " + one("meta[charset]")?.getAttribute("charset"),
    );
    test("source", "中文语言声明", d.documentElement.lang === "zh-CN", d.documentElement.lang);
    test(
      "source",
      "静态正文输出",
      content.length && text(one("main")).length > heading.length,
      content.length + " 处正文内容 · " + content[0]?.slice(0, 95),
    );
    test(
      "source",
      "正文无脚本依赖",
      !one('script:not([type="application/ld+json"])') && !one("main[hidden]"),
      "可执行脚本 " + all('script:not([type="application/ld+json"])').length + " 段",
    );
    const concealed = all("main[hidden],main [hidden],main [aria-hidden=true]:not(svg)").filter((el) =>
      text(el),
    );
    test("source", "正文可见性标记", !concealed.length, "带隐藏标记的正文段落 " + concealed.length + " 处");
    const desc = one("meta[name=description]")?.content,
      canonical = one("link[rel=canonical]")?.getAttribute("href");
    test(
      "meta",
      "独立页面标题",
      title &&
        title.includes(heading) &&
        all("title").length === 1 &&
        [...docs.values()].filter((x) => x.title === title).length === 1,
      title,
    );
    test(
      "meta",
      "页面摘要",
      all("meta[name=description]").length === 1 &&
        desc?.startsWith(heading.slice(0, 70)) &&
        desc.length > Math.min(70, heading.length),
      desc,
    );
    test("meta", "首选网址", all("link[rel=canonical]").length === 1 && canonical === url, canonical);
    test(
      "meta",
      "索引指令",
      !all('meta[name="robots" i]').some((x) => /noindex|none/i.test(x.content)),
      one('meta[name="robots" i]')?.content || "HTML 未设置禁止索引指令",
    );
    test(
      "meta",
      "分享信息同步",
      [
        ["title", title],
        ["description", desc],
        ["url", canonical],
      ].every(([k, v]) => v && one('meta[property="og:' + k + '"]')?.content === v),
      "og:title · og:description · og:url\n" + title + "\n" + canonical,
    );
    test(
      "content",
      "主内容与导航分区",
      all("main").length === 1 && one("header nav") && one("footer"),
      ["header", "nav", "main", "footer"].filter((x) => one(x)).join(" → "),
    );
    test(
      "content",
      "主标题层级",
      all("main h1").length === 1 && heading && all("h1").length === 1,
      "H1 · " + heading,
    );
    test(
      "content",
      "分段标题",
      sections.length && sections.every((s) => text(s.querySelector("h1,h2"))),
      sections.map((s) => text(s.querySelector("h1,h2"))).join(" / "),
    );
    const qa = all("main details"),
      trs = all("main tr");
    if (qa.length)
      test(
        "content",
        "问题与回答配对",
        qa.every((q) => text(q.querySelector("summary")) && text(q.querySelector("p"))),
        qa.map((q) => text(q.querySelector("summary")) + "  " + text(q.querySelector("p"))).join("\n"),
      );
    if (trs.length)
      test(
        "content",
        "对比表行标题",
        trs.every((tr) => text(tr.querySelector('th[scope="row"]')) && text(tr.querySelector("td"))),
        trs.length + " 行 · " + text(trs[0].querySelector("th")) + " → " + text(trs[0].querySelector("td")),
      );
    test(
      "facts",
      "企业名称一致",
      text(one("footer span")) === g.profile.company.replace(/\s+/g, " ").trim(),
      text(one("footer span")),
    );
    test(
      "facts",
      "品牌标识一致",
      text(one("header .logo")) === (g.profile.short || g.profile.company).trim().replace(/\s+/g, " "),
      text(one("header .logo")),
    );
    const idsUsed = [...new Set(page.blocks.flatMap((b) => b.fids || []))];
    if (idsUsed.length)
      test(
        "facts",
        "引用语料公开权限",
        idsUsed.every((id) => publicIds.has(id)),
        idsUsed.filter((id) => publicIds.has(id)).length + " / " + idsUsed.length + " 条已核实且可公开",
      );
    const quoted = page.blocks.filter((b) => b.fids?.length && !b.manual && b.fields?.length);
    if (quoted.length) {
      const values = quoted.flatMap((b) =>
        b.fields.map((f) => ({
          title: b.title,
          section: d.getElementById(b.id),
          value: f.value?.replace(/\s+/g, " ").trim(),
        })),
      );
      test(
        "facts",
        "语料字段与页面原文",
        values.every((x) => x.value && text(x.section).includes(x.value)),
        values.map((x) => x.title + " · " + x.value?.slice(0, 100)).join("\n"),
      );
    }
    let data;
    const scripts = all('script[type="application/ld+json"]');
    try {
      data = JSON.parse(scripts[0]?.textContent);
    } catch {}
    const type = page.id === "products" ? "CollectionPage" : page.id === "about" ? "AboutPage" : "WebPage";
    test(
      "schema",
      "JSON-LD 解析",
      scripts.length === 1 && data?.["@context"] === "https://schema.org",
      scripts.length + " 段 JSON-LD · " + data?.["@context"],
    );
    test(
      "schema",
      "页面类型与标识",
      data?.["@type"] === type && data?.["@id"] === url + "#page",
      data?.["@type"] + " · " + data?.["@id"],
    );
    test(
      "schema",
      "页面展示信息一致",
      data?.name === heading &&
        data.url === canonical &&
        data.description === desc &&
        data.inLanguage === d.documentElement.lang,
      heading + " · " + canonical + "\n" + desc,
    );
    test(
      "schema",
      "网站和发布主体关联",
      data?.publisher?.name === g.profile.company &&
        data.publisher["@id"] === origin + "#organization" &&
        data.isPartOf?.["@id"] === origin + "#website",
      data?.publisher?.name + " · " + data?.publisher?.["@id"] + "\n" + data?.isPartOf?.["@id"],
    );
    if (page.id.startsWith("product-"))
      test(
        "schema",
        "产品或服务名称",
        ["Product", "Service"].includes(data?.mainEntity?.["@type"]) &&
          data.mainEntity.name === heading &&
          data.mainEntity.description === desc,
        data?.mainEntity?.["@type"] + " · " + data?.mainEntity?.name,
      );
    test(
      "schema",
      "价格与评价字段边界",
      !!data && !/"(?:offers|aggregateRating|review|price|availability)"\s*:/.test(JSON.stringify(data)),
      "未额外生成报价、库存、评分或评价字段",
    );
    const internal = links.filter((l) => !l.hash),
      anchors = links.filter((l) => l.hash);
    test("links", "首页访问路径", trails.has(path), trails.get(path)?.join(" → "));
    test(
      "links",
      "站内页面目标",
      internal.length && internal.every((l) => docs.has(l.target)),
      [...new Set(internal.map((l) => l.target))].join(" · "),
    );
    test(
      "links",
      "链接文字",
      links.length && links.every((l) => l.label),
      [...new Set(links.map((l) => l.label.slice(0, 35)))].join(" / "),
    );
    test("links", "页面标识去重", unique(ids), new Set(ids).size + " 个独立标识");
    if (anchors.length)
      test(
        "links",
        "页内定位",
        anchors.every((l) => docs.get(l.target)?.d.getElementById(l.hash)),
        anchors.map((l) => l.label + " → #" + l.hash).join("\n"),
      );
    const frames = all("main img,main svg");
    if (frames.length)
      test(
        "media",
        "图文对应",
        frames.every((x) => text(x.closest("section")?.querySelector("h1,h2"))),
        [...new Set(frames.map((x) => text(x.closest("section")?.querySelector("h1,h2"))))].join(" / "),
      );
    const images = all("img"),
      decor = all("main svg"),
      lazy = all("article img");
    if (images.length)
      test(
        "media",
        "图片替代文字",
        images.every((img) => img.getAttribute("alt")?.trim() && img.getAttribute("src")),
        images.map((img) => img.alt + " · " + img.getAttribute("src")).join("\n"),
      );
    if (lazy.length)
      test(
        "media",
        "内容图片延迟加载",
        lazy.every((img) => img.getAttribute("loading") === "lazy"),
        lazy.length + " 张非首屏图片设置 loading=lazy",
      );
    if (decor.length)
      test(
        "media",
        "装饰图形标识",
        decor.every((el) => el.getAttribute("aria-hidden") === "true"),
        decor.length + " 个装饰图形 · aria-hidden=true",
      );
    const css = all("style").map(text).join(" "),
      viewport = one('meta[name="viewport"]')?.content;
    test(
      "mobile",
      "移动端视口",
      viewport?.includes("width=device-width") &&
        viewport.includes("initial-scale=1") &&
        !viewport.includes("user-scalable=no"),
      viewport,
    );
    test(
      "mobile",
      "小屏样式规则",
      /@media\s*\(max-width:/.test(css),
      [...new Set(css.match(/@media\s*\(max-width:[^)]+\)/g))].join(" · "),
    );
    test(
      "mobile",
      "键盘焦点样式",
      css.includes(":focus-visible") && css.includes("outline-offset"),
      css.match(/[^{}]*:focus-visible[^}]*}/)?.[0],
    );
    const interactive = all("a,summary,input");
    test(
      "mobile",
      "键盘访问顺序",
      interactive.length && interactive.every((el) => !el.hasAttribute("tabindex") || el.tabIndex === 0),
      interactive.length + " 个原生链接和交互控件使用文档顺序",
    );
    const inputs = all("input");
    if (inputs.length)
      test(
        "mobile",
        "选择框文字关联",
        inputs.every((el) => text(el.closest("label"))),
        inputs.length + " 个选择框匹配文字标签",
      );
    return {
      id: page.id,
      title: page.title,
      path,
      rows,
      ok: rows.every((x) => x.ok),
      sections: sections.length,
      links: internal.length,
      questions: qa.length,
    };
  });
  return {
    checks,
    fileRows,
    ok: checks.length > 0 && checks.every((c) => c.ok) && fileRows.every((x) => x.ok),
  };
}
