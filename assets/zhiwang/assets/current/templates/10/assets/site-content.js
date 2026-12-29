export const image = (name = '') => `assets/images/pinming-tea${name ? `-${name}` : ''}.webp`;

// 新客户建站时，只修改本文件。site.js 与 site.css 分别负责渲染交互和视觉样式。
export const siteContent = {
  seo: {
    language: 'zh-CN',
    themeColor: '#183d30',
    homeTitle: '岩上茶事｜认真做好茶，让更多人爱上中国茶',
    titleTemplate: '{pageTitle}｜岩上茶事',
    notFoundTitle: '页面未找到｜岩上茶事',
    description: '岩上茶事专注武夷岩茶、武夷红茶、企业茶礼与到店品鉴服务，认真做好茶，让更多人爱上中国茶。'
  },
  brand: {
    name: '岩上茶事',
    nameEn: 'YANSHANG TEA',
    sealText: '岩',
    logoAlt: '岩上茶事首页',
    tagline: '一杯岩茶 · 一份真心',
    summary: '认真做好茶，让更多人爱上中国茶。',
    verticalName: ['岩', '上', '茶', '事'],
    verticalSupport: ['一杯茶', '一座山', '一个时节']
  },
  header: {
    navAria: '主导航',
    megaIntroPrefix: '了解更多',
    megaIntroSuffix: '相关内容',
    contactLabel: '在线咨询',
    contactHref: '/contact',
    mobilePanelTitle: '网站导航',
    mobileOpenLabel: '打开菜单',
    mobileCloseLabel: '关闭菜单',
    mobileExpandPrefix: '展开',
    mobileContactLabel: '咨询与预约'
  },
  footer: {
    groups: [
      { title: '快速导航', links: [['品牌故事', '/brand/story'], ['茶品中心', '/products'], ['到店品鉴', '/experience/tea-room'], ['招商加盟', '/cooperation/process']] },
      { title: '茶事服务', links: [['武夷岩茶', '/products/rock'], ['精选茶礼', '/products/gifts'], ['泡茶指南', '/experience/brewing'], ['茶会活动', '/news/events']] }
    ],
    contactTitle: '联系我们',
    contacts: [
      { icon: 'phone', label: '服务热线', value: '请通过已确认渠道咨询' },
      { icon: 'mail', label: '电子邮箱', value: '联系方式待确认' },
      { icon: 'map', label: '门店地址', value: '到店地址请先确认' }
    ],
    copyright: '© 2026 岩上茶事 版权所有',
    legalNote: '茶品信息与服务安排请以实际沟通为准'
  },
  home: {
    slides: [
      { image: image(), imageAlt: '山间茶园与岩上茶事主视觉', kicker: '一杯岩茶 · 一份真心', title: '认真做好每一泡茶', body: '严选武夷山好茶 · 坚持传统工艺 · 让您买得明白、喝得放心' },
      { image: image('3'), imageAlt: '武夷山云雾茶园', kicker: '好山好水出好茶', title: '从武夷山，带回一杯岩骨花香', body: '肉桂、水仙、大红袍，每款茶都有自己的香气与滋味' },
      { image: image('4'), imageAlt: '传统制茶与焙火场景', kicker: '看青做青 · 看茶焙火', title: '慢工细作，才有醇厚回甘', body: '传统做青 · 分段焙火 · 退火复检 · 只为一杯稳定好喝的茶' }
    ],
    primaryCta: ['查看全部茶品', '/products'],
    secondaryCta: ['了解岩上茶事', '/brand/story'],
    pagerAria: '主视觉切换',
    slideAriaPrefix: '第',
    slideAriaSuffix: '张',
    scrollLabel: '向下浏览',
    featured: {
      eyebrow: 'RECOMMENDED TEA', title: '岩上好茶，为您精选', intro: '岩茶醇厚、红茶甘甜、茶礼得体，按口味和场合轻松选择。',
      items: [
        { href: '/products/rock/matouyan', number: '01', image: image('1'), imageAlt: '马头岩肉桂茶品', category: '武夷岩茶', title: '马头岩肉桂', summary: '桂皮辛香高扬，茶汤醇厚，回甘清晰' },
        { href: '/products/black/xiaochigan', number: '02', image: image('5'), imageAlt: '桐木小赤甘茶品', category: '武夷红茶', title: '桐木小赤甘', summary: '花香蜜香清雅，入口鲜甜顺口' },
        { href: '/products/gifts/shanyue', number: '03', image: image('2'), imageAlt: '山月双罐茶礼', category: '精选茶礼', title: '山月双罐茶礼', summary: '岩茶配红茶，送长辈、朋友和客户都合适' }
      ],
      itemCta: '查看茶品',
      allCta: ['查看全部茶品', '/products']
    },
    quality: {
      image: image('3'), imageAlt: '云雾中的山地茶园', eyebrow: 'QUALITY FIRST', title: '一杯好茶，我们这样把关', intro: '从产区、制作到成品复检，一步不少，层层用心。', href: '/brand/values',
      items: [['01', '看产区', '产区、品种与采摘季节清楚'], ['02', '看工艺', '看青做青，分段焙火，充分退火'], ['03', '看茶汤', '香气纯正，茶汤醇厚，回甘自然'], ['04', '看稳定', '上市前统一冲泡，多人复检确认']]
    },
    story: {
      eyebrow: 'ABOUT YANSHANG', title: '把一杯茶做好，从了解它开始', intro: '从茶叶产区、制作到日常冲泡，选茶时把关键信息讲清楚。',
      quote: '“好茶不必说得玄，一闻一品，自有答案。”', cta: ['了解品牌故事', '/brand/story'],
      primaryImage: image('6'), primaryImageAlt: '岩上茶事制茶团队', secondaryImage: image('4'), secondaryImageAlt: '茶叶焙火与审评', number: '茶', numberLabel: 'TEA'
    },
    finalCta: { eyebrow: 'WELCOME TO YANSHANG', title: '有空来坐坐，喝杯茶再走', body: '到店品鉴、企业茶礼、招商加盟，欢迎电话咨询或在线留言。', backgroundImage: image(), primaryCta: ['预约到店品鉴', '/experience/tea-room'], secondaryCta: ['在线咨询', '/contact'] }
  },
  labels: {
    breadcrumbAria: '面包屑', home: '首页',
    timelineEyebrow: 'BRAND HISTORY', timelineTitle: '一路走来，感谢每一位爱茶人的陪伴',
    principleCta: '了解详情', productCardCta: '查看茶品', newsCta: '阅读全文',
    collectionTitle: '本系列茶品', collectionIntro: '点击茶品，可查看品种、火功、香气滋味和冲泡方法。',
    galleryNotice: '茶品信息以实际包装标签为准',
    productPrimaryCta: ['咨询价格与库存', '/contact'], productSecondaryCta: ['返回茶品中心', '/products'],
    productNote: { eyebrow: 'BREWING TIPS', title: '泡茶没有固定答案，喝着顺口更重要', body: '建议参数是一个容易上手的起点。喜欢浓一些，可以适当增加投茶量或延长出汤时间；喜欢清淡，就减少投茶量、加快出汤。' },
    serviceHeading: ['SERVICE PROCESS', '三步完成预约或定制'], serviceNoticeTitle: '温馨提示', serviceNoticeBody: '到店品鉴请至少提前一天预约；企业茶礼请尽量预留 7—15 个工作日制作时间。',
    guideTipTitle: '泡茶小贴士', guideTipBody: '不同水质、器具和个人口味都会影响茶汤。以上参数仅供参考，喝着顺口、舒服，就是适合你的泡法。',
    articleAuthor: '岩上茶事茶会组', articleCta: ['咨询活动报名', '/contact'],
    cooperationEyebrow: 'JOIN YANSHANG', cooperationTitle: '欢迎来电咨询，也欢迎到店详谈', cooperationBody: '请留下所在城市、意向合作模式和联系方式，招商主管将在两个工作日内与您联系。投资有风险，合作前请结合当地市场理性评估。', cooperationCta: ['提交加盟申请', '/contact'],
    processStepLabel: '加盟步骤', processCta: ['咨询加盟详情', '/contact'],
    storyVerticalLabel: 'YANSHANG TEA', storyImageAlt: '岩上茶事品牌故事',
    defaultHeroImage: image(),
    peopleImages: [image('6'), image('4'), image('2'), image('1')]
  },
  productIndex: {
    countLabel: '共 7 款精选茶品',
    filters: [{ label: '全部茶品', value: 'all' }, { label: '武夷岩茶', value: '武夷岩茶' }, { label: '武夷红茶', value: '红茶' }, { label: '精选茶礼', value: '组合茶礼' }]
  },
  contact: {
    eyebrow: 'CONTACT US', title: '有任何问题，欢迎联系我们', intro: '选茶可以告诉我们平时喜欢浓香还是清甜；预约品鉴请说明日期和人数；咨询加盟请留下城市、店面情况和计划开业时间。',
    details: [
      { icon: 'phone', label: '服务热线', value: '请通过已确认渠道咨询', note: '每天 10:00—19:00' },
      { icon: 'mail', label: '电子邮箱', value: '联系方式待确认', note: '工作日 24 小时内回复' },
      { icon: 'map', label: '门店地址', value: '到店地址请先确认', note: '到店品鉴建议提前预约' }
    ],
    form: {
      nameLabel: '姓名 *', namePlaceholder: '请输入您的姓名', phoneLabel: '联系电话 *', phonePlaceholder: '请输入手机号码',
      typeLabel: '咨询事项 *', typePlaceholder: '请选择咨询事项', typeOptions: ['选茶咨询', '到店品鉴', '企业茶礼', '招商加盟'],
      messageLabel: '留言内容 *', messagePlaceholder: '请简单说明您的需求',
      privacyNotice: '我已阅读隐私说明，知悉本页仅在浏览器中整理信息，不会直接发送。',
      submitLabel: '提交留言', successMessage: '内容已整理，请复制后通过已确认的渠道联系。'
    },
    location: { eyebrow: 'WELCOME TO OUR TEA ROOM', title: '预约到店品鉴', body: '到店选茶、试茶前，请先确认门店地址、营业时间与预约安排。', backgroundImage: image('3') }
  },
  notFound: { code: '404', title: '抱歉，没有找到这个页面', body: '页面可能已调整，请返回首页或通过导航查找需要的内容。', cta: ['返回网站首页', '/'] }
};

export const nav = [
  { label: '首页', en: 'HOME', href: '/' },
  {
    label: '品牌文化', en: 'BRAND', href: '/brand/story', children: [
      { label: '品牌故事', href: '/brand/story', desc: '一片叶子，一份做茶初心' },
      { label: '发展历程', href: '/brand/history', desc: '认真了解中国茶' },
      { label: '品质理念', href: '/brand/values', desc: '从茶园到茶杯，层层用心', children: [
        { label: '严选产区', href: '/brand/values/terroir' },
        { label: '传统工艺', href: '/brand/values/craft' },
        { label: '品质管理', href: '/brand/values/quality' }
      ] },
      { label: '茶人团队', href: '/brand/people', desc: '懂茶、做茶，也愿意讲茶' }
    ]
  },
  {
    label: '茶品中心', en: 'PRODUCTS', href: '/products', children: [
      { label: '全部茶品', href: '/products', desc: '岩茶、红茶与精选茶礼' },
      { label: '武夷岩茶', href: '/products/rock', desc: '岩骨花香，醇厚耐品', children: [
        { label: '马头岩肉桂', href: '/products/rock/matouyan' },
        { label: '慧苑老丛水仙', href: '/products/rock/huiyuan' },
        { label: '九曲大红袍', href: '/products/rock/jiuqu' }
      ] },
      { label: '武夷红茶', href: '/products/black', desc: '花果香清雅，入口甘甜', children: [
        { label: '桐木小赤甘', href: '/products/black/xiaochigan' },
        { label: '桂圆香正山小种', href: '/products/black/zhengshan' }
      ] },
      { label: '精选茶礼', href: '/products/gifts', desc: '节日走亲、商务往来皆相宜', children: [
        { label: '山月双罐礼', href: '/products/gifts/shanyue' },
        { label: '四时风物礼', href: '/products/gifts/sishi' }
      ] }
    ]
  },
  {
    label: '茶事服务', en: 'SERVICE', href: '/experience/tea-room', children: [
      { label: '到店品鉴', href: '/experience/tea-room', desc: '约上三五好友，坐下来喝杯茶' },
      { label: '企业茶礼', href: '/experience/corporate', desc: '选茶、定制、配送一站完成' },
      { label: '泡茶指南', href: '/experience/brewing', desc: '简单几步，在家泡好一杯茶', children: [
        { label: '岩茶冲泡方法', href: '/experience/brewing/rock-tea' },
        { label: '夏日冷泡方法', href: '/experience/brewing/cold-brew' }
      ] }
    ]
  },
  {
    label: '新闻资讯', en: 'NEWS', href: '/news', children: [
      { label: '品牌动态', href: '/news/brand', desc: '门店、产品与合作消息' },
      { label: '岩茶课堂', href: '/news/mountain', desc: '产区、工艺与品饮知识' },
      { label: '茶会活动', href: '/news/events', desc: '近期品鉴会与茶友活动', children: [
        { label: '焙火品鉴方法', href: '/news/events/evening-tea' },
        { label: '毛茶审评方法', href: '/news/events/cupping-day' }
      ] }
    ]
  },
  {
    label: '常见问题', en: 'FAQ', href: '/faq'
  },
  {
    label: '招商加盟', en: 'JOIN US', href: '/cooperation/stores', children: [
      { label: '加盟优势', href: '/cooperation/stores', desc: '品牌、产品、培训全面支持' },
      { label: '合作模式', href: '/cooperation/city', desc: '专卖店、店中店灵活选择' },
      { label: '渠道合作', href: '/cooperation/channel', desc: '商超、酒店、企业采购合作' },
      { label: '加盟流程', href: '/cooperation/process', desc: '六步了解合作如何落地' }
    ]
  }
];

export const detailItems = {
  '/products/rock/matouyan': { kind: 'product', eyebrow: 'MATOUYAN ROUGUI', title: '马头岩肉桂', intro: '条索紧结，香气辛锐中带熟果香；茶汤橙黄明亮，入口醇厚，回甘清晰。中足火慢焙，适合喜欢香气高、滋味足的茶友。', image: image('1'), specs: [['产品类别', '武夷岩茶'], ['品种与火功', '肉桂 · 中足火'], ['香气与滋味', '桂皮香 · 熟果香 · 木质香'], ['冲泡建议', '110ml 盖碗投茶 8g，沸水冲泡，前四泡 5—8 秒出汤。']] },
  '/products/rock/huiyuan': { kind: 'product', eyebrow: 'HUIYUAN SHUIXIAN', title: '慧苑老丛水仙', intro: '干茶乌褐紧结，兰花香与木质丛香交织；茶汤柔顺醇厚，喉韵清凉，六七泡后仍有余味。', image: image('2'), specs: [['产品类别', '武夷岩茶'], ['品种与火功', '水仙 · 中火'], ['香气与滋味', '兰花香 · 木质香 · 青苔气息'], ['冲泡建议', '110ml 盖碗投茶 8g，沸水冲泡，前三泡 8 秒左右出汤。']] },
  '/products/rock/jiuqu': { kind: 'product', eyebrow: 'JIUQU DAHONGPAO', title: '九曲大红袍', intro: '选用武夷岩茶原料拼配而成，香气沉稳，花香与焙火香协调；茶汤醇厚顺滑，是日常待客也容易接受的一款岩茶。', image: image('4'), specs: [['产品类别', '武夷岩茶'], ['品种与火功', '大红袍 · 中火'], ['香气与滋味', '熟果香 · 花香 · 焙火香'], ['冲泡建议', '110ml 盖碗投茶 8g，沸水冲泡，快速出汤，可冲泡 7—8 次。']] },
  '/products/black/xiaochigan': { kind: 'product', eyebrow: 'TONGMU XIAOCHIGAN', title: '桐木小赤甘', intro: '芽叶细嫩，干茶乌润；冲泡后花香、蜜香清雅，汤色橙红透亮，入口鲜甜，适合日常清饮。', image: image('5'), specs: [['产品类别', '红茶'], ['品种与火功', '小赤甘 · 传统工艺'], ['香气与滋味', '花香 · 蜜香 · 果甜香'], ['冲泡建议', '110ml 盖碗投茶 5g，90—95℃ 水温，前两泡 8 秒出汤。']] },
  '/products/black/zhengshan': { kind: 'product', eyebrow: 'ZHENGSHAN SOUCHONG', title: '桂圆香正山小种', intro: '传统正山小种风味，桂圆甜香自然，汤感饱满柔和；天气转凉时热饮，温润顺口。', image: image('6'), specs: [['产品类别', '红茶'], ['品种与火功', '正山小种 · 传统工艺'], ['香气与滋味', '桂圆香 · 松木香 · 麦芽甜'], ['冲泡建议', '盖碗投茶 5g，95℃ 左右水温；也可用大杯闷泡，茶水比约 1:50。']] },
  '/products/gifts/shanyue': { kind: 'product', eyebrow: 'MOUNTAIN MOON GIFT', title: '山月双罐茶礼', intro: '一罐大红袍、一罐正山小种，岩茶醇厚，红茶甘甜。包装简洁大方，适合节日探亲、商务往来与日常致谢。', image: image('3'), specs: [['产品类别', '组合茶礼'], ['组合与包装', '双罐装 · 岩茶与红茶'], ['适用场景', '送长辈 · 送客户 · 节日伴手礼'], ['服务说明', '内附茶品说明与冲泡卡，可按企业需求定制祝福卡。']] },
  '/products/gifts/sishi': { kind: 'product', eyebrow: 'FOUR SEASONS GIFT', title: '四时风物茶礼', intro: '精选四款小规格茶品，一盒喝到岩茶与红茶的不同滋味。分装方便，既适合家人分享，也适合作为节日伴手礼。', image: image('1'), specs: [['产品类别', '组合茶礼'], ['组合与包装', '四盒装 · 独立小袋'], ['适用场景', '家庭分享 · 节庆赠礼 · 商务伴手礼'], ['服务说明', '支持企业祝福卡和外盒腰封定制，具体起订量请咨询客服。']] }
};

export const pages = {
  '/news': { kind: 'news', eyebrow: 'JOURNAL', title: '新闻资讯', intro: '选茶方法、冲泡技巧与茶事记录，按主题查看感兴趣的内容。', image: image('3'), category: '全部' },
  '/faq': { kind: 'faq', eyebrow: 'FAQ', title: '常见问题', intro: '从选茶、保存到预约与茶礼，先把常见疑问说明白。', image: image('2') },
  '/brand/story': {
    kind: 'story', eyebrow: 'BRAND STORY', title: '认真做好茶，让更多人爱上中国茶',
    intro: '岩上茶事围绕武夷岩茶与红茶，说明选茶、焙火和冲泡时值得关注的问题。',
    image: image('3'),
    paragraphs: [
      '选茶时不必把概念说得玄。先了解茶叶品种、产区和制作方式，再通过闻香与试泡寻找适合自己的口味。',
      '茶青的成熟度、做青与焙火会共同影响香气和汤感。按批记录原料与试泡表现，可以帮助饮茶者更准确地理解一款茶。',
      '对我们来说，卖茶不只是卖一盒产品。根据客人的口味推荐合适的茶，教会一套简单好用的泡法，让收到茶的人愿意打开、愿意喝，这才是一份茶真正的价值。'
    ],
    quote: '好茶不必说得玄，一闻一品，自有答案。',
    stats: [['产区', '认识茶叶来源'], ['工艺', '理解做青焙火'], ['茶汤', '比较香气滋味'], ['冲泡', '找到适合口味']]
  },
  '/brand/history': {
    kind: 'timeline', eyebrow: 'OUR JOURNEY', title: '从选茶到冲泡，步步看清楚',
    intro: '从认识产区、理解工艺到比较茶汤，沿着一杯茶的路径逐步了解中国茶。',
    image: image('6'),
    timeline: [
      ['01', '认识产区', '先看品种、产区与采摘季节，理解原料特点。'],
      ['02', '观察制作', '了解做青、焙火与静置如何改变茶叶风味。'],
      ['03', '统一试泡', '使用一致的器具和水温，对比香气与滋味。'],
      ['04', '记录差异', '把批次、冲泡条件和个人感受一起记下来。'],
      ['05', '挑选茶礼', '结合收礼人口味、规格和交付时间确定组合。'],
      ['06', '日常保存', '密封、避光、防潮，并按包装标签使用。']
    ]
  },
  '/brand/values': {
    kind: 'values', eyebrow: 'OUR STANDARD', title: '从茶园到茶杯，每一步都不马虎',
    intro: '产区要清楚，工艺要到位，仓储要干净，冲泡要好喝——这是岩上茶事一直坚持的四件事。', image: image('4'),
    features: [
      ['01', '严选产区', '根据品种、山场环境和当年茶青表现选茶，不只看名气。', '/brand/values/terroir'],
      ['02', '传统工艺', '重视做青与焙火，以香气入水、滋味醇厚为成茶标准。', '/brand/values/craft'],
      ['03', '品质管理', '从毛茶审评、成品复检到仓储分装，每个环节都有记录。', '/brand/values/quality']
    ]
  },
  '/brand/values/terroir': {
    kind: 'detail', eyebrow: 'TEA GARDEN', title: '严选产区，先看茶园，再看茶',
    intro: '武夷岩茶讲究山场，但山场不是一句宣传语。茶树长在哪里、什么品种、哪天采摘，都和一泡茶的滋味有关。', image: image('3'),
    sections: [['长期合作', '优先选择连续合作多年的茶园。了解每块茶园往年的表现，才能更准确地判断当年的茶。'], ['适时采摘', '根据品种和芽叶成熟度安排采摘。采早了滋味薄，采晚了容易粗老，合适才是关键。'], ['批批留样', '毛茶、精制茶和成品分别留样，后续复焙和上市前都有实物可以对照。']],
    facts: ['产区与品种清楚', '采摘季节有记录', '每批成品留样备查']
  },
  '/brand/values/craft': {
    kind: 'detail', eyebrow: 'TEA MAKING', title: '看青做青，看茶焙火',
    intro: '武夷岩茶制作工序多、时间长。做青要看天气和茶青状态，焙火要看香气与滋味，不能只照固定时间表。', image: image('4'),
    sections: [['做青', '通过晒青、晾青、摇青和静置，让茶青慢慢走水，形成岩茶特有的花果香和醇厚滋味。'], ['焙火', '采用分段焙火，火温由轻到足。每次焙后充分退火，再根据茶汤表现决定是否复焙。'], ['审评', '统一投茶量、水温和出汤时间，从香气、滋味、汤色、叶底和耐泡度综合判断。']],
    facts: ['看青做青', '低温慢焙', '焙后退火再复评']
  },
  '/brand/values/quality': {
    kind: 'detail', eyebrow: 'QUALITY CONTROL', title: '一批一档，做好茶品管理',
    intro: '茶叶怕潮、怕异味，也会随着时间发生变化。我们用批次档案管理每款茶，让选购、仓储和售后都有依据。', image: image('1'),
    sections: [['入库复检', '成品入库前再次检查干茶外形、香气、汤色、滋味和叶底，确认无异味、无受潮。'], ['规范仓储', '茶品分类、密封、避光存放，定期检查仓库温湿度，避免不同香型相互影响。'], ['售后服务', '随茶附上冲泡建议。遇到口味选择或冲泡问题，可到店试喝，也可联系客服咨询。']],
    facts: ['每批茶都有编号', '每款茶附冲泡建议', '仓储环境定期检查']
  },
  '/brand/people': {
    kind: 'people', eyebrow: 'OUR TEAM', title: '一群爱茶的人，把每件小事做好',
    intro: '有人常年跑产区，有人专注审评与焙火，有人负责门店冲泡和待客。分工不同，目标都是把好茶稳稳地交到客人手里。', image: image('6'),
    people: [['林砚', '品牌创始人 / 茶品负责人', '每年春茶季进山选茶，负责岩茶、红茶的采购与成品审评。'], ['周屿', '制茶与焙火负责人', '跟进做青、精制和焙火，根据茶叶状态调整火温与时间。'], ['许青禾', '门店茶艺负责人', '负责到店品鉴、茶艺培训和日常冲泡标准，让客人听得懂、学得会。'], ['闻舟', '茶礼与合作顾问', '根据预算和赠礼对象搭配茶品，跟进定制、装箱和配送。']]
  },
  '/products': {
    kind: 'products', eyebrow: 'TEA COLLECTION', title: '一杯好茶，适合自己才最重要',
    intro: '喜欢香气高、滋味醇，可以选武夷岩茶；喜欢清甜柔和，可以选武夷红茶；走亲访友、商务往来，还有简洁大方的组合茶礼。', image: image('1')
  },
  '/products/rock': {
    kind: 'collection', eyebrow: 'WUYI ROCK TEA', title: '武夷岩茶', intro: '武夷岩茶属于乌龙茶，香气馥郁、滋味醇厚。我们精选肉桂、水仙和大红袍，火功从中火到中足火，适合细品，也适合待客。', image: image('4'),
    items: ['/products/rock/matouyan', '/products/rock/huiyuan', '/products/rock/jiuqu']
  },
  '/products/black': {
    kind: 'collection', eyebrow: 'WUYI BLACK TEA', title: '武夷红茶', intro: '花果香自然，茶汤清甜顺口。小赤甘鲜甜清雅，正山小种醇和甘润，新茶友也容易接受。', image: image('5'),
    items: ['/products/black/xiaochigan', '/products/black/zhengshan']
  },
  '/products/gifts': {
    kind: 'collection', eyebrow: 'TEA GIFTS', title: '精选茶礼', intro: '送的是心意，喝的是好茶。我们根据赠礼对象、预算和场合搭配茶品，包装简洁大方，送长辈、送朋友、送客户都合适。', image: image('2'),
    items: ['/products/gifts/shanyue', '/products/gifts/sishi']
  },
  '/experience/tea-room': {
    kind: 'service', eyebrow: 'TEA TASTING', title: '到店坐坐，慢慢喝懂一杯岩茶',
    intro: '我们准备了 45 分钟和 90 分钟两种品鉴茶席。无论第一次喝岩茶，还是想比较不同品种、山场与火功，都可以提前预约。', image: image(),
    steps: [['01', '选择品鉴内容', '可选岩茶入门、肉桂与水仙对比、不同火功对比，也可告诉我们平时喜欢的口味。'], ['02', '确认到店时间', '茶席适合 1—6 人，请至少提前一天预约，方便我们留座备茶。'], ['03', '茶艺师现场冲泡', '边喝边讲茶品特点和冲泡方法，有问题随时问，不设复杂门槛。']],
    cta: '立即预约品鉴'
  },
  '/experience/corporate': {
    kind: 'service', eyebrow: 'CORPORATE GIFTS', title: '企业送礼，选一份得体又好喝的茶',
    intro: '员工福利、客户答谢、会议伴手礼、节日赠礼，我们可按预算和数量提供茶品搭配、包装定制与全国多地址配送。', image: image('2'),
    steps: [['01', '说明需求', '告诉我们赠礼对象、数量、单份预算、交付日期和收货方式。'], ['02', '选茶与打样', '提供 2—3 套茶品和包装建议，确认方案后安排实物样品。'], ['03', '制作与配送', '完成祝福卡、腰封等定制内容，按清单装箱，可统一发货或分址寄送。']],
    cta: '咨询企业茶礼'
  },
  '/experience/brewing': {
    kind: 'values', eyebrow: 'BREWING GUIDE', title: '掌握几个要点，在家也能泡好茶',
    intro: '好茶还要泡得合适。记住投茶量、水温和出汤时间，再按自己的口味稍作调整，一杯茶就不会难喝。', image: image('2'),
    features: [['01', '岩茶盖碗冲泡', '沸水、高冲快出，先闻香，再品茶汤的醇厚与回甘。', '/experience/brewing/rock-tea'], ['02', '夏日冷泡茶', '用冷水慢慢浸泡，茶汤清甜，适合红茶和轻火岩茶。', '/experience/brewing/cold-brew']]
  },
  '/experience/brewing/rock-tea': {
    kind: 'guide', eyebrow: 'GONGFU BREWING', title: '岩茶怎么泡？沸水、快出汤是关键',
    intro: '以下方法适用于 110ml 左右的盖碗。刚开始可以照着泡，喝两三次后再根据浓淡喜好调整。', image: image('2'),
    metrics: [['8g', '投茶量'], ['100°C', '建议水温'], ['5—8s', '前四泡出汤'], ['7—9 泡', '参考泡数']],
    sections: [['先温杯，再投茶', '用沸水烫洗盖碗、公道杯和品茗杯，倒掉热水后投入 8g 茶叶，盖上杯盖轻轻摇香。'], ['沿杯壁注入沸水', '注水后马上合盖出汤，前四泡控制在 5—8 秒，尽量把茶汤倒干净，避免下一泡发苦。'], ['从第五泡开始坐杯', '第五泡起可逐泡延长 5—10 秒。觉得太浓就快一点，太淡就多等几秒，以自己喝着舒服为准。']]
  },
  '/experience/brewing/cold-brew': {
    kind: 'guide', eyebrow: 'COLD BREWING', title: '夏天冷泡茶，清甜又省事',
    intro: '小赤甘、正山小种和轻火岩茶都可以冷泡。晚上放进冰箱，第二天带去上班正合适。', image: image('5'),
    metrics: [['5g', '投茶量'], ['500ml', '常温饮用水'], ['4—6h', '冷藏时间'], ['24h', '建议饮用时间']],
    sections: [['准备干净茶瓶', '500ml 茶瓶洗净晾干，投入 5g 茶叶，再加入常温饮用水。'], ['放入冰箱冷藏', '盖紧后放入冰箱冷藏 4—6 小时。红茶可以稍短，岩茶可以适当延长。'], ['滤掉茶叶再喝', '达到喜欢的浓度后滤出茶叶，冷藏保存并建议在 24 小时内饮用完毕。']]
  },
  '/news/brand': {
    kind: 'news', eyebrow: 'BRAND NEWS', title: '品牌动态', intro: '新品上市、门店活动、服务升级，岩上茶事的近况都在这里。', image: image('6'), category: '品牌动态'
  },
  '/news/mountain': {
    kind: 'news', eyebrow: 'TEA KNOWLEDGE', title: '岩茶课堂', intro: '从品种、山场、制作工艺到冲泡方法，用简单的话讲明白武夷岩茶。', image: image('3'), category: '岩茶课堂'
  },
  '/news/events': {
    kind: 'news', eyebrow: 'TEA EVENTS', title: '茶会活动', intro: '了解品鉴活动的准备方法与观察重点。', image: image(), category: '茶会活动'
  },
  '/news/events/evening-tea': {
    kind: 'article', eyebrow: 'EVENT · 2026.08.22', title: '焙火品鉴方法：轻火、中火、足火有什么不同',
    intro: '一次喝三款不同火功的岩茶，从香气、茶汤和叶底入手，直观感受焙火给岩茶带来的变化。', image: image(),
    meta: ['品鉴方法', '火功比较', '茶汤记录'],
    paragraphs: ['不少茶友第一次接触岩茶，常听到“轻火”“中火”“足火”，却不知道喝起来到底有什么区别。比较火功时，建议选择品种相近的三款岩茶，用同样的投茶量和水温冲泡，先盲喝、再核对标签。', '可以从干茶香、盖香、茶汤滋味、回甘和叶底五个方面逐项记录。没有品鉴基础也没关系，先写下自己的真实感受，再比较不同火功的变化。', '品鉴前尽量避免浓香食物和香水；每泡茶使用相同的器具，减少外部因素对判断的影响。']
  },
  '/news/events/cupping-day': {
    kind: 'article', eyebrow: 'OPEN DAY · 2026.09.06', title: '毛茶审评入门：怎样比较不同批次',
    intro: '把日常选茶的审评过程搬到大家面前，看看同一品种、不同批次的毛茶有哪些区别。', image: image('4'),
    meta: ['审评方法', '毛茶比较', '记录要点'],
    paragraphs: ['选茶不能只闻香气。正式审评会统一称茶、注水、计时，再依次观察外形、汤色、香气、滋味和叶底。理解这套流程后，在家也能用简单的对比方法选茶。', '如果手边有同品种不同批次的毛茶，可以比较香气是否纯正、茶汤是否醇厚、苦涩能否化开以及叶底是否匀整。通过对比，更容易理解一款茶好在哪里。', '建议保留一张空白审评表，每次都按相同顺序记录，逐渐形成自己可比较的判断标准。']
  },
  '/cooperation/stores': {
    kind: 'cooperation', eyebrow: 'JOIN YANSHANG', title: '加盟岩上茶事，共同做好一门长久生意',
    intro: '面向认同中国茶文化、愿意踏实服务顾客的合作伙伴，提供品牌专卖店和店中店两种合作模式。投资需结合当地市场理性评估。', image: image('6'),
    advantages: [['品牌支持', '提供品牌视觉、门店物料、节日活动和线上内容，保持门店形象统一。'], ['产品支持', '常备茶、季节茶和节庆茶礼搭配供货，并根据当地客群优化首批产品结构。'], ['培训支持', '开业前提供茶品知识、冲泡服务、门店陈列和基础经营培训。'], ['运营支持', '从选址建议、开业筹备到日常活动，配备专人对接，定期分析经营情况。']]
  },
  '/cooperation/city': {
    kind: 'cooperation', eyebrow: 'COOPERATION MODE', title: '多种合作模式，适配不同经营场景',
    intro: '无论是独立临街门店，还是书店、酒店、生活方式集合店内的茶空间，都可以根据面积和客群选择合适方案。', image: image(),
    advantages: [['品牌专卖店', '适合有独立门面的经营者，完整展示茶品零售、到店品鉴和企业茶礼服务。'], ['店中店', '适合书店、商场和生活方式门店，以较小面积设置产品陈列和品鉴区。'], ['城市合伙', '适合已有本地客户与渠道资源的团队，共同拓展零售、团购和茶会业务。'], ['联营茶空间', '适合酒店、文化空间和商业项目，由双方共同策划茶饮与茶文化体验。']]
  },
  '/cooperation/channel': {
    kind: 'cooperation', eyebrow: 'CHANNEL PARTNERSHIP', title: '渠道合作，让好茶进入更多日常场景',
    intro: '面向商超零售、酒店餐饮、企事业单位和礼品渠道，提供合适规格、稳定供货与配套服务。', image: image('1'),
    advantages: [['零售渠道', '提供适合货架陈列的常备茶和小规格体验装，配套产品手册与销售培训。'], ['酒店餐饮', '根据早餐、客房、商务接待和餐后茶场景，搭配易冲泡、出品稳定的茶品。'], ['企业采购', '支持员工福利、客户答谢、会议伴手礼，可统一配送或按名单分址寄送。'], ['礼品合作', '按不同预算提供茶品组合，可定制祝福卡、腰封和企业标识，包装遵循适度原则。']]
  },
  '/cooperation/process': {
    kind: 'process', eyebrow: 'JOIN PROCESS', title: '六个步骤，了解加盟如何推进',
    intro: '我们重视长期合作。正式签约前，会充分了解所在城市、经营经验、资金计划与门店条件，也请合作伙伴认真评估市场和投资风险。', image: image('4'),
    steps: [['01', '提交加盟申请', '填写所在城市、意向模式、资金计划和预计开店时间。'], ['02', '双方深入沟通', '招商主管与申请人沟通当地市场、经营计划和品牌理念。'], ['03', '门店与商圈评估', '对备选位置、面积、租金、客群和周边业态进行综合评估。'], ['04', '确认合作方案', '明确合作模式、费用、供货、培训、开业支持和双方责任。'], ['05', '签约与开业筹备', '完成合同签署，推进空间设计、产品订货、人员培训和开业活动。'], ['06', '正式营业与辅导', '开业后持续提供新品、活动、培训和经营分析支持。']]
  },
  '/contact': {
    kind: 'contact', eyebrow: 'CONTACT US', title: '联系我们',
    intro: '想选一款适合自己的茶、预约到店品鉴、定制企业茶礼或咨询加盟合作，欢迎致电、留言或到店详谈。', image: image('3')
  }
};

Object.assign(pages, detailItems);

export const productPaths = Object.keys(detailItems);

export const newsItems = [
  { category: '品牌动态', date: '2026.08.12', title: '岩茶退火后，怎样复检一泡茶的状态', summary: '静置后的岩茶，可以从香气、汤感和耐泡度重新观察。', href: '/news/brand/autumn-tea', image: image('1') },
  { category: '品牌动态', date: '2026.07.28', title: '一间茶室怎样安排试茶动线', summary: '从了解口味到比较茶样，把试茶安排得从容而清楚。', href: '/news/brand/tea-room', image: image('6') },
  { category: '岩茶课堂', date: '2026.07.18', title: '武夷岩茶为什么要“开面采”', summary: '采得太嫩滋味不足，采得太老又显粗涩，成熟度影响一泡茶的底子。', href: '/news/mountain/picking', image: image('3') },
  { category: '岩茶课堂', date: '2026.06.30', title: '岩茶焙好后，为什么不能马上喝', summary: '焙火后的茶需要一段时间退火，香气和茶汤才能慢慢稳定下来。', href: '/news/mountain/resting', image: image('4') },
  { category: '茶会活动', date: '2026.08.22', title: '比较轻火、中火与足火岩茶的品鉴方法', summary: '用统一器具和冲泡条件比较火功差异。', href: '/news/events/evening-tea', image: image() },
  { category: '茶会活动', date: '2026.09.06', title: '毛茶审评入门：怎样比较不同批次', summary: '按香气、滋味、汤色和叶底记录毛茶差异。', href: '/news/events/cupping-day', image: image('4') }
];


Object.assign(pages, {
  '/news/brand/autumn-tea': { kind:'article', eyebrow:'茶品观察 · 2026.08.12', title:'岩茶退火后，怎样复检一泡茶的状态', intro:'从干茶、香气、汤感和耐泡度四个角度记录茶叶状态。', image:image('1'), meta:['作者：岩上茶事内容团队','发布：2026.08.12','品牌动态'], sections:[['静置后再观察','焙火后的茶叶需要经过适当静置，香气和滋味才更易辨认。复检前先记录包装、批次和静置条件，避免不同批次混为一谈。'],['统一冲泡条件','使用相同器具、投茶量、水温和出汤时间。先看干茶与汤色，再分次记录盖香、汤香、入口的厚度以及回甘。'],['保留可追溯记录','同一茶样至少试泡两次，将明显的焦味、杂味或持续涩感单独标出。记录能帮助后续调整焙火与保存方式。']] },
  '/news/brand/tea-room': { kind:'article', eyebrow:'空间观察 · 2026.07.28', title:'一间茶室怎样安排试茶动线', intro:'从选茶、冲泡到交流，让第一次到店的人也能从容坐下喝茶。', image:image('6'), meta:['作者：岩上茶事内容团队','发布：2026.07.28','品牌动态'], sections:[['先了解口味','接待时先询问平时喝茶习惯、喜欢浓香还是清甜、是否希望带茶回家。这样比直接介绍价格更有帮助。'],['控制同场茶样数量','一次试喝两到三款风格差异清楚的茶即可。每款茶统一器具和冲泡方式，让香气与滋味有可比性。'],['把信息带回家','试茶结束后记录茶名、焙火程度和冲泡建议。需要赠礼的人还应核对包装规格、交付日期和收礼人的口味。']] },
  '/news/mountain/picking': { kind:'article', eyebrow:'岩茶课堂 · 2026.07.18', title:'武夷岩茶为什么重视开面采', intro:'采摘成熟度影响做青空间，也影响成茶的香气与汤感。', image:image('3'), meta:['作者：岩上茶事内容团队','发布：2026.07.18','岩茶课堂'], sections:[['什么是开面采','当新梢顶芽停止生长、叶片展开到合适程度时进行采摘。这个阶段叶片具备一定成熟度，适合后续摇青与焙火。'],['太嫩和太老的区别','过嫩的叶片含水量高、做青空间有限；过老的叶片则可能纤维感重，茶汤粗涩。实际采摘仍需结合品种、天气和山场判断。'],['喝茶时怎样观察','不要只凭叶底大小判断采摘好坏。将香气、汤感、回甘和叶底弹性一起看，才能接近一款茶的完整表现。']] },
  '/news/mountain/resting': { kind:'article', eyebrow:'岩茶课堂 · 2026.06.30', title:'岩茶焙好后为什么需要退火', intro:'让焙火气息逐渐稳定，再观察香气和茶汤的变化。', image:image('4'), meta:['作者：岩上茶事内容团队','发布：2026.06.30','岩茶课堂'], sections:[['刚焙好的茶会怎样','新焙茶可能带明显火气，容易遮住品种香与山场特征。此时直接定论茶叶风格，往往不够准确。'],['保存环境要稳定','退火期间注意避光、防潮、隔绝异味，并保持包装密封。不要为了加快退火而敞开茶叶，否则香气也会散失。'],['隔段时间复泡','在相同器具和水温下按周记录，观察火气是否收敛、汤感是否更协调。不同火功和包装条件的变化速度并不相同。']] }
});

export const allRoutePaths = ['/', ...Object.keys(pages)];
