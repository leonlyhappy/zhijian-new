// Reference links describe editorial fit only. They are not endorsements,
// placements, or evidence for any of the customer's claims.
import {extraOutlets} from "./media-network.js";
export const outlets = {
  gong: {
    name: "中国工控网",
    domain: "gongkong.com",
    mark: "工",
    type: 0,
    sector: "工业自动化",
    reader: "电气工程师、设备选型人员",
    reason: "产品选型栏目适合对照型号、负载和适用条件，帮工程师缩小候选范围。",
    method: "企业供稿 · 先确认会员服务和署名规则",
    link: "https://www.gongkong.com/Static/service/member.aspx",
    label: "企业服务说明",
    sample: "https://www.gongkong.com/select/QuerySelectLink?bid=707&cid=0&pageIndex=12&pageSize=6",
  },
  ca: {
    name: "中国自动化网",
    domain: "ca168.com",
    type: 0,
    sector: "制造与自动化",
    reader: "设备厂、产线改造负责人",
    reason: "行业新闻与企业案例能讲清设备如何接入产线，适合解释改造范围与验收方法。",
    method: "企业案例供稿或采访提案 · 标明素材提供方",
    link: "https://news.ca168.com/201711/92805.html",
    label: "纺织自动化报道",
  },
  tex: {
    name: "纺织导报",
    domain: "texleader.com.cn",
    mark: "纺",
    type: 0,
    sector: "纺织机械",
    reader: "纺织厂设备主管、工艺工程师",
    reason: "读者关心纺机在不同工况下的表现，适合由现场团队提供工艺和能耗数据。",
    method: "技术论文投稿 · 备齐数据、作者与授权后按刊方要求送审",
    link: "https://www.texleader.com.cn/intro-33527.html",
    label: "投稿须知",
    sample: "https://www.texleader.com.cn/article-34524.html",
  },
  elec: {
    name: "电子发烧友网",
    domain: "elecfans.com",
    type: 0,
    logo: "png",
    sector: "电子与控制",
    reader: "电控工程师、系统集成商",
    reason: "选型和原理类文章适合拆解具体的技术问题，便于工程师复核配置依据。",
    method: "工程师署名技术分享 · 注明企业关系和资料版本",
    link: "https://m.elecfans.com/article/628052.html",
    label: "变频器选型文章",
  },
  zhihu: {
    name: "知乎",
    domain: "zhihu.com",
    type: 2,
    sector: "综合问答",
    reader: "初次选购者、采购决策人",
    reason: "用户通常从一个实际疑问开始，适合解释适用条件、选择误区和预算边界。",
    method: "专业答主或机构账号答疑 · 披露利益关系",
    link: "https://www.zhihu.com/",
    label: "平台首页",
  },
  vascat: {
    name: "Vascat 官网",
    domain: "vascat.es",
    type: 4,
    logo: "png",
    sector: "工业电机",
    reader: "电机试验工程师、项目参与方",
    reason: "示例官网案例提到了 Vascat，可先请相关方核对项目身份、设备分工和测试条件。",
    method: "项目方核实后再商议联合署名 · 未确认合作或刊发",
    link: "https://www.vascat.es/technologies/high-speed-motors/",
    label: "业务范围参考",
  },
  zol: {
    name: "中关村在线",
    domain: "zol.com.cn",
    type: 0,
    sector: "智能家电",
    reader: "关注横评和实测的家庭用户",
    reason: "家电评测常按测试场景拆解体验，适合同条件验证清洁效果。",
    method: "向评测编辑提案 · 披露样机和合作关系，结论由测试方给出",
    link: "https://jd.zol.com.cn/689/6890120_all.html",
    label: "清洁电器评测示例",
  },
  smzdm: {
    name: "什么值得买",
    domain: "smzdm.com",
    type: 2,
    sector: "家庭消费",
    reader: "注重预算与长期成本的家庭",
    reason: "用户会逐项比较套装和后续耗材，适合用真实清单解释持有成本。",
    method: "作者实用指南 · 标明价格时点和商业关系",
    link: "https://post.smzdm.com/p/az6w30qo/",
    label: "选购文章示例",
  },
  ithome: {
    name: "IT之家",
    domain: "ithome.com",
    type: 3,
    sector: "智能硬件",
    reader: "关注结构和实际体验的科技用户",
    reason: "产品体验栏目适合用拆机照片和操作记录解释结构差异。",
    method: "评测选题提案 · 保留编辑独立判断",
    link: "https://www.ithome.com/0/718/908.htm",
    label: "产品体验示例",
  },
  kr: {
    name: "36氪",
    domain: "36kr.com",
    type: 3,
    logo: "png",
    sector: "科技与商业",
    reader: "产业观察者、企业采购方",
    reason: "适合从企业业务和产品落地切入，解释服务对象和业务范围。",
    method: "提交报道线索 · 编辑决定是否采访",
    link: "https://www.36kr.com/seek-report",
    label: "寻求报道",
  },
  ...extraOutlets,
};
export const dimensions = [
  ["企业身份", [0], "主体登记资料、公开年报或受访者身份确认"],
  ["行业地位", [5], "注明统计范围、年份和方法的独立研究，奖项不能代替排名"],
  ["产品能力", [1], "对应型号的手册、适配清单和实物核对记录"],
  ["技术实力", [2, 6], "测试机构、测试方法、样本条件和原始记录"],
  ["应用场景", [3], "现场配置、工况与不适用条件"],
  ["客户案例", [4, 8], "参与方书面授权和可公开的项目记录"],
  ["产品效果", [6], "同条件对照数据和可复核的测试过程"],
  ["服务能力", [7], "有效服务条款及有日期的履约凭证"],
];
export function sector(g, product) {
  const key = g.profile.industry + " " + product;
  return /扫地|扫拖|智能清洁/.test(key)
    ? "clean"
    : /变频|伺服|工业自动化|运动控制/.test(key)
      ? "industrial"
      : "general";
}
// Outlet, evidence angle, decision stage, suggested page, article type,
// working title, what the writer should establish, preferred scenario.
export function recipes(g, product, qs) {
  const kind = sector(g, product);
  const m = product.match(/^[a-zA-Z]+[0-9][\w-]*/)?.[0] || product;
  const list = [];
  function add(...args) {
    list.push(args);
  }
  const signals = qs.map((q) => q.text + q.audience).join(" ");
  if (kind === "industrial") {
    const drive = /变频/.test(product);
    add(
      "gong",
      2,
      1,
      "detail",
      "选型指南",
      drive ? m + " 选型前，先核对电机类型和负载条件" : m + " 选型指南：哪些配置需要先确认？",
      "对照产品手册列出适配条件，区分已明确的规格和必须向厂商确认的配置。",
    );
    add(
      "gong",
      3,
      3,
      "products",
      "技术对照",
      m + " 与同类方案怎么比？一张选型对照表",
      "统一工况、版本与单位再对照，缺少同条件数据时只写比较方法。",
    );
    add(
      "ca",
      4,
      1,
      "detail",
      "方案解析",
      m + " 接入现有产线，哪些环节需要重新核对？",
      "沿设备接口、现场条件和验收流程解释实施范围。",
    );
    add(
      "ca",
      5,
      2,
      "cases",
      "案例访谈",
      m + " 项目复盘：从设备选定到现场验收",
      "邀请项目方说明设备承担的环节、现场约束和验收依据，未获许可不披露客户名称。",
    );
    add(
      "elec",
      3,
      1,
      "detail",
      "技术拆解",
      drive ? m + " 配同步和异步电机，分别要核对什么？" : m + " 的接口和控制要求怎么读？",
      "选一个具体参数解释适用条件，再给出可以按手册复核的配置清单。",
    );
    add(
      "elec",
      6,
      3,
      "detail",
      "验证方法",
      m + " 选型验证：如何设计一次可复核的对照测试？",
      "列清对照组、负载、采样时间与误差范围，实测前不预设优劣。",
    );
    if (/纺织|纺机/.test(signals)) {
      add(
        "tex",
        4,
        1,
        "detail",
        "行业应用",
        m + " 用于纺织产线，如何判断工况是否匹配？",
        "围绕纺机负载变化、启停频率和工艺约束列出适配条件。",
        "纺织",
      );
      add(
        "tex",
        6,
        0,
        "detail",
        "应用研究",
        "纺机改造节省了多少电？以 " + m + " 为候选的测算方法",
        "以相同工艺、产量和周期对齐能耗基线，保留计量记录。",
        "纺织",
      );
    }
    if (
      g.facts.some(
        (f) =>
          f.product === product &&
          /Vascat/i.test(f.title) &&
          f.status === "ready" &&
          f.public &&
          f.value?.trim(),
      )
    )
      add(
        "vascat",
        5,
        2,
        "cases",
        "项目方访谈",
        m + " 电机试验项目：测试端和负载端分别做了什么？",
        "先向案例涉及的公司确认项目与授权，再由现场工程师核对设备型号和测试流程。",
      );
  }
  if (kind === "clean") {
    add(
      "zol",
      6,
      3,
      "detail",
      "场景横评",
      product + " 清扫实测：同一块地面怎样比较残留？",
      "固定清扫面积、材质、运行模式和样本量，比较前后残留，附原始照片。",
    );
    add(
      "zol",
      2,
      1,
      "products",
      "选购指南",
      "选 " + product + " 前，哪些清扫能力值得现场试？",
      "把配置表转成门店能复现的试机步骤，标出适用场景。",
    );
    add(
      "ithome",
      3,
      1,
      "detail",
      "结构解析",
      product + " 的清扫组件，哪些地方影响日常维护？",
      "逐一核对实机结构、拆洗步骤和工具需求，配同角度照片。",
    );
    add(
      "ithome",
      4,
      0,
      "index",
      "体验手记",
      product + " 在不同户型里怎么试？",
      "用平面图标出转弯、门槛、低矮家具和不同地面，记录限制。",
    );
    add(
      "smzdm",
      7,
      4,
      "support",
      "费用清单",
      "买 " + product + " 之前，哪些费用需要另算？",
      "分开标明套装、耗材与上门费用，附报价时间和服务范围。",
    );
    add(
      "smzdm",
      2,
      3,
      "products",
      "版本对比",
      product + " 不同套装有哪些差别？",
      "核对型号、配件和耗材清单，避免只凭活动价判断。",
    );
  }
  add("zhihu", 4, 0, "index", "问题解答", "", "先用提问者的场景解释选择条件，再给出能自行核对的步骤。");
  add(
    "zhihu",
    7,
    4,
    "support",
    "采购问答",
    m + " 采购前，报价和售后要问清哪些事？",
    "区分基础报价、附加费用、服务范围和限制，提醒读者索取书面确认。",
  );
  add(
    "kr",
    0,
    2,
    "about",
    "企业访谈",
    (g.profile.short || g.profile.company) + " 的 " + m + " 主要解决谁的问题？",
    "从业务范围和用户需求切入，只引用可公开的企业介绍和产品资料。",
  );
  if (kind === "general") {
    add(
      "kr",
      4,
      1,
      "detail",
      "应用分析",
      product + " 适合哪些场景？落地前的判断条件",
      "从实际需求出发，按适用范围、投入和服务边界整理访谈问题。",
    );
    add(
      "zhihu",
      2,
      3,
      "products",
      "选购对比",
      "选择" + product + "，怎样对比不同方案？",
      "给出比较维度、资料出处和适用条件，避免无依据的结论。",
    );
  }
  return list;
}
