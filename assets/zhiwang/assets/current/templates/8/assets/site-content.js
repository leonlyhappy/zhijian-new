/**
 * 第 5 套模板唯一客户内容入口。
 * 新客户建站只修改本文件，不修改 app.js、app.css 或 index.html。
 * 所有 route/href 必须以 / 开头，且与本文件中的页面 route 完全一致。
 */
export const SITE_CONTENT = {
  version: "2.0",

  seo: {
    language: "zh-CN",
    siteName: "路笺租车",
    homeTitle: "路笺租车｜短租自驾、月租与企业租车",
    titleTemplate: "{page}｜路笺租车",
    defaultDescription: "路笺租车提供短租自驾、月租和企业租车服务。在线查询车型、门店、租金及取还车规则。",
    keywords: "租车,短租自驾,月租,企业租车",
    ogImage: "assets/original/shangtu-rental.webp"
  },

  brand: {
    name: "路笺租车",
    homeAriaLabel: "路笺租车首页",
    headerAction: { label: "立即订车", href: "/customer-service/booking" }
  },

  ui: {
    skipLinkLabel: "跳到主要内容",
    homeLabel: "首页",
    mainNavAriaLabel: "主导航",
    mobileNavAriaLabel: "移动端导航",
    openMenuLabel: "打开菜单",
    closeMenuLabel: "关闭菜单",
    previousSlideLabel: "上一张",
    nextSlideLabel: "下一张",
    slideLabelTemplate: "查看第 {index} 张",
    detailActionLabel: "了解详情",
    readArticleLabel: "阅读全文",
    formSuccessMessage: "内容已整理，请通过已确认的渠道联系。"
  },

  navigation: {
    sections: [
      {
        label: "车型", href: "/vehicles", introLabel: "路笺租车", introTitle: "先看用途，再选车型",
        introDescription: "座位数、行李空间、能源类型、续航和参考租金都在这里。",
        groups: [
          { title: "日常用车", links: [{ label: "全部车型", href: "/vehicles" }, { label: "经济型轿车", href: "/vehicles/city-lite" }, { label: "舒适型 SUV", href: "/vehicles/family-suv" }] },
          { title: "商务及长途", links: [{ label: "七座商务车", href: "/vehicles/business-seven" }, { label: "长续航 SUV", href: "/vehicles/coast-gt" }] }
        ]
      },
      {
        label: "租车服务", href: "/products", introLabel: "路笺租车", introTitle: "短租、长租都能选",
        introDescription: "按租期和用车场景选择服务，费用包含什么、哪些项目另收费都会提前说明。",
        groups: [
          { title: "个人租车", links: [{ label: "租车服务", href: "/products" }, { label: "短租自驾", href: "/products/day-rental" }, { label: "周末套餐", href: "/products/weekend-trip" }] },
          { title: "长租服务", links: [{ label: "月租服务", href: "/products/monthly-flex" }, { label: "企业租车", href: "/products/corporate" }] }
        ]
      },
      {
        label: "新闻资讯", href: "/news", introLabel: "路笺租车", introTitle: "第一次租车也不慌",
        introDescription: "取车验车、雨天驾驶和自驾路线等实用信息，出发前几分钟就能看懂。",
        groups: [
          { title: "租车须知", links: [{ label: "用车指南", href: "/news" }, { label: "取车验车注意事项", href: "/news/pickup-check" }, { label: "雨天行车注意事项", href: "/news/rainy-drive" }] },
          { title: "自驾攻略", links: [{ label: "沿海两日自驾攻略", href: "/news/coastal-route" }] }
        ]
      },
      {
        label: "常见问题", href: "/customer-service/faq", introLabel: "路笺租车", introTitle: "租车前后常见问题",
        introDescription: "证件、押金、续租和取还车安排，先在这里查清楚。",
        groups: [{ title: "帮助中心", links: [{ label: "全部常见问题", href: "/customer-service/faq" }, { label: "在线订车", href: "/customer-service/booking" }] }]
      },
      {
        label: "客户服务", href: "/customer-service", introLabel: "路笺租车", introTitle: "订车、取车、还车都好办",
        introDescription: "查询门店、提交预订，或者了解证件、押金、续租和异地还车规则。",
        groups: [
          { title: "订车取车", links: [{ label: "服务中心", href: "/customer-service" }, { label: "在线订车", href: "/customer-service/booking" }, { label: "门店查询", href: "/customer-service/stations" }] },
          { title: "帮助中心", links: [{ label: "常见问题", href: "/customer-service/faq" }] }
        ]
      },
      {
        label: "服务保障", href: "/after-sales", introLabel: "路笺租车", introTitle: "用车途中有人管",
        introDescription: "车辆故障、事故报案、道路救援和保险理赔，按步骤处理更省心。",
        groups: [
          { title: "用车保障", links: [{ label: "服务保障", href: "/after-sales" }, { label: "道路救援", href: "/after-sales/rescue" }, { label: "车辆检查与保养", href: "/after-sales/maintenance" }] },
          { title: "事故与理赔", links: [{ label: "事故及理赔流程", href: "/after-sales/insurance" }] }
        ]
      },
      {
        label: "加盟合作", href: "/dealer", introLabel: "路笺租车", introTitle: "申请成为城市合作伙伴",
        introDescription: "查看加盟条件、支持内容和申请流程，提交资料后由工作人员联系。",
        groups: [
          { title: "了解加盟", links: [{ label: "加盟介绍", href: "/dealer" }, { label: "加盟支持", href: "/dealer/support" }, { label: "加盟条件", href: "/dealer/requirements" }] },
          { title: "申请加盟", links: [{ label: "加盟流程", href: "/dealer/process" }] }
        ]
      }
    ]
  },

  footer: {
    brandDescription: "提供短租自驾、月租和企业租车服务。车型、租金、押金、保障和取还车规则以订单页面为准。",
    columns: [
      { title: "租车服务", links: [{ label: "全部车型", href: "/vehicles" }, { label: "短租与长租", href: "/products" }, { label: "用车指南", href: "/news" }, { label: "加盟合作", href: "/dealer" }] },
      { title: "帮助中心", links: [{ label: "在线订车", href: "/customer-service/booking" }, { label: "门店查询", href: "/customer-service/stations" }, { label: "常见问题", href: "/customer-service/faq" }, { label: "24 小时救援", href: "/after-sales/rescue" }] }
    ],
    contactTitle: "联系我们",
    contacts: [{ label: "订车热线", value: "请以正式公布的信息为准" }, { label: "客服时间", value: "08:00—22:00" }, { label: "道路救援", value: "24 小时" }, { label: "客服邮箱", value: "联系邮箱待公布" }],
    copyright: "© 2026 路笺租车 版权所有",
    legalText: "隐私政策　用户协议　经营资质公示"
  },

  chat: {
    title: "在线客服",
    description: "想咨询车型、价格、押金或异地还车？请填写用车信息，客服会根据实际库存回复。",
    action: { label: "填写用车信息", href: "/customer-service/booking" },
    openAriaLabel: "打开在线客服"
  },

  home: {
    heroAriaLabel: "精选出行场景",
    heroSlides: [
      { image: { src: "assets/original/shangtu-rental.webp", alt: "车辆行驶在山海公路" }, kicker: "短租自驾 · 月租 · 企业租车", title: "想去哪儿，现在就出发", description: "选好城市、取还车时间和门店，就能查看可租车型和费用明细。", primaryAction: { label: "立即订车", href: "/customer-service/booking" }, secondaryAction: { label: "查看车型", href: "/vehicles" } },
      { image: { src: "assets/original/shangtu-rental-2.webp", alt: "家庭驾驶车辆周末出游" }, kicker: "周末自驾", title: "周末带上家人，一起去走走", description: "SUV、七座商务车等多种车型可选，儿童安全座椅可按需加租。", primaryAction: { label: "立即订车", href: "/customer-service/booking" }, secondaryAction: { label: "查看车型", href: "/vehicles" } },
      { image: { src: "assets/original/shangtu-rental-3.webp", alt: "商务车辆接待出行" }, kicker: "企业租车", title: "接待、差旅、驻场，用车统一安排", description: "支持多车型配置、统一对账和月结申请，方便企业集中管理。", primaryAction: { label: "立即订车", href: "/customer-service/booking" }, secondaryAction: { label: "查看车型", href: "/vehicles" } },
      { image: { src: "assets/original/shangtu-rental-4.webp", alt: "车辆在长途公路安全行驶" }, kicker: "24 小时道路救援", title: "路上遇到问题，随时联系我们", description: "车辆故障或发生事故时，客服会协助报案、救援和后续处理。", primaryAction: { label: "立即订车", href: "/customer-service/booking" }, secondaryAction: { label: "查看车型", href: "/vehicles" } }
    ],
    catalogSection: { eyebrow: "热门车型", title: "按人数和用途选车", description: "市区代步选经济型轿车，家庭出游选 SUV，多人接待可选七座商务车。", action: { label: "查看全部车型", href: "/vehicles" } },
    advantages: [
      { marker: "01", title: "取车时共同验车", description: "车身已有划痕、当前里程、油量或电量都会写入车辆交接单。" },
      { marker: "02", title: "付款前看清费用", description: "租金、基础保障、押金、超里程和异地还车费都会在订单中列明。" },
      { marker: "24h", title: "全天道路救援", description: "车辆故障或发生事故时，可随时联系救援客服协助处理。" }
    ],
    articleSection: { eyebrow: "用车指南", title: "第一次租车，先看这些", action: { label: "查看更多指南", href: "/news" } },
    assuranceBanner: {
      image: { src: "assets/original/shangtu-rental-5.webp", alt: "工作人员进行车辆交付检查" }, eyebrow: "服务保障", title: "从取车到还车，每一步都有人协助",
      description: "取车前完成车辆检查，用车途中提供 24 小时道路救援，发生事故时协助报案和保险理赔。",
      points: ["24 小时道路救援", "取车验车有记录", "事故理赔协助"], action: { label: "查看服务保障", href: "/after-sales" }
    }
  },

  catalog: {
    listRoute: "/vehicles",
    listPage: {
      hero: { eyebrow: "车型查询", title: "全部车型", description: "根据同行人数、行李数量和出行距离，选择更合适的车型。", image: { src: "assets/original/shangtu-rental.webp", alt: "多种租赁车型展示" } },
      section: { eyebrow: "四类车型可选", title: "常用车型", description: "页面展示车型和价格仅供参考。实际可租车辆及价格，请选择取还车城市、门店和时间后查询。" },
      cta: { title: "不知道该选哪款车？", description: "告诉我们几个人、带多少行李、准备开多远，客服可以帮您推荐。", action: { label: "填写用车信息", href: "/customer-service/booking" } }
    },
    detail: {
      heroEyebrow: "车型详情", attributeIntro: "选车时主要看座位数、行李空间、能源类型、续航和每天包含的基础里程。实际配置以门店交付车辆为准。",
      factsTitle: "车辆信息", featuresTitle: "租车费用包含", bookingTitle: "预订说明",
      bookingDescription: "租金会随城市、门店、日期和库存变化。节假日价格、车辆押金、违章押金、增值保障及其他费用，请以提交订单前显示的费用明细为准。",
      sideEyebrow: "参考租金", sideDescription: "选择取还车城市、门店和时间后，可查询实时库存和订单总价。",
      primaryAction: { label: "预订该车型", href: "/customer-service/booking" }, secondaryAction: { label: "查看其他车型", href: "/vehicles" }
    },
    items: [
      { route: "/vehicles/city-lite", name: "经济型轿车", code: "LJ C1", image: { src: "assets/original/shangtu-rental-1.webp", alt: "经济型轿车城市道路行驶" }, tag: "日常代步 / 市区通勤", price: "¥168/天起", summary: "车身小、好开好停，适合两人出行、市区通勤和临时代步。", attributes: [{ label: "核载人数", value: "4 座" }, { label: "能源类型", value: "纯电" }, { label: "参考续航", value: "约 420 公里" }, { label: "取还方式", value: "门店取还，异地还车需确认" }], features: ["参考价含车辆租金及基础保障", "每日含 200 公里基础里程", "后备厢可放 2 个 20 英寸行李箱"] },
      { route: "/vehicles/family-suv", name: "舒适型 SUV", code: "LJ X5", image: { src: "assets/original/shangtu-rental-2.webp", alt: "舒适型 SUV 家庭出游" }, tag: "家庭出游 / 周边自驾", price: "¥328/天起", summary: "乘坐空间宽敞，后备厢装得下全家行李，适合周末出游和短途自驾。", attributes: [{ label: "核载人数", value: "5 座" }, { label: "能源类型", value: "油电混合" }, { label: "参考续航", value: "约 860 公里" }, { label: "取还方式", value: "门店取还，异地还车需确认" }], features: ["可加租儿童安全座椅", "每日含 300 公里基础里程", "配备倒车影像和驾驶辅助功能"] },
      { route: "/vehicles/business-seven", name: "七座商务车", code: "LJ M7", image: { src: "assets/original/shangtu-rental-3.webp", alt: "七座商务车接待出行" }, tag: "商务接待 / 多人出行", price: "¥468/天起", summary: "二排独立座椅，乘坐舒适，适合机场接送、会务接待和多人出行。", attributes: [{ label: "核载人数", value: "7 座" }, { label: "能源类型", value: "燃油" }, { label: "参考续航", value: "一箱油约 760 公里" }, { label: "取还方式", value: "部分门店支持送车上门" }], features: ["部分门店支持送车上门", "企业客户可申请月结", "交付前完成车辆清洁和车况检查"] },
      { route: "/vehicles/coast-gt", name: "长续航 SUV", code: "LJ R6", image: { src: "assets/original/shangtu-rental-4.webp", alt: "长续航 SUV 跨城行驶" }, tag: "跨城出行 / 长途自驾", price: "¥398/天起", summary: "续航长、乘坐安静，适合跨城办事、长途自驾和连续多日用车。", attributes: [{ label: "核载人数", value: "5 座" }, { label: "能源类型", value: "增程式" }, { label: "参考续航", value: "约 1100 公里" }, { label: "取还方式", value: "跨城还车需提前确认" }], features: ["每日含 400 公里基础里程", "取车前完成长途车况检查", "异地还车需根据城市和门店另行确认"] }
    ]
  },

  plans: {
    listRoute: "/products",
    listPage: {
      hero: { eyebrow: "短租与长租", title: "租车服务", description: "临时用几天、周末自驾、按月租车或企业集中用车，都可以按实际需求选择。", image: { src: "assets/original/shangtu-rental-5.webp", alt: "租车服务交付场景" } },
      section: { eyebrow: "按租期选择", title: "四种常用租车方式", description: "租金会随城市、车型、日期和库存变化，实际费用以订车页面显示为准。" },
      cardActionLabel: "查看详情",
      cta: { title: "公司有长期或批量用车需求？", description: "可根据用车城市、车辆数量、租期和结算要求提供企业租车方案。", action: { label: "咨询企业租车", href: "/products/corporate" } }
    },
    detail: {
      heroEyebrow: "租车服务详情", introductionTitle: "服务介绍", factsPriceLabel: "参考价格", feeTitle: "费用说明",
      feeDescription: "订单总价由租金、基础保障、车辆整备、可选增值服务及其他可能产生的费用组成。车辆押金和违章押金会单独说明；超时、超里程、油电差额及异地还车费按订单规则结算。",
      noticeTitle: "预订前请说明", noticeDescription: "如需跨城还车、增加驾驶人、携带宠物或大件行李，或者需要儿童安全座椅，请在订车时说明，以便确认服务是否可用。",
      sideEyebrow: "参考价格", sideDescription: "填写地区、网点、日期和具体需求后，系统会显示实时库存和订单价格。",
      primaryAction: { label: "立即订车", href: "/customer-service/booking" }, secondaryAction: { label: "查看其他服务", href: "/products" }
    },
    items: [
      { route: "/products/day-rental", name: "短租自驾", image: { src: "assets/original/shangtu-rental-5.webp", alt: "短期租车交付" }, eyebrow: "租期 1—3 天", price: "¥168起", description: "适合临时代步、探亲接送和市内办事，可按小时选择取还车时间。", facts: [{ label: "费用包含", value: "车辆租金、基础保障及基础里程" }, { label: "车辆押金", value: "根据车型和信用情况确定" }, { label: "适用场景", value: "市内代步、临时用车" }] },
      { route: "/products/weekend-trip", name: "周末自驾套餐", image: { src: "assets/original/shangtu-rental.webp", alt: "周末家庭自驾出游" }, eyebrow: "租期 2—5 天", price: "¥598起", description: "适合周边游和家庭短途自驾，可加租儿童座椅，部分城市支持异地还车。", facts: [{ label: "费用包含", value: "两天车辆租金及基础保障" }, { label: "基础里程", value: "套餐内含 600 公里" }, { label: "适用场景", value: "周边游、家庭短途自驾" }] },
      { route: "/products/monthly-flex", name: "月租服务", image: { src: "assets/original/shangtu-rental-6.webp", alt: "长期租车服务" }, eyebrow: "30 天起租", price: "¥3,980起/月", description: "适合驻场项目、装修过渡和阶段性用车，租满一个月后可申请续租。", facts: [{ label: "服务内容", value: "定期保养提醒及基础保障" }, { label: "基础里程", value: "每月 3,000 公里" }, { label: "适用场景", value: "驻场项目、阶段性代步" }] },
      { route: "/products/corporate", name: "企业租车", image: { src: "assets/original/shangtu-rental-3.webp", alt: "企业商务用车" }, eyebrow: "按企业需求报价", price: "一企一价", description: "为差旅、接待和项目用车提供车辆配置、驾驶人管理、统一对账和月结服务。", facts: [{ label: "结算方式", value: "符合条件的企业可申请月结" }, { label: "管理服务", value: "统一管理车辆、驾驶人和账单" }, { label: "适用场景", value: "商务接待、团队差旅、项目驻场" }] }
    ]
  },

  articles: {
    listRoute: "/news",
    listPage: {
      hero: { eyebrow: "租车须知与自驾攻略", title: "用车指南", description: "取车怎么验车、雨天怎么开、周末路线怎么安排，常见问题一次说清楚。", image: { src: "assets/original/shangtu-rental-4.webp", alt: "安全自驾出行" } },
      section: { eyebrow: "最新内容", title: "租车须知与自驾攻略", description: "路线和安全提示仅供参考，出发前请再次查询天气、路况、限行和停车规定。" },
      cardActionLabel: "阅读全文"
    },
    detail: {
      focusTitle: "先看重点", noteTitle: "温馨提示",
      noteDescription: "本文为一般性用车提示，不能替代主管部门、保险机构或专业人员的现场意见。遇到紧急情况，请优先联系当地公共服务部门。",
      sideTitle: "更多用车指南", sideDescription: "查看取车验车、安全驾驶和自驾路线等内容。",
      primaryAction: { label: "返回用车指南", href: "/news" }, secondaryAction: { label: "查看道路救援", href: "/after-sales/rescue" }
    },
    items: [
      { route: "/news/pickup-check", title: "第一次租车，取车时要检查什么？", date: "2026.08.02", category: "租车须知", image: { src: "assets/original/shangtu-rental-1.webp", alt: "客户与工作人员共同验车" }, summary: "带齐证件只是第一步，车身划痕、油量或电量、随车物品和费用明细也要当场核对。", sections: [{ title: "核对订单和证件", body: "到店后先核对订单、身份证和驾驶证。实际驾驶人要和订单登记信息一致；需要增加驾驶人的，应在取车前完成登记。" }, { title: "记录车辆现状", body: "和工作人员一起绕车检查车身、轮胎、玻璃和内饰。发现已有划痕或破损，要拍照并写入车辆交接单，双方确认后再签字。" }, { title: "确认里程与费用", body: "最后确认当前里程、油量或电量、随车工具、还车时间和救援电话。对超时、超里程、异地还车等费用有疑问，要在开走前问清楚。" }] },
      { route: "/news/rainy-drive", title: "雨天开车，这 5 件事要提前检查", date: "2026.07.18", category: "安全用车", image: { src: "assets/original/shangtu-rental-4.webp", alt: "雨天车辆安全行驶" }, summary: "出发前检查雨刷、轮胎和灯光；上路后控制车速、拉大车距，遇到积水不要急踩油门。", sections: [{ title: "检查车辆状态", body: "发车前试一下雨刷和前后灯光，查看玻璃水是否充足、轮胎有没有明显损伤。若车辆提示胎压异常，应先联系门店处理。" }, { title: "降低速度并拉大车距", body: "雨天路面湿滑，制动距离会变长。行车时要降低车速、拉大跟车距离，变道和转弯尽量平稳，避免急加速和急刹车。" }, { title: "谨慎通过积水路段", body: "遇到不明深度的积水不要贸然通过。强降雨导致视线受阻时，应驶离主车道并选择安全地点停车，必要时联系道路救援。" }] },
      { route: "/news/coastal-route", title: "周末两天沿海自驾怎么安排？", date: "2026.06.30", category: "自驾攻略", image: { src: "assets/original/shangtu-rental.webp", alt: "沿海公路自驾路线" }, summary: "两天一夜不用赶行程：第一天看港口和日落，第二天沿海返程，途中安排两处休息点。", sections: [{ title: "第一天安排", body: "第一天建议上午取车，避开早高峰后出城。中午抵达海边小镇，下午步行游览老港和灯塔，傍晚在允许停车的观景点看日落。" }, { title: "第二天返程", body: "第二天走北段沿海公路返程，中间预留两次休息。家庭出行可优先选择后备厢较大的 SUV，并提前准备儿童安全座椅。" }, { title: "出发前核对", body: "出发前请查询当地天气、道路开放、限行和停车规定；新能源车型还要提前规划补能地点。" }] }
    ]
  },

  customerService: {
    listRoute: "/customer-service",
    landing: {
      hero: { eyebrow: "订车与帮助中心", title: "客户服务", description: "在线订车、查询门店、准备取车证件，或者查看续租、押金和异地还车等常见问题。", image: { src: "assets/original/shangtu-rental-3.webp", alt: "客户服务人员接待咨询" } },
      section: { eyebrow: "常用服务", title: "您想办理什么？", description: "订车前先确认取还车城市、门店和时间；取车时请携带本人有效身份证和驾驶证。" },
      cards: [
        { marker: "01", title: "在线订车", description: "选择取还车城市和时间，填写同行人数及其他用车需求。", action: { label: "立即订车", href: "/customer-service/booking" } },
        { marker: "02", title: "门店查询", description: "查看门店地址、营业时间及是否支持自助还车、送车上门。", action: { label: "查询门店", href: "/customer-service/stations" } },
        { marker: "03", title: "常见问题", description: "了解证件、费用、押金、续租、异地还车和故障处理。", action: { label: "查看常见问题", href: "/customer-service/faq" } }
      ],
      process: { eyebrow: "租车流程", title: "四步完成租车", steps: [{ title: "选择时间和门店", description: "填写取车、还车城市及时间。" }, { title: "选择车型", description: "查看库存、租金和费用明细。" }, { title: "提交订单", description: "填写驾驶人信息并完成支付。" }, { title: "到店取车", description: "核验证件、共同验车并签署交接单。" }] }
    },
    conversionPage: {
      route: "/customer-service/booking",
      hero: { eyebrow: "查询车辆和价格", title: "在线订车", description: "填写取还车城市、时间和用车人数，我们会根据可用车辆提供报价。", image: { src: "assets/original/shangtu-rental.webp", alt: "在线提交租车需求" } },
      intro: { eyebrow: "填写用车信息", title: "查车、比价、确认订单", description: "请选择取车城市、取还车日期和同行人数。如需异地还车、儿童安全座椅或增加驾驶人，可在备注中说明。", note: "提交前请阅读并同意隐私政策。我们仅将您填写的信息用于本次租车咨询。" },
      fields: [
        { id: "city", type: "select", label: "取车城市", placeholder: "请选择取车城市", required: true, options: ["杭州", "上海", "苏州", "宁波"] },
        { id: "people", type: "select", label: "用车人数", placeholder: "请选择用车人数", required: true, options: ["1—2 人", "3—5 人", "6—7 人"] },
        { id: "start", type: "date", label: "取车日期", required: true },
        { id: "end", type: "date", label: "还车日期", required: true },
        { id: "name", type: "text", label: "联系人姓名", placeholder: "请输入姓名", autocomplete: "name", required: true },
        { id: "phone", type: "tel", label: "手机号码", placeholder: "请输入手机号码", autocomplete: "tel", required: true },
        { id: "brief", type: "textarea", label: "其他用车需求", placeholder: "例如：需要儿童安全座椅、两位驾驶人、计划异地还车", required: false, full: true }
      ],
      submitLabel: "查询可用车辆"
    },
    locationsPage: {
      route: "/customer-service/stations",
      hero: { eyebrow: "取还车门店", title: "门店查询", description: "了解取还车地点、营业时间和可办理的服务；具体网点以订单确认为准。", image: { src: "assets/original/shangtu-rental-6.webp", alt: "门店与服务网点" } },
      section: { eyebrow: "取还车安排", title: "取还车门店", description: "节假日营业时间可能调整，取车前请以订单通知或门店电话确认为准。" },
      labels: { address: "门店地址", hours: "营业时间", action: "查看订车方式" }, actionHref: "/customer-service/booking",
      items: [
        { name: "取还车网点", region: "网点信息", address: "具体地址以订单确认为准", hours: "营业时间及服务范围请在下单前确认" }
      ]
    },
    faqPage: {
      route: "/customer-service/faq",
      hero: { eyebrow: "租车帮助中心", title: "常见问题", description: "租车证件、费用、押金、续租、异地还车和故障处理等问题，都可以在这里找到答案。", image: { src: "assets/original/shangtu-rental-2.webp", alt: "客户查看常见问题" } },
      section: { eyebrow: "租车前先了解", title: "大家经常问的问题" },
      items: [
        { question: "租车需要带哪些证件？", answer: "中国大陆客户取车时需出示本人有效身份证和有效驾驶证，驾驶证准驾车型应与所租车辆相符。港澳台及外籍客户所需材料，以预订页面和门店通知为准。" },
        { question: "页面价格包含哪些费用？", answer: "参考价格通常包含车辆租金和基础保障。车辆整备费、增值保障、儿童座椅、送车上门、超里程及异地还车等费用会根据订单另行显示，付款前请核对费用明细。" },
        { question: "车辆押金和违章押金怎么收？", answer: "押金额度根据车型、租期和信用情况确定，符合条件的订单可申请免押。还车验车后先处理车辆押金；违章押金需等待交通违法查询周期结束后再解冻，具体时间以订单和支付渠道为准。" },
        { question: "可以异地还车吗？", answer: "部分城市、门店和车型支持同城异店或跨城还车，可能收取异地还车费。是否可选及具体费用，以预订页面显示和客服确认为准。" },
        { question: "用车期间想续租怎么办？", answer: "请至少提前 24 小时申请续租。能否续租要看车辆后续订单和调度情况；续租成功后，费用按申请时的实时价格重新计算。" },
        { question: "车辆在路上发生故障怎么办？", answer: "先将车辆停在安全位置，打开双闪并放置警示标志，然后联系 24 小时道路救援。未经租车公司同意，请不要自行拆修车辆。" },
        { question: "还车时需要注意什么？", answer: "请按订单约定的时间和地点还车，油量或电量原则上应与取车时一致。和工作人员共同验车、确认随车物品并核对费用明细后，再完成还车。" }
      ]
    }
  },

  assurance: {
    listRoute: "/after-sales",
    landing: {
      hero: { eyebrow: "用车途中有问题，请及时联系我们", title: "服务保障", description: "取车前检查车辆，用车途中提供道路救援，发生事故时协助报案和保险理赔。", image: { src: "assets/original/shangtu-rental-5.webp", alt: "车辆服务保障检查" } },
      section: { eyebrow: "三项常用服务", title: "用车保障", description: "发生故障或事故时，请先确保人员安全，再根据页面指引联系客服处理。" },
      cards: [
        { marker: "24h", title: "道路救援", description: "车辆无法启动、轮胎故障或无法继续行驶时，可联系 24 小时救援客服。", action: { label: "查看救援流程", href: "/after-sales/rescue" } },
        { marker: "M", title: "车辆检查与保养", description: "交车前检查车况，长租车辆达到保养里程后协助预约服务点。", action: { label: "查看车辆保障", href: "/after-sales/maintenance" } },
        { marker: "I", title: "事故与保险理赔", description: "协助完成报警、保险报案、现场取证和理赔材料准备。", action: { label: "查看事故处理流程", href: "/after-sales/insurance" } }
      ],
      cta: { title: "车辆在路上发生故障？", description: "请把车辆停到安全位置，打开双闪并放好警示标志，然后联系 24 小时道路救援。", action: { label: "查看救援流程", href: "/after-sales/rescue" } }
    },
    details: [
      { route: "/after-sales/rescue", title: "24 小时道路救援", eyebrow: "车辆故障处理", description: "车辆抛锚、无法启动或发生故障时，请先把人和车转移到安全位置，再联系救援客服。", image: { src: "assets/original/shangtu-rental-4.webp", alt: "道路救援服务" }, sections: [{ title: "第一步：确保安全", body: "打开危险报警闪光灯，在车辆后方按规定放置警示标志。高速公路发生故障时，车内人员应尽快撤到护栏外，并拨打 12122。" }, { title: "第二步：联系救援", body: "告知客服订单号、车牌号、准确位置、行驶方向和车辆故障情况。客服会根据现场情况安排搭电、换胎、拖车或其他救援。" }, { title: "第三步：确认费用", body: "因车辆自身故障产生的救援，按订单保障范围处理；没油、没电、轮胎人为损坏、钥匙遗失等情况可能产生费用，派车前会告知。" }], sidePanel: { title: "需要帮助？", description: "如遇紧急情况，请先保障人员安全，再联系交警、急救或道路救援。", action: { label: "联系租车客服", href: "/customer-service/booking" } } },
      { route: "/after-sales/maintenance", title: "车辆检查与保养", eyebrow: "车辆管理", description: "每次交车前检查车况；长租期间达到保养里程后，由客服协助安排进店保养。", image: { src: "assets/original/shangtu-rental-5.webp", alt: "车辆检查与保养" }, sections: [{ title: "交车前检查", body: "门店会检查轮胎、刹车、灯光、雨刷、油液和随车工具，并记录油量或电量、当前里程和车辆外观。" }, { title: "长租车辆保养", body: "月租和企业长租车辆达到保养里程后，客服会提前提醒并协助预约附近服务点。未经确认，请勿自行拆修车辆。" }, { title: "维修期间用车", body: "如因车辆自身故障需要较长时间维修，是否提供替换车辆以及相关费用，按租车合同和车辆调度情况执行。" }], sidePanel: { title: "需要帮助？", description: "如需预约检查或保养，请准备订单号和当前车辆里程。", action: { label: "联系租车客服", href: "/customer-service/booking" } } },
      { route: "/after-sales/insurance", title: "事故处理与保险理赔", eyebrow: "发生事故怎么办", description: "发生交通事故后不要慌，先确认人员安全，再报警、报案并联系租车客服。", image: { src: "assets/original/shangtu-rental-2.webp", alt: "事故处理与保险服务" }, sections: [{ title: "先处理现场", body: "如有人员受伤，立即拨打 120 和 110。在确保安全的情况下，拍摄车辆位置、碰撞部位、道路标线和对方车辆信息。" }, { title: "及时报案", body: "第一时间联系路笺租车客服，并按指导联系交警和保险公司。不要私自维修车辆，也不要在责任不清时自行承诺赔偿。" }, { title: "提交理赔材料", body: "根据事故情况准备事故认定书、现场照片、驾驶证和行驶证等材料。赔付范围、免赔额和可能承担的费用，以订单保障方案、保险条款及事故责任认定为准。" }], sidePanel: { title: "需要帮助？", description: "请先保障人员安全，按页面步骤报警、报案并保存现场资料。", action: { label: "联系租车客服", href: "/customer-service/booking" } } }
    ]
  },

  partnership: {
    listRoute: "/dealer",
    landing: {
      hero: { eyebrow: "城市合作伙伴招募", title: "加盟合作", description: "欢迎具备汽车租赁运营经验、门店场地和服务团队的合作伙伴申请加盟。", image: { src: "assets/original/shangtu-rental-6.webp", alt: "城市业务合作洽谈" } },
      section: { eyebrow: "加盟前先了解", title: "加盟支持、条件和流程", description: "不同城市的市场和场地条件不同，是否符合加盟要求，以资料审核和实地考察结果为准。" },
      cards: [
        { marker: "01", title: "加盟支持", description: "了解选址、系统、运营培训、车辆管理和营销等支持内容。", action: { label: "查看加盟支持", href: "/dealer/support" } },
        { marker: "02", title: "加盟条件", description: "查看经营主体、团队、场地、资金和服务能力等基本要求。", action: { label: "查看加盟条件", href: "/dealer/requirements" } },
        { marker: "03", title: "加盟流程", description: "了解从提交申请、电话沟通、现场考察到正式营业的办理步骤。", action: { label: "查看加盟流程", href: "/dealer/process" } }
      ],
      form: {
        intro: { eyebrow: "提交加盟申请", title: "填写基本资料，等待工作人员联系", description: "请如实填写意向城市、现有业务、团队和场地情况。工作人员会先进行电话沟通，再安排后续评估。" },
        fields: [
          { id: "partner-name", type: "text", label: "申请人姓名", placeholder: "请输入姓名", required: true },
          { id: "partner-phone", type: "tel", label: "手机号码", placeholder: "请输入手机号码", required: true },
          { id: "partner-city", type: "text", label: "意向加盟城市", placeholder: "例如：浙江杭州", required: true },
          { id: "partner-scale", type: "select", label: "计划车辆规模", placeholder: "请选择计划规模", required: true, options: ["10—30 辆", "31—80 辆", "80 辆以上"] },
          { id: "partner-brief", type: "textarea", label: "现有业务及场地情况", placeholder: "请填写现有业务、团队人数、场地位置和计划开业时间", required: true, full: true }
        ],
        submitLabel: "提交加盟申请"
      }
    },
    details: [
      { route: "/dealer/support", title: "加盟支持", eyebrow: "我们提供哪些支持", description: "从开店筹备到日常运营，总部提供门店、系统、车务和营销等方面的标准支持。", image: { src: "assets/original/shangtu-rental-6.webp", alt: "合作伙伴运营支持" }, sections: [{ title: "开店筹备", body: "协助评估商圈、交通枢纽和停车条件，提供门店功能分区、车辆交接区和基础设备清单。" }, { title: "运营培训", body: "提供订车系统、车辆调度、验车交接、清洁整备、客户服务和事故处理等岗位培训。" }, { title: "经营支持", body: "根据门店实际经营数据，定期复盘出租率、车辆成本、客户评价和企业客户拓展情况。具体支持内容以合作协议为准。" }], sidePanel: { title: "申请加盟", description: "请准备意向城市、公司、团队、场地和计划车辆规模等资料。", action: { label: "提交加盟申请", href: "/dealer" } } },
      { route: "/dealer/requirements", title: "加盟条件", eyebrow: "申请前请先确认", description: "申请人需具备合法经营主体、稳定的运营团队、合适场地和相应资金能力。", image: { src: "assets/original/shangtu-rental-3.webp", alt: "合作申请条件沟通" }, sections: [{ title: "经营主体", body: "申请方应具备合法有效的企业主体和良好信用记录，了解当地汽车租赁相关政策和经营要求。" }, { title: "团队与场地", body: "配备门店运营、车辆管理和客户服务人员，并有符合当地要求的办公及车辆交接场地。" }, { title: "资金与管理", body: "具备与计划车队规模相匹配的资金能力，接受统一系统、服务规范、培训和运营检查。具体条件以城市审核结果为准。" }], sidePanel: { title: "申请加盟", description: "请准备意向城市、公司、团队、场地和计划车辆规模等资料。", action: { label: "提交加盟申请", href: "/dealer" } } },
      { route: "/dealer/process", title: "加盟流程", eyebrow: "从申请到开业", description: "提交资料后，我们会依次完成电话沟通、城市评估、现场考察、签约和开业筹备。", image: { src: "assets/original/shangtu-rental.webp", alt: "合作流程与签约" }, sections: [{ title: "01 提交申请", body: "填写意向城市、公司情况、团队、场地和计划车辆规模，提交后等待工作人员联系。" }, { title: "02 电话沟通", body: "双方初步沟通当地市场、经营经验、资金计划和合作时间。" }, { title: "03 城市及场地评估", body: "工作人员对城市需求、竞争情况、场地条件和服务范围进行评估。" }, { title: "04 签订合作协议", body: "审核通过后，双方确认合作范围、费用、权利义务和退出机制，再签订协议。" }, { title: "05 培训与筹备", body: "完成门店装修、系统开通、人员培训、车辆准备和试营业检查。" }, { title: "06 正式营业", body: "通过开业验收后正式营业，并按月复盘门店经营和服务质量。" }], sidePanel: { title: "申请加盟", description: "请准备意向城市、公司、团队、场地和计划车辆规模等资料。", action: { label: "提交加盟申请", href: "/dealer" } } }
    ]
  },

  notFound: {
    eyebrow: "404", title: "您访问的页面不存在", description: "页面地址可能已经变更，请返回首页或通过顶部导航继续浏览。", action: { label: "返回首页", href: "/" }
  }
};
