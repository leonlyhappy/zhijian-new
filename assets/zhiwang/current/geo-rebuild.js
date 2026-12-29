import { prepare } from "./rebuild-output.js";
import { enrichPages, renderGuide, layouts, guideStyle } from "./rebuild-guides.js?v=20261227-stages";
import { mountPreviews, zoomTools } from "./rebuild-viewport.js";
import { coursePages, courseHTML, bindCourse } from "./rebuild-example.js";
import {
  $,
  esc,
  ic,
  btn,
  asset,
  templates,
  field,
  actions as A,
  forms,
  modal,
  close,
  footer,
  ui,
  toast,
} from "./core.js";
import { decorate } from "./content.js";
import { page as originalPage, templatePath, contentModel } from "./site.js";
import {
  geo,
  v,
  commit,
  go,
  categories,
  uid,
  related,
  usable,
} from "./geo-state.js";

const copy = (x) => structuredClone(x);
const unique = (arr) => [...new Set(arr)];
const byId = (rows, id) => rows.find((row) => row.id === id);
const current = () => byId(geo().pages, v.grPage) || geo().pages[0];
const allFids = (p) => unique(p.blocks.flatMap((b) => b.fids));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function key(value) {
  let n = 0;
  for (const c of value) n = (Math.imul(n, 31) + c.codePointAt(0)) >>> 0;
  return n.toString(36);
}

const reasons = [
  "明确企业主体和业务范围，方便核对这项服务由谁提供。",
  "把型号、规格和适用条件放在同一处，方便选型时逐项比较。",
  "将产品特点和相应依据放在一起，说明不同选择之间的差异。",
  "从使用场景进入解决办法，方便按具体工况和需求查找产品。",
  "把实践过程与项目结果放在同一案例中，方便判断是否适用。",
  "逐项列出可核实的资质及适用范围，避免混淆证书主体。",
  "提供结果与测试条件，让读者了解数据适用的范围。",
  "把交付和服务条件放在决策入口旁，便于确认购买后的安排。",
  "保留反馈来源与适用情境，便于区分客户体验和产品规格。",
  "围绕决策中的常见疑问给出简洁答复，减少反复查找。",
];

// Sections are built exclusively from public evidence. Missing rows remain in
// the review panel, never as placeholders in the downloadable website.
function plan(g) {
  const { profile, questions } = g;
  const facts = g.facts
    .filter(usable)
    .filter(
      (f) =>
        !g.chains ||
        !f.product ||
        g.chains.some(
          (c) =>
            c.product === f.product &&
            (!f.chainScene || c.scene === f.chainScene) &&
            (!f.chainIntent || c.intent === f.chainIntent),
        ),
    );
  const pick = (...cats) => facts.filter((f) => cats.includes(f.cat));
  const productFacts = (n) => facts.filter((f) => f.product === n);
  const intro = pick(0).find((f) => f.title.includes("介绍"));
  const company = profile.short || profile.company;
  const contact = pick(0).filter((f) => /联系|电话|地址|邮箱/.test(f.title));
  const pages = [];
  function block(id, title, rows, options = {}) {
    const text = rows.map((f) => f.value).join("\n");
    const relevant = questions.filter((q) => rows.some((f) => related(q, f)));
    return {
      id,
      title,
      text,
      cat: rows[0]?.cat ?? 0,
      qids: relevant.map((q) => q.id),
      fids: rows.map((f) => f.id),
      fields: rows.map((f) => ({
        label: f.title,
        value: f.value,
        product: f.product || "",
      })),
      ...options,
    };
  }
  // Keep stable category IDs for manual edits. Use the first decision stage
  // supported by each set of facts, not the order of records in the library.
  const headings = [
    "谁在提供服务？",
    "有哪些型号和规格？",
    "不同方案怎么选？",
    "适合哪些使用场景？",
    "有哪些实际案例？",
    "资质适用于哪些范围？",
    "实际表现如何验证？",
    "交付和售后怎么安排？",
    "用过的人怎么评价？",
    "还有哪些常见问题？",
  ];
  const stages = new Map(questions.map((q) => [q.id, q.stage]));
  const order = (b) => Math.min(5, ...b.qids.map((id) => stages.get(id) ?? 5));
  // Separate decisions even when the library stores them in one category.
  const topics = [
    [
      "price",
      /报价|费用|计价|价格/,
      "总价包括哪些项目？",
      "把计价范围与额外费用放在一起，便于核对实际预算。",
    ],
    [
      "trial",
      /门店|体验|试用/,
      "在哪里可以体验？",
      "把门店信息和体验条件放在同一处，减少预约前的来回询问。",
    ],
    [
      "order",
      /办理链接|购买渠道|官方产品页面/,
      "从哪里查看或办理？",
      "给已经选定产品的访客提供与具体型号对应的下一步入口。",
    ],
    [
      "support",
      /售后|退换|保修|上门/,
      "购买后有哪些服务？",
      "把服务适用条件和办理方法放在一起，方便确认服务边界。",
    ],
  ];
  function grouped(rows) {
    const groups = new Map();
    for (const f of rows) {
      const topic =
        f.requirement && topics.find(([, test]) => test.test(f.title));
      const id = "group-" + f.cat + (topic ? "-" + topic[0] : "");
      if (!groups.has(id)) groups.set(id, { topic, items: [] });
      groups.get(id).items.push(f);
    }
    return [...groups]
      .map(([id, { topic, items }]) => {
        const c = items[0].cat;
        const part = block(id, categories[c], items);
        if (part.qids.length) {
          part.title =
            topic?.[2] ||
            (items.length === 1 && items[0].title === "产品或服务名称"
              ? "本次对照的型号"
              : headings[c] || categories[c]);
          if (topic) part.reason = topic[3];
        }
        return part;
      })
      .sort((a, b) => order(a) - order(b));
  }
  function add(id, title, channel, items) {
    const blocks = items.filter(Boolean);
    if (blocks.length) pages.push({ id, title, channel, blocks });
  }
  const products = profile.products
    .map((p) => ({
      title: p.name,
      id: "product-" + key(p.name),
      rows: productFacts(p.name),
    }))
    .filter((p) => p.rows.length && p.title);
  const headline = g.chainExample
    ? "你家的扫地机器人，怎么选？"
    : profile.industry
      ? profile.industry + "产品与服务"
      : company;
  const featured = products.map(
    (p) => p.rows.find((f) => f.title.includes("介绍")) || p.rows[0],
  );
  const hero = block("hero", headline, intro ? [intro] : [], {
    format: "hero",
    text: intro?.value || company,
    reason: "首屏先说明业务定位，再引导访客进入产品和服务详情。",
  });
  const cards =
    products.length &&
    block("catalog", "产品与服务", featured, {
      format: "cards",
      links: products.map((p) => p.id),
      reason: "按产品分组展示主要用途，并提供各型号和服务的详情入口。",
    });
  const cases = pick(4),
    solutions = pick(3);
  const caseBlock =
    cases.length && block("projects", "客户案例", cases, { format: "cards" });
  const contactBlock =
    contact.length &&
    block("contact", "联系我们", contact, {
      reason: "将联系方式集中在决策入口，避免访客在多个页面寻找。",
    });
  const shared = (...cats) => pick(...cats).filter((f) => !f.product);
  add("index", "首页", "首页", [
    hero,
    cards,
    caseBlock,
    contactBlock,
  ]);
  add("products", "产品与服务", "产品与服务", [
    cards,
    ...grouped(shared(1, 2)),
  ]);
  for (const product of products) {
    const sections = grouped(product.rows);
    add(product.id, product.title, "产品与服务", [
      ...sections,
    ]);
  }
  add("solutions", "解决方案", "解决方案", [
    solutions.length && block("solution", "应用场景与解决方案", solutions),
    ...grouped(shared(6, 9)),
  ]);
  add("cases", "客户案例", "客户案例", [caseBlock, ...grouped(shared(8))]);
  add("about", "关于我们", "关于我们", [
    ...grouped(pick(0).filter((f) => !contact.includes(f))),
    ...grouped(shared(5)),
  ]);
  add("support", "服务支持", "服务支持", [...grouped(shared(7)), contactBlock]);
  // Assign a distinct copy to each page so editing a card on the home page
  // cannot overwrite the product catalog or the case library.
  return enrichPages(pages.map((p) => copy(p)), g, facts);
}

function snapshotFacts(g, ids) {
  g.materialSnapshot ??= {};
  for (const f of g.facts) {
    if (ids.has(f.id) && usable(f))
      g.materialSnapshot[f.id] = JSON.stringify([f.title, f.value]);
  }
}

function change(pageId, before, after, blockId = "", index = 0) {
  return {
    id: uid(),
    pageId,
    blockId,
    index,
    title: (after || before).title,
    before: copy(before),
    after: copy(after),
    state: "pending",
  };
}

function priorPage(g, p) {
  const original = g.original?.data;
  if (!original) return null;
  const product =
    p.id.startsWith("product-") &&
    original.products?.find((x) => x.name === p.title);
  const texts = {
    products: original.products?.map((x) =>
      [x.name, x.body].filter(Boolean).join("　"),
    ),
    cases: original.cases?.map((x) =>
      [x.name, x.body].filter(Boolean).join("　"),
    ),
    about: [original.desc],
    support: [original.phone, original.address],
  };
  const entries = product ? [product.body, product.params] : texts[p.id];
  const text = entries?.filter(Boolean).join("\n");
  if (!text) return null;
  const sourceIds = allFids(p);
  const available = g.facts.filter(
    (f) => sourceIds.includes(f.id) && usable(f),
  );
  // Do not reintroduce old content that no longer has public evidence.
  const pieces = product
    ? [product.body, product.params]
    : p.id === "products" || p.id === "cases"
      ? original[p.id].map((x) => x.body)
      : entries;
  if (
    p.id === "products" &&
    original.products.some((x) => !available.some((f) => f.product === x.name))
  )
    return null;
  if (
    p.id === "cases" &&
    original.cases.some((x) => !available.some((f) => f.title === x.name))
  )
    return null;
  if (pieces.filter(Boolean).some((x) => !available.some((f) => f.value === x)))
    return null;
  return {
    ...p,
    blocks: [
      {
        id: "original",
        title: p.title,
        text,
        fids: available
          .filter((f) => pieces.includes(f.value))
          .map((f) => f.id),
        qids: [],
        fields: [],
        reason: "保留原有资料的表述，未应用这次提出的结构化展示。",
      },
    ],
  };
}

function initialReviews(g) {
  if (g.isNew) return [];
  const data = g.original?.data || {};
  const hero = g.pages[0].blocks[0];
  const originalHero =
    !g.original?.native && !g.original?.external && g.original?.data
      ? new DOMParser()
          .parseFromString(originalPage(copy(g.original)), "text/html")
          .querySelector("#home")
      : null;
  const prior = {
    ...hero,
    title:
      originalHero?.querySelector("h1")?.textContent ||
      g.original?.copy?.title ||
      g.original?.title ||
      data.company ||
      "首页",
    text:
      originalHero?.querySelector("p")?.textContent ||
      g.original?.copy?.subtitle ||
      g.original?.subtitle ||
      data.desc ||
      "",
    fields: [],
    fids: hero.fids,
    qids: [],
  };
  if (!hero.fids.length) prior.text = hero.text;
  const decisions = [];
  if (prior.title !== hero.title || prior.text !== hero.text)
    decisions.push(change("index", prior, hero, hero.id));
  for (const [i, p] of g.pages.entries()) {
    if (p.id === "index") continue;
    // Matched original content can be restored. A genuinely new page may
    // be removed without introducing broken links in the catalog.
    decisions.push(change(p.id, priorPage(g, p), p, "", i));
  }
  return decisions;
}

export const preparedSite = (g) => prepare(g, siteHTML);

export function generate(g) {
  g.pages = plan(g);
  g.grBase = copy(g.pages);
  g.reviews = initialReviews(g);
  g.materialSnapshot = {};
  snapshotFacts(g, new Set(g.pages.flatMap(allFids)));
  preparedSite(g);
  return g.pages;
}

// Refresh only untouched, pre-guide example drafts. Customer drafts and any
// example with edits or decisions use the regular page update flow.
export function upgradeExample(g) {
  if (!g.chainExample || !g.pages.length || !g.chains?.length || g.grUndo ||
      g.reviews?.length || !same(g.pages, g.grBase) ||
      g.pages.some(p => p.blocks.some(b => b.format === "guide" || b.manual))) return;
  generate(g);
}

export function pendingUpdates(g) {
  if (!g.pages.length || !g.grBase) return [];
  const next = plan(g);
  const blocked = new Set(
    g.pages
      .filter((p) =>
        allFids(p).some((id) => !g.facts.some((f) => usable(f) && f.id === id)),
      )
      .map((p) => p.id),
  );
  return unique([...next, ...g.grBase, ...g.pages].map((p) => p.id)).filter(
    (id) => blocked.has(id) || !same(byId(next, id), byId(g.grBase, id)),
  );
}

export function acceptChanges(g) {
  for (const r of g.reviews || [])
    if (r.state === "pending") r.state = "accepted";
}

function checkpoint(g) {
  g.grUndo = {
    pages: copy(g.pages),
    reviews: copy(g.reviews),
    t: g.t,
    grBase: copy(g.grBase),
    materialSnapshot: copy(g.materialSnapshot),
  };
}

// A customer explicitly requests the refresh. Unchanged local text survives
// partial refreshes. Review decisions always refer to the last visible page.
function refreshPages(g, ids, full) {
  const next = plan(g);
  checkpoint(g);
  for (const id of ids) {
    const old = byId(g.pages, id),
      prior = byId(g.grBase, id),
      page = byId(next, id);
    const index = old ? g.pages.indexOf(old) : g.pages.length;
    if (page && old && !full) {
      for (const [i, b] of page.blocks.entries()) {
        const local = byId(old.blocks, b.id);
        if (
          local &&
          local.fids.every((id) =>
            g.facts.some((f) => f.id === id && usable(f)),
          ) &&
          same(byId(prior?.blocks || [], b.id), b)
        )
          page.blocks[i] = copy(local);
      }
    }
    if (same(old, page)) continue;
    g.reviews = g.reviews.filter((r) => r.pageId !== id);
    g.reviews.push(change(id, old, page, "", index));
    if (old) g.pages.splice(index, 1);
    if (page) g.pages.splice(index, 0, page);
  }
  const pristine = plan(g);
  g.grBase = g.grBase
    .filter((p) => !ids.includes(p.id))
    .concat(pristine.filter((p) => ids.includes(p.id)));
  const updated = new Set(
    g.pages.filter((p) => ids.includes(p.id)).flatMap(allFids),
  );
  snapshotFacts(g, updated);
}

const heroAssets = [
  "037fec6d2906c3.jpeg",
  "f31adf5ec0c001.png",
  "6217f9490d46ba.png",
  "e7842743e68f96.png",
  "images/hero.jpg",
  "images/clearpath-hero.webp",
  "images/daosui-school.webp",
  "images/youjia-home.webp",
  "original/shangtu-rental.webp",
  "images/hero.webp",
  "images/pinming-tea.webp",
  "images/yunjing-hotel.webp",
];
const cardImages = [
  "4148617133f79b.jpeg",
  "5fef67260080bf.jpeg",
  "4183de0659641c.jpeg",
  "8ba045085fd0bc.jpeg",
  "62c7118d55e433.jpeg",
  "710ec4911d0ad2.jpeg",
];
const picture = (t, file) => asset + "templates/" + t + "/assets/" + file;

function websiteStyle(t) {
  const serif = [3, 4, 7, 9, 10, 11].includes(t);
  const center = [2, 4, 7, 9, 10, 11].includes(t);
  const split = [1, 3, 5, 6, 8].includes(t);
  return `
*{box-sizing:border-box}
:root{--accent:${templates[t]?.[4] || "#1258d1"};--ink:${serif ? "#392f23" : "#10233e"};--gutter:max(5%, (100vw - 1200px) / 2);--radius:${serif ? "0" : "8px"}}
body{margin:0;color:var(--ink);font:16px/1.75 "PingFang SC","Microsoft YaHei",sans-serif;overflow-wrap:anywhere;background:${serif ? "#fffcf7" : "#fff"}}
a{color:inherit;text-decoration:none}a:hover{color:var(--accent)}
h1,h2,h3,p{margin:0}h1,h2,h3,.logo{line-height:1.34;font-family:${serif ? '"Songti SC",serif' : "inherit"};font-weight:${serif ? 550 : 680}}
header,nav,.links,footer,.logo{display:flex;align-items:center;gap:clamp(15px,2.2vw,32px)}
header,footer{justify-content:space-between;padding:19px var(--gutter)}
.logo{gap:10px;font-size:clamp(17px,2vw,22px);max-width:40%}
.logo i{width:27px;height:26px;background:var(--accent);clip-path:polygon(23% 0,54% 0,31% 100%,0 100%,23% 0,68% 0,100% 0,77% 100%,45% 100%,68% 0);flex:none}
nav{font-size:14px;flex-wrap:wrap}nav a[aria-current]{color:var(--accent);font-weight:650}
.lead{display:grid;align-items:center;isolation:isolate;position:relative;min-height:clamp(340px,36vw,540px);padding:54px var(--gutter);
background:var(--ink);color:white}
.lead img,.lead:before{position:absolute;width:100%;height:100%;object-fit:cover;inset:0;z-index:-2}
.lead:before{content:"";z-index:-1;background:${center ? "linear-gradient(#0002,#07172eaa)" : "linear-gradient(90deg,#061933ed,#0a203e9f 48%,#0a203e15)"}}
.lead .intro{max-width:640px;width:${center ? "100%" : "64%"};${center ? "text-align:center;margin:auto" : ""}}
.lead h1{font-size:clamp(30px,4vw,60px);letter-spacing:.01em}
.lead p{color:#ffffffea;line-height:1.9;margin-top:16px;font-size:clamp(14px,1.4vw,17px)}
.links{flex-wrap:wrap;margin-top:28px;gap:12px;${center ? "justify-content:center" : ""}}
.links a{font-size:14px;padding:10px 22px;background:var(--accent);color:white;border-radius:var(--radius)}
.links a+a{background:#ffffff11;border:1px solid #fff9}.links a:hover{filter:brightness(1.2)}
${
  split
    ? `
.lead{grid-template-columns:1fr 1fr;gap:5%;background:color-mix(in srgb,var(--accent) 8%,white);color:var(--ink)}
.lead img{position:static;aspect-ratio:4/3;border-radius:var(--radius);order:2;max-height:460px}
.lead .intro{width:auto}.lead p{color:var(--ink)}.lead h1{font-size:clamp(25px,3.6vw,50px)}
.lead:before{content:none}.links a+a{color:var(--accent);border-color:var(--accent)}`
    : ""
}
.robot-lead{display:grid;grid-template-columns:1.65fr 1fr;align-items:center;gap:4%;background:linear-gradient(125deg,#f2f8ff,#caddf7)}
.robot-lead b,.checklist span{color:var(--accent);font-size:13px}.robot-lead h1{font-size:clamp(23px,3.45vw,52px);text-wrap:balance;margin:10px 0}
.robot-lead p{font-size:clamp(13px,1.4vw,16px)}.robot-lead svg{width:100%}
.checklist label{cursor:pointer;display:flex;align-items:baseline;gap:12px;border-top:1px solid #e0ebf5;padding:15px 0;font-size:15px}
.checklist input{accent-color:var(--accent)}.checklist label:has(:checked){color:#087969}
section:not(.lead),.banner{padding:40px var(--gutter) 46px}
section:not(.lead)+section{border-top:1px solid #e4e9ef}
h2{font-size:clamp(22px,2.6vw,36px);margin-bottom:22px;${center ? "text-align:center;" : ""}}
.banner{background:color-mix(in srgb,var(--accent) 7%,white);padding-block:36px}.banner small{color:var(--accent)}
.banner h1{font-size:clamp(27px,3.3vw,48px);margin-top:6px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(238px,100%),1fr));gap:20px}
article{display:flex;flex-direction:column;border:1px solid #dfe7ef;border-radius:var(--radius);overflow:hidden;max-width:550px}
article img{width:100%;aspect-ratio:2/1;object-fit:cover}article h3{font-size:19px;margin:20px 22px 10px}
article p{margin:0 22px 20px;font-size:15px}article a{display:block;margin:auto 22px 22px;color:var(--accent);font-size:14px}
p{white-space:pre-line;color:#445368}table{width:100%;border-collapse:collapse;text-align:left;font-size:15px}
th,td{padding:14px;vertical-align:top;border-bottom:1px solid #e3eaf2;white-space:pre-line}
th{width:27%;background:#f6f8fb;font-weight:550}caption{text-align:left}
footer{background:var(--ink);color:white;font-size:13px;flex-wrap:wrap}
@media(max-width:820px){header{display:grid;gap:12px;padding-block:14px}.logo{max-width:none}nav{gap:12px;font-size:13px}.lead .intro{width:auto}.lead{padding-block:38px}.cards{gap:12px}}
@media(max-width:600px){.lead{grid-template-columns:minmax(0,1fr);padding-block:34px}.lead img{max-height:100%}section:not(.lead){padding-block:28px}th,td{padding:10px}.links a{padding:9px 14px}}
`;
}

export function siteHTML(pages, pageId, t, profile) {
  const p = byId(pages, pageId) || pages[0];
  if (!p) return "";
  const brand = profile.short || profile.company;
  const link = (id, label) =>
    byId(pages, id)
      ? `<a href="${esc(id)}.html"${id === p.id ? ' aria-current="page"' : ""}>${esc(label)}</a>`
      : "";
  const nav = pages
    .filter((row) => !row.id.startsWith("product-"))
    .map((row) => link(row.id, row.title))
    .join("");
  function renderSection(b) {
    if (b.format === "guide") return renderGuide(b, pages);
    const fieldRows = b.fields || [];
    let inner = "";
    if (b.format === "checklist") {
      const items = b.text.split("\n").filter(Boolean);
      return `<section id="${esc(b.id)}" class="checklist"><h2>${esc(b.title)}</h2>${items.map((q, i) => `<label><input type="checkbox"><span>${String(i + 1).padStart(2, "0")}</span>${esc(q)}</label>`).join("")}</section>`;
    }
    if (b.format === "hero") {
      const image =
        t === 0 &&
        !/工业|机械|电机|制造|能源/.test(profile.industry + profile.company)
          ? asset + "hero-home.jpg"
          : picture(t, heroAssets[t]);
      const target = byId(pages, "products") || pages[1];
      if (profile.industry === "智能清洁" && t === 0) {
        return `<section id="${esc(b.id)}" class="robot-lead"><div><b>智能清洁　/　选购指南</b>
          <h1>${esc(b.title)}</h1><p>${esc(b.text)}</p>
          <div class="links">${target ? link(target.id, "查看候选产品 →") : ""}</div></div>
          <svg viewBox="0 0 260 300" aria-hidden="true">
            <defs><radialGradient id="shell" cx="30%" cy="20%" r="90%"><stop stop-color="#fff"/><stop offset="1" stop-color="#c8d9ee"/></radialGradient></defs>
            <g transform="rotate(-18 130 150)">
            <path d="M70 10V90H225V273H48" fill="none" stroke="#79a5e3" stroke-width="3" stroke-dasharray="7 8"/>
            <circle cx="48" cy="273" r="6" fill="#4c85e7"/>
            <ellipse cx="130" cy="181" rx="106" ry="95" fill="#85a9d1" opacity=".35"/>
            <circle cx="130" cy="163" r="103" fill="#738ba8"/>
            <circle cx="130" cy="155" r="103" fill="url(#shell)" stroke="#fff" stroke-width="3"/>
            <path d="M35 154a95 95 0 0 1 190 0" fill="none" stroke="#becbdf" stroke-width="2"/>
            <circle cx="130" cy="123" r="32" fill="#9db1c5"/>
            <circle cx="130" cy="116" r="31" fill="url(#shell)" stroke="#fafcff" stroke-width="3"/>
            <rect x="118" y="194" rx="8" width="24" height="12" fill="#fff"/>
            <circle cx="130" cy="200" r="3" fill="#2a78fc"/></g>
          </svg></section>`;
      }
      return `<section id="${esc(b.id)}" class="lead"><img src="${esc(image)}" fetchpriority="high" alt="${esc(brand)} · ${esc(b.title)}"><div class="intro"><h1>${esc(b.title)}</h1><p>${esc(b.text)}</p><div class="links">${target ? link(target.id, "了解" + target.title + "　→") : ""}${target?.id !== "support" ? link("support", "联系我们") : ""}</div></div></section>`;
    }
    if (b.highlights?.length && fieldRows.length) {
      return `<section id="${esc(b.id)}" class="focus-model"><div><h2>${esc(b.title)}</h2><p>${esc(fieldRows[0].value)}　·　试机要点</p>
        <ul>${b.highlights.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
        <svg viewBox="0 0 360 216" aria-hidden="true">
          <rect x="8" y="8" width="344" height="200" rx="14" fill="#f9fcff" stroke="#b5cce8" stroke-width="4"/>
          <path d="M126 8v66m0 48v86M210 8v94h45m46 0h50" fill="none" stroke="#b5cce8" stroke-width="4"/>
          <path d="M28 22h75v48H28zM28 153h75v39H28zM239 26h94v34h-94z" fill="#deeafa"/>
          <path d="M47 93h103v-63h36v148h33v-54h25v54h32v-54h45v37" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="6 4" stroke-linejoin="round"/>
          <circle cx="47" cy="93" r="5" fill="var(--accent)"/>
          <g transform="translate(306 157) rotate(-24)"><circle cy="6" r="33" fill="#a2b7d2"/><circle r="33" fill="#e7f0fb" stroke="#7794be" stroke-width="2"/><circle cy="-11" r="10" fill="white" stroke="#a2b7d2" stroke-width="2"/><rect x="-6" y="13" width="12" height="4" rx="2" fill="var(--accent)"/></g>
        </svg></section>`;
    }
    if (b.format === "cards" && fieldRows.length) {
      inner =
        '<div class="cards">' +
        fieldRows
          .map((f, i) => {
            const image =
              t === 0 && /工业|制造|机械/.test(profile.industry)
                ? `<img src="${picture(0, cardImages[(i + (b.id === "projects" ? 3 : 0)) % 6])}" loading="lazy" alt="${esc(f.product || f.label)}">`
                : "";
            return `<article>${image}<h3>${esc(b.id === "projects" ? f.label : f.product || f.label)}</h3>${f.product === f.value ? "" : `<p>${esc(f.value)}</p>`}${f.tip ? `<p>${esc(f.tip)}</p>` : ""}${link(b.links?.[i], "查看" + (f.product || f.label) + "详情　→")}</article>`;
          })
          .join("") +
        "</div>";
    } else if (fieldRows.length > 1 || b.cat === 1 || b.cat === 6) {
      inner =
        "<table><tbody>" +
        fieldRows
          .map(
            (f) =>
              `<tr><th scope="row">${esc([f.product, f.label].filter(Boolean).join(" · "))}</th><td>${esc(f.value)}</td></tr>`,
          )
          .join("") +
        "</tbody></table>";
    } else inner = `<p>${esc(b.text)}</p>`;
    return `<section id="${esc(b.id)}"><h2>${esc(b.title)}</h2>${inner}</section>`;
  }
  const shortcuts = {fit:"适用判断",situations:"家庭场景",shortlist:"候选对比",versions:"套餐差异",compare:"对照要点",evidence:"试机重点",trial:"到店试机",test:"试机步骤",budget:"费用明细",questions:"常见追问",service:"服务条件",facts:"相关资料",scope:p.id==="about"?"主体责任":"费用范围",faq:"常见问题",prepare:"核对清单"};
  const anchors = p.blocks.filter(b=>b.format==="guide" && shortcuts[b.id.slice(6)]).slice(0,6)
    .map(b=>`<a href="#${esc(b.id)}">${shortcuts[b.id.slice(6)]}</a>`).join("");
  const jump = anchors ? `<div class="guide-nav">${anchors}</div>` : "";
  const base =
    p.id === "index"
      ? ""
      : `<div class="banner"><small>${link("index", "首页")}　/　${esc(p.channel)}</small><h1>${esc(p.title)}</h1></div>`;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.title)} · ${esc(brand)}</title><meta name="description" content="${esc(
    p.blocks
      .map((b) => b.text)
      .join(" ")
      .slice(0, 155),
  )}"><style>${websiteStyle(t)}${guideStyle}
:focus-visible{outline:3px solid #2563eb;outline-offset:4px}main{overflow-wrap:anywhere}main section{scroll-margin-top:80px} @media(max-width:700px){main table{table-layout:fixed;width:100%}main img,main svg{max-width:100%}}</style></head><body><header><a class="logo" href="index.html"><i></i>${esc(brand)}</a><nav>${nav}</nav></header><main>${base}${p.id === "index" ? "" : jump}${p.blocks.map((b,i)=>renderSection(b) + (p.id==="index" && !i ? jump : "")).join("")}</main><footer><span>${esc(profile.company)}</span>${link("index", "返回首页 ↑")}</footer></body></html>`;
}

const tool = (action, icon, label, cls = "") =>
  btn(action, (icon ? ic(icon) : "") + label, cls);
const tags = ["待确认", "已采纳", "已拒绝"];
const stateNames = ["pending", "accepted", "rejected"];
const reason = (b) =>
  b.reason || reasons[b.cat] || "补充与访客需求有关的内容。";
const displayed = () =>
  v.grExample ? byId(coursePages, v.grCourse) || coursePages[0] : current();
const toText = (s, length = 90) => {
  const text = String(s || "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > length ? text.slice(0, length) + "…" : text;
};
function tree(pages, p) {
  const groups = unique(pages.map((x) => x.channel || x.id));
  const entries = groups
    .map((channel) => {
      const group = pages.filter((x) => (x.channel || x.id) === channel);
      const link = (x) =>
        btn(
          "grPage:" + x.id,
          ic(["index", "course"].includes(x.id) ? "home" : "file") +
            `<span>${esc(x.title)}</span>`,
          "gr-leaf",
          `title="${esc(x.title)}" aria-label="${esc(x.title)}" ${x === p ? 'aria-current="page"' : ""}`,
        );
      if (group.length === 1) return link(group[0]);
      const main = group.find((x) => x.title === channel);
      const items = group.filter((x) => x !== main);
      const open = !v.grClosed?.includes(channel);
      return `<div class="gr-group"><div>${main ? link(main) : `<b>${esc(channel)}</b>`}
      ${btn(
        "grGroup:" + groups.indexOf(channel),
        ic("chevron-down"),
        "gr-fold",
        `aria-expanded="${open}" aria-label="展开或收起${esc(channel)}"`,
      )}</div>
      <div class="gr-children" ${open ? "" : "hidden"}>${items.map(link).join("")}</div></div>`;
    })
    .join("");
  return `<aside class="gr-tree" aria-label="全站页面">
    <div class="gr-tree-head"><b>全站页面</b><small>${pages.length} 页</small></div>
    <div class="gr-pages">${entries}</div>
    ${btn("grCollapse", ic("chevron-right"), "gr-handle")}
  </aside>`;
}
const frame = (label, html, old = false, extra = "") => {
  const side = old ? "原版" : "新版";
  const content =
    html == null
      ? extra
      : `<iframe title="${old ? "优化前官网" : "重构后的官网"}" class="${old ? "gr-original" : "gr-preview"}" srcdoc="${esc(html)}"></iframe>`;
  const preview = html != null || extra.startsWith("<iframe");
  return `<div class="gr-frame ${old ? "gr-before" : "gr-after"}">
    <div class="gr-label"><b>${side}</b><span title="${esc(label)}">${esc(label)}</span>${preview ? zoomTools(side) : ""}</div>
    ${preview ? `<div class="gr-viewport"><div class="gr-stage">${content}</div></div>` : content}
  </div>`;
};
// Both the overview and the comparison workspace use the same original source.
export function originalSource(g, p) {
  const c = g.original;
  if (c?.external) return {label:"原站文字摘录",text:c.external};
  const older=c?.geoFiles?.[p.id+".html"];
  if(older) return {label:p.title,html:older};
  if (!c?.data || (g.isNew && !g.chainExample) || c.geoFiles)
    return {label:"暂无对应原页",text:"没有可对照的原页，可切换到「只看新版」。"};
  const label=g.chainExample?"建站模板示例":p.id==="index"?"首页":"原站参考";
  return c.native?{label,src:templatePath(c.t)}:{label,html:originalPage(copy(c))};
}
function originalFrame(g,p){
  if (v.grExample) return frame(p.title, courseHTML(p, true), true);
  const {label,html,src,text}=originalSource(g,p);
  if(src) return frame(label,null,true,`<iframe class="gr-original" title="优化前官网" src="${esc(src)}"></iframe>`);
  if(text) return frame(label,null,true,`<div class="${g.original?.external?"gr-excerpt":"gr-empty"}">${esc(text)}</div>`);
  return frame(label,html,true);
}
function actions(g) {
  if (!g) return "";
  const changes = pendingUpdates(g).length;
  return `${tool("grTemplates", "layout", "切换模板", "quiet")}
    ${tool("grUpdate", "refresh", changes ? "可更新 " + changes + " 页" : "更新方案", "quiet")}
    ${btn("gzApply", "应用方案" + ic("chevron-down"), "primary")}`;
}
export function rebuildView() {
  const g = v.grExample ? null : geo(),
    p = displayed();
  if (!p) return "<p>请先确认目标问题和可公开的语料。</p>";
  if (g) {
    v.grPage = p.id;
    v.grBlock = byId(p.blocks, v.grBlock)?.id || p.blocks[0].id;
  }
  const compare = !v.grSingle;
  const html = g
    ? preparedSite(g).files[p.id + ".html"].replace(
        "<head>",
        '<head><meta http-equiv="Content-Security-Policy" content="script-src \'none\'">',
      )
    : courseHTML(p, false);
  const modes = ["原版对比新版", "只看新版"]
    .map((text, i) =>
      btn(
        "grMode:" + i,
        text,
        !!i === !!v.grSingle ? "gr-current" : "",
        `aria-pressed="${!!i === !!v.grSingle}"`,
      ),
    )
    .join("");
  return `<div class="gr-root">
    ${tree(g?.pages || coursePages, p)}
    <div class="gr-work">
      <div class="gr-heading">
        <div class="gr-tabs">${modes}</div>
        ${btn("grNotes", ic("doc-list") + "改动说明", "gr-notes-button", 'aria-expanded="false" aria-controls="grNotes"')}
        <div class="gr-tools">
          <div class="gr-devices" role="group" aria-label="预览设备">
          ${["PC端", "移动端"].map((label, i) => btn("grDevice:" + i, ic(i ? "phone" : "site-window") + label, "", `aria-pressed="${!!i === !!v.grMobile}"`)).join("")}
          </div>
          ${actions(g)}
        </div>
      </div>
      <div class="gr-panels"><div class="gr-browsers ${compare ? "gr-split" : ""} ${v.grMobile ? "gr-mobile" : ""}">
        ${compare ? originalFrame(g, p) : ""}
        ${frame(p.title, html)}
      </div>
      <aside id="grNotes" class="gr-notes" hidden aria-label="本页改动说明">
        <div class="gr-row"><b>改动说明</b>${btn("grNotes", ic("close"), "quiet", 'aria-label="关闭改动说明"')}</div>
        <div class="gr-notes-body"></div>
      </aside></div>
    </div>
  </div>`;
}
// Only compare matching sections. A reference homepage or excerpt is not
// evidence that another page or its blocks were removed.
function previousBlocks(g, p) {
  const doc = $(".gr-original")?.contentDocument;
  const saved = g.original?.geoFiles?.[p.id + ".html"];
  if (
    saved ||
    (p.id === "index" &&
      !g.original?.native &&
      !g.original?.external &&
      (!g.isNew || g.chainExample))
  ) {
    const before = saved
      ? new DOMParser().parseFromString(saved, "text/html")
      : doc?.querySelector(".unit")
        ? doc
        : g.original?.data
          ? new DOMParser().parseFromString(
              originalPage(copy(g.original)),
              "text/html",
            )
          : null;
    const nodes =
      before?.querySelectorAll("main > section[id], .unit[id]") || [];
    return Array.from(nodes, (node) => ({
      id: node.id,
      title: node.querySelector("h1,h2,h3")?.textContent || node.id,
      text: node.querySelector("p")?.textContent || node.textContent,
    }));
  }
  const data = g.original?.data;
  if (
    !data ||
    (g.isNew && !g.chainExample) ||
    g.original?.external ||
    g.original?.geoFiles
  )
    return [];
  const product = data.products?.find((x) => x.name === p.title);
  const text = product
    ? [product.body, product.params].filter(Boolean).join(" ")
    : {
        about: data.desc,
        support: [data.phone, data.address].filter(Boolean).join(" "),
        products: data.products?.map((x) => x.name).join("、"),
        cases: data.cases?.map((x) => x.name).join("、"),
      }[p.id];
  return text ? [{ id: product ? "group-1" : p.id, title: p.title, text }] : [];
}
function annotations(p) {
  const sample = v.grExample,
    g = sample ? null : geo();
  const before = sample ? p.before : previousBlocks(g, p);
  const mapping = {
    hero: "home",
    catalog: "products",
    projects: "cases",
    "group-0": "about",
    contact: "support",
  };
  const used = new Set();
  const notes = p.blocks.map((b) => {
    const prior =
      before.find((o) => o.id === (sample ? b.from : b.id)) ||
      (!sample &&
        before.find((o) => o.id === mapping[b.id] || o.title === b.title));
    if (prior) used.add(prior.id);
    const kind = prior
      ? "修改"
      : !before.length && !sample && !g.isNew
        ? "方案"
        : "新增";
    if (sample)
      return { kind, prior, b, label: b.label, why: b.why, source: b.source };
    const qs = g.questions.filter((q) =>
      (b.promptIds || b.qids).includes(q.id),
    );
    const fs = g.facts.filter((f) => b.fids.includes(f.id));
    const gaps = g.facts.filter(
      (f) => !usable(f) && qs.some((q) => related(q, f)),
    );
    const format = b.highlights ? "试机要点和户型示意图" : b.format === "guide" ? layouts[b.layout] :
      b.format === "checklist"
        ? "逐项勾选的清单"
        : b.format === "hero"
          ? "首屏标题、摘要与入口"
          : b.format === "cards"
            ? "可浏览的卡片"
            : b.fields?.length > 1 || [1, 6].includes(b.cat)
              ? "字段对照表"
              : "正文段落";
    const intent = qs.length
      ? "对应访客的提问“" + toText(qs[0].text, 48) + "”。"
      : "";
    const unchanged =
      prior && prior.title === b.title && prior.text?.trim() === b.text?.trim();
    return {
      kind: unchanged ? "保留" : kind,
      prior,
      b,
      label: b.title,
      qs,
      fs,
      gaps,
      why: `${b.manual ? "已手动调整。" : ""}${intent}用${format}呈现${unique((b.fields || []).map((x) => x.label)).join("、") || b.title}。${reason(b)}`,
    };
  });
  for (const [i, o] of before.entries()) {
    if (used.has(o.id)) continue;
    const moved = g?.pages.find(
      (x) =>
        x !== p &&
        (x.id === o.id || (x.id === "support" && o.id === "contact")),
    );
    const why =
      sample && o.id === "info"
        ? "取消独立的课程信息表。班额、课时与费用移到首屏，具体条件分到测评、课表和费用明细，减少重复查找。"
        : moved
          ? "本页去掉独立板块，相关信息改由「" +
            moved.title +
            "」承接，避免多处重复维护。"
          : "新版未保留这个独立板块。当前方案按目标问题和可公开资料组织，请在采纳前核对是否需要补回。";
    notes.splice(Math.min(i, notes.length), 0, {
      kind: "删除",
      prior: o,
      label: o.title,
      why,
    });
  }
  return notes;
}
function references(n) {
  if (n.source) return `<small>示例依据 · ${esc(n.source)}</small>`;
  const groups = [
    ["关联问题", n.qs, (q) => btn("gQuestion:" + q.id, esc(q.text), "link")],
    [
      "语料来源",
      n.fs,
      (f) =>
        btn(
          "gLocateFact:" + f.id,
          esc(
            f.title +
              " · " +
              (f.source || "来源未填") +
              (usable(f) ? "" : " · 暂不可公开"),
          ),
          "link",
        ),
    ],
    [
      "待补充或核实",
      n.gaps,
      (f) => btn("gLocateFact:" + f.id, esc(f.title), "link"),
    ],
  ];
  return groups
    .map(([label, rows, render]) =>
      rows?.length
        ? `<details><summary>${label} · ${rows.length}</summary>${rows.map(render).join("")}</details>`
        : "",
    )
    .join("");
}
function fillNotes() {
  const panel = $(".gr-notes-body"),
    p = displayed();
  const notes = annotations(p);
  const reviews = v.grExample ? [] : geo().reviews;
  const own = reviews.filter((r) => r.pageId === p.id);
  const others = reviews.filter((r) => r.pageId !== p.id);
  const pending = reviews.filter((r) => r.state === "pending").length;
  panel.innerHTML = `<h3>${esc(p.title)}</h3><small>${v.grExample ? "原版 " + p.before.length + " 个板块 · " : ""}新版 ${p.blocks.length} 个板块</small>
    ${own
      .filter((r) => !r.blockId || !p.blocks.some((b) => b.id === r.blockId))
      .map(reviewControls)
      .join("")}
    ${notes
      .map(
        (
          n,
          i,
        ) => `<article data-target="${esc(n.b?.id)}" data-prior="${esc(n.prior?.id)}">
      ${btn("grLocate:" + i, `<em data-kind="${n.kind}">${n.kind}</em><b>${esc(n.label)}</b>${ic("search-chart")}`, "gr-locate", 'title="定位到对应板块"')}
      ${n.prior ? `<small>原版 · ${esc(toText(n.prior.title + (n.prior.text ? "　" + n.prior.text : "")))}</small>` : ""}
      ${n.b ? `<small>新版 · ${esc(toText(v.grExample ? n.b.title : n.b.text))}</small>` : ""}
      <p>${esc(n.why)}</p>${references(n)}
      ${
        n.b
          ? own
              .filter((r) => r.blockId === n.b.id)
              .map(reviewControls)
              .join("")
          : ""
      }
      ${n.b && !v.grExample ? btn("grEdit:" + n.b.id, "编辑板块", "link mini") : ""}
    </article>`,
      )
      .join("")}
    ${others.length ? `<details class="gr-other"><summary>其他页面的改动 · ${others.length}</summary>${others.map(reviewControls).join("")}</details>` : ""}
    ${pending ? btn("grAcceptAll", "全部采纳（" + pending + "）", "primary mini") : ""}`;
  const selected = [...panel.querySelectorAll("article")].find(
    (x) => x.dataset.target === v.grBlock,
  );
  if (selected && v.grFocus)
    panel.scrollTop = selected.offsetTop - panel.offsetTop;
}
function showNotes(open) {
  const panel = $("#grNotes");
  if (!panel) return;
  v.grNotes = open;
  rail();
  $(".gr-handle").hidden = open;
  panel.hidden = !open;
  $(".gr-notes-button").ariaExpanded = String(open);
  if (open) fillNotes();
  else {
    locate(".gr-original");
    locate(".gr-preview");
  }
}
function locate(selector, id) {
  const doc = $(selector)?.contentDocument;
  if (!doc) return;
  doc
    .querySelectorAll(".gr-highlight")
    .forEach((el) => el.classList.remove("gr-highlight"));
  if (!id) return;
  const section = doc.getElementById(id);
  if (!section) return;
  section.classList.add("gr-highlight");
  section.scrollIntoView({ block: "start" });
}
A.grLocate = (i) => {
  const entry = $(".gr-notes-body").querySelectorAll("article")[i];
  if (!entry) return;
  const { target, prior } = entry.dataset;
  for (const x of entry.parentNode.querySelectorAll("article"))
    x.classList.toggle("selected", x === entry);
  if (target && !v.grExample) v.grBlock = target;
  if (!target && prior && v.grSingle) {
    A.grMode(0);
    const original = $(".gr-original");
    original?.addEventListener("load", () => locate(".gr-original", prior), {
      once: true,
    });
  }
  if (matchMedia("(max-width: 640px)").matches) showNotes(false);
  locate(".gr-original", prior);
  locate(".gr-preview", target);
};
A.grNotes = () => showNotes(!v.grNotes);
const narrow = matchMedia("(max-width: 780px)");
function rail() {
  const collapsed =
    v.grNotes ||
    (narrow.matches ? (v.grSmallCollapsed ?? true) : (v.grCollapsed ?? false));
  const tree = $(".gr-tree"),
    b = $(".gr-handle");
  tree.classList.toggle("collapsed", collapsed);
  b.ariaExpanded = String(!collapsed);
  b.title = collapsed ? "展开全站页面" : "收起全站页面";
  b.ariaLabel = b.title;
  $(".gr-pages").inert = collapsed;
}
export function mountRebuild() {
  if (!$(".gr-root")) return;
  rail();
  const active = $(".gr-pages [aria-current]");
  if (active) active.scrollIntoView({ block: "nearest" });
  if (v.grNotes) showNotes(true);
  const clear = mountPreviews($(".gr-root"), v);
  narrow.addEventListener("change", rail);
  ui.geoCleanup = () => {
    narrow.removeEventListener("change", rail);
    clear();
  };
}
A.grCollapse = () => {
  v[narrow.matches ? "grSmallCollapsed" : "grCollapsed"] =
    !$(".gr-tree").classList.contains("collapsed");
  rail();
};
A.grGroup = (i) => {
  const b = $(`[data-act="grGroup:${i}"]`);
  const name = unique(geo().pages.map((x) => x.channel || x.id))[i];
  const open = b.ariaExpanded === "true";
  b.ariaExpanded = String(!open);
  b.parentNode.nextElementSibling.hidden = open;
  v.grClosed = open
    ? [...(v.grClosed || []), name]
    : v.grClosed.filter((x) => x !== name);
};
A.grExitExample = () => A.go("geo");
function rememberScroll() {
  v.grScroll = $(".gr-preview")?.contentWindow?.scrollY || 0;
  v.grBeforeScroll = $(".gr-original")?.contentWindow?.scrollY || 0;
}
A.gLocatePage = (pageId, blockId) => {
  v.grRunning = false;
  v.grPage = pageId;
  v.grBlock = v.grFocus = blockId;
  v.grNotes = !!blockId;
  v.grScroll = v.grBeforeScroll = 0;
  v.grSingle = false;
  go(3);
};
A.grPage = (id) => {
  if (v.grExample) v.grCourse = id;
  else {
    v.grPage = id;
    v.grBlock = v.grFocus = undefined;
    v.grClosed = v.grClosed?.filter((name) => name !== current().channel);
  }
  v.grScroll = v.grBeforeScroll = 0;
  if (narrow.matches) v.grSmallCollapsed = true;
  ui.render();
};
A.grMode = (i) => {
  rememberScroll();
  v.grSingle = !!+i;
  ui.render();
};
A.grDevice = (mode) => {
  if (v.grMobile === !!+mode) return;
  rememberScroll();
  v.grMobile = !!+mode;
  ui.render();
};
function escapePreview(e) {
  if (e.key !== "Escape" || !$(".gr-root") || $("#modal").open) return;
  if ($(".gr-expanded")) $(".gr-root").dispatchEvent(new Event("gr-exit"));
  else if (v.grNotes) showNotes(false);
}
document.addEventListener("keydown", escapePreview);
document.addEventListener(
  "load",
  (e) => {
    const frame = e.target;
    if (
      !frame.matches?.("iframe.gr-preview,iframe.gr-original") ||
      !frame.isConnected
    )
      return;
    const d = frame.contentDocument,
      w = frame.contentWindow;
    if (!d?.body || !w) return;
    const original = frame.matches(".gr-original"),
      p = displayed();
    if (!p) return;
    d.addEventListener("keydown", escapePreview);
    const style = d.createElement("style");
    style.textContent =
      ".gr-highlight{outline:3px solid #367bff;outline-offset:-3px}body{scrollbar-width:thin}";
    d.head.append(style);
    if (original && !v.grExample) {
      const old = geo().original;
      if (old.native && !old.geoFiles) decorate(w, contentModel(copy(old)));
      if (!old.native && !old.geoFiles) {
        const key = p.id.startsWith("product-")
          ? "products-" +
            Math.max(
              0,
              geo().profile.products.findIndex((x) => x.name === p.title),
            )
          : { support: "contact", index: "home" }[p.id] || p.id;
        if (d.getElementById(key)) w.openSection?.(key);
      }
      d.addEventListener("submit", (event) => event.preventDefault(), true);
    }
    if (v.grExample) bindCourse(d);
    d.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (link) {
        const href = link.getAttribute("href") || "";
        event.preventDefault();
        // In srcdoc the browser otherwise resolves #id against the workspace URL.
        if (href.startsWith("#")) {
          d.getElementById(href.slice(1))?.scrollIntoView({ block: "start" });
          return;
        }
        const id = href.replace(/\.html$/, "");
        if (byId(v.grExample ? coursePages : geo().pages, id)) A.grPage(id);
        return;
      }
      if (!v.grNotes || event.target.closest("button,summary,input,label")) return;
      const part = event.target.closest("section[id],.unit[id]");
      if (!part) return;
      const entries = [...document.querySelectorAll(".gr-notes-body article")];
      const i = entries.findIndex(
        (x) => x.dataset[original ? "prior" : "target"] === part.id,
      );
      if (i >= 0) {
        A.grLocate(i);
        entries[i].scrollIntoView({ block: "nearest" });
      }
    });
    if (!original && v.grFocus && !v.grExample) {
      locate(".gr-preview", v.grFocus);
      v.grFocus = undefined;
    } else w.scrollTo(0, (original ? v.grBeforeScroll : v.grScroll) || 0);
  },
  true,
);

// A review item represents one independent edit to a section or whole page.
const summaryOf = (x) =>
  x
    ? (x.blocks || [x])
        .map((b) => [b.title, b.text].filter(Boolean).join(" · "))
        .join("\n")
    : "无";
const reviewReason = (r) => {
  const block = r.after?.blocks?.[0] || r.after;
  return block ? reason(block) : "已无可公开的相关信息，建议移出当前方案。";
};
function reviewControls(r) {
  const mode = r.before ? (r.after ? "修改" : "移除") : "新增";
  return `<div class="gr-review">
    <details><summary>${mode}${r.blockId ? "板块" : "页面"} · ${esc(r.title)}</summary>
      <p>${esc(reviewReason(r))}</p>
      <small>原内容</small><p>${esc(summaryOf(r.before))}</p>
      <small>建议方案</small><p>${esc(summaryOf(r.after))}</p>
    </details>
    <div class="gr-row"><small>${tags[stateNames.indexOf(r.state)]}</small>
    ${
      r.state === "pending"
        ? btn("grDecide:" + r.id + ":rejected", "拒绝", "mini") +
          btn("grDecide:" + r.id + ":accepted", "采纳", "mini primary")
        : btn("grDecide:" + r.id + ":pending", "重新选择", "mini")
    }</div>
  </div>`;
}
A.grReview = () => showNotes(true);
A.grDecide = (id, status) => {
  const g = geo(),
    r = byId(g.reviews, id);
  if (!r) return;
  checkpoint(g);
  r.state = status;
  const content = copy(status === "rejected" ? r.before : r.after);
  const items = r.blockId ? byId(g.pages, r.pageId)?.blocks : g.pages;
  if (items) {
    const index = items.findIndex((x) => x.id === (r.blockId || r.pageId));
    if (index !== -1) items.splice(index, 1);
    if (content) items.splice(Math.min(items.length, r.index), 0, content);
  }
  commit(
    (status === "rejected"
      ? "拒绝"
      : status === "accepted"
        ? "采纳"
        : "重新查看") +
      "改动 · " +
      r.title,
  );
};
A.grAcceptAll = () => {
  const g = geo(),
    count = g.reviews.filter((r) => r.state === "pending").length;
  if (!count) return toast("暂无待确认改动");
  close();
  checkpoint(g);
  acceptChanges(g);
  commit("采纳 " + count + " 项官网改动");
  toast("已采纳，尚未发布");
};
A.grTemplates = () => {
  const g = geo();
  modal(
    "选择官网模板",
    `<p>保留重构后的内容，套用模板的配色、主图和版式。请在发布前核对示例配图。</p>
    <div class="gr-templates">${templates
      .map(([src, , name], i) =>
        btn(
          "grChoose:" + i,
          `<img src="${asset + src}" alt=""><span>${esc(name)} ${g.t === i ? ic("check-circle") : ""}</span>`,
          i === g.t ? "gr-current" : "",
        ),
      )
      .join("")}</div>`,
    "gr-dialog gr-wide",
  );
};
A.grChoose = (id) => {
  const g = geo();
  close();
  if (g.t === Number(id)) return;
  checkpoint(g);
  g.t = Number(id);
  commit("切换视觉模板 · " + templates[g.t][2]);
};
A.grUndo = () => {
  const g = geo();
  if (!g.grUndo) return;
  Object.assign(g, g.grUndo);
  delete g.grUndo;
  commit("撤回上次重构修改");
};
A.grUpdate = () => {
  const g = geo(),
    changes = pendingUpdates(g),
    future = plan(g);
  const options = unique([
    ...changes,
    ...g.pages.map((p) => p.id),
    ...future.map((p) => p.id),
  ]);
  modal(
    "更新官网方案",
    `<p>${changes.length ? "有 " + changes.length + " 个页面的内容或版式可更新。" : "暂无需要同步的资料变化。可按当前内容重新生成。"}请选择需要更新的页面，生成后可逐项查看差异。</p>
    <form id="grUpdate">
      <div class="gr-list">${options
        .map((id) => {
          const page =
            byId(future, id) || byId(g.pages, id) || byId(g.grBase, id);
          return `<label class="gr-update"><input type="checkbox" name="pageIds" value="${esc(id)}" ${changes.length ? (changes.includes(id) ? "checked" : "") : current().id === id ? "checked" : ""}>
          <span>${esc(page.title)}</span><small>${!byId(future, id) ? "移除" : !byId(g.pages, id) ? "新增" : changes.includes(id) ? "可更新" : ""}</small></label>`;
        })
        .join("")}</div>
      <label class="gr-update"><input type="checkbox" name="grOverwrite">重新生成所选页，覆盖手动调整的板块</label>
      <p>默认仅更新受影响的板块。勾选全部页面并重新生成可替换全站方案。上线版本不会改变。</p>
      ${footer("生成更新预览", btn("grCheckAll", "全选"))}
    </form>`,
    "gr-dialog",
  );
};
A.grCheckAll = () =>
  $("#grUpdate")
    .querySelectorAll("[name=pageIds]")
    .forEach((n) => (n.checked = true));
forms.grUpdate = (_, form) => {
  const g = geo(),
    data = new FormData(form),
    ids = data.getAll("pageIds");
  if (!ids.length) return toast("请选择至少一个页面");
  close();
  refreshPages(g, ids, data.has("grOverwrite"));
  v.grRunning = false;
  v.grPage = ids.find((id) => byId(g.pages, id)) || g.pages[0].id;
  v.grBlock = undefined;
  v.grScroll = 0;
  if (v.step !== 3) go(3);
  commit("刷新 " + ids.length + " 个页面的重构方案");
  toast("已生成预览，尚未发布");
};
A.grEdit = (id = v.grBlock, titleOverride = "") => {
  const p = current(),
    b = byId(p.blocks, id) || p.blocks[0];
  v.grBlock = b.id;
  const rows =
    b.format !== "hero" && b.fields.length
      ? b.fields
      : [{ label: "正文", value: b.text }];
  modal(
    "编辑板块",
    `<p>${esc(p.title)}　/　${esc(b.title)}</p><form id="grEdit">
    ${field("grTitle", "板块标题", titleOverride || b.title, "text", "required maxlength=100")}
    ${rows.map((f, i) => field("grValue" + i, esc([f.product, f.label].filter(Boolean).join(" · ")), f.value, "area", "required")).join("")}
    <p>仅修改当前页面。请确认内容可以公开，修改不会回写原始语料。</p>
    ${footer("预览修改")}
  </form>`,
    "gr-dialog",
  );
};
forms.grEdit = (data) => {
  const g = geo(),
    p = current(),
    b = byId(p.blocks, v.grBlock);
  if (!b) return;
  if (Object.values(data).some((x) => !x.trim()))
    return toast("请输入完整内容");
  const after = copy(b);
  after.title = data.grTitle.trim();
  if (after.format === "hero" || !after.fields.length)
    after.text = data.grValue0.trim();
  else {
    after.fields.forEach((f, i) => (f.value = data["grValue" + i].trim()));
    after.text = after.fields.map((f) => f.value).join("\n");
  }
  if (after.text === b.text && after.title === b.title) return close();
  after.manual = true;
  close();
  checkpoint(g);
  const pageReview = g.reviews.find((r) => r.pageId === p.id && !r.blockId);
  if (pageReview) {
    if (pageReview.state !== "pending") pageReview.before = copy(p);
    pageReview.after = copy(p);
  }
  const prev = g.reviews.find((r) => r.pageId === p.id && r.blockId === b.id);
  const index = p.blocks.indexOf(b);
  if (pageReview) {
    pageReview.after.blocks[index] = copy(after);
    pageReview.state = "pending";
  } else if (prev) {
    if (prev.state !== "pending") prev.before = copy(b);
    prev.after = copy(after);
    prev.state = "pending";
    prev.title = after.title;
  } else g.reviews.push(change(p.id, b, after, b.id, index));
  p.blocks[index] = after;
  v.grFocus = b.id;
  commit("编辑板块 · " + after.title);
  toast("预览已更新，可在改动说明中确认");
};
