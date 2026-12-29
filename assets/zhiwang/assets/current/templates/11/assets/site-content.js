/**
 * Template 08 — single source of customer content.
 * Replace values in this file only. Do not edit site.js or CSS for customer filling.
 */
export const SITE_CONTENT = {
  schemaVersion: '3.0.0',
  templateId: 'template-08',

  site: {
    language: 'zh-CN',
    brandName: '雾岭山居',
    brandEnglish: 'WULING RETREAT',
    brandMark: '雾',
    themeColor: '#17211d',
    defaultSeo: {
      title: '雾岭山居｜住进云海深处，醒来便是满山风景',
      description: '雾岭山居隐于浙江丽水群山之间，围绕山景客房、山野餐饮与户外体验，提供从行程准备到住店安排的实用信息。',
      image: 'assets/images/yunjing-hotel.webp'
    },
    contact: {
      address: '具体地址请在预订前确认',
      phone: '联系方式请向酒店确认',
      phoneHref: '',
      email: '联系渠道请向酒店确认',
      emailHref: '',
      businessHours: '每日08:00—22:00'
    },
    legal: {
      copyright: '© 2026 雾岭山居 版权所有',
      filing: ''
    }
  },

  ui: {
    skipToContent: '跳到主要内容',
    openMenu: '打开菜单',
    closeMenu: '关闭菜单',
    home: '首页',
    scroll: '向下探索',
    perNightFrom: '/ 每晚起',
    moreArrow: '→',
    externalArrow: '↗',
    formSaved: '内容已整理，请复制后通过已确认的渠道联系。',
    filters: ['全部房型', '大床房', '双床房', '家庭套房', '景观套房']
  },

  assets: {
    hero: 'assets/images/yunjing-hotel.webp',
    room1: 'assets/images/yunjing-hotel-1.webp',
    room2: 'assets/images/yunjing-hotel-2.webp',
    room3: 'assets/images/yunjing-hotel-3.webp',
    dining: 'assets/images/yunjing-hotel-4.webp',
    experience: 'assets/images/yunjing-hotel-5.webp',
    lobby: 'assets/images/yunjing-hotel-6.webp'
  },

  navigation: [
    { label: '首页', route: '/' },
    { label: '关于我们', route: '/about', children: [
      { label: '品牌故事', route: '/about/story' },
      { label: '服务理念', route: '/about/philosophy' }
    ]},
    { label: '客房与套房', route: '/rooms', collection: 'coreOfferings' },
    { label: '特色体验', route: '/features', collection: 'featureItems' },
    { label: '餐饮美馔', route: '/dining', collection: 'extensionItems' },
    { label: '加入我们', route: '/careers', collection: 'opportunityItems' },
    { label: '新闻资讯', route: '/news', collection: 'articles', maxChildren: 4 },
    { label: '联系我们', route: '/contact', children: [
      { label: '交通指南', route: '/contact/directions' }
    ]},
    { label: '常见问题', route: '/contact/faq' }
  ],

  header: {
    ctaLabel: '预订客房',
    ctaRoute: '/rooms'
  },

  footer: {
    summary: '隐于浙南群山之间的度假山居，介绍山景客房、山野餐饮与户外体验。',
    columns: [
      { title: '客房', links: [
        { label: '全部客房', route: '/rooms' },
        { label: '林窗大床房', route: '/rooms/linchuang' },
        { label: '云台家庭套房', route: '/rooms/yuntai' },
        { label: '入住须知', route: '/contact/faq' }
      ]},
      { title: '探索', links: [
        { label: '特色体验', route: '/features' },
        { label: '山野晚餐', route: '/dining/shanye' },
        { label: '新闻资讯', route: '/news' },
        { label: '加入我们', route: '/careers' }
      ]},
      { title: '联系', links: [
        { label: '联系我们', route: '/contact' },
        { label: '交通指南', route: '/contact/directions' },
        { label: '常见问题', route: '/contact/faq' }
      ]}
    ]
  },

  queryForm: {
    fields: [
      { key: 'checkin', label: '入住日期', type: 'date', required: true },
      { key: 'checkout', label: '退房日期', type: 'date', required: true },
      { key: 'guests', label: '入住人数', type: 'select', options: ['2位', '1位', '3位', '4位'] },
      { key: 'roomtype', label: '偏好房型', type: 'select', options: ['全部房型', '大床房', '双床房', '家庭套房'] }
    ],
    submitLabel: '查询客房',
    submitRoute: '/rooms'
  },

  globalCta: {
    eyebrow: 'WULING RETREAT',
    title: '下一次度假，就住进山里',
    summary: '查看房型与住店礼遇，预订属于您的雾岭假期。',
    buttonLabel: '立即预订',
    buttonRoute: '/rooms',
    image: 'assets/images/yunjing-hotel.webp',
    imageAlt: '暮色中的雾岭山居'
  },

  home: {
    seo: {
      title: '雾岭山居｜住进云海深处，醒来便是满山风景',
      description: '雾岭山居隐于浙江丽水群山之间，围绕山景客房、山野餐饮与户外体验，提供从行程准备到住店安排的实用信息。'
    },
    hero: {
      eyebrow: 'WULING · MOUNTAIN RETREAT',
      title: '住进云海深处，<br>醒来便是满山风景',
      summary: '雾岭山居隐于浙江丽水群山之间，山景客房，邀您远离城市喧嚣，享受轻松自在的山居假期。',
      image: 'assets/images/yunjing-hotel.webp',
      imageAlt: '暮色、云海与山中的雾岭山居',
      primaryCta: { label: '查看房型', route: '/rooms' },
      secondaryCta: { label: '了解山居', route: '/about' }
    },
    intro: {
      eyebrow: 'WELCOME TO WULING',
      title: '藏在浙南群山里的<br>度假山居',
      summary: '酒店由村中老石屋改建而成，保留原有石墙与木梁，并融入舒适的现代设施。大堂、餐厅和每一间客房都面向群山，在不同季节遇见不同的雾岭风光。',
      action: { label: '了解品牌故事', route: '/about/story' },
      image: 'assets/images/yunjing-hotel-6.webp',
      imageAlt: '山景大堂与抵达的住客',
      imageBadge: '雾岭 · 海拔1,680M'
    },
    advantages: {
      eyebrow: 'HOTEL FACILITIES',
      title: '山中度假所需，一应俱全',
      summary: '从抵达接送到一日三餐，我们为您的山居假期准备了贴心服务。',
      items: [
        { icon: '⌁', label: '免费无线网络' },
        { icon: '♨', label: '地暖与新风' },
        { icon: '◌', label: '预约接站' },
        { icon: '◇', label: '每日早餐' },
        { icon: '△', label: '户外活动' },
        { icon: '☾', label: '24小时前台' }
      ]
    },
    coreSection: {
      eyebrow: 'ROOMS & SUITES',
      title: '客房与套房',
      summary: '客房分布在山坡不同位置，从大床房、双床房到家庭与全景套房，满足情侣、亲子和好友出游的不同需要。',
      action: { label: '查看全部房型', route: '/rooms' },
      itemIds: ['linchuang', 'xigu', 'yuntai']
    },
    extensionFeature: {
      eyebrow: 'DINING AT WULING',
      title: '山里的三餐，<br>也有四季的味道',
      summary: '以丽水本地食材为主角，早餐温暖家常，晚餐精致丰盛。坐在壁炉旁或山景露台，让一顿饭也成为旅途中的好时光。',
      image: 'assets/images/yunjing-hotel-4.webp',
      imageAlt: '壁炉旁的山野餐桌',
      schedule: [
        { label: '晨雾早餐', value: '07:30—10:30' },
        { label: '季节下午茶', value: '14:00—17:00' },
        { label: '山野晚餐', value: '18:00—21:00' }
      ],
      action: { label: '查看餐饮介绍', route: '/dining' }
    },
    featureSection: {
      eyebrow: 'WULING EXPERIENCES',
      title: '住在山里，不只看风景',
      summary: '跟随向导徒步森林、在茶室品一壶高山茶，或在天气晴朗的夜晚出发观星。',
      action: { label: '查看全部体验', route: '/features' },
      itemIds: ['linjian', 'chaxi', 'xingkong']
    },
    newsSection: {
      eyebrow: 'NEWS & STORIES',
      title: '新闻资讯',
      summary: '查看近期活动、餐饮上新、季节玩法与出行提醒，为下一次雾岭之旅做好准备。',
      action: { label: '查看全部资讯', route: '/news' },
      itemIds: ['rain-trail', 'breakfast-season', 'autumn-view']
    }
  },

  about: {
    submenu: [
      { label: '品牌故事', route: '/about/story' },
      { label: '服务理念', route: '/about/philosophy' }
    ],
    story: {
      seo: { title: '品牌故事｜雾岭山居', description: '了解雾岭山居从山村老石屋到精品度假酒店的改造历程与品牌故事。' },
      hero: { title: '品牌故事', summary: '从一座沉睡多年的山村旧宅，到今天面向群山的度假酒店。', image: 'assets/images/yunjing-hotel-6.webp', imageAlt: '雾岭山居山景大堂' },
      eyebrow: 'OUR STORY',
      displayTitle: '老屋新生<br>向山而居',
      paragraphs: [
        '雾岭山居的前身，是村里几栋依山而建的老石屋。改造过程中，我们保留了原有石墙、木梁与屋顶轮廓，并加入地暖、新风和现代卫浴，让老房子的温度与舒适的入住体验并存。',
        '酒店共有客房，沿山势分布。东向客房迎接清晨第一缕阳光，西向客房适合在露台看日落；家庭套房和全景套房，则为亲子、蜜月和长住宾客提供更宽敞的空间。',
        '从餐桌上的时令蔬菜，到徒步途中经过的杉林与溪谷，雾岭山居希望把丽水山乡的自然与日常带进旅程，让每位到访者在这里度过一段难忘的山居时光。'
      ],
      timeline: [
        { stage: '2019', description: '团队第一次走进这片山谷，开始记录老屋、溪流和周边植被。' },
        { stage: '2022', description: '完成一期改造，在保留石墙和屋脊的基础上加入现代住宿设施。' },
        { stage: '2024', description: '雾岭山居试营业，首批18间客房正式迎接宾客。' },
        { stage: '2026', description: '客房全面开放，餐饮与山野体验项目同步升级。' }
      ],
      cta: { title: '来雾岭，住进山水之间', summary: '选一间喜欢的山景客房，开启轻松惬意的山居假期。' }
    },
    philosophy: {
      seo: { title: '服务理念｜雾岭山居', description: '了解雾岭山居真诚待客、舒适入住与连接在地的服务理念。' },
      hero: { title: '服务理念', summary: '用真诚周到的服务，让每一位宾客轻松享受山居时光。', image: 'assets/images/yunjing-hotel-6.webp', imageAlt: '雾岭山居接待空间' },
      eyebrow: 'OUR HOSPITALITY',
      displayTitle: '用心服务<br>宾至如归',
      paragraphs: [
        '从抵达时的一杯热茶，到入住期间的餐饮、出行与活动安排，前台团队将随时为您提供帮助。我们希望服务贴心自然，让您在山里住得舒适，也住得自在。',
        '酒店实行24小时前台服务。客房价格、包含礼遇和取消政策将在预订时清楚展示；遇到天气变化或活动调整，我们会第一时间联系宾客。',
        '雾岭山居长期采购周边农户的新鲜食材，并优先聘用本地员工。我们希望每一次入住，都能让宾客感受到丽水山乡的风景、味道与人情。'
      ],
      values: [
        { number: '01', title: '真诚待客', summary: '认真倾听每位宾客的需要，提供及时、友善而周到的服务。' },
        { number: '02', title: '舒适入住', summary: '从睡眠、温度到餐饮和出行，关注住店过程中的每一个细节。' },
        { number: '03', title: '连接在地', summary: '精选本地食材，分享山乡文化，让旅行与目的地真正相遇。' }
      ],
      cta: { title: '来雾岭，住进山水之间', summary: '选一间喜欢的山景客房，开启轻松惬意的山居假期。' }
    }
  },

  coreOfferingsPage: {
    seo: { title: '客房与套房｜雾岭山居', description: '查看雾岭山居山景大床房、双床房、家庭套房与全景套房的面积、床型、景观和房价。' },
    hero: { title: '客房与套房', summary: '从山景大床房到家庭与全景套房，每间客房都拥有开阔景观和舒适设施。', image: 'assets/images/yunjing-hotel-1.webp', imageAlt: '雾岭山居山景客房' },
    section: { eyebrow: 'ROOM COLLECTION', title: '找到适合您的房间', summary: '可按床型和出行人数筛选。页面展示价格为每晚参考起价，实际房价及房态请以预订结果为准。' },
    detailText: { eyebrow: 'ROOM DETAIL', title: '枕山而眠，推窗见景', noticeTitle: '房价包含', amenitiesTitle: '客房设施与服务', relatedEyebrow: 'MORE TO EXPLORE', relatedTitle: '更多客房与套房', relatedSummary: '查看更多房型，为您的雾岭假期做好安排。', ctaLabel: '查询房价' }
  },

  coreOfferings: [
    { id: 'linchuang', route: '/rooms/linchuang', name: '林窗大床房', category: '大床房', image: 'assets/images/yunjing-hotel-1.webp', imageAlt: '林窗大床房与山景露台', area: '42㎡', capacity: '最多2位', specification: '1张1.8米大床', view: '西向山景', price: '¥1,280', summary: '42㎡山景大床房设有独立露台。晴日可赏群山落日，雨天可看云雾漫过窗前，适合情侣或独自度假入住。', detail: '房价含双人早餐及双人下午茶一份。入住前7天可免费取消；如需接站或纪念日布置，请至少提前一天联系我们。', facts: [{ label: '客房面积', value: '42㎡' }, { label: '入住人数', value: '最多2位' }, { label: '床型', value: '1张1.8米大床' }, { label: '景观', value: '西向山景' }], features: ['独立观景露台', '地暖及新风系统', '双人茶具', '首轮迷你吧', '蓝牙音响', '干湿分离卫浴'], gallery: [{ image: 'assets/images/yunjing-hotel-6.webp', alt: '酒店山景大堂' }, { image: 'assets/images/yunjing-hotel-4.webp', alt: '雾岭山居餐厅' }], seo: { title: '林窗大床房｜雾岭山居', description: '查看林窗大床房的客房面积、床型、山景、房内设施和住店礼遇。' } },
    { id: 'xigu', route: '/rooms/xigu', name: '溪谷双床房', category: '双床房', image: 'assets/images/yunjing-hotel-2.webp', imageAlt: '溪谷双床房与观景阳台', area: '46㎡', capacity: '最多2位', specification: '2张1.2米单人床', view: '东向溪谷', price: '¥1,460', summary: '客房面向东侧溪谷，清晨在阳台便可等候日出与云海。两张1.2米单人床，适合朋友结伴或亲子出游。', detail: '房价含双人早餐。6岁以下儿童不占床可免费同住；婴儿床、床围和儿童踏脚凳数量有限，请提前预约。', facts: [{ label: '客房面积', value: '46㎡' }, { label: '入住人数', value: '最多2位' }, { label: '床型', value: '2张1.2米单人床' }, { label: '景观', value: '东向溪谷' }], features: ['双人观景阳台', '双洗手台', '地暖及新风系统', '双人茶具', '行李长凳', '儿童洗护用品可选'], gallery: [{ image: 'assets/images/yunjing-hotel-6.webp', alt: '酒店山景大堂' }, { image: 'assets/images/yunjing-hotel-4.webp', alt: '雾岭山居餐厅' }], seo: { title: '溪谷双床房｜雾岭山居', description: '查看溪谷双床房的客房面积、双床配置、溪谷景观和儿童用品。' } },
    { id: 'yuntai', route: '/rooms/yuntai', name: '云台家庭套房', category: '家庭套房', image: 'assets/images/yunjing-hotel-3.webp', imageAlt: '云台家庭套房与儿童上下铺', area: '68㎡', capacity: '最多4位', specification: '1张1.8米大床＋儿童上下铺', view: '南向群山', price: '¥2,260', summary: '一房一厅的家庭套房配有1.8米大床和儿童上下铺，客厅直面南向群山。一家人既能相聚，也各有休息空间。', detail: '房价含四人早餐及一项住店体验。上下铺建议6岁以上儿童使用；12岁以下儿童参加户外活动须由成人陪同。', facts: [{ label: '客房面积', value: '68㎡' }, { label: '入住人数', value: '最多4位' }, { label: '床型', value: '大床＋儿童上下铺' }, { label: '景观', value: '南向群山' }], features: ['独立客厅', '儿童上下铺', '双卫布局', '冰箱及用餐区', '儿童绘本与桌游', '婴儿床可选'], gallery: [{ image: 'assets/images/yunjing-hotel-6.webp', alt: '酒店山景大堂' }, { image: 'assets/images/yunjing-hotel-4.webp', alt: '雾岭山居餐厅' }], seo: { title: '云台家庭套房｜雾岭山居', description: '查看云台家庭套房的大床、儿童上下铺、独立客厅、双卫和家庭礼遇。' } },
    { id: 'songyan', route: '/rooms/songyan', name: '松岩全景套房', category: '景观套房', image: 'assets/images/yunjing-hotel-6.webp', imageAlt: '松岩全景套房与山景客厅', area: '82㎡', capacity: '最多2位', specification: '1张2米大床', view: '270°山景', price: '¥3,680', summary: '套房位于建筑转角，拥有270°山景、独立泡池和壁炉客厅。适合纪念日、蜜月旅行或连续多日的山中假期。', detail: '房价含双人早餐、晚安甜汤及一次车站接送。此房型仅有两间，连续入住和纪念日布置建议提前预订。', facts: [{ label: '客房面积', value: '82㎡' }, { label: '入住人数', value: '最多2位' }, { label: '床型', value: '1张2米大床' }, { label: '景观', value: '270°山景' }], features: ['270°环绕山景', '独立景观泡池', '壁炉客厅', '卧室与起居室分区', '独立茶席', '专属行程建议'], gallery: [{ image: 'assets/images/yunjing-hotel-1.webp', alt: '山景客房与露台' }, { image: 'assets/images/yunjing-hotel-4.webp', alt: '雾岭山居餐厅' }], seo: { title: '松岩全景套房｜雾岭山居', description: '查看松岩全景套房的270度山景、独立泡池、壁炉客厅和专属礼遇。' } }
  ],

  featurePage: {
    seo: { title: '特色体验｜雾岭山居', description: '探索雾岭山居林间徒步、山景茶席、星空夜游和山乡早餐课。' },
    hero: { title: '特色体验', summary: '徒步森林、品茶观星、学习山乡早餐，用丰富的住店活动打开雾岭假期。', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '宾客在雾岭森林徒步' },
    section: { eyebrow: 'WULING EXPERIENCES', title: '在山里，遇见更多精彩', summary: '徒步森林、品茶观星、学习山乡早餐，用丰富的住店活动打开雾岭假期。' },
    statement: { title: '跟着四季<br>玩转雾岭', summary: '住店活动将根据季节、天气和参加人数安排。户外项目由专业领队带领，儿童参加时须遵守相应年龄和陪同要求。' },
    detailText: { eyebrow: 'EXPERIENCE DETAIL', title: '在山水之间，发现旅行新体验', noticeTitle: '活动须知', relatedTitle: '更多特色体验', relatedSummary: '查看更多住店活动，为您的雾岭假期做好安排。', ctaLabel: '预约体验' }
  },

  featureItems: [
    { id: 'linjian', route: '/features/linjian', name: '林间徒步', category: '户外', meta: '约2小时 · 中低难度', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '宾客跟随向导在森林徒步', summary: '由向导带领穿过杉林与溪谷，沿途认识本地植物、观察鸟类，在轻松的步行中感受雾岭四季。', detail: '全程约4公里，累计爬升约180米。活动每天09:30从大堂集合；请穿防滑运动鞋，12岁以下儿童须由成人陪同。', facts: [{ label: '活动类型', value: '户外徒步' }, { label: '活动时长', value: '约2小时' }, { label: '参加人数', value: '每团8人以内' }, { label: '预约方式', value: '联系前台' }], seo: { title: '林间徒步｜雾岭山居', description: '跟随雾岭山居向导穿过杉林与溪谷，了解徒步距离、难度、集合时间和参加要求。' } },
    { id: 'chaxi', route: '/features/chaxi', name: '山景茶席', category: '文化体验', meta: '约60分钟 · 每场6人', image: 'assets/images/yunjing-hotel-4.webp', imageAlt: '山景茶室中的高山茶席', summary: '在山景茶室品饮两款本地高山茶，由茶艺师讲解冲泡方法与风味特点，配一份当季手作茶点。', detail: '每天14:30开席，每场最多6人，适合初次品茶的宾客。儿童可选择低咖啡因茶饮，请提前向前台预约。', facts: [{ label: '活动类型', value: '文化体验' }, { label: '活动时长', value: '约60分钟' }, { label: '参加人数', value: '每场6人' }, { label: '预约方式', value: '联系前台' }], seo: { title: '山景茶席｜雾岭山居', description: '在雾岭山居山景茶室品饮本地高山茶，了解活动时间、人数和预约方式。' } },
    { id: 'xingkong', route: '/features/xingkong', name: '星空夜游', category: '夜间活动', meta: '约90分钟 · 视天气开放', image: 'assets/images/yunjing-hotel.webp', imageAlt: '夜幕下的雾岭山居与星空', summary: '夜幕降临后随向导前往山顶观景台，借助小型天文望远镜寻找当季星座，远离城市灯光看一场完整星空。', detail: '天气适宜时20:30从大堂出发。山顶温度较低，酒店提供保暖毯和热饮；如遇雨雾或大风，活动将暂停。', facts: [{ label: '活动类型', value: '夜间观星' }, { label: '活动时长', value: '约90分钟' }, { label: '开放条件', value: '天气适宜' }, { label: '预约方式', value: '联系前台' }], seo: { title: '星空夜游｜雾岭山居', description: '跟随向导前往山顶观景台，使用小型望远镜寻找当季星座。' } },
    { id: 'zaofan', route: '/features/zaofan', name: '山乡早餐课', category: '亲子体验', meta: '约90分钟 · 每场8人', image: 'assets/images/yunjing-hotel-4.webp', imageAlt: '宾客在山居厨房制作早餐', summary: '跟着厨师磨豆浆、煮杂粮粥、调一碗本地米线，在动手制作中认识丽水山乡的家常味道。', detail: '每周二、四、六09:30开始，费用含食材和食谱。8岁以上儿童可独立参加；如有饮食禁忌，请提前说明。', facts: [{ label: '活动类型', value: '亲子体验' }, { label: '活动时长', value: '约90分钟' }, { label: '参加人数', value: '每场8人' }, { label: '开放日期', value: '每周二四六' }], seo: { title: '山乡早餐课｜雾岭山居', description: '跟随厨师制作豆浆、杂粮粥和本地米线，了解课程时间、人数和参加要求。' } }
  ],

  extensionPage: {
    seo: { title: '餐饮美馔｜雾岭山居', description: '了解雾岭山居晨雾早餐、山野晚餐与季节下午茶的营业时间、价格和预约方式。' },
    hero: { title: '餐饮美馔', summary: '以丽水本地时令食材入馔，从清晨早餐到山野晚宴，品尝属于雾岭的四季风味。', image: 'assets/images/yunjing-hotel-4.webp', imageAlt: '雾岭山居壁炉餐厅' },
    section: { eyebrow: 'DINING AT WULING', title: '一席山味，四季不同', summary: '以丽水本地时令食材入馔，从清晨早餐到山野晚宴，品尝属于雾岭的四季风味。' },
    statement: { title: '从山野到餐桌<br>新鲜看得见', summary: '餐厅优先选用本地当季食材，菜单会随季节与供应情况更新。如有素食、儿童餐或食物过敏需求，请在订位时告知。' },
    detailText: { eyebrow: 'DINING DETAIL', title: '品尝雾岭四季风味', noticeTitle: '用餐须知', relatedTitle: '更多餐饮美馔', relatedSummary: '查看更多餐饮选择，为您的雾岭假期做好安排。', ctaLabel: '预约餐位' }
  },

  extensionItems: [
    { id: 'chenwu', route: '/dining/chenwu', name: '晨雾早餐', category: '早餐', availability: '07:30—10:30', price: '住客含早', image: 'assets/images/yunjing-hotel-4.webp', imageAlt: '雾岭山居中西式早餐', summary: '中式热粥、现煮米线、山鸡蛋与每日现烤面包自助供应，另有时令水果、咖啡和本地高山茶。', detail: '早餐食材优先选用周边农户当季出产。住客可在餐厅或露台用餐；如需送餐到房，请于前一晚向前台预约。', facts: [{ label: '餐饮类型', value: '早餐' }, { label: '营业时间', value: '07:30—10:30' }, { label: '参考价格', value: '住客含早' }, { label: '订位方式', value: '联系前台' }], seo: { title: '晨雾早餐｜雾岭山居', description: '了解雾岭山居早餐供应时间、餐食品类和送餐预约方式。' } },
    { id: 'shanye', route: '/dining/shanye', name: '山野晚餐', category: '晚餐', availability: '18:00—21:00', price: '¥368/位起', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '使用本地时令食材的山野晚餐', summary: '主厨选用当季蔬菜、菌菇、溪鱼和山地香草，将熟悉的本地风味做得更精致，呈现一席热气腾腾的山野晚餐。', detail: '晚餐提供五道式套餐及少量单点菜品。座位有限，建议提前一天预约；如有素食需求或食物过敏，请在订位时告知。', facts: [{ label: '餐饮类型', value: '晚餐' }, { label: '营业时间', value: '18:00—21:00' }, { label: '参考价格', value: '¥368/位起' }, { label: '订位方式', value: '提前一天预约' }], seo: { title: '山野晚餐｜雾岭山居', description: '了解雾岭山居山野晚餐的营业时间、参考价格、套餐和订位要求。' } },
    { id: 'jijie', route: '/dining/jijie', name: '季节下午茶', category: '下午茶', availability: '14:00—17:00', price: '¥168/双人', image: 'assets/images/yunjing-hotel-1.webp', imageAlt: '山景露台上的季节下午茶', summary: '春尝新笋，夏有青梅，秋品栗香，冬饮暖柚。坐在壁炉旁或山景露台，以一壶茶配上当日手作点心。', detail: '下午茶每日限量供应。住店宾客可在前台预约；非住店宾客请至少提前一天订位，以便确认当日席位。', facts: [{ label: '餐饮类型', value: '下午茶' }, { label: '营业时间', value: '14:00—17:00' }, { label: '参考价格', value: '¥168/双人' }, { label: '订位方式', value: '提前一天预约' }], seo: { title: '季节下午茶｜雾岭山居', description: '了解雾岭山居季节下午茶的营业时间、参考价格和订位要求。' } }
  ],

  opportunitiesPage: {
    seo: { title: '加入我们｜雾岭山居', description: '查看雾岭山居前厅、活动和餐饮岗位，了解职责、要求、福利与应聘方式。' },
    hero: { title: '加入我们', summary: '在群山之间工作，与一群热爱酒店服务和自然生活的人共同成长。', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '雾岭山居团队在森林中工作' },
    intro: { eyebrow: 'WORK WITH US', title: '热爱服务<br>也热爱生活', paragraphs: ['雾岭山居是一家拥有客房的精品度假酒店。前厅、客房、餐饮和活动同事一起照顾住店期间的每件小事。', '酒店提供员工宿舍、工作餐、岗位培训和清晰的晋升通道。如果您喜欢自然、乐于与人交流，欢迎加入我们。'] },
    section: { eyebrow: 'OPEN POSITIONS', title: '招聘职位', summary: '查看岗位职责与任职要求，选择适合您的职位投递简历。' },
    listAction: '查看职位详情',
    detailText: { dutiesTitle: '岗位职责', requirementsTitle: '任职要求', benefitsTitle: '薪酬福利', benefits: '提供有竞争力的薪酬、五险一金、员工宿舍、工作餐、带薪年假及专业培训。具体薪酬和班次将在面试时沟通。', applyTitle: '应聘方式', applyPrefix: '请将个人简历发送至', applySuffix: '，邮件标题请注明应聘职位和姓名。我们会在收到简历后的7个工作日内回复。', contactLabel: '招聘邮箱', groupLabel: '所属部门', locationLabel: '工作地点', typeLabel: '招聘类型', typeValue: '社会招聘', backLabel: '返回招聘职位' },
    cta: { title: '期待与您在雾岭相见', summary: '请将简历发送至招聘邮箱，我们会在7个工作日内与合适的候选人联系。' }
  },

  opportunityItems: [
    { id: 'host', route: '/careers/host', title: '前厅接待', group: '前厅部', location: '雾岭山居', engagementType: '全职', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '雾岭山居前厅接待团队', summary: '负责宾客入住、离店、咨询与行程安排，及时协调各部门处理住店需求，为客人提供热情、周到的服务。', responsibilities: ['办理宾客入住与退房手续', '解答客房、餐饮、交通及活动咨询', '协调客房部和餐饮部处理住客需求', '整理每日天气、交通和活动信息'], requirements: ['有酒店前厅或客户服务经验者优先', '普通话流利，具备基础英语沟通能力', '工作细致，有良好的服务意识', '可适应轮班及山中工作环境'], contact: '招聘联系渠道请向酒店确认', contactHref: '/contact', seo: { title: '前厅接待招聘｜雾岭山居', description: '查看雾岭山居前厅接待岗位职责、任职要求、薪酬福利和应聘方式。' } },
    { id: 'guide', route: '/careers/guide', title: '户外活动领队', group: '活动部', location: '雾岭山居', engagementType: '全职/合作', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '户外活动领队带领森林徒步', summary: '负责酒店徒步、观星等户外活动的路线巡查、组织与讲解，确保宾客在安全的前提下体验雾岭自然风光。', responsibilities: ['每日巡查活动路线并记录路况', '带领徒步、观星及季节主题活动', '检查和保养户外活动装备', '根据天气及时调整活动安排'], requirements: ['具备户外领队或自然教育经验', '持户外急救证书者优先', '熟悉山地天气及安全管理', '沟通亲切，具备较强责任心'], contact: '招聘联系渠道请向酒店确认', contactHref: '/contact', seo: { title: '户外活动领队招聘｜雾岭山居', description: '查看雾岭山居户外活动领队职责、任职要求、薪酬福利和应聘方式。' } },
    { id: 'kitchen', route: '/careers/kitchen', title: '中餐厨师', group: '餐饮部', location: '雾岭山居', engagementType: '全职', image: 'assets/images/yunjing-hotel-4.webp', imageAlt: '雾岭山居餐厅中餐厨师', summary: '负责早餐及晚餐的备料、烹饪与出品，参与时令菜单研发，为宾客呈现新鲜、地道的山乡风味。', responsibilities: ['完成每日备料、烹饪及出品', '做好食品留样和温度记录', '参与时令菜单研发与成本核算', '保持厨房环境及设备清洁'], requirements: ['具备中餐厨房工作经验', '熟悉食品安全和卫生规范', '了解本地食材者优先', '可适应早晚班及团队协作'], contact: '招聘联系渠道请向酒店确认', contactHref: '/contact', seo: { title: '中餐厨师招聘｜雾岭山居', description: '查看雾岭山居中餐厨师岗位职责、任职要求、薪酬福利和应聘方式。' } }
  ],

  newsPage: {
    seo: { title: '新闻资讯｜雾岭山居', description: '查看雾岭山居近期活动、餐饮上新、季节玩法、度假攻略与出行提醒。' },
    hero: { title: '新闻资讯', summary: '了解季节玩法、餐饮灵感与实用出行提醒。', image: 'assets/images/yunjing-hotel.webp', imageAlt: '云海中的雾岭山居' },
    section: { eyebrow: 'NEWS & STORIES', title: '雾岭新鲜事', summary: '从酒店动态到度假攻略，带您提前了解雾岭山居的四季精彩。' },
    detailText: { quote: '提前了解天气与行程，让每一次出发都更加从容。', noticeTitle: '温馨提示', notice: '山中天气和活动安排可能临时调整。涉及步道开放、接驳时间和活动费用的信息，请在出发当天向酒店前台再次确认。', categoryLabel: '文章分类', dateLabel: '发布日期', contactLabel: '咨询电话', backLabel: '返回新闻资讯', relatedEyebrow: 'KEEP READING', relatedTitle: '更多资讯', relatedSummary: '继续了解雾岭山居的活动、餐饮与度假灵感。' }
  },

  articles: [
    { id: 'rain-trail', route: '/news/rain-trail', title: '雨后徒步，先检查这些路况', date: '2026.08.08', category: '山行指南', image: 'assets/images/yunjing-hotel-5.webp', imageAlt: '雨后恢复开放的森林步道', excerpt: '山中道路受雨水影响较大，出行前需要确认步道状态。', lead: '雨后徒步是否适合出发，要看降雨量、溪谷水位与当日预警。请在出发前确认开放路段。', body: ['先询问路线长度、预计用时、集合地点与返程方式。若步道有积水或落石，选择短线或延期更稳妥。', '近期山路湿滑，建议穿防滑运动鞋并携带轻便雨衣。有儿童同行时，应准备合脚的防滑鞋和替换衣物，并询问是否有适龄路线。', '如遇雷雨、大风或地质灾害预警，活动将暂停，已收取的活动费用原路退还。最新开放情况请于出发当天致电前台确认。'], seo: { title: '雨后徒步，先检查这些路况｜雾岭山居', description: '雾岭山居东线徒步步道恢复开放，查看开放路线、集合时间、装备建议和天气取消规则。' } },
    { id: 'breakfast-season', route: '/news/breakfast-season', title: '夏季早餐怎样搭配时令食材', date: '2026.07.26', category: '餐饮指南', image: 'assets/images/yunjing-hotel-4.webp', imageAlt: '使用青豆脆李与新麦制作的早餐', excerpt: '青豆、脆李和新麦，适合组成一份清爽又有饱腹感的早餐。', lead: '夏季早餐可以用青豆、脆李与新麦丰富口感，但具体菜品要按当季供货调整。', body: ['青豆煮粥前应充分洗净并煮熟。搭配少量蔬菜和蛋白质食物，比只吃精制主食更均衡。', '新麦面包搭配脆李或果酱，酸甜能平衡面包的麦香；偏好热食的人可以选择粥和蒸点。', '对食物过敏或有素食需求的人，预订时应提前确认可选菜单和交叉接触风险。'], seo: { title: '七月早餐上新｜雾岭山居', description: '雾岭山居七月早餐加入青豆、脆李、新麦、山菌米线等本地时令风味。' } },
    { id: 'autumn-view', route: '/news/autumn-view', title: '雾岭秋日观景指南', date: '2026.07.10', category: '旅行指南', image: 'assets/images/yunjing-hotel.webp', imageAlt: '秋日云海与雾岭山居', excerpt: '看云海、赏日落、走秋林，三个时段各有不同风景。', lead: '九月至十一月是雾岭最适合登高赏景的季节。早晚温差明显，也常能遇见云海与晚霞。', body: ['想看日出和云海，可在06:00前后前往东侧溪谷露台；西向客房则更适合看日落，建议提前半小时回到露台等候。', '上午09:30左右适合走林间环线。此时露水渐干，阳光穿过杉林，步道的颜色最为丰富。', '秋季山中气温比市区低5至8℃，请备好防风外套。天气变化较快，出发前可向前台咨询当日观景和步道情况。'], seo: { title: '雾岭秋日观景指南｜雾岭山居', description: '了解雾岭秋季看日出、云海、日落和徒步秋林的推荐时间与穿衣提示。' } },
    { id: 'quiet-stay', route: '/news/quiet-stay', title: '两天一晚，山里可以这样住', date: '2026.06.18', category: '度假攻略', image: 'assets/images/yunjing-hotel-1.webp', imageAlt: '适合两天一晚度假的山景客房', excerpt: '一份适合初次到访雾岭山居的轻松行程。', lead: '如果只有两天一晚，不必把行程排得太满。住进山景房、吃一顿山野晚餐，再选一项喜欢的体验就很好。', body: ['第一天下午办理入住后，可以先在大堂喝一杯欢迎茶。傍晚沿酒店附近的短步道散步，回来正好赶上日落和晚餐。', '第二天睡到自然醒，早餐后参加林间徒步。午后可预约山景茶席，或留在房间泡池、阅读，12:00前办理退房。', '如果带孩子或长辈同行，前台可根据体力和天气调整路线。所有住店活动建议在抵达前一天预约。'], seo: { title: '两天一晚山居攻略｜雾岭山居', description: '一份适合初次到访雾岭山居的两天一晚行程，包含入住、晚餐、徒步和茶席。' } },
    { id: 'wood-care', route: '/news/wood-care', title: '雨季住山里，房间如何保持舒适', date: '2026.05.29', category: '住店指南', image: 'assets/images/yunjing-hotel-6.webp', imageAlt: '雨季保持通风舒适的山景大堂', excerpt: '新风、除湿和木屋养护，让雨天入住依然清爽。', lead: '五月进入雨季后，山中湿度明显升高。酒店会根据天气调整新风、地暖和除湿设备的运行时间。', body: ['连续降雨时，先检查窗边、木地板与卫浴区域是否有凝水。新风和除湿设备应根据室内湿度运行。', '木作和露台家具应定期检查；暴雨前收回易受潮物品，雨后在安全条件下自然通风。', '如果您对室内湿度或温度有特别需求，可随时联系前台。需要除湿机、循环扇或其他用品时，请在预订前确认可用情况。'], seo: { title: '雨季客房舒适指南｜雾岭山居', description: '了解雾岭山居在雨季通过新风、除湿、地暖和木作保养保持客房舒适。' } },
    { id: 'family-note', route: '/news/family-note', title: '带孩子来雾岭，出发前请看这份清单', date: '2026.05.06', category: '亲子度假', image: 'assets/images/yunjing-hotel-3.webp', imageAlt: '适合亲子入住的家庭套房', excerpt: '衣物、装备、房型和活动选择，一次准备齐全。', lead: '山中天气多变，带孩子出行建议多备一套衣物和一双防滑鞋，也请在预订时告诉我们孩子的年龄。', body: ['建议准备方便穿脱的外套、防滑运动鞋和替换衣物。酒店可提供儿童雨靴、床围、踏脚凳和基础洗护用品，数量有限。', '初次参加户外活动的孩子，建议选择1.5小时以内的林间路线。向导会根据年龄和当日天气安排节奏，临水路段须由家长全程陪同。', '家庭套房配有儿童上下铺、独立客厅和双卫。需要婴儿床、奶瓶消毒器或儿童餐椅，可在预订时提前备注。'], seo: { title: '亲子出行准备清单｜雾岭山居', description: '带孩子入住雾岭山居前的衣物、装备、家庭房、儿童用品和户外活动准备清单。' } }
  ],

  contactPages: {
    submenu: [
      { label: '联系酒店', route: '/contact' },
      { label: '交通指南', route: '/contact/directions' },
      { label: '常见问题', route: '/contact/faq' }
    ],
    contact: {
      seo: { title: '联系我们｜雾岭山居', description: '联系雾岭山居咨询客房预订、餐饮订位、活动预约、团队包场和交通接送。' },
      hero: { title: '联系我们', summary: '客房预订、餐饮订位、活动预约及交通咨询，欢迎随时联系我们。', image: 'assets/images/yunjing-hotel-6.webp', imageAlt: '雾岭山居接待大堂' },
      eyebrow: 'CONTACT WULING',
      title: '期待与您<br>相约雾岭',
      summary: '请填写咨询内容，复制后通过已确认的渠道联系。网页不会直接发送。',
      contactLabels: { address: '酒店地址', phone: '预订电话', email: '电子邮箱', hours: '服务时间' },
      form: {
        fields: [
          { key: 'name', label: '姓名', type: 'text', required: true },
          { key: 'phone', label: '手机号码', type: 'tel', required: true },
          { key: 'topic', label: '咨询事项', type: 'select', options: ['客房预订', '餐饮与活动预约', '团队及包场咨询', '其他问题'] },
          { key: 'date', label: '预计到店日期', type: 'date' },
          { key: 'message', label: '咨询内容', type: 'textarea', rows: 6, required: true, full: true }
        ],
        submitLabel: '提交咨询'
      }
    },
    directions: {
      seo: { title: '交通指南｜雾岭山居', description: '查看前往雾岭山居的高铁接站、自驾、机场接送、酒店地址和山区路况提示。' },
      hero: { title: '交通指南', summary: '酒店位于浙南山区，建议提前安排车辆，并尽量在天黑前抵达。', image: 'assets/images/yunjing-hotel.webp', imageAlt: '群山中的雾岭山居' },
      sections: [
        { title: '乘坐高铁', body: '到达丽水站后，可提前预约酒店接站服务。车程约95分钟，参考费用为260元/车，可乘坐4人。请至少提前一天告知车次、到站时间和乘车人数。' },
        { title: '自驾前往', body: '导航搜索“雾岭山居”。从丽水市区出发约1小时40分钟，最后18公里为双向山路，部分路段夜间照明较少，建议在日落前抵达。酒店提供免费停车位和慢充车位。' },
        { title: '乘坐飞机', body: '从温州龙湾国际机场驾车约3小时。酒店可协助预约接送车辆，具体费用根据车型和实际行程确认。' },
        { title: '出行提醒', body: '山区天气变化较快。遇强降雨、道路结冰或临时交通管制时，接送安排可能调整，请在出发当天与前台确认路况。' }
      ],
      sidebar: [
        { label: '酒店地址', value: '具体地址请在预订前确认' },
        { label: '丽水站接驳班次', value: '09:30 / 14:30 / 18:30' },
        { label: '交通咨询', value: '联系方式请向酒店确认' }
      ],
      cta: { label: '预约接站', route: '/contact' }
    },
    faq: {
      seo: { title: '常见问题｜雾岭山居', description: '查看雾岭山居入住时间、儿童、宠物、餐饮预约、户外活动、客房设施和取消政策。' },
      hero: { title: '常见问题', summary: '入住时间、儿童与宠物政策、餐饮预约和户外活动安排，在这里都能找到答案。', image: 'assets/images/yunjing-hotel-1.webp', imageAlt: '雾岭山居山景客房' },
      section: { eyebrow: 'BEFORE YOU ARRIVE', title: '入住前须知', summary: '提前了解酒店服务与相关政策，让您的雾岭之旅更加顺利。' },
      items: [
        { question: '酒店的入住和退房时间？', answer: '入住时间为15:00以后，退房时间为次日12:00以前。如需提前入住或延迟退房，请提前联系前台，我们会根据当日房态尽量安排。' },
        { question: '酒店适合带儿童入住吗？', answer: '适合。云台家庭套房配有儿童上下铺和独立客厅。酒店可提供婴儿床、床围、儿童踏脚凳和洗护用品，数量有限，请在预订时告知儿童年龄。' },
        { question: '可以携带宠物入住吗？', answer: '指定房型可接待一只15公斤以下宠物，需提前确认。宠物进入公共区域须使用牵引绳，不得进入餐厅；退房时如产生额外清洁费用，将按实际情况收取。' },
        { question: '非住店客人可以在餐厅用餐吗？', answer: '可以。餐厅每天开放少量非住客席位，山野晚餐和下午茶需至少提前一天预约，具体以当日订位情况为准。' },
        { question: '下雨天户外活动是否照常进行？', answer: '小雨天气会根据步道路况调整路线；遇雷电、大风、暴雨或地质灾害预警，活动将暂停，已收费用原路退还。' },
        { question: '客房是否配有空调和地暖？', answer: '所有客房均配备独立温控、新风和地暖系统。雨季如有需要，可联系前台提供除湿机或空气循环扇。' },
        { question: '客房取消政策是什么？', answer: '一般房价可在入住前7天免费取消。节假日、特惠套餐及团体预订可能适用不同政策，请以预订确认页面显示为准。' },
        { question: '房价包含哪些服务？', answer: '各房型均含相应人数的每日早餐、欢迎水果和首轮迷你吧。部分套房另含下午茶、住店体验或接站服务，详情请查看具体房型页面。' }
      ]
    }
  },

  notFound: {
    seo: { title: '页面未找到｜雾岭山居', description: '您访问的页面不存在，请返回雾岭山居首页。' },
    code: '404',
    title: '这条山路暂时没有页面',
    summary: '地址可能已经变化，也可能输入有误。',
    buttonLabel: '返回首页',
    buttonRoute: '/'
  }
};
