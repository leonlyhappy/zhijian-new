// The reconstruction preview, technical report and delivery use the same output.
import { esc, site } from "./core.js";
import { usable } from "./geo-state.js";
import { inspect } from "./technical-results.js";

export const host = (g) => g.host || site()?.domain || "example.com";
export const stamp = (g) =>
  JSON.stringify([g.pages, g.t, host(g), g.profile, g.facts.map((f) => [f.id, usable(f)])]);
const cache = new WeakMap();
const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

function pageOutput(g, p, origin, render) {
  const { company } = g.profile;
  const url = origin + p.id + ".html";
  const source = render(g.pages, p.id, g.t, g.profile);
  const doc = new DOMParser().parseFromString(source, "text/html");
  const heading = clean(doc.querySelector("h1")?.textContent) || p.title;
  const intro = clean(
    [...doc.querySelectorAll("main p, main td")]
      .map((x) => clean(x.textContent))
      .find((x) => x.length >= 12 && !x.startsWith(heading)),
  );
  const topics = [...doc.querySelectorAll("main h2")].map((x) => clean(x.textContent)).slice(0, 4);
  const subject = heading.slice(0, 70);
  const summary =
    intro ||
    topics.filter((x) => x !== heading).join("、") ||
    clean(doc.querySelector("main p")?.textContent);
  const description =
    subject +
    (/[？?]$/.test(subject) ? "" : " · ") +
    (summary && summary !== heading ? summary : p.title + " · 官网信息").slice(0, 145 - subject.length);
  const duplicate = g.pages.some((other) => other.id !== p.id && clean(other.title) === heading);
  const title = [heading, duplicate ? p.channel : "", g.profile.short || company]
    .filter(Boolean)
    .join(" · ");
  const publisher = {
    "@type": "Organization",
    "@id": origin + "#organization",
    name: company,
    url: origin,
  };
  const schema = {
    "@context": "https://schema.org",
    "@type": p.id === "about" ? "AboutPage" : p.id === "products" ? "CollectionPage" : "WebPage",
    "@id": url + "#page",
    name: heading,
    url,
    description,
    inLanguage: "zh-CN",
    publisher,
    isPartOf: {
      "@type": "WebSite",
      "@id": origin + "#website",
      url: origin,
      name: g.profile.short || company,
    },
  };
  if (p.id.startsWith("product-")) {
    const service = /服务|酒店|教育|培训|咨询|租赁|师承/.test(g.profile.industry + p.title);
    schema.mainEntity = {
      "@type": service ? "Service" : "Product",
      "@id": url + "#item",
      name: p.title,
      description,
    };
    if (service) schema.mainEntity.provider = { "@id": publisher["@id"] };
  }
  const meta = `<!--geo-meta--><title>${esc(title)}</title>
    <link rel="canonical" href="${esc(url)}">
    <meta name="description" content="${esc(description)}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${esc(url)}">
    <meta property="og:type" content="website">
    <script type="application/ld+json">${JSON.stringify(schema, null, 2).replaceAll("<", "\\u003c")}</script><!--/geo-meta-->`;
  return source
    .replace(/<title>[^<]*<\/title>|<meta name="description"[^>]*>/gi, "")
    .replace("</head>", () => meta + "</head>");
}

const label = (s) => clean(s).replace(/[\\[\]]/g, "\\$&");
export function prepare(g, render) {
  const key = stamp(g);
  const previous = cache.get(g);
  if (previous?.key === key) return previous;
  const origin = "https://" + host(g) + "/",
    files = {};
  for (const p of g.pages) files[p.id + ".html"] = pageOutput(g, p, origin, render);
  files["robots.txt"] = "User-agent: *\nAllow: /\nSitemap: " + origin + "sitemap.xml\n";
  files["sitemap.xml"] =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    g.pages.map((p) => "  <url><loc>" + esc(origin + p.id + ".html") + "</loc></url>").join("\n") +
    "\n</urlset>";
  files["llms.txt"] =
    "# " +
    clean(g.profile.company) +
    "\n\n## 官网导航\n\n" +
    g.pages.map((p) => "- [" + label(p.title) + "](" + origin + p.id + ".html)").join("\n") +
    "\n";
  const result = { key, files, origin, ...inspect(g, files, origin) };
  cache.set(g, result);
  return result;
}
