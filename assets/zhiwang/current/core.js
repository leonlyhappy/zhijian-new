import { edition } from "../routes.mjs";
export const $ = (s, root = document) => root.querySelector(s);
export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const plain = (html) => {
  let box = document.createElement("div");
  box.innerHTML = clean(html);
  return box.innerText || box.textContent;
};
export function clean(html) {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS:
      "p div span h1 h2 h3 b strong em i u s strike ul ol li br hr a img blockquote".split(
        " ",
      ),
    ALLOWED_ATTR: ["href", "src", "alt"],
    ALLOWED_URI_REGEXP:
      /^(https?:|mailto:|#|data:image\/(png|jpeg|webp|gif);base64,)/i,
  });
}
export const ic = (n) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${n}"/></svg>`;
export const btn = (a, label, cls = "", more = "") =>
  `<button type="button" class="${cls}" data-act="${esc(a)}" ${more}>${label}</button>`;
export const field = (k, l, v = "", type = "text", extra = "") =>
  `<label>${l}${type === "area" ? `<textarea name="${k}" ${extra}>${esc(v)}</textarea>` : `<input type="${type}" name="${k}" value="${esc(v)}" ${extra}>`}</label>`;
export const select = (name, arr, v) =>
  `<select name="${name}" aria-label="${name}">${arr.map((t, i) => `<option ${t === v ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
export const date = (d = new Date()) =>
  new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const asset = "assets/current/";
export const templates = [
  [
    "geo-standard-enterprise-blue-devices.png",
    "企业服务",
    "商务企业官网",
    "蓝白科技企业官网",
    "#145de6",
  ],
  [
    "geo-business-service-green.png",
    "企业服务",
    "商务服务 · 活力绿",
    "明亮绿色商务服务风",
    "#16b65e",
  ],
  [
    "geo-local-life-teal.png",
    "本地生活",
    "本地生活 · 清新青绿",
    "温暖青绿色服务风",
    "#12887e",
  ],
  [
    "geo-eastern-editorial.png",
    "零售电商",
    "东方美学 · 编辑叙事",
    "酒红暗金东方编辑风",
    "#802f37",
  ],
  [
    "ai-chenglan-hotel.webp",
    "本地生活",
    "澄岚酒店 · 湖山度假",
    "米白湖山度假酒店风",
    "#87673c",
  ],
  [
    "ai-chengxu-training.webp",
    "企业服务",
    "澄序研习社 · 企业培训",
    "清爽蓝绿企业培训风",
    "#14629a",
  ],
  [
    "ai-zhiye-school.webp",
    "教育培训",
    "知野学园 · 自然成长",
    "暖黄自然教育风",
    "#d48122",
  ],
  [
    "ai-muxu-living.webp",
    "零售电商",
    "木序家居 · 生活空间",
    "米白原木生活方式风",
    "#88674c",
  ],
  [
    "ai-lujian-mobility.webp",
    "本地生活",
    "路笺租车 · 自驾出行",
    "城市出行品牌风",
    "#285cbb",
  ],
  [
    "ai-songxi-studio.webp",
    "医疗健康",
    "松息瑜伽 · 练习空间",
    "墨绿静谧健康空间风",
    "#335b50",
  ],
  [
    "ai-yanshang-culture.webp",
    "餐饮服务",
    "岩上茶事 · 茶与生活",
    "深茶色东方文化品牌风",
    "#634a32",
  ],
  [
    "ai-wuling-mountain.webp",
    "本地生活",
    "雾岭山居 · 山野旅居",
    "森林墨绿沉浸式旅居风",
    "#274c41",
  ],
];
export const empty = () => ({
  products: [],
  cases: [],
  news: [],
  awards: [],
  photos: [],
});
export const required = ["company", "phone", "address", "desc"];
export const ready = (k) => required.every((x) => k[x]?.trim());
export function build(k, t, name) {
  const data = structuredClone(k);
  data.news = data.news.filter((n) => n.status !== "草稿");
  return {
    data,
    t,
    name: name || k.company + "官网",
    title: k.short || k.company,
    subtitle: k.desc || "",
    hero: k.photos[0] || "",
    hidden: [],
    updated: date(),
  };
}
function seed() {
  const kb = {
    ...empty(),
    company: "深圳市汇川技术股份有限公司",
    short: "汇川技术",
    industry: "工业自动化",
    phone: "0755-00000000",
    email: "contact@example.com",
    address: "深圳市龙华区",
    desc: "汇川技术成立于2003年，总部位于深圳，2010年在深圳证券交易所上市，股票代码300124。公司业务涵盖工业自动化与数字化、新能源汽车动力系统、智能机器人和数字能源。",
    source: "Excel 导入",
    awards: [
      { name: "全国五一劳动奖状（2024年）" },
      { name: "2024福布斯中国·出海全球化旗舰品牌" },
    ],
  };
  kb.products = [
    "MD520高性能矢量变频器",
    "SV660系列伺服驱动器",
    "AM522紧凑型运动控制器",
  ].map((name, i) => ({
    name,
    body: [
      "面向纺织、机床、包装和风机水泵等设备，提供电机调速与转矩控制。",
      "提供精密位置、速度和转矩控制，适用于多轴协同设备。",
      "紧凑型 EtherCAT 运动控制器，支持多轴运动和插补。",
    ][i],
    params: [
      "通用型低压变频器，支持异步电机与同步电机。",
      "支持 EtherCAT 总线通信。",
      "16 轴同步运动，最多 127 个从站。",
    ][i],
    source: "Excel 导入",
  }));
  kb.cases = [
    "Vascat电机测试系统采用MD520变频器",
    "Spiraltech 纸管切割项目",
    "Texprofin工业洗涤毛巾折叠设备项目",
  ].map((name, i) => ({
    name,
    body: [
      "通过两台变频器控制测试电机与负载电机，兼容不同类型的电机。",
      "协同控制送料和切割过程，提升换型效率。",
      "多轴伺服协同完成布草输送、定位和折叠。",
    ][i],
    source: "Excel 导入",
  }));
  const companies = [
    kb.company,
    "宁德时代新能源科技股份有限公司",
    kb.company,
    "衡水正元中医医院有限公司",
    "中健汇（北京）中医药中心（有限合伙）",
  ];
  const sites = companies.map((company, i) => {
    const k =
      company === kb.company
        ? kb
        : {
            ...empty(),
            company,
            short: ["", "宁德时代", "", "正元中医医院", "中健汇"][i],
            desc: [
              "",
              "宁德时代新能源科技股份有限公司成立于2011年，是面向全球新能源应用提供解决方案和服务的企业。公司业务涵盖乘用车与商用车动力电池、储能系统、循环回收等领域。",
              "",
              "衡水正元中医医院成立于2016年2月，为二级中医（综合）医院，始终坚持敬佑生命、患者至上的宗旨。",
              "中健汇（北京）中医药中心（有限合伙）立足中医药服务，专注中医师承、党建培训、会议服务三大核心业务。",
            ][i],
            phone: "400-000-0000",
            address: ["", "福建省宁德市", "", "河北省衡水市", "北京市石景山区"][
              i
            ],
          };
    if (i === 4) {
      k.products = ["中医师承", "党建培训", "会议服务"].map((name) => ({
        name,
        body: "面向中医药单位和从业者提供专业服务。",
      }));
      k.news = [
        "中医师承交流活动圆满举行",
        "传统医药学术年会成功举办",
        "健康教育学术年会召开",
        "中药鉴定专题交流",
        "中医药人才培养计划",
      ].map((name) => ({
        name,
        body: "<p>围绕中医药传承与实践，开展交流与学习。</p>",
        status: "已发布",
      }));
    }
    const content = build(
      k,
      [0, 1, 5, 9, 7][i],
      company + (i === 4 ? "" : "官网"),
    );
    if (i === 4) content.title = "让中医药服务 更贴近需求";
    content.updated = "2026-12-" + ["15", "14", "10", "09", "08"][i];
    return {
      id: String(i + 1),
      content,
      history: [
        {
          content: structuredClone(content),
          why: "初始建站",
          time: content.updated,
        },
      ],
      domain: i === 1 ? "energy.example.cn" : "",
      step: i === 1 ? 1 : 0,
    };
  });
  return {
    kb,
    sites,
    quota: 5,
    logs: [],
    channels: {},
    leads: Array.from({ length: 6 }, (_, i) => ({
      name: "测试00" + (i + 1),
      phone: "1380000000" + i,
      company: "",
      body: "智能客服咨询",
      source: i % 2 ? "示例企业官网" : "东星制冷演示站",
      time: "2026-08-1" + (2 - (i % 3)) + " 15:14",
    })),
  };
}
// The media walkthrough uses the original sample data in a separate local workspace.
export const mediaExample = location.hash === "#geo/media-demo";
const db = await new Promise((res, rej) => {
  let r = indexedDB.open("geo-zhiwang-" + edition + (mediaExample ? "-media-demo" : ""), 1);
  r.onupgradeneeded = () => r.result.createObjectStore("workspace");
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
export function load() {
  return new Promise((res, rej) => {
    let r = db.transaction("workspace").objectStore("workspace").get("data");
    r.onsuccess = () => res(r.result || seed());
    r.onerror = () => rej(r.error);
  });
}
export const model = await load();
export const ui = {
  page: "sites",
  sid: "1",
  category: "company",
  mode: "预览",
  device: "移动端",
  manage: "资讯管理",
  market: "营销策略",
  levels: [0, 0, 0],
  report: "总览",
  period: "全部",
  usage: "全部",
  step: 0,
};
export const site = () =>
  model.sites.find((s) => s.id === ui.sid) || model.sites[0];
export function save(msg) {
  const tx = db.transaction("workspace", "readwrite");
  tx.objectStore("workspace").put(model, "data");
  tx.oncomplete = () => {
    if (msg) toast(msg);
  };
  tx.onabort = () => toast("本地保存失败，请检查浏览器可用空间");
  return tx;
}
// A preview can stay open while the editor saves newer versions in another tab.
export function recordLead(lead) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("workspace", "readwrite");
    const store = tx.objectStore("workspace"),
      req = store.get("data");
    let latest;
    req.onsuccess = () => {
      latest = req.result || structuredClone(model);
      latest.leads.unshift(lead);
      store.put(latest, "data");
    };
    tx.oncomplete = () => {
      model.leads = latest.leads;
      resolve();
    };
    tx.onabort = () => reject(tx.error);
  });
}
export function snapshot(s, why) {
  s.history.unshift({
    why,
    time: new Date().toLocaleString(),
    content: structuredClone(s.content),
  });
  s.history.length = Math.min(15, s.history.length);
  s.dirty = true;
  s.content.updated = date();
}
export const toast = (msg) => {
  let n = $("#toast");
  if ($("#modal").open) {
    n = $("#modal .feedback") || document.createElement("div");
    n.className = "feedback";
    n.setAttribute("role", "status");
    $("#modal").prepend(n);
  }
  n.textContent = msg;
  n.hidden = false;
  clearTimeout(n.timer);
  n.timer = setTimeout(() => (n.hidden = true), 2600);
};
export function modal(title, html, cls = "", intro = "") {
  const d = $("#modal");
  d.className = cls;
  d.innerHTML =
    btn("close", ic("close"), "x", 'aria-label="关闭"') +
    `<h2>${title}</h2>${intro ? `<p>${intro}</p>` : ""}${html}`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
export const close = () => $("#modal").close();
export const footer = (label = "保存", extra = "") =>
  `<footer>${btn("close", "取消")}${extra}<button class="primary">${label}</button></footer>`;
export const actions = {},
  forms = {},
  changes = {};
export function fileData(f) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(f);
  });
}
export function download(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
