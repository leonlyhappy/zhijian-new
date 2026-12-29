import { zipSite } from "./geo-delivery.js";
import {
  industrialAssets,
  industrialPages,
  industrialStyle,
  isIndustrial,
} from "./industrial.js";
import { decorate } from "./content.js";
import { navigateSite } from "./navigation.js";
import { esc, clean, asset, templates, download } from "./core.js";
export function pageCount(c) {
  if (c.geoFiles) return Object.keys(c.geoFiles).filter(k=>k.endsWith(".html")).length;
  if (c.native) return [7, 7, 7, 7, 10, 6, 7, 6, 8, 7, 7, 9][c.t];
  if (c.t < 4) return 1;
  const keys = [
    "home",
    "about",
    "contact",
    ...["products", "cases", "news", "awards"].filter((key) =>
      c.data[key].some((row) => row.status !== "草稿"),
    ),
  ];
  return Math.max(1, keys.filter((key) => !c.hidden.includes(key)).length);
}
const brands = [
  "智川工业",
  "商务服务",
  "清禾生活",
  "染序",
  "澄岚酒店",
  "澄序研习社",
  "知野学园",
  "木序家居",
  "路笺租车",
  "松息瑜伽",
  "岩上茶事",
  "雾岭山居",
];
export function contentModel(c) {
  const k = c.data;
  return {
    native: c.native,
    changes: (c.changes ??= {}),
    ...(c.native
      ? {
          brand: k.short || k.company,
          sample: brands[c.t],
          desc: k.desc,
          headline: c.title,
          hero: c.hero,
          logo: k.logo,
          phone: k.phone,
          email: k.email,
          contact: [k.phone, k.address, k.email].filter(Boolean).join(" · "),
          news: k.news
            .filter((n) => n.status !== "草稿")
            .map((n) => ({ ...n, body: clean(n.body) })),
          products: k.products,
          cases: k.cases,
        }
      : {}),
  };
}
export const templatePath = (t) => asset + "templates/" + t + "/index.html";
function siteScript(c) {
  return `<script>window.siteDecorations=(${decorate.toString()})(window,${JSON.stringify(contentModel(c)).replaceAll("<", "\\u003c")})</script>`;
}
const media = ["industry-manufacturing", "workspace", "hero-home", "workflow"];
export function page(c, edit = false, embedded = {}) {
  if (c.geoFiles) return c.geoFiles["index.html"];
  if (c.native)
    return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.name)}</title><iframe title="官网" style="position:fixed;inset:0;width:100%;height:100%;border:0" src="${templatePath(c.t)}"></iframe></html>`;
  const k = c.data,
    t = c.t,
    theme = templates[t],
    color = theme[4],
    img = asset + media[t % 4] + ".jpg",
    hero = c.hero || embedded[img] || img;
  const text = (key, str) =>
    `<span data-text="${key}">${esc(c.copy?.[key] ?? str)}</span>`;
  const block = (key, s) =>
    c.hidden.includes(key) ? "" : `<div class="unit" id="${key}">${s}</div>`;
  const standard = t === 0,
    huichuan = isIndustrial(c);
  const intro = huichuan
    ? "汇川技术面向设备制造商与工业用户，提供变频器、伺服系统、PLC、HMI、CNC及工业机器人等产品，覆盖工业自动化与数字化、新能源汽车动力系统、智能机器人和数字能源，帮助客户解决电机调速、运动控制和设备协同等关键问题。"
    : c.subtitle.slice(0, 110);
  const chips = huichuan
    ? ["变频器", "伺服系统", "运动控制器", "数字化"]
    : k.products.slice(0, 4).map((x) => x.name);
  const about = block(
    "about",
    `<section><h2>${text("about", huichuan ? "关于汇川技术" : "关于我们")}</h2><p>${text("description", k.desc)}</p>${k.photos.map((src) => `<img src="${esc(src)}">`).join("")}</section>`,
  );
  const faq = standard
    ? block(
        "faq",
        `<section><h2>${text("faq", "常见问题")}</h2>${[
          [
            "如何选择合适的产品？",
            k.products.map((x) => x.name).join("、") || k.desc,
          ],
          ["如何联系技术人员？", k.phone + " " + k.email],
        ]
          .map(
            ([question, answer], i) =>
              `<details><summary>${text("question" + i, question)}</summary><p>${text("answer" + i, answer)}</p></details>`,
          )
          .join("")}</section>`,
      )
    : "";
  const sections = [
    ["products", standard ? "产品服务" : "产品中心"],
    ["cases", "行业案例"],
    ["news", "新闻资讯"],
    ["awards", "荣誉资质"],
  ].filter(
    ([key]) =>
      (standard && key === "news") || k[key].some((x) => x.status !== "草稿"),
  );
  const menu = [
    ["home", "首页"],
    ...sections.filter(([key]) => !standard || key !== "awards"),
    ...(standard ? [["faq", "常见问题"]] : []),
    ["about", "关于我们"],
    ["contact", "联系我们"],
  ].filter(([key]) => !c.hidden.includes(key));
  const light = [0, 1, 6, 8].includes(t) || !menu.some(([id]) => id === "home"),
    center = [4, 7, 9, 10, 11].includes(t);
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.name)}</title><style>
 *{box-sizing:border-box}body{margin:0;color:#142234;font:16px/1.8 system-ui,sans-serif;--brand:${color};overflow-wrap:anywhere}header,nav,.links{display:flex;gap:24px;align-items:center;justify-content:space-between}header{padding:18px 6%;background:${light ? "white" : "#0003"};color:${light ? "#132037" : "white"};position:${light ? "relative" : "absolute"};width:100%;z-index:4}header b{max-width:75%;line-height:1.4}header img{max-height:38px;max-width:100px;vertical-align:middle;margin-right:10px}a{text-decoration:none;color:inherit}nav a{font-size:14px}.unit{position:relative}section{padding:64px 8%}#home section{background:${light ? "linear-gradient(90deg,#f5faff 5%,#f5faffee 35%,#ffffff22)" : "linear-gradient(120deg,#10141799,#15181965)"} center/cover,url("${esc(hero)}") center/cover;min-height:77vh;display:flex;flex-direction:column;justify-content:center;padding-top:${light ? 80 : 138}px;color:${light ? "#101b33" : "white"};text-align:${center ? "center" : "left"}}
 .lead{max-width:${center ? 800 : 630}px;margin:${center ? "auto" : "0"}}h1{font-size:clamp(42px,5vw,76px);line-height:1.2;letter-spacing:-.035em;margin:24px 0}h2{font-size:32px;line-height:1.3}p{white-space:pre-line;opacity:.86}small{letter-spacing:3px}.links{justify-content:${center ? "center" : "start"};gap:14px;flex-wrap:wrap;margin-top:32px}.cta,button{padding:12px 26px;border:1px solid transparent;background:var(--brand);color:white;font:inherit;cursor:pointer;border-radius:${[0, 3, 7, 10].includes(t) ? 0 : 7}px}.cta:first-child{background:${light ? "var(--brand)" : "white"};color:${light ? "white" : "#222"}}.cta+.cta{background:transparent;color:inherit;border-color:currentColor}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:20px}article{padding:22px;border:1px solid #8883;border-radius:10px;background:white;color:#253047}article img,section img{max-width:100%;max-height:340px;object-fit:cover}article summary{cursor:pointer;font-weight:bold}#contact{background:#142232;color:white}form{display:grid;gap:10px;max-width:530px}input,textarea{padding:14px;border:0;border-radius:4px;font:inherit;min-width:0}.unit:nth-child(odd):not(#contact){background:#f5f8fa}.erase{position:absolute;right:10px;top:12px;display:none;background:#13203a;color:#ffd2d2;font-size:12px;padding:4px 10px;z-index:6}#home .erase{top:92px}.unit:hover .erase,.unit:focus-within .erase{display:block}[contenteditable]:hover,[contenteditable]:focus{outline:2px dashed #399aff}.menu{display:none}
 @media(max-width:820px){nav{display:none}nav.show{display:grid;position:absolute;right:12px;top:95%;background:white;color:#182238;padding:20px;gap:14px;box-shadow:0 10px 30px #0002}.menu{display:block;padding:0;background:transparent;color:inherit;font-size:24px}header{font-size:13px}#home section{min-height:calc(100vh - ${light ? 80 : 0}px);padding:${light ? 65 : 120}px 7% 52px;${light ? "background-image:linear-gradient(90deg,#f5fafffa,#f5faff99),url(" + esc(hero) + ")" : ""}}.links a{width:100%;text-align:center}h1{font-size:clamp(38px,12vw,58px)}small{font-size:12px}section{padding:32px 7%}}
 .inner-page header{background:var(--brand);color:white;position:relative}.return-home{margin:28px 8% 0;background:transparent;color:var(--brand);padding:0}.inner-page .unit{min-height:72vh}.inner-page .unit>section{padding-top:32px}
 ${[3, 4, 7, 9, 10, 11].includes(t) ? 'body{font-family:Georgia,"Songti SC",serif}h1,h2{font-weight:500}article{border-radius:0;background:#fffcf7}#contact{background:var(--brand)}.unit:nth-child(odd):not(#contact){background:#f7f5ef}' : ""}
 ${[1, 5, 8].includes(t) ? "article{border-top:3px solid var(--brand)}h2{color:var(--brand)}.cta{border-radius:24px}" : ""}
 ${[2, 7, 11].includes(t) ? "@media(min-width:820px){#about section{display:grid;grid-template-columns:1fr 2fr;gap:30px}.cards article:nth-child(even){transform:translateY(20px)}}" : ""}
 ${
   standard
     ? `
 header{height:60px;padding:0 max(4%,(100% - 1120px)/2);font-size:16px;gap:12px}nav{gap:clamp(12px,1.7vw,24px)}nav a{white-space:nowrap;font-weight:500}nav a:hover{color:var(--brand)}nav .cta{padding:6px 18px;border-radius:9px}#home section{background:linear-gradient(110deg,#f8fbff,#d5e5ff);display:grid;grid-template-columns:43% 52.5%;align-items:center;justify-content:space-between;padding:44px max(4%,(100% - 1120px)/2);min-height:468px}#home .heroImage{width:100%;aspect-ratio:16/9;border-radius:24px;object-fit:cover}#home small{display:flex;align-items:center;gap:9px;color:var(--brand);font-size:14px;letter-spacing:0;font-weight:600}#home small:before{content:"";height:2px;width:24px;background:currentColor}h1{font-size:36px;line-height:1.33;margin:14px 0}#home p{line-height:1.7;color:#435671;opacity:1;margin:14px 0}.chips{display:flex;gap:8px;flex-wrap:wrap}.chips>span{background:#fff9;border:1px solid #ccdffb;border-radius:20px;color:#285593;padding:3px 12px;font-size:13px}.links{margin-top:24px;gap:12px}.links a{border-radius:10px;padding:9px 26px;font-size:15px;font-weight:600}.links .cta+.cta{background:white;color:var(--brand);border-color:#c7dcfa}#faq details{border-bottom:1px solid #d9e1ee;padding:15px 0}summary{cursor:pointer}footer{padding:24px 8%;background:#102037;color:white}section{padding:60px max(4%,(100% - 1120px)/2)}
 @media(max-width:1020px){nav{display:none}nav.show{display:grid;position:absolute;background:white;right:12px;top:60px;box-shadow:0 6px 20px #1232;padding:16px}.menu{display:block;background:transparent;color:inherit;font-size:22px;padding:0}#home section{grid-template-columns:minmax(0,1fr);padding:36px 4%;gap:32px}#home .lead{max-width:none}h1{font-size:27px;letter-spacing:0}.links a{width:100%;text-align:center}.chips>span{padding:3px 10px}.chips{gap:6px}h2{font-size:24px}}
 `
     : ""
 }
 .inner-page header{background:white;color:#17253a}header{position:sticky;top:0}nav a.current{color:var(--brand);box-shadow:0 3px var(--brand)}nav a.current:not(.cta){padding:15px 6px} .inner-page .unit>section{min-height:65vh} .return-home{margin:24px 6% 0} .unit[hidden]{display:none!important}.menu{border:0}
 ${huichuan ? industrialStyle : ""}
 </style></head><body><header><a href="#home" aria-label="返回${esc(k.company)}首页"><b>${k.logo ? `<img src="${esc(k.logo)}">` : ""}${text("brand", k.company)}</b></a><button class="menu" aria-label="打开菜单" onclick="document.querySelector('nav').classList.toggle('show')">☰</button><nav onclick="this.classList.remove('show')">${menu.map(([id, n]) => `<a href="#${id}">${text("nav" + id, n)}</a>`).join("")}${standard && !c.hidden.includes("contact") ? '<a class="cta" href="#contact">立即咨询</a>' : ""}</nav></header>
 ${block("home", `<section><div class="lead"><small>${text("industry", huichuan ? "工业自动化 • 运动控制" : k.industry || k.company)}</small><h1>${text("title", huichuan ? "工业自动化与数字化解决方案" : c.title)}</h1><p>${text("subtitle", intro)}</p>${standard ? `<div class="chips">${chips.map((v, i) => text("chip" + i, v)).join("")}</div>` : ""}<div class="links">${standard ? `<a class="cta" href="#contact">${text("cta", "预约咨询")}</a><a class="cta" href="${k.products.length ? "#products" : "#about"}">${text("cta2", k.products.length ? "查看产品服务" : "了解更多")}</a>` : `<a class="cta" href="${k.products.length && !c.hidden.includes("products") ? "#products" : "#about"}">${text("cta", k.products.length && !c.hidden.includes("products") ? "查看全部产品" : "了解更多")}</a><a class="cta" href="#contact">${text("cta2", "联系我们")}</a>`}</div></div>${standard ? `<img class="heroImage" src="${esc(hero)}" alt="${esc(k.company)}">` : ""}</section>`)}
 ${
   huichuan
     ? industrialPages(c, text, edit)
     : `${standard ? about : ""}
 ${sections
   .map(([id, name]) =>
     block(
       id,
       `<section><h2>${text(id, standard ? { products: "核心产品与解决方案", cases: "典型客户案例" }[id] || name : name)}</h2><div class="cards">${k[
         id
       ]
         .map((x, i) =>
           x.status === "草稿"
             ? ""
             : `<article>${x.img ? `<img src="${esc(x.img)}">` : ""}${
                 id === "news"
                   ? `<p>${esc(x.summary)}</p><details><summary>${esc(x.name)}</summary>${esc(x.day)}${clean(x.body)}</details>`
                   : `<h3>${text(id + i, x.name)}</h3><p>${text(id + "body" + i, x.body || "")}</p><small>${esc(x.params)}</small>${(
                       x.photos || []
                     )
                       .slice(1)
                       .map((src) => `<img src="${esc(src)}">`)
                       .join("")}`
               }</article>`,
         )
         .join("")}</div></section>`,
     ),
   )
   .join("")}
 ${standard ? faq : about}
 ${block("contact", `<section><h2>${text("contact", huichuan ? "获取初步选型支持" : "联系我们")}</h2><p>${text("address", k.address)}<br>${text("phone", k.phone)}　${text("email", k.email)}</p><form id="inquiry" onsubmit="event.preventDefault()"><input name="name" required placeholder="姓名"><input name="phone" required placeholder="联系方式"><input name="company" placeholder="公司"><textarea name="body" placeholder="咨询内容"></textarea><button ${edit ? "disabled" : ""}>提交咨询</button><output>演示表单，仅在本地预览中记录</output></form></section>`)}
 ${standard ? `<footer>© ${esc(k.company)}</footer>` : ""}`
 }
 <script>(${navigateSite.toString()})(true,${edit})</script>${edit ? "" : siteScript(c)}</body></html>`;
}
export function projectFiles(c) {
  if (c.geoFiles) return c.geoFiles;
  const files = {
    "site.html": page(c),
    "project/site-project.json": JSON.stringify(c, null, 2),
    "content/discovery.json": JSON.stringify(
      {
        company: c.data.company,
        description: c.data.desc,
        products: c.data.products.map((x) => x.name),
        articles: c.data.news.map((x) => ({
          title: x.name,
          summary: x.summary || "",
        })),
      },
      null,
      2,
    ),
  };
  files["index.html"] =
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    esc(c.name) +
    '</title><div id="root"></div><script type="module" src="/src.jsx"></script></html>';
  files["src.jsx"] = `import React from 'react'
import { createRoot } from 'react-dom/client'
import html from './site.html?raw'
function Website() {
  return <iframe title="官网" srcDoc={html} style={{position:'fixed',inset:0,width:'100%',height:'100%',border:0}} />
}
createRoot(document.getElementById('root')).render(<Website />)`;
  files["package.json"] = JSON.stringify(
    {
      private: true,
      scripts: { dev: "vite", build: "vite build" },
      dependencies: {
        react: "^19.0.0",
        "react-dom": "^19.0.0",
        vite: "^7.0.0",
      },
    },
    null,
    2,
  );
  return files;
}
export async function exportProject(c, react) {
  if (c.geoFiles) return zipSite(c.geoFiles,c.name);
  const { strToU8, zipSync } = fflate;
  const sources = react ? projectFiles(c) : { "index.html": page(c) };
  const files = Object.fromEntries(
    Object.entries(sources).map(([k, v]) => [k, strToU8(v)]),
  );
  const path = asset + media[c.t % 4] + ".jpg";
  if (c.native) {
    const prefix = react ? "public/" : "",
      folder = asset + "templates/" + c.t + "/";
    const manifest = await (await fetch(folder + "files.json")).json();
    const queue = manifest.map((f) => folder + f);
    if (c.t >= 4) queue.push(asset + "templates/routes.js");
    async function addFile() {
      while (queue.length) {
        const file = queue.shift(),
          res = await fetch(file);
        if (!res.ok) throw Error("missing " + file);
        files[prefix + file] =
          file === folder + "index.html"
            ? strToU8(
                (await res.text()).replace(
                  "</body>",
                  () => siteScript(c) + "</body>",
                ),
              )
            : new Uint8Array(await res.arrayBuffer());
      }
    }
    await Promise.all(Array.from({ length: 5 }, addFile));
  } else {
    const resources = isIndustrial(c) ? [...industrialAssets] : [];
    if (!c.hero) resources.push(path);
    for (const url of resources) {
      const r = await fetch(url);
      if (!r.ok) throw Error("missing image");
      files[(react ? "public/" : "") + url] = new Uint8Array(
        await r.arrayBuffer(),
      );
    }
  }
  download(c.name + (react ? "-React" : "-静态站") + ".zip", zipSync(files));
}
