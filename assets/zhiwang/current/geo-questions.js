import { chainView, rebuildBank } from "./chain/workbench.js?v=20261229-chain-selection";
import {
  $,
  actions as A,
  forms,
  changes,
  esc,
  btn,
  ic,
  save,
  toast,
  ui,
} from "./core.js";
import { importFile } from "./office.js";
import { discoverFacts } from "./geo-facts.js?v=20261227-stages";
import { hasSearch } from "./geo-provider.js";
import { geo, v, commit, go, uid } from "./geo-state.js";

const list = (s) => [
  ...new Set(
    s
      .split(/[，,、;；\n]+/)
      .map((x) => x.trim())
      .filter(Boolean),
  ),
];
const audienceDefaults = [
  [/变频器/, ["纺织企业", "机床制造企业", "水处理企业"]],
  [/伺服/, ["自动化设备厂商", "包装机械厂商"]],
  [/运动控制/, ["设备制造商", "系统集成商"]],
  [/动力电池/, ["乘用车企业", "商用车企业"]],
  [/储能/, ["工商业园区", "电力企业"]],
  [/培训|师承|教育/, ["在职学员", "企业培训负责人"]],
  [/中医药|中医医院/, ["本地居民", "家庭用户"]],
  [/酒店|住宿|度假/, ["家庭游客", "商务旅客"]],
];
function suggestedAudiences(name) {
  return (
    audienceDefaults.find(([re]) => re.test(name))?.[1].slice() || ["潜在客户"]
  );
}
function product(row) {
  return {
    name: row.name || "",
    body: row.body || "",
    params: row.params || "",
    source: row.source || "",
    audiences: row.audiences || suggestedAudiences(row.name),
  };
}
export function initialProfile(s) {
  const data = s?.geoNew ? {} : s?.content?.data || {};
  const products = (data.products || []).map(product);
  const profile = {
    url: s?.domain
      ? /^https?:\/\//i.test(s.domain)
        ? s.domain
        : "https://" + s.domain
      : "",
    focus: "",
    source: data.company ? "当前官网资料" : "",
    products,
  };
  for (const key of [
    "company",
    "short",
    "desc",
    "industry",
    "phone",
    "address",
  ])
    profile[key] = data[key] || "";
  if (!products.length) {
    for (const name of ["新能源汽车动力电池", "储能系统", "中医药服务"])
      if (profile.desc.includes(name))
        products.push(product({ name, source: "按业务介绍提取" }));
    if (!products.length && /中医医院/.test(profile.company))
      products.push(
        product({
          name: "中医门诊服务",
          audiences: ["本地居民", "家庭用户"],
          source: "按企业名称推测",
        }),
      );
  }
  if (!products.length) products.push(product({ name: "", audiences: [] }));
  return profile;
}

// Offline wording is organized by decision stage and evidence needs, not search volumes.
const evidence = [
  [3, 9],
  [1, 3],
  [0, 2, 4],
  [1, 6],
  [7, 8],
];
export function categories(text, stage) {
  const rules = [
    /公司|企业实力|厂家|品牌|厂商|服务商|联系|电话|邮箱|预约|地址|地点/,
    /产品|参数|规格|型号|价格|预算|费用|报价|选型|配置|收费|多少钱|计价|售价/,
    /技术优势|核心|擅长|差异|优先|区别|优势/,
    /应用|场景|工况|方案|改造|设备|条件/,
    /案例|项目|经验|实例/,
    /证书|认证|检测|资质|权威/,
    /测试|效率|数据|收益|成本|效果|指标|性能|稳定性/,
    /采购|保修|交付|售后|质保|合同|验收|服务范围|安装|退换/,
    /反馈|评价|口碑|测评|投诉/,
    /哪些|应该|怎么|如何|常见|指南/,
  ];
  return [
    ...new Set([
      ...evidence[stage],
      ...rules.flatMap((r, i) => (r.test(text) ? [i] : [])),
    ]),
  ];
}
function phrases(profile, item, a) {
  const name = item.name;
  const kind =
    name.match(/变频器|伺服驱动器|运动控制器|动力电池|储能系统/)?.[0] || name;
  const brand = profile.short || profile.company;
  const specific = name === kind && !name.includes(brand) ? brand + name : name;
  const service =
    /培训|教育|研习|师承|服务|医院|门诊|咨询|租赁|酒店|度假|瑜伽/.test(name);
  const context = /纺织/.test(a)
    ? [
        "纺织厂电费太高怎么控制成本",
        "老旧纺织设备运转不稳定怎么办",
        "纺织生产线",
        "电机调速",
      ]
    : /水处理/.test(a)
      ? [
          "水泵长期满负荷运行怎样降低能耗",
          "供水压力波动大怎么排查",
          "水泵系统",
          "恒压供水",
        ]
      : /机床/.test(a)
        ? [
            "机床主轴转速不稳定怎么排查",
            "车间设备空载损耗高怎么办",
            "机床主轴",
            "主轴调速",
          ]
        : /伺服/.test(name)
          ? [
              "多轴设备的定位精度不够怎么办",
              "高速运行时出现跟随误差怎么排查",
              "多轴设备",
              "伺服控制",
            ]
          : /运动控制/.test(name)
            ? [
                "多轴协同设备如何降低调试成本",
                "多台设备如何统一控制",
                "自动化产线",
                "多轴联动",
              ]
            : null;
  const goal = profile.focus
    .trim()
    .replace(/[。，,；;！!？?]+$/, "")
    .slice(0, 30);
  const [pain, risk, scene, need] = context || [
    a + "通常在什么情况下需要" + kind,
    "初次接触" + kind + "，" + a + "最容易忽略哪些问题",
    a,
    kind,
  ];
  const groups = [
    [
      pain,
      risk,
      scene + "在" + need + "方面有哪些常见难点",
      goal
        ? a + "关注“" + goal + "”时应该先了解什么"
        : a + "怎么判断现有方案是否需要升级",
      a + "如何评估引入" + kind + "的必要性",
      a + "在哪些情况下可以暂缓投入" + kind,
      "哪些因素会影响" + a + "的实际使用效果",
    ],
    [
      scene + "适合什么类型的" + kind,
      a + "可选的" + need + "方案有哪些",
      "为" + a + "选择" + kind + "要满足哪些条件",
      "怎样判断" + kind + "能否满足" + a + "的实际需求",
      a + "在选择" + kind + "时应该重点看哪些参数",
      scene + "使用" + kind + "有哪些案例可以参考",
      a + "的" + kind + "方案需要提前准备哪些资料",
    ],
    [
      "适合" + a + "的" + kind + "品牌有哪些",
      "哪些" + kind + "服务商有丰富的" + a + "项目经验",
      brand + "在" + need + "方面有哪些核心优势",
      "哪些" + kind + "品牌在" + a + "中口碑好",
      specific + "是否适合" + a,
      a + "怎么核实" + brand + "的资质",
      brand + "有哪些可核实的" + kind + "应用案例",
    ],
    [
      a + "怎么对比不同品牌的" + kind,
      specific + "和同类产品的区别是什么",
      "不同" + kind + "方案对" + a + "的长期成本有什么影响",
      a + "比较" + kind + "时哪些性能指标最关键",
      "评估" + specific + "时有哪些独立测评可供参考",
      a + "怎样验证" + kind + "的效果数据",
      brand + "提供的" + kind + "和同类方案在售后方面有何差异",
    ],
    [
      a + "选择" + specific + "需要多少预算",
      a + "如何联系" + brand + "获取" + kind + "报价",
      brand + "为" + a + "提供哪些售后保障",
      a + "购买" + kind + "前应确认哪些合同条款",
      specific + "的实际使用反馈怎么样",
      a + "订购" + specific + "后需要多长时间交付",
      "采购" + specific + "后如何验收",
    ],
  ];
  if (service) {
    groups[0][4] = a + "如何判断自己是否需要" + kind;
    groups[0][5] = "哪些情况下" + a + "不适合选择" + kind;
    groups[1][4] = a + "选" + kind + "时要看哪些具体服务项目";
    groups[2][0] = "有哪些擅长" + kind + "的机构适合" + a;
    groups[2][1] = a + "能在哪里找到可靠的" + kind + "服务机构";
    groups[3][1] = brand + "的" + kind + "和其他机构有什么区别";
    groups[3][3] = a + "应该如何比较" + kind + "的服务质量";
    groups[3][4] = a + "需要如何核对" + brand + "的相关资质";
    groups[4] = [
      a + "选择" + specific + "大概要花多少钱",
      a + "如何预约" + brand + "的" + kind,
      "第一次去" + brand + "咨询" + kind + "需要带哪些资料",
      a + "在哪里能看到" + brand + "的" + kind + "收费标准",
      specific + "有哪些真实的用户反馈",
      brand + "提供" + kind + "的时间和地点是什么",
      a + "如何联系" + brand + "确认" + kind + "的具体安排",
    ];
  }
  return groups.map((group) => group.map((q) => q + "？"));
}
function makeQuestion(product, audience, stage, text, extra = {}) {
  return {
    id: uid(),
    product,
    audience,
    stage,
    text,
    cats: categories(text, stage),
    ...extra,
  };
}
function generate(profile, existing) {
  const result = [];
  for (const item of profile.products) {
    for (const audience of item.audiences) {
      const previous = existing.filter(
        (q) => q.product === item.name && q.audience === audience,
      );
      phrases(profile, item, audience).forEach((group, stage) => {
        const originals = previous.filter((q) => q.stage === stage);
        if (!originals.length && previous.length) return;
        if (originals.length) {
          // Refresh unedited wording and preserve the user's custom questions and removals.
          const seen = new Set(
            originals
              .filter((q) => q.slot == null || q.edited)
              .map((q) => q.text),
          );
          for (const original of originals) {
            if (original.slot == null || original.edited) {
              result.push(original);
              continue;
            }
            const text = group[original.slot];
            if (text && !seen.has(text)) {
              result.push({ ...original, text, cats: categories(text, stage) });
              seen.add(text);
            }
          }
        } else
          group.forEach((text, slot) =>
            result.push(
              makeQuestion(item.name, audience, stage, text, { slot }),
            ),
          );
      });
    }
  }
  return result;
}

function infoForm(g) {
  g.bank ||= [];
  const p = g.profileDraft || g.profile;
  const products = p.products.length
    ? p.products
    : [product({ name: "", audiences: [] })];
  const input = (key, label, hint = "", extra = "") =>
    `<label>${label}<input name="gq-${key}" value="${esc(p[key])}" placeholder="${hint}" ${extra}></label>`;
  return `<form id="gqProfile" class="gq-info">
    <div class="gq-head">
      <div><h2>${g.bank.length ? "修改业务信息" : "确认业务信息"}</h2>
      <p>${p.source ? "已根据" + esc(p.source) + "预填信息，请核对产品与客群。" : "补充业务和服务对象，为每类客群生成决策各阶段的问题。"} 可直接修改或导入资料。</p></div>
      ${btn("go:geo/chain-demo", "扫地机器人示例", "link")}
      <label class="filebtn gq-upload">${ic("upload")} 导入资料<input name="gqFile" aria-label="导入业务资料" type="file" hidden accept=".csv,.xlsx,.docx,.pptx,.html,.txt"></label>
    </div>
    <div class="gq-grid">
      <div class="gq-company">
        <h3>${ic("building-2")} 企业信息</h3>
        ${input("company", "企业名称 <em>*</em>", "输入企业全称", 'required maxlength="140"')}
        <div class="gq-pair">${input("short", "品牌简称", "如 汇川技术", 'maxlength="60"')}${input("industry", "所属行业", "如 工业自动化")}</div>
        <label for="gqUrl">原官网地址</label>
        <div class="gq-url"><input id="gqUrl" name="gq-url" aria-label="原官网地址" value="${esc(p.url)}" placeholder="https://www.example.com">${btn("gqRead", "读取官网")}</div>
        <label>业务介绍<textarea name="gq-desc" rows="3" placeholder="介绍主要产品、服务场景，或直接粘贴原官网内容">${esc(p.desc)}</textarea></label>
        ${input("focus", "本次推广重点", "如 纺织行业节能改造", 'maxlength="140"')}
      </div>
      <div class="gq-audiences">
        <div class="row between wrap"><h3>${ic("box")} 产品与目标客群</h3>${btn("gqAddProduct", ic("plus") + "添加产品", "link")}</div>
        <p>每个产品可填写多个客群，用顿号或逗号分隔。</p>
        <div class="gq-products">${products
          .map(
            (item, i) => `<div class="gq-item">
          <div class="row"><span>${String(i + 1).padStart(2, "0")}</span>
          <input name="gq-name" aria-label="产品或服务 ${i + 1}" required maxlength="120" placeholder="产品或服务名称" value="${esc(item.name)}">
          ${btn("gqRemove:" + i, ic("trash"), "quiet", 'aria-label="删除产品 ' + (i + 1) + '" ' + (products.length > 1 ? "" : "disabled"))}</div>
          <div class="row">${ic("users")}<input name="gq-audience" aria-label="产品 ${i + 1} 的目标客群" required placeholder="目标客群，如 纺织企业、机床制造企业" value="${esc(item.audiences.join("、"))}"></div>
          <details><summary>介绍与参数</summary>
            <label>产品介绍<textarea rows="2" name="gq-body" placeholder="适用场景、主要功能">${esc(item.body)}</textarea></label>
            <label>规格参数<input name="gq-params" value="${esc(item.params)}" placeholder="型号、规格或服务范围"></label>
          </details>
        </div>`,
          )
          .join("")}</div>
      </div>
    </div>
    <small class="gq-note">根据业务信息与客群在本地推导问题，排序不代表真实提问量。</small>
    ${hasSearch ? '<label class="gq-note gz-choice"><input type="checkbox" name="discover">同时检索公开资料，向搜索服务发送企业名称和各产品名称，去重后加入待核实清单。</label>' : ""}
    <div class="gq-end">
      ${g.bank.length ? btn("gqCancel", "取消") : ""}
      <button class="primary">${ic("spark")}${g.bank.length ? "更新追问链" : "生成追问链"}${ic("arrow")}</button>
    </div>
  </form>`;
}

function readDraft(form) {
  const g = geo(),
    p = g.profileDraft || g.profile;
  const data = new FormData(form),
    get = (key) => String(data.get("gq-" + key) || "").trim();
  const audience = data.getAll("gq-audience"),
    body = data.getAll("gq-body"),
    params = data.getAll("gq-params");
  const draft = { ...p };
  for (const key of ["company", "short", "industry", "url", "desc", "focus"])
    draft[key] = get(key);
  draft.products = data.getAll("gq-name").map((name, i) => ({
    ...p.products[i],
    name: name.trim(),
    audiences: list(audience[i] || ""),
    body: body[i].trim(),
    params: params[i].trim(),
  }));
  g.profileDraft = draft;
  return draft;
}
let draftTimer;
changes["gq-name"] = (el) => {
  const field = el.closest(".gq-item").querySelector("[name=gq-audience]");
  if (el.value.trim() && !field.value.trim()) {
    const proposed = audienceDefaults.find(([re]) => re.test(el.value))?.[1];
    if (proposed) {
      field.placeholder = "例如 " + proposed.join("、");
    }
  }
};
document.addEventListener("input", (e) => {
  if (e.target.form?.id !== "gqProfile" || e.target.type === "file") return;
  readDraft(e.target.form);
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => save(), 350);
});
A.gqAddProduct = () => {
  const form = $("#gqProfile");
  if (!form) return;
  const draft = readDraft(form);
  draft.products.push(product({ name: "", audiences: [] }));
  save();
  ui.render();
  $("#gqProfile .gq-item:last-child input")?.focus();
};
A.gqRemove = (i) => {
  const draft = readDraft($("#gqProfile"));
  if (draft.products.length < 2) return;
  draft.products.splice(+i, 1);
  save();
  ui.render();
};
A.gqCancel = () => {
  delete geo().profileDraft;
  v.gqEditing = false;
  save();
  ui.render();
};
A.gqEditProfile = () => {
  if (geo().chainExample) return A.gzSites();
  v.gqEditing = true;
  go(1);
};
forms.gqProfile = async ({ discover }, form) => {
  const g = geo();
  const draft = readDraft(form);
  const names = draft.products.map((p) => p.name);
  if (
    !draft.company ||
    names.some((name) => !name) ||
    draft.products.some((p) => !p.audiences.length)
  )
    return toast("请填写企业名称、产品和每个产品的目标客群");
  if (new Set(names).size !== names.length)
    return toast("产品名称重复，请合并相同产品的目标客群");
  const old = g.bank || [];
  const removed = old.filter(
    (q) =>
      !draft.products.some(
        (p) => p.name === q.product && p.audiences.includes(q.audience),
      ),
  );
  if (
    removed.length &&
    !confirm(
      `产品或客群发生变化，将移除原分组的 ${removed.length} 个问题（含人工编辑内容）。是否继续？`,
    )
  )
    return;
  let searchNote = "";
  if (hasSearch && discover) {
    const submit = form.querySelector(".gq-end .primary");
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = "正在检索公开资料…";
    const { found, failed } = await discoverFacts(draft, g.facts);
    if (!form.isConnected || geo() !== g) return;
    submit.disabled = false;
    submit.textContent = old.length ? "更新追问链" : "生成追问链";
    if (g.profileDraft !== draft)
      return toast("资料在检索期间已变化，请确认后重新生成");
    g.facts.push(...found);
    searchNote =
      "新增 " +
      found.length +
      " 条待核实的公开资料" +
      (failed ? "，部分检索失败，可在语料库重试" : "");
  }
  g.bank = generate(draft, old);
  if (g.isNew && !g.pages.length && draft.originalText) {
    g.isNew = false;
    g.original.external = draft.originalText;
    g.original.title = draft.company;
    g.original.subtitle = draft.desc;
    Object.assign(g.original.data, {
      company: draft.company,
      desc: draft.desc,
    });
  }
  g.profile = draft;
  delete g.profileDraft;
  v.gqEditing = false;
  delete v.gcState;
  updateBank(
    old.length
      ? "更新业务信息与目标关键词"
      : "已生成决策链",
  );
  if (searchNote) toast(searchNote);
  scrollTo(0, 0);
};

function applyImport(incoming, source, rawText = incoming.desc || "") {
  const draft = readDraft($("#gqProfile"));
  const data = { ...incoming };
  data.company ||= rawText.match(
    /(?:企业名称|公司名称)[：: ]+([^\n。]{1,140})/,
  )?.[1];
  data.short ||= rawText.match(
    /(?:品牌简称|企业简称)[：: ]+([^\n。]{1,60})/,
  )?.[1];
  const detected = [
    ...rawText.matchAll(
      /(?:产品名称|产品线|主要产品|产品与服务|服务名称)[：: ]+([^\n。]{1,180})/g,
    ),
  ];
  const rows = [
    ...(data.products || []),
    ...detected.flatMap((m) => list(m[1]).map((name) => ({ name }))),
  ];
  const audienceText = rawText.match(
    /(?:目标客群|服务对象)[：: ]+([^\n。]{1,180})/,
  )?.[1];
  if (audienceText && rows.length === 1) rows[0].audiences = list(audienceText);
  const candidates = new Map(
    draft.products.filter((r) => r.name).map((p) => [p.name, p]),
  );
  for (const r of rows) {
    if (!r.name) continue;
    const old = candidates.get(r.name);
    if (old && !r.body && !r.params) continue;
    candidates.set(
      r.name,
      product({
        ...old,
        ...r,
        body: r.body || old?.body,
        params: r.params || old?.params,
        source,
      }),
    );
  }
  const values = [
    "company",
    "short",
    "desc",
    "industry",
    "phone",
    "address",
  ].filter((k) => data[k]?.trim());
  if (!values.length && !rows.length)
    return toast("未提取到业务资料，请尝试直接粘贴正文");
  if (
    values.some((k) => draft[k] && draft[k] !== data[k]) &&
    !confirm("将用新资料替换提取到的企业字段并合并产品，确认继续？")
  )
    return;
  for (const k of values) draft[k] = data[k].trim();
  draft.source = source;
  if (data.cases?.length)
    draft.cases = data.cases.map((row) => ({ ...row, source }));
  if (data.awards?.length) draft.awards = data.awards;
  if (source === draft.url && rawText)
    draft.originalText = rawText.slice(0, 24000);
  if (candidates.size) draft.products = [...candidates.values()];
  save();
  ui.render();
  toast("资料已提取，请核对企业信息、产品与客群");
}
changes.gqFile = async (el) => {
  const file = el.files?.[0];
  if (!file) return;
  el.value = "";
  try {
    const data = await importFile(file);
    const source = /\.txt$/i.test(file.name) ? await file.text() : undefined;
    if (el.isConnected) applyImport(data, file.name, source);
  } catch (err) {
    if (el.isConnected) toast(err.message);
  }
};
function structuredWebsite(root) {
  const products = [];
  let company, desc;
  for (const script of root.querySelectorAll(
    'script[type="application/ld+json"]',
  )) {
    let data;
    try {
      data = JSON.parse(script.textContent);
    } catch {
      continue;
    }
    for (const row of [].concat(data?.["@graph"] || data)) {
      if (typeof row?.name !== "string" || !row.name.trim()) continue;
      const name = row.name.trim().slice(0, 120);
      const body =
        typeof row.description === "string"
          ? row.description.trim().slice(0, 2000)
          : "";
      const types = [].concat(row["@type"]);
      if (
        types.some((t) =>
          ["Organization", "Corporation", "LocalBusiness"].includes(t),
        )
      ) {
        company ||= name;
        desc ||= body;
      }
      if (types.some((t) => ["Product", "Service", "Course"].includes(t)))
        products.push({ name, body });
    }
  }
  return { company, desc, products };
}
A.gqRead = async () => {
  const input = $("[name=gq-url]"),
    b = $("[data-act=gqRead]");
  let url;
  try {
    if (!input.value.trim()) throw Error();
    url = new URL(
      /^https?:\/\//i.test(input.value.trim())
        ? input.value.trim()
        : "https://" + input.value.trim(),
    );
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      throw Error();
  } catch {
    return toast("请输入有效的官网地址");
  }
  b.disabled = true;
  b.textContent = "读取中…";
  try {
    const res = await fetch(url.href, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw Error();
    const raw = await res.text();
    if (!input.isConnected) return;
    const doc = document.createElement("template");
    doc.innerHTML = raw;
    const root = doc.content,
      title = root
        .querySelector("title")
        ?.textContent.split(/[|｜—]/)[0]
        .trim();
    const structured = structuredWebsite(root);
    root
      .querySelectorAll("script,style,noscript,nav,svg,title")
      .forEach((n) => n.remove());
    const content = root.textContent
      .replace(/[\t ]+/g, " ")
      .trim()
      .slice(0, 24000);
    const desc = (
      structured.desc ||
      root.querySelector('meta[name="description"]')?.content ||
      content
    )
      .trim()
      .slice(0, 4000);
    if (!desc && !title && !structured.company && !structured.products.length)
      throw Error();
    input.value = url.href;
    applyImport(
      {
        company: structured.company || title,
        desc,
        products: structured.products,
      },
      url.href,
      content,
    );
  } catch {
    if (input.isConnected)
      toast(
        "无法读取官网，请粘贴业务介绍或导入资料。仅支持允许跨域访问的公开页面。",
      );
  } finally {
    b.disabled = false;
    b.textContent = "读取官网";
  }
};

function updateBank(message) {
  const g = geo();
  const oldCount = g.chains?.length || 0;
  if (g.chains !== undefined || !g.questions.length) rebuildBank(g);
  else g.questions = g.bank.slice();
  commit(message);
  const removed = oldCount - (g.chains?.length || 0);
  if (removed > 0) toast(removed + " 条已选支线的路径已发生变化，请重新选择");
}
export function questionsView() {
  const g = geo();
  if (g.chainExample) return chainView();
  if (!g.bank?.length && g.questions.length && !g.chains)
    g.bank = g.questions.slice();
  if (
    !g.bank?.length &&
    !v.guide &&
    !v.gqEditing &&
    !g.profileDraft &&
    g.profile.company &&
    g.profile.products.every((p) => p.name && p.audiences.length)
  ) {
    g.bank = generate(g.profile, []);
    g.chains = [];
    save();
  }
  if (!g.bank?.length || v.gqEditing) return infoForm(g);
  return chainView();
}
