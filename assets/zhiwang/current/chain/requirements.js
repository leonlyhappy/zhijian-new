// A requirement belongs to a product and a verifiable claim. Its links keep
// the individual question/route pairs, including when a node has many owners.
const conversions = {
  查官网: ["官方产品页面地址", "产品型号、官网详情页 URL、页面更新时间"],
  要链接: ["产品详情与办理链接", "型号与版本、官方链接、购买或办理条件"],
  找门店: ["体验门店与服务区域", "门店地址、营业时间、可体验型号、预约方式"],
  约上门: ["上门服务范围与预约流程", "服务城市、费用、预约入口、时间安排"],
  问渠道: ["官方购买渠道与授权说明", "授权主体、渠道名称、授权期限、售后责任"],
};
const tests = [
  [
    /双层.*垫|猫砂垫|卡在孔|垫子.*砂/,
    "双层猫砂垫清洁测试",
    "型号、垫子材质及孔径、猫砂类型、工作模式、清扫前后残留量和测试结论",
  ],
  [
    /软边刷|另买.*刷|标配.*刷/,
    "边刷配置与兼容性",
    "适配型号、标配清单、选配费用和适用地面",
    1,
  ],
  [
    /缠绕|缠毛|卡毛|头发|毛发|长毛/,
    "防缠绕实测记录",
    "毛发长度、地面材质、清扫次数、缠绕情况和清理方法",
  ],
  [
    /猫砂|颗粒|飞溅/,
    "猫砂与颗粒清扫测试",
    "颗粒类型、地面、边刷转速、吸入率及飞溅残留",
  ],
  [
    /床底|净高|横梁|机身高度|沙发底/,
    "机身尺寸与通过性测试",
    "含凸起的机身高度、最低净空、试验障碍与退出条件",
  ],
  [/门槛|越障|台阶/, "越障测试", "高度、坡度、材质、干湿条件与通过结果"],
  [/地毯/, "地毯识别与清洁测试", "地毯材质、绒高、识别率、拖布抬升或避让策略"],
  [/噪音|分贝|静音/, "噪声测试", "运行模式、测量距离、背景噪声及分贝值"],
  [
    /验收|合同|交付|安装|质保|售后|退换/,
    "交付与售后条款",
    "交付周期、验收指标、保修期限、服务范围和例外条款",
    7,
  ],
  [
    /资质|认证|证书/,
    "资质与认证证明",
    "证书编号、发证机构、有效期与适用型号",
    5,
  ],
  [
    /品牌|服务商|厂家/,
    "备选品牌与选型依据",
    "同类产品范围、对比指标、适用场景、依据和出处",
    2,
  ],
  [
    /案例|项目经验/,
    "客户案例与授权",
    "客户场景、使用型号、实施前后数据、客户授权",
    4,
  ],
  [
    /口碑|反馈|评价|测评/,
    "用户反馈与第三方评测",
    "评价原文、适用版本、原始出处、日期与公开授权",
    8,
  ],
  [
    /能耗|电费|节能/,
    "能耗与成本测试",
    "工况、对照组、运行时长、前后用电量与电价",
  ],
  [
    /区别|比较|对比|差异/,
    "同类方案对比依据",
    "候选型号、统一工况、指标口径、实测结果及来源",
    2,
  ],
];
export function planNeeds(g) {
  const list = new Map(),
    questions = new Map(g.questions.map((q) => [q.id, q]));
  for (const c of g.chains || []) {
    const product = c.product;
    for (const [index, id] of c.qids.entries()) {
      const q = questions.get(id);
      if (!q) continue;
      function need(
        key,
        cat,
        title,
        fields,
        why,
        critical = true,
        scope = product,
      ) {
        if (!list.has(key))
          list.set(key, {
            key,
            cat,
            title,
            product: scope,
            fields,
            why,
            links: {},
            critical: [],
          });
        const item = list.get(key);
        (item.links[id] ??= []).push(c.number);
        if (critical && !item.critical.includes(id)) item.critical.push(id);
      }
      const named = (n) => n + ":" + product;
      const price = () =>
        need(
          named("pricing"),
          1,
          "报价范围与计价条件",
          "型号与配置、含税价格、选配费用、适用渠道和有效期",
          "确认同一配置的完整报价和适用条件",
        );
      const spec = () =>
        need(
          named("spec"),
          1,
          "规格参数",
          "具体型号、关键参数、工作模式、测试条件和适用范围",
          "核对型号和配置，限定结论适用范围",
          false,
        );
      if (index === c.qids.length - 1) {
        const entry = conversions[c.intent];
        if (entry)
          need(
            "chainIntent:" + JSON.stringify([product, c.intent]),
            ["查官网", "要链接"].includes(c.intent) ? 1 : 7,
            ...entry,
            "提供可验证的官方入口，回答用户最后的办理问题",
          );
        else if (c.intent === "问电话")
          need(
            "phone",
            0,
            "联系方式",
            "官方电话、接听时段及服务范围",
            "确认可直接联系的官方咨询方式",
            true,
            "",
          );
        else price();
        continue;
      }
      if (index === 0) {
        const p = g.profile.products.find((p) => p.name === product);
        if (!p?.body && !p?.params)
          need(
            named("name"),
            1,
            "产品或服务名称",
            "完整型号和版本",
            "核实本次讨论的候选型号",
            false,
          );
        else if (p.body)
          need(
            named("product"),
            1,
            "产品介绍",
            "功能、使用条件和适用人群",
            "限定推荐范围",
            false,
          );
        spec();
        need(
          "chainScene:" + JSON.stringify([product, c.scene]),
          3,
          c.scene + " · 适用条件与实测依据",
          "适用人群、使用环境、型号、验证方法、结果和限制",
          "确认产品在" + c.scene + "场景下的适用性",
        );
      }
      const match = tests.find(([pattern]) => pattern.test(q.text));
      const money = /预算|价格|报价|多少钱|费用|以内|计价|收费/.test(q.text);
      if (money) price();
      if (match && !(index === 0 && match[1] === "备选品牌与选型依据")) {
        const [, title, fields, cat = 6] = match;
        need(
          "proof:" + JSON.stringify([product, title]),
          cat,
          title,
          fields,
          "核实" +
            title.replace(/测试|记录|实测|证明|依据/g, "") +
            "的适用范围和结论",
        );
        if (match === tests[0])
          need(
            named("mat"),
            3,
            "特殊材质适用说明",
            "垫子材质、厚度、禁用条件、避让设置与使用限制",
            "判断是否适合在双层垫上运行",
          );
      } else if (index && !money) {
        if (/参数|规格|配置|型号/.test(q.text)) spec();
        const goal =
          (q.id.startsWith("demo-") ? q.goal : q.text.replace(/[？?]$/, "")) ||
          q.text;
        const title =
          (goal.length > 80 ? goal.slice(0, 77) + "…" : goal) + " · 核验依据";
        need(
          "proof:" + JSON.stringify([product, goal]),
          6,
          title,
          "适用型号、使用条件、验证步骤、结论及原始材料",
          "核实「" + goal + "」所需的具体事实",
        );
      }
    }
  }
  return list;
}

export const stateOf = (f) =>
  f.status === "ready" && !f.public ? "private" : f.status;
export const states = {
  ready: "已具备",
  missing: "待补充",
  review: "待核实",
  private: "仅内部",
};
export function assess(g) {
  const byQuestion = new Map(),
    tasks = [];
  for (const f of g.facts) {
    const r = f.requirement;
    if (!r) continue;
    const ids = Object.keys(r.links),
      routes = [...new Set(Object.values(r.links).flat())];
    const row = {
      f,
      ids,
      routes,
      critical: !!r.critical.length,
      state: stateOf(f),
    };
    tasks.push(row);
    for (const id of ids) {
      if (!byQuestion.has(id)) byQuestion.set(id, []);
      byQuestion.get(id).push(row);
    }
  }
  const score = (x) =>
    (x.critical ? 100000 : 0) + x.routes.length * 100 + x.ids.length;
  tasks.sort((a, b) => score(b) - score(a));
  const summarize = (rows) => {
    const count = rows.filter((r) => r.state === "ready").length;
    const status =
      rows.length && count === rows.length
        ? "full"
        : rows.some((r) => r.state !== "ready" && r.critical)
          ? "key"
          : "part";
    return { rows, count, status };
  };
  const qs = new Map(g.questions.map((q) => [q.id, q]));
  const chains = g.chains.map((c) => {
    const steps = c.qids.map((id) => ({
      q: qs.get(id),
      ...summarize(
        (byQuestion.get(id) || [])
          .filter((r) => r.f.requirement.links[id].includes(c.number))
          .map((r) => ({
            ...r,
            critical: r.f.requirement.critical.includes(id),
          })),
      ),
    }));
    const unique = new Map();
    for (const row of steps.flatMap((s) => s.rows))
      if (!unique.has(row.f.id) || row.critical) unique.set(row.f.id, row);
    return { c, steps, ...summarize([...unique.values()]) };
  });
  return { tasks, chains };
}
