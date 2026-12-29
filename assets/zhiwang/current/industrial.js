import { asset, esc, clean } from "./core.js";

const pictures = [
  "4148617133f79b.jpeg",
  "5fef67260080bf.jpeg",
  "4183de0659641c.jpeg",
  "8ba045085fd0bc.jpeg",
  "62c7118d55e433.jpeg",
  "710ec4911d0ad2.jpeg",
  "76ecd381c8785c.jpeg",
  "b3e5ecf998ea2e.png",
  "765a9f57e2f01f.png",
  "037fec6d2906c3.jpeg",
];
export const industrialAssets = pictures.map(
  (name) => asset + "templates/0/assets/" + name,
);
export const isIndustrial = (c) =>
  c.t === 0 && c.data.company === "深圳市汇川技术股份有限公司";

export const industrialStyle = `
body{color:#14243d}.unit.industry{background:white!important}
.industry section{padding-block:52px}.industry section.tint,.industry section.split{background:linear-gradient(112deg,#f8fbff,#e3eeff)}
.industry section.split{display:grid;grid-template-columns:44% 51%;justify-content:space-between;align-items:center;min-height:390px!important}
.split img,.catalog img,.support img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:18px}
.industry section:not(.split){min-height:0!important}.industry h2{margin:0 0 26px;font-size:30px}.industry p{color:#465976;line-height:1.85}.industry h3{margin:10px 0;font-size:20px}
.catalog article{border-color:#dae4f2;border-radius:16px;box-shadow:0 8px 24px #1e477808;display:flex;flex-direction:column;padding:20px;transition:.22s}.catalog article:hover{box-shadow:0 12px 32px #1e47781a;transform:translateY(-3px)}.catalog article>a:first-child{flex:1}.catalog article img{border-radius:10px}.more{display:inline-block;font-weight:600;color:var(--brand);margin-top:14px}.industry small{color:var(--brand);letter-spacing:0}.industry details{border-bottom:1px solid #dde4ee;padding:16px 0}.industry summary{font-weight:600;cursor:pointer}.industry summary::marker{color:var(--brand)}
.questions{display:grid;grid-template-columns:260px 1fr;gap:42px}.questions [role=tablist]{display:flex;flex-direction:column;gap:8px}.questions button{text-align:left;background:#f2f6fc;color:#384b65;border-radius:9px;padding:12px 16px}.questions button[aria-selected=true]{background:var(--brand);color:white}
.inquiry{display:grid;grid-template-columns:.85fr 1fr;gap:6%;background:#f5f8fc}.inquiry form{border-radius:18px;padding:28px;background:white;box-shadow:0 10px 32px #183d6810;max-width:none;min-width:0}.inquiry label{display:grid;gap:5px;color:#263d5f}.inquiry input,.inquiry textarea{padding:10px;border:1px solid #d7e1ef;border-radius:8px;width:100%}.inquiry button{border-radius:9px}.inquiry output{font-size:13px;color:#627590}.inquiry a{color:var(--brand)}
footer{display:grid;grid-template-columns:2fr 1fr 1fr;gap:28px}footer h2{font-size:17px;margin:0 0 12px}footer a{display:block;color:#d0def2}footer a:hover{text-decoration:underline} .inquiry form{scroll-margin-top:80px}.return-home{display:none}
@media(max-width:820px){.industry section{padding:32px 5%}.industry section.split,.questions,.inquiry,footer{grid-template-columns:minmax(0,1fr);gap:24px}.industry h2{font-size:23px;margin-bottom:14px}.questions [role=tablist]{flex-direction:row;overflow:auto}.questions button{white-space:nowrap}.inquiry form{padding:18px}}
`;

export function industrialPages(c, text, edit) {
  const k = c.data;
  const unit = (key, body, home = false) =>
    c.hidden.includes(key.split("-")[0])
      ? ""
      : `<div class="unit industry" id="${key}" data-slot-id="${key}" ${home ? "" : "data-detail-only"}>${body}</div>`;
  const link = (key, label, cls = "cta") =>
    c.hidden.includes(key)
      ? ""
      : `<a class="${cls}" href="#${key}">${esc(label)}</a>`;
  const img = (i, alt, src) =>
    `<img src="${esc(src || industrialAssets[i])}" alt="${esc(alt)}" loading="lazy">`;
  const section = (title, body, cls = "") =>
    `<section class="${cls}"><h2>${title}</h2>${body}</section>`;
  const hero = (title, body, i, actions = "", src) =>
    `<section class="split"><div><h1>${esc(title)}</h1><p>${esc(body)}</p>${actions ? `<div class="links">${actions}</div>` : ""}</div>${img(i, title, src)}</section>`;
  const support = (title, action) =>
    section(
      title,
      `<div class="links">${link("contact", action)}</div>`,
      "tint",
    );
  const tiles = (rows) =>
    `<div class="cards">${rows.map(([name, body]) => `<article><h3>${esc(name)}</h3><p>${esc(body)}</p></article>`).join("")}</div>`;
  const productNames = k.products.map((x) => x.name).join("、");
  const questions = [
    [
      "MD520基础能力与选型",
      ["MD520高性能矢量变频器适用于哪些设备和行业？", k.products[0]?.body],
      ["MD520可以匹配哪些类型的电机？", k.products[0]?.params],
    ],
    [
      "MD520功能与参数",
      [
        "如何核对产品参数？",
        "请根据具体型号的产品手册确认电压、功率和选配功能。",
      ],
    ],
    [
      "MD520电机适配与技术支持",
      [
        "咨询电机适配需要哪些信息？",
        "请提供电机类型、铭牌参数、负载特性和现场供电条件。",
      ],
    ],
    [
      "服务与咨询",
      ["如何联系技术人员？", [k.phone, k.email].filter(Boolean).join("　")],
    ],
    ["产品与选型概览", ["如何选择合适的产品？", productNames]],
    [
      "MD520行业应用与能力",
      ["有哪些设备应用案例？", k.cases.map((x) => x.name).join("、")],
    ],
    [
      "MD520配置与调试支持",
      ["调试前需要准备什么？", "请先核对驱动器型号、电机参数和设备控制要求。"],
    ],
    ["企业与产品咨询", ["汇川技术有哪些业务？", k.desc]],
  ];
  const answers = (rows, first = false) =>
    rows
      .map(
        ([q, a], i) =>
          `<details ${first && !i ? "open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`,
      )
      .join("");
  const faq = (title = "常见问题") =>
    c.hidden.includes("faq")
      ? ""
      : section(
          title,
          answers(questions[0].slice(1).concat([questions[3][1]])) +
            link("faq", "查看全部常见问题", "more"),
        );
  function catalog(key, heading, action, offset) {
    const cards = k[key]
      .map((x, i) => {
        if (x.status === "草稿") return "";
        const id = key + "-" + i;
        return `<article data-slot-id="card-${id}"><a href="#${id}">${img(Math.min(9, offset + (i % 3)), x.name, x.img)}<h3>${text(key + i, x.name)}</h3><p>${text(key + "body" + i, x.summary || (key === "news" ? x.day : x.body))}</p></a>${link(id, action, "more")}</article>`;
      })
      .join("");
    return cards
      ? section(text(key, heading), `<div class="cards catalog">${cards}</div>`)
      : "";
  }
  const products = catalog("products", "核心产品与解决方案", "查看产品详情", 0),
    cases = catalog("cases", "典型客户案例", "查看案例详情", 3),
    news = catalog("news", "精选资料", "查看详情", 9);
  const inquiry = `<section class="inquiry"><div><h2>联系方式</h2><h3>电话</h3><a href="tel:${esc(k.phone)}">${text("phone", k.phone)} ↗</a><h3>邮箱</h3><a href="mailto:${esc(k.email)}">${text("email", k.email)}</a><h3>地址</h3><p>${text("address", k.address)}</p></div><form id="inquiry" onsubmit="event.preventDefault()"><h2>提交需求</h2><label>姓名<input name="name" required placeholder="请输入姓名"></label><label>联系电话<input type="tel" name="phone" required placeholder="请输入联系电话"></label><label>公司名称（选填）<input name="company" placeholder="请输入公司名称"></label><label>需求描述<textarea rows="4" name="body" placeholder="请简单描述您的需求"></textarea></label><button ${edit ? "disabled" : ""}>提交需求</button><output>演示表单，仅在本地预览中记录</output></form></section>`;
  const summary = `<p>${text("description", k.desc)}</p>${k.photos.map((src) => img(0, k.company, src)).join("")}`;
  const home = [
    [
      "about",
      section(
        text("about", "关于汇川技术"),
        summary + link("about", "了解更多", "more"),
      ),
    ],
    ["products", products],
    ["cases", cases],
    ["news", news],
    ["faq", faq()],
    [
      "contact",
      section(
        text("contact", "获取初步选型支持"),
        link("contact", "预约咨询"),
        "tint",
      ),
    ],
  ]
    .map(([key, html]) =>
      html
        ? unit(
            key + "-home",
            html.replaceAll('data-slot-id="card-', 'data-slot-id="home-card-'),
            true,
          )
        : "",
    )
    .join("");
  const pages = [
    unit(
      "products",
      hero(
        "工业自动化产品与解决方案",
        productNames,
        0,
        link("contact", "获取选型建议") + link("cases", "查看行业案例"),
      ) +
        products.replace("核心产品与解决方案", "工业自动化产品体系") +
        section(
          "产品能力与工程服务",
          tiles(k.products.map((x) => [x.name, x.params || x.body])),
          "tint",
        ) +
        section(
          "产品选型与项目实施流程",
          tiles([
            ["需求与场景梳理", "确认现场设备、工艺和控制要求。"],
            ["参数与功能核验", "核对电机、驱动器及控制器的参数和选配功能。"],
            ["资料与支持获取", "结合项目需求获取产品资料与技术支持。"],
          ]),
        ) +
        faq() +
        support("获取专业选型与支持", "提交产品需求"),
    ),
    unit(
      "cases",
      hero(
        "工业自动化行业案例",
        "从设备工况、应用需求与实施方案了解相似场景。",
        3,
        link("contact", "评估相似场景") + link("products", "查看产品服务"),
      ) +
        cases.replace("典型客户案例", "查看行业案例") +
        faq("案例与支持常见问题") +
        support("沟通您的类似工况", "沟通项目需求"),
    ),
    unit(
      "news",
      hero(
        "产品资料与新闻资讯",
        productNames,
        9,
        link("contact", "获取项目资料") + link("products", "查看产品服务"),
      ) +
        (news || section("精选资料", "<p>暂无资讯</p>")) +
        support("资料获取与选型准备", "获取资料") +
        faq() +
        support("需要更具体的选型支持", "获取资料"),
    ),
    unit(
      "faq",
      hero(
        "产品支持常见问题",
        "本页汇总产品选择、电机适配、实施交付、维护支持与联系合作等常见问题。",
        7,
      ) +
        `<section class="questions"><div><h2>问题分类</h2><div role="tablist">${questions.map(([name], i) => `<button role="tab" aria-controls="faq-${i}" aria-selected="${!i}">${name}</button>`).join("")}</div></div><div>${questions.map(([, ...rows], i) => `<div id="faq-${i}" role="tabpanel" ${i ? "hidden" : ""}>${answers(rows, true)}</div>`).join("")}</div></section>`,
    ),
    unit(
      "about",
      hero(
        "关于汇川技术公司",
        k.desc,
        6,
        link("products", "了解核心产品") + link("cases", "查看应用案例"),
      ) +
        section("企业介绍", summary) +
        section(
          "核心业务",
          tiles([
            ["工业自动化与数字化", k.desc],
            ["核心产品与运动控制能力", productNames],
            ["全球客户应用实践", k.cases.map((x) => x.name).join("、")],
          ]),
          "tint",
        ) +
        section(
          "服务能力",
          tiles([
            ["上市信息与公司概况", k.desc],
            ["企业荣誉", k.awards.map((x) => x.name).join("、")],
            ["联系地址与合规说明", k.address],
          ]),
        ) +
        faq() +
        support("咨询产品与解决方案", "联系咨询"),
    ),
    unit(
      "contact",
      hero(
        "沟通业务需求",
        "请提供设备类型、应用工况和需要解决的问题。",
        6,
        link("inquiry", "提交咨询需求") + link("products", "浏览产品资料"),
      ) +
        inquiry +
        faq() +
        section("开始沟通", link("inquiry", "填写咨询表单"), "tint"),
    ),
    unit(
      "privacy",
      section(
        "隐私政策",
        "<p>本地演示收集的咨询信息仅保存在当前浏览器中。</p>",
      ),
    ),
    unit(
      "terms",
      section("用户协议", "<p>本站为本地预览，产品及服务信息仅供演示。</p>"),
    ),
  ];
  k.products.forEach((x, i) =>
    pages.push(
      unit(
        "products-" + i,
        hero(x.name, x.body, i % 3, "", x.img) +
          section("规格参数", `<p>${esc(x.params)}</p>`) +
          faq() +
          support("获取选型与方案支持", "提交需求"),
      ),
    ),
  );
  k.cases.forEach((x, i) =>
    pages.push(
      unit(
        "cases-" + i,
        hero(x.name, x.body, 3 + (i % 3), "", x.img) +
          section(
            "项目背景",
            tiles([
              ["需求与挑战", x.name],
              ["实施方案", x.body],
              ["解决方案解析", x.params || x.body],
            ]),
          ) +
          section(
            "应用情况",
            `<p>${esc(x.body)}</p><h3>边界说明</h3><p>实际应用需结合现场工况确认。</p><h3>案例原文</h3><p>${esc(x.body)}</p>${(
              x.photos || []
            )
              .slice(1)
              .map((src) => img(3, x.name, src))
              .join("")}`,
            "tint",
          ) +
          faq("案例与支持常见问题") +
          support("获取初步选型支持", "预约咨询"),
      ),
    ),
  );
  k.news.forEach((x, i) => {
    if (x.status !== "草稿")
      pages.push(
        unit(
          "news-" + i,
          section(
            esc(x.name),
            `<p>${esc(x.day)}</p>${x.img ? img(9, x.name, x.img) : ""}${clean(x.body)}${link("news", "返回新闻资讯", "more")}`,
          ),
        ),
      );
  });
  return (
    home +
    pages.join("") +
    `<footer><div><h2>${esc(k.company)}</h2>© ${esc(k.short)}</div><div><h2>联系我们</h2><a href="tel:${esc(k.phone)}">${esc(k.phone)} ↗</a>${esc(k.address)}</div><div><h2>站点信息</h2>${link("privacy", "隐私政策", "")}${link("terms", "用户协议", "")}</div></footer>`
  );
}
