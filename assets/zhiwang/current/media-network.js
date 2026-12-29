// A placement has one primary channel. Platform cross-references never create copies.
export const MEDIA_VERSION = 3;
export const types = [
  "行业垂直媒体",
  "AI 平台生态媒体",
  "自媒体与问答社区",
  "财经科技媒体",
  "客户与合作伙伴",
  "权威媒体",
  "地方媒体",
  "综合门户媒体",
];
export const ecosystem = 1;
export const platforms = {
  doubao: {
    name: "豆包",
    icon: "doubao.png",
    relation: "同一生态",
    source: "https://www.bytedance.com/products-services?locale=zh",
    note: "字节跳动旗下渠道。图文讲选型，短视频用现场画面展示步骤。",
  },
  yuanbao: {
    name: "腾讯元宝",
    icon: "yuanbao.png",
    relation: "同一生态",
    source: "https://cloud.tencent.com/document/faq/1806/121804",
    note: "腾讯旗下渠道。公众号用于客户沟通，腾讯云的元宝搜索接口暂不支持公众号内容。",
  },
  qwen: {
    name: "千问",
    icon: "qwen.png",
    relation: "同一生态",
    source: "https://www.alibabagroup.com/en-US/ai-governance/qwen",
    note: "阿里生态。技术实现放在开发者社区，通俗解读可用 UC 大鱼号。",
  },
  wenxin: {
    name: "文心一言",
    icon: "wenxin.ico",
    relation: "同一生态",
    source: "https://www.baidu.com/more/",
    note: "百度生态。百家号适合回答具体问题，百度文库可提供有版本标记的资料。",
  },
  kimi: {
    name: "Kimi",
    icon: "kimi.ico",
    relation: "公开合作",
    source: "https://www.caixin.com/2025-04-28/102314058.html",
    note: "财新于 2025 年公布与 Kimi 的财经内容合作。报道须经编辑独立判断。",
  },
  nami: {
    name: "360 纳米",
    icon: "nami.svg",
    relation: "同一生态",
    source: "https://open.360kuai.com/home",
    note: "360 生态。可向快资讯提供面向大众的实用问答，发布前确认供稿资格。",
  },
  deepseek: {
    name: "DeepSeek",
    icon: "deepseek.png",
    relation: "公开检索建议",
    source: "https://api-docs.deepseek.com/zh-cn/guides/web_tools/",
    open: ["gong", "elec", "zol", "zhihu", "wenku", "ca"],
    note: "建议优先提供可查的规格、测试方法和问答原文。这里列的是公开网站，未确认专属媒体合作。",
  },
  zhipu: {
    name: "智谱清言",
    icon: "zhipu.png",
    relation: "公开检索建议",
    source: "https://docs.bigmodel.cn/cn/guide/start/introduction",
    open: ["caa", "cis", "tex", "ithome", "kr", "zhihu", "wenku"],
    note: "建议用行业资料、学会报告和技术分析解释适用条件。这里列的是公开网站，未确认专属媒体合作。",
  },
};
const platformAsset = (name) => "../report-fusion/platforms/" + name;
const editorial = "向编辑部提供报道线索，由编辑独立决定是否采用";
const local = "提供当地可核访的项目线索，确认采访授权后再联系编辑部";
const partner = "学术交流候选，需先核对征稿范围、署名和数据授权，尚未确认合作";
function outlet(
  type,
  name,
  domain,
  mark,
  sector,
  reader,
  reason,
  method = editorial,
  platform = "",
  icon = "",
) {
  const home = "https://" + domain + "/";
  return {
    type,
    name,
    domain: domain.replace(/^www\./, ""),
    mark,
    sector,
    reader,
    reason,
    method,
    platform,
    icon,
    home,
    link: home,
    label: "渠道主页",
  };
}
export const extraOutlets = {
  toutiao: outlet(
    1,
    "今日头条",
    "www.toutiao.com",
    "",
    "行业科普",
    "首次了解产品的读者",
    "用常见误区开头，配一个具体场景，方便读者快速判断是否值得进一步了解。",
    "头条号图文，注明资料来源和作者身份",
    "doubao",
    "assets/current/toutiao.png",
  ),
  douyin: outlet(
    1,
    "抖音",
    "www.douyin.com",
    "",
    "实物演示",
    "想看实际操作的用户",
    "演示时让画面同时出现设备、条件和读数，方便读者核对每一步。",
    "短视频脚本配图文说明，实拍前取得现场授权",
    "doubao",
    platformAsset("douyin.png"),
  ),
  wx: outlet(
    1,
    "微信公众号",
    "mp.weixin.qq.com",
    "",
    "客户服务",
    "已在咨询的客户",
    "把售前常见问题整理成可转发的清单，方便采购和使用方一起确认。",
    "企业账号发布服务说明，附条款版本",
    "yuanbao",
    platformAsset("wechat.png"),
  ),
  qqnews: outlet(
    1,
    "腾讯新闻",
    "news.qq.com",
    "腾",
    "产业新闻",
    "行业观察者、企业管理者",
    "以可公开的项目经过说明参与方各自做了什么，让读者区分产品能力和项目结果。",
    editorial,
    "yuanbao",
  ),
  aliyun: outlet(
    1,
    "阿里云开发者社区",
    "developer.aliyun.com",
    "云",
    "技术实践",
    "开发者、系统集成工程师",
    "面向实施人员给出环境、接口和验证步骤，方便读者复现集成过程。",
    "工程师署名技术文章，避免软性广告",
    "qwen",
  ),
  dayu: outlet(
    1,
    "UC 大鱼号",
    "mp.dayu.com",
    "UC",
    "实用指南",
    "比较不同方案的用户",
    "把专业术语换成买家会问的问题，按照使用场景说明哪些配置值得选。",
    "按大鱼号规则提交原创图文",
    "qwen",
  ),
  baijia: outlet(
    1,
    "百家号",
    "baijiahao.baidu.com",
    "",
    "搜索问答",
    "带着型号查询的用户",
    "直接回答一个型号问题，把关键条件和对应的手册章节放在一起。",
    "百家号原创问答，附官网原始出处",
    "wenxin",
    "assets/current/baidu.png",
  ),
  wenku: outlet(
    1,
    "百度文库",
    "wenku.baidu.com",
    "文",
    "技术文档",
    "需要下载核对资料的读者",
    "提供可逐项查验的参数表，标清适用版本、单位和更新时间。",
    "仅上传有公开授权的原创文档",
    "wenxin",
  ),
  caixin: outlet(
    1,
    "财新网",
    "www.caixin.com",
    "财",
    "财经报道",
    "产业研究人员、投资者",
    "财新曾公布与 Kimi 的财经内容合作。建议围绕公开披露的业务事实提供采访线索。",
    editorial,
    "kimi",
  ),
  kuai: outlet(
    1,
    "360 快资讯",
    "www.360kuai.com",
    "快",
    "实用资讯",
    "准备咨询和下单的用户",
    "把用户容易遗漏的限制条件写在前面，减少后续反复确认。",
    "先确认快传号或内容合作资质",
    "nami",
  ),
  cctv: outlet(
    5,
    "央视网",
    "www.cctv.com",
    "央",
    "生产现场",
    "关注制造业的公众",
    "通过看得见的操作和现场读数，解释生产线上具体的技术环节。",
  ),
  gmw: outlet(
    5,
    "光明网",
    "www.gmw.cn",
    "光",
    "科技科普",
    "技术研究者和科普读者",
    "把专业原理变成可演示的实验，邀请独立专家说明原理与边界。",
  ),
  tmt: outlet(
    3,
    "钛媒体",
    "www.tmtpost.com",
    "钛",
    "技术商业化",
    "管理者、技术决策人",
    "把设备投入和日常运维放在同一张成本表中，方便决策者判断回报条件。",
  ),
  people: outlet(
    5,
    "人民网",
    "www.people.com.cn",
    "人",
    "产业观察",
    "产业政策与公共议题读者",
    "从行业共性问题切入，提供可实地核查的企业实践及原始出处。",
  ),
  xinhua: outlet(
    5,
    "新华网",
    "www.news.cn",
    "新",
    "实体经济",
    "关注产业变化的读者",
    "聚焦一个可以核实的产业变化，用现场访谈和外部资料说明背景。",
  ),
  sznews: outlet(
    6,
    "深圳新闻网",
    "www.sznews.com",
    "深",
    "深圳产业",
    "深圳企业与本地读者",
    "以深圳企业的本地业务为线索，写清可以核实的服务与联系渠道。",
    local,
  ),
  south: outlet(
    6,
    "南方网",
    "www.southcn.com",
    "南",
    "广东产业",
    "广东产业链上下游企业",
    "适合从广东产业协作切入，说明企业的业务范围及实际分工。",
    local,
  ),
  zj: outlet(
    6,
    "浙江在线",
    "www.zjol.com.cn",
    "浙",
    "浙江产业",
    "浙江企业与本地读者",
    "从浙江企业的具体需求出发，邀约本地企业提供一手访谈。",
    local,
  ),
  sh: outlet(
    6,
    "东方网",
    "www.eastday.com",
    "沪",
    "上海产业",
    "上海企业与本地读者",
    "以本地企业为采访对象，说明项目范围及公开的服务信息。",
    local,
  ),
  bj: outlet(
    6,
    "北京日报客户端",
    "www.bjd.com.cn",
    "京",
    "北京产业",
    "北京企业与本地读者",
    "围绕本地需求核对企业的具体服务内容和交付条件。",
    local,
  ),
  sina: outlet(
    7,
    "新浪新闻",
    "news.sina.com.cn",
    "浪",
    "综合资讯",
    "第一次接触该行业的读者",
    "把行业标签拆成具体业务，方便读者了解企业提供什么。",
  ),
  sohu: outlet(
    7,
    "搜狐",
    "www.sohu.com",
    "搜",
    "消费与行业",
    "有采购意向的用户",
    "把复杂的购买流程拆开讲，让读者知道询价前要准备什么。",
  ),
  netease: outlet(
    7,
    "网易新闻",
    "news.163.com",
    "易",
    "产业与生活",
    "非专业读者",
    "从实际使用中的限制条件切入，解释产品在哪些情况下不适用。",
  ),
  yicai: outlet(
    3,
    "第一财经",
    "www.yicai.com",
    "一",
    "产业经济",
    "产业分析师、经营者",
    "联系公开经营资料，说明产品在企业主营业务中的位置和边界。",
  ),
  jiemian: outlet(
    3,
    "界面新闻",
    "www.jiemian.com",
    "界",
    "商业与产业",
    "企业采购方、产业观察者",
    "通过采购决策过程解释客户的取舍，明确哪些结论来自当事人。",
  ),
  bilibili: outlet(
    2,
    "哔哩哔哩",
    "www.bilibili.com",
    "B",
    "视频教程",
    "希望看懂原理的用户",
    "完整保留验证步骤和失败条件，让观众能对照自己的情况判断。",
    "发布知识视频及配套说明，标明样品和商业关系",
  ),
  red: outlet(
    2,
    "小红书",
    "www.xiaohongshu.com",
    "",
    "使用体验",
    "家庭消费者",
    "适合用具体户型与生活场景呈现体验差别。",
    "实测笔记，披露商业合作",
    "",
    platformAsset("xiaohongshu.png"),
  ),
  caa: outlet(
    4,
    "中国自动化学会",
    "www.caa.org.cn",
    "自",
    "学会交流候选",
    "自动化领域研究人员",
    "面向同行提交可以复核的应用方法，需保留详细测试记录和作者信息。",
    partner,
  ),
  cis: outlet(
    4,
    "中国仪器仪表学会",
    "www.cis.org.cn",
    "仪",
    "学会交流候选",
    "测量与控制工程师",
    "用完整的测量条件解释读数，适合讨论误差与复现方法。",
    partner,
  ),
};

// Each proposal has a distinct question, a source dimension and a publication condition.
// Additional coverage is selected per product. Corporate pitches run once per site.
export function networkRecipes(g, product, qs, kind, lead, refs) {
  const topics = [];
  const company = g.profile.short || g.profile.company;
  const m = product.match(/^[a-zA-Z]+[0-9][\w-]*/)?.[0] || product;
  const industrial = kind === "industrial",
    clean = kind === "clean";
  const signals = qs.map((q) => q.text).join(" ");
  const verified = refs.flatMap((r) => r.facts).filter((f) => !f.product || f.product === product);
  const companyText = [g.profile.company, ...verified.filter((f) => f.cat === 0).map((f) => f.value)].join(
    " ",
  );
  const locationText = companyText.replace(/(?:深圳|上海|北京)证券交易所/g, "");
  const relevant = (...cats) => verified.some((f) => cats.includes(f.cat));
  const canShow = industrial || clean || relevant(1, 2, 6);
  const buying = /价格|售后|报价|咨询|采购|购买|服务|收费|费用|预算|合同/.test(signals);
  const compare = /区别|差异|对比|比较|选择|选型|推荐/.test(signals);
  const measured = /验证|测试|实测|数据|效果|节能|成本/.test(signals);
  const business = lead && company && relevant(0);
  const caseStudy = verified.some((f) => f.cat === 4 && (f.product === product || f.title.includes(m)));
  const add = (key, dim, stage, page, format, title, hint) =>
    topics.push([key, dim, stage, page, format, title, hint]);

  add(
    "toutiao",
    4,
    0,
    "products",
    "场景答疑",
    `${m} 适合谁用？先从日常遇到的难题说起`,
    "挑一个常见误区，列出适用场景、前置条件和不适用的情况。",
  );
  if (compare)
    add(
      "toutiao",
      2,
      3,
      "detail",
      "选型误区",
      `选 ${m} 时只看一个参数，可能会忽略什么？`,
      "选两个相互影响的指标，给出同单位的比较示例和产品手册页码。",
    );
  if (canShow)
    add(
      "douyin",
      2,
      1,
      "detail",
      "演示脚本",
      industrial ? `看懂 ${m} 的铭牌，选型前要确认哪几项？` : `镜头下的 ${m}，如何核实一项关键功能？`,
      "镜头依次展示型号、对应的说明书和核对结果。没有现场素材时保留为脚本。",
    );
  if (buying || relevant(7))
    add(
      "wx",
      7,
      4,
      "support",
      "服务说明",
      `咨询 ${m} 的售后，哪些凭证和信息要提前准备？`,
      "按报修入口、需要的凭证、收费边界整理清单，服务时间以有效条款为准。",
    );
  if (caseStudy)
    add(
      "qqnews",
      5,
      2,
      "cases",
      "现场报道",
      `一个 ${m} 项目里，供应商和客户分别负责什么？`,
      "按时间还原双方分工，核实项目方授权、验收记录及可公开范围。",
    );
  if (industrial || /软件|云计算|数字化|接口|开发|信息技术/.test(product + g.profile.industry))
    add(
      "aliyun",
      3,
      1,
      "detail",
      "集成笔记",
      `${m} 接入系统前，如何整理接口与版本兼容表？`,
      "按现场系统版本、支持的接口、边界条件逐项列明，附环境和兼容性验证记录。",
    );
  if (compare)
    add(
      "dayu",
      4,
      3,
      "products",
      "选购指南",
      `哪些使用条件会改变 ${m} 的配置选择？`,
      "从两个不同场景对照必选项和可选项，不给未经验证的统一结论。",
    );
  add(
    "baijia",
    2,
    1,
    "detail",
    "型号问答",
    `如何查到 ${m} 的规格和适用范围？`,
    "从完整型号查到资料版本与适用条件，为读者标注具体出处。",
  );
  if (canShow)
    add(
      "wenku",
      2,
      1,
      "detail",
      "核对表",
      `${m} 参数核对表：规格、单位与资料版本`,
      "一行对应一个参数，补充取值范围、单位、来源章节和更新日期。",
    );
  if (business && /上市|年报|股票代码/.test(companyText.replace(/(?:未|非|拟|尚未)上市/g, "")))
    add(
      "caixin",
      0,
      2,
      "about",
      "财经报道线索",
      `从公开披露看${company}的业务构成与产品布局`,
      "核对企业主体、上市信息和最新年报。只给出可追踪的业务事实，不推算产品营收。",
    );
  if (buying || compare)
    add(
      "kuai",
      7,
      4,
      "support",
      "避坑指南",
      `购买 ${m} 前，哪些交付条件要写进报价单？`,
      "逐条核对报价是否包含安装、培训和后续支持，未明确的项目列为待确认。",
    );

  if (business) {
    add(
      "sina",
      0,
      2,
      "about",
      "企业解读",
      `${company}提供什么服务，面向哪些行业？`,
      "依据主体信息和官网业务目录区分企业主营业务、具体产品与合作方服务。",
    );
    if ((industrial || clean) && relevant(1, 3))
      add(
        "people",
        4,
        0,
        "products",
        "产业选题线索",
        `从${company}的应用场景看行业需求如何变化`,
        "提供可独立采访的用户线索，结合公开行业数据说明需求。缺少公共议题时不建议送稿。",
      );
    if (
      industrial &&
      caseStudy &&
      measured &&
      verified.some(
        (f) => f.cat === 4 && /负载电机/.test(f.value) && (f.product === product || f.title.includes(m)),
      )
    )
      add(
        "cctv",
        5,
        2,
        "cases",
        "现场演示线索",
        `镜头里的电机试验，${m} 如何参与负载控制？`,
        "需确认现场可拍摄、实验过程可复现，并有技术人员解释测试目的及行业意义。",
      );
    if (industrial && relevant(1, 2))
      add(
        "gmw",
        2,
        1,
        "detail",
        "技术科普线索",
        `从 ${m} 看工业控制，设备怎样响应负载变化？`,
        "以通用原理为主，产品只作示例，准备公开手册和可独立采访的工程师名单。",
      );
    if (caseStudy && measured)
      add(
        "xinhua",
        5,
        2,
        "cases",
        "一线走访线索",
        `走进生产一线，${m} 在实际项目中承担哪一步？`,
        "需有独立采访价值、可走访现场及客户授权，不能用单个案例推断行业成效。",
      );
    if (industrial || clean)
      add(
        "yicai",
        0,
        2,
        "about",
        "产业分析",
        `${company}在上下游产业链中承担哪些环节？`,
        "将企业公开业务与上下游分工对应，外购环节和自有业务分开核实。",
      );
    const regions = [
      ["sznews", /深圳/, "深圳"],
      ["south", /广东|深圳|广州|东莞|佛山|珠海|惠州/, "广东"],
      ["zj", /浙江|杭州|宁波|嘉兴|温州/, "浙江"],
      ["sh", /上海/, "上海"],
      ["bj", /北京/, "北京"],
    ];
    for (const [key, test, city] of regions.filter(([, re]) => re.test(locationText))) {
      add(
        key,
        0,
        2,
        "about",
        "地方采访线索",
        key === "south"
          ? `广东产业配套中，${company}能提供哪些产品与服务？`
          : `${city}企业观察：走访${company}的业务团队`,
        "核对实际经营地、当地业务与可采访团队，注册地址不代表本地交付能力。",
      );
    }
  }
  if (buying)
    add(
      "sohu",
      7,
      4,
      "support",
      "询价指南",
      `第一次询价 ${m}，怎样描述需求才能得到可比的报价？`,
      "将需求整理成可复用的询价模板，写明使用条件、数量和服务地区。",
    );
  if (compare)
    add(
      "netease",
      4,
      3,
      "products",
      "场景辨析",
      `哪些情况下应先试用，再决定是否选 ${m}？`,
      "列出必须通过试用确认的限制，避免把适用范围扩大到未经验证的场景。",
    );
  if (caseStudy)
    add(
      "jiemian",
      5,
      2,
      "cases",
      "采购复盘",
      `为什么把 ${m} 放进候选清单？从项目方的采购过程看取舍`,
      "采访项目决策人，交代初始限制、备选项和最终的取舍依据。",
    );
  if (measured && compare && (industrial || clean))
    add(
      "tmt",
      6,
      3,
      "detail",
      "成本拆解",
      `评估 ${m} 的使用成本，除了采购价还要算什么？`,
      "按同一使用周期分列初始投入、能耗、维护和停机成本，不承诺固定回收期。",
    );
  if (measured && canShow)
    add(
      "bilibili",
      6,
      3,
      "detail",
      "验证教程",
      `怎样设计一次公平的 ${m} 对照演示？`,
      "展示基线、样本、操作和原始记录。没有实测素材时只说明实验设计。",
    );
  if (clean)
    add(
      "red",
      4,
      1,
      "detail",
      "实测笔记",
      `${m} 在不同户型里使用，哪些地方要先量尺寸？`,
      "用实际户型和测量照片标清通过限制，不借其他机型的体验得出结论。",
    );
  if (industrial) {
    add(
      "caa",
      3,
      1,
      "detail",
      "技术交流提案",
      `${m} 的控制方案如何界定适用工况？`,
      "准备可复现的实验设置、工况范围和技术审阅记录，再按学会活动要求投稿。",
    );
    if (measured)
      add(
        "cis",
        6,
        3,
        "detail",
        "测量方法提案",
        `测试 ${m} 时，采样周期和误差会怎样影响结果？`,
        "给出仪表校准信息、采样间隔和原始记录，明确误差范围。",
      );
  }
  return topics;
}
