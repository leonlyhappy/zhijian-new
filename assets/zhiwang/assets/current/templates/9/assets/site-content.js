/**
 * 第 6 套官网模板唯一客户内容入口。
 * 新客户生产时只修改本文件，不修改 site.js、site.css 或 HTML 结构。
 */

export const SITE_CONTENT = {
  settings: {
    language: 'zh-CN',
    themeColor: '#2a4745',
    siteUrl: 'http://songxi-yoga.localhost:4310',
    defaultSeo: {
      title: '松息瑜伽｜上海精品小班瑜伽馆',
      description: '松息瑜伽是上海精品小班瑜伽馆，提供零基础哈他、肩颈舒缓、流瑜伽、阴瑜伽、孕产瑜伽和一对一私教。',
      keywords: ['上海瑜伽馆', '小班瑜伽', '零基础瑜伽'],
      shareImage: 'assets/images/hero.webp'
    }
  },

  brand: {
    shortName: '松息',
    fullName: '松息瑜伽',
    englishName: 'SONGXI YOGA',
    englishLogoLines: ['SONGXI', 'YOGA'],
    legalName: '松息瑜伽',
    tagline: '认真上好每一节瑜伽课',
    summary: '上海精品小班瑜伽馆，开设零基础哈他、肩颈舒缓、流瑜伽、阴瑜伽、孕产瑜伽和一对一私教。',
    phoneDisplay: '联系方式请咨询门店',
    phoneLink: '',
    email: '',
    addressFull: '门店地址请向工作人员确认',
    addressShort: '门店地址请向工作人员确认',
    serviceArea: '上海市区',
    businessHours: [
      { label: '周一至周五', value: '07:30 — 21:30' },
      { label: '周六至周日', value: '08:30 — 20:00' }
    ],
    customerServiceHours: '每天 09:00—20:00',
    copyright: '© 2026 松息瑜伽',
    legalLinksText: '隐私政策 · 会员协议'
  },

  images: {
    hero: { src: 'assets/images/hero.webp', alt: '自然光瑜伽小班练习', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true },
    scene01: { src: 'assets/images/scene-01.webp', alt: '瑜伽老师带领小班基础课程', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true },
    scene02: { src: 'assets/images/scene-02.webp', alt: '瑜伽馆内的肩颈舒缓练习', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true },
    scene03: { src: 'assets/images/scene-03.webp', alt: '流瑜伽动作示范', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true },
    scene04: { src: 'assets/images/scene-04.webp', alt: '阴瑜伽辅具与舒缓练习', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true },
    scene05: { src: 'assets/images/scene-05.webp', alt: '孕产瑜伽温和练习', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true },
    scene06: { src: 'assets/images/scene-06.webp', alt: '一对一瑜伽指导', position: 'center', rightsSource: '品牌图片素材', rightsConfirmed: true }
  },

  navigation: {
    desktopAriaLabel: '主导航',
    mobileAriaLabel: '移动端导航',
    submenuSuffix: '子菜单',
    overviewLabel: '概览',
    openMenuLabel: '打开菜单',
    closeMenuLabel: '关闭菜单',
    brandHomeLabel: '松息瑜伽首页',
    headerCta: { label: '新人体验', href: '/contact/trial' },
    mobileCta: { label: '预约新人体验课', href: '/contact/trial' },
    items: [
      { label: '首页', href: '/' },
      {
        label: '关于我们', href: '/about', intro: '了解松息瑜伽的品牌、教学理念和门店环境。',
        children: [
          { label: '品牌介绍', href: '/about' },
          { label: '教学理念', href: '/about/method' },
          { label: '门店环境', href: '/about/space' }
        ]
      },
      {
        label: '课程中心', href: '/courses', intro: '查看课程强度、适合人群、上课时长和价格。',
        children: [
          { label: '所有课程', href: '/courses' },
          { label: '零基础哈他', href: '/courses/beginners' },
          { label: '肩颈舒缓', href: '/courses/mobility' },
          { label: '流瑜伽', href: '/courses/flow' },
          { label: '阴瑜伽', href: '/courses/restorative' },
          { label: '孕产瑜伽', href: '/courses/prenatal' },
          { label: '一对一私教', href: '/courses/private' }
        ]
      },
      {
        label: '瑜伽老师', href: '/teachers', intro: '查看老师擅长课程、教学经验和培训经历。',
        children: [
          { label: '全部老师', href: '/teachers' },
          { label: '林乔｜哈他瑜伽', href: '/teachers/lin-qiao' },
          { label: '沈知｜流瑜伽', href: '/teachers/shen-zhi' },
          { label: '周棠｜阴瑜伽', href: '/teachers/zhou-tang' },
          { label: '罗园｜孕产瑜伽', href: '/teachers/luo-yuan' }
        ]
      },
      {
        label: '新闻资讯', href: '/news', intro: '瑜伽入门知识、活动指南和学员练习分享。',
        children: [
          { label: '全部文章', href: '/news' },
          { label: '瑜伽入门', href: '/news/category/practice' },
          { label: '健康生活', href: '/news/category/wellness' },
          { label: '活动指南', href: '/news/category/events' },
          { label: '练习记录', href: '/news/category/stories' }
        ]
      },
      { label: '常见问题', href: '/contact/faq' },
      {
        label: '联系预约', href: '/contact', intro: '新人体验、课程表、上课须知和交通路线。',
        children: [
          { label: '联系我们', href: '/contact' },
          { label: '新人体验', href: '/contact/trial' },
          { label: '课程表', href: '/contact/schedule' },
          { label: '上课须知', href: '/contact/faq' },
          { label: '交通路线', href: '/contact/visit' }
        ]
      }
    ]
  },

  ui: {
    skipLink: '跳到主要内容',
    scrollCue: '向下浏览',
    allFilter: '全部',
    backToOfferings: '← 返回所有课程',
    backToProfiles: '← 返回全部老师',
    backToNews: '← 返回瑜伽资讯',
    viewOffering: '查看课程',
    viewProfile: '查看老师介绍',
    viewArticle: '查看全文',
    viewAllArticles: '查看全部文章',
    relatedArticlesKicker: '相关文章',
    relatedArticlesTitle: '你可能还想看',
    articleCategoryLabel: '文章分类',
    articleAsideNote: '一般运动知识\n不能代替医疗建议',
    articleReadingPrefix: '阅读约',
    articleReadingSuffix: '分钟',
    defaultArticleDisclaimerTitle: '温馨提示',
    defaultArticleDisclaimer: '本文提供一般运动信息。如有持续疼痛、疾病、孕期或术后情况，请先咨询医生或其他专业人员。',
    formPending: '正在提交，请稍候。',
    formSuccess: '内容已整理，请复制后通过已确认的渠道联系。',
    formError: '提交失败，请稍后重试或通过页面电话联系我们。'
  },

  footer: {
    serviceTitle: '热门服务',
    serviceLinks: [
      { label: '所有课程', href: '/courses' },
      { label: '瑜伽老师', href: '/teachers' },
      { label: '新人体验', href: '/contact/trial' },
      { label: '上课须知', href: '/contact/faq' }
    ],
    contactTitle: '门店信息',
    hoursTitle: '营业时间',
    demoNote: '具体地址和营业时间请向门店确认'
  },

  common: {
    closingCtaEyebrow: '新人体验课程',
    defaultClosingCtaLabel: '预约新人体验',
    defaultClosingCtaHref: '/contact/trial',
    offeringMetaLabels: ['上课时长', '班级人数', '授课老师'],
    profileMetaLabels: ['教授课程', '教学经验'],
    offeringDetail: {
      audienceKicker: '适合人群',
      audienceTitle: '什么人适合上这节课',
      contentKicker: '课程内容',
      contentTitle: '这节课主要练什么',
      processKicker: '上课流程',
      processTitle: '一节课怎样安排',
      noticeKicker: '预约须知',
      noticeTitle: '上课前请注意',
      noticeCommon: '首次到店请提前 15 分钟。建议穿舒适、有弹性的运动服，课程开始 10 分钟后不再入场。',
      noticeLinkLabel: '查看上课须知',
      noticeLinkHref: '/contact/faq',
      relatedKicker: '其他课程',
      relatedTitle: '你可能还想了解',
      ctaLabel: '预约课程',
      ctaHref: '/contact/trial'
    },
    profileDetail: {
      introKicker: '老师介绍',
      credentialTitle: '认证与培训经历',
      relatedKicker: '教授课程',
      relatedTitleSuffix: '老师的常规课程',
      ctaTitleTemplate: '预约{name}老师的课程'
    }
  },

  offerings: [
    {
      id: 'beginners', slug: 'beginners', category: '初级', title: '零基础哈他', englishTitle: 'HATHA BASIC', imageKey: 'scene01',
      meta: [{ label: '上课时长', value: '60 分钟' }, { label: '班级人数', value: '8 人小班' }, { label: '授课老师', value: '林乔' }],
      price: '¥168 / 次', summary: '从呼吸和基础体式学起，老师会逐个讲解动作要领，零基础也能轻松跟上。',
      audience: '从未练过瑜伽、刚开始接触瑜伽，或停练一段时间后想重新开始的会员。',
      features: ['学习山式、猫牛式、下犬式等基础体式', '了解瑜伽砖和伸展带的使用方法', '掌握课堂呼吸和基础动作顺序'],
      process: ['课前沟通', '热身', '体式练习', '放松休息'],
      notice: '不需要有柔韧性基础。近期做过手术、处于孕期或有明显疼痛，请在预约前如实告知工作人员。',
      relatedIds: ['mobility', 'flow'], seoDescription: '了解松息零基础哈他课程的适合人群、上课时长、小班人数、授课老师、单次价格和预约注意事项。'
    },
    {
      id: 'mobility', slug: 'mobility', category: '全级别', title: '肩颈舒缓', englishTitle: 'MOBILITY', imageKey: 'scene02',
      meta: [{ label: '上课时长', value: '55 分钟' }, { label: '班级人数', value: '10 人小班' }, { label: '授课老师', value: '周棠' }],
      price: '¥158 / 次', summary: '针对久坐、低头和肩背紧张设计，通过温和拉伸和力量练习放松肩颈。',
      audience: '经常久坐办公、肩背容易紧张，想活动肩颈和上背部的会员。',
      features: ['学习肩胛、胸椎和上背部的基础练习', '掌握几组可在办公室完成的放松动作', '了解肩颈练习中常见的错误发力'],
      process: ['课前沟通', '关节活动', '舒缓练习', '整理放松'],
      notice: '本课程属于日常运动课程，不能代替治疗。若出现持续麻木、刺痛或活动受限，请先就医。',
      relatedIds: ['beginners', 'restorative'], seoDescription: '了解松息肩颈舒缓课程的训练内容、适合人群、上课时长、小班人数、授课老师和预约注意事项。'
    },
    {
      id: 'flow', slug: 'flow', category: '中级', title: '流瑜伽', englishTitle: 'VINYASA FLOW', imageKey: 'scene03',
      meta: [{ label: '上课时长', value: '75 分钟' }, { label: '班级人数', value: '8 人小班' }, { label: '授课老师', value: '沈知' }],
      price: '¥198 / 次', summary: '跟随呼吸连续完成体式串联，课程节奏较快，兼顾力量、柔韧和身体协调。',
      audience: '已经熟悉常见基础体式，希望增加运动强度、提升力量和耐力的会员。',
      features: ['学习拜日式和常见流瑜伽串联', '加强核心、手臂和腿部力量', '练习动作转换与呼吸配合'],
      process: ['呼吸热身', '拜日串联', '主题练习', '休息术'],
      notice: '建议有 8 节以上基础课经验。手腕、肩膀或腰部有不适，请在上课前告诉老师。',
      relatedIds: ['beginners', 'private'], seoDescription: '了解松息流瑜伽课程的练习基础、动作内容、上课时长、小班人数、授课老师和单次价格。'
    },
    {
      id: 'restorative', slug: 'restorative', category: '全级别', title: '阴瑜伽', englishTitle: 'YIN YOGA', imageKey: 'scene04',
      meta: [{ label: '上课时长', value: '80 分钟' }, { label: '班级人数', value: '6 人小班' }, { label: '授课老师', value: '周棠' }],
      price: '¥218 / 次', summary: '以坐姿和卧姿为主，每个体式停留较长时间，课程节奏舒缓，适合放松拉伸。',
      audience: '希望舒缓紧张、增加柔韧性，或想在高强度运动之间安排恢复课程的会员。',
      features: ['学习正确使用抱枕、毯子和瑜伽砖', '完成髋部、腿后侧和背部的舒缓拉伸', '掌握一套适合睡前练习的简单动作'],
      process: ['安静入场', '呼吸准备', '长时停留', '仰卧休息'],
      notice: '课堂光线较暗、环境安静。如对气味、声音或室温敏感，请提前与工作人员沟通。',
      relatedIds: ['mobility', 'prenatal'], seoDescription: '了解松息阴瑜伽课程的动作特点、辅具使用、适合人群、上课时长、小班人数和预约事项。'
    },
    {
      id: 'prenatal', slug: 'prenatal', category: '专项', title: '孕产瑜伽', englishTitle: 'PRENATAL YOGA', imageKey: 'scene05',
      meta: [{ label: '上课时长', value: '60 分钟' }, { label: '班级人数', value: '5 人小班' }, { label: '授课老师', value: '罗园' }],
      price: '¥238 / 次', summary: '根据孕期和产后不同阶段安排温和练习，课程包含呼吸、骨盆稳定和舒缓伸展。',
      audience: '经医生确认可以进行适量运动的孕期或产后会员，首次上课前需要完成健康问询。',
      features: ['学习适合不同孕周的动作调整方法', '练习呼吸和骨盆底肌配合', '掌握在家也能完成的温和练习'],
      process: ['健康问询', '呼吸活动', '温和练习', '课后反馈'],
      notice: '预约前需取得医生的运动许可。若出现出血、眩晕或疼痛，请立即停止运动并及时就医。',
      relatedIds: ['restorative', 'private'], seoDescription: '了解松息孕产瑜伽课程的适用条件、健康问询、练习内容、小班人数、授课老师和注意事项。'
    },
    {
      id: 'private', slug: 'private', category: '私教', title: '一对一私教', englishTitle: 'PRIVATE CLASS', imageKey: 'scene06',
      meta: [{ label: '上课时长', value: '70 分钟' }, { label: '班级人数', value: '1 对 1 / 1 对 2' }, { label: '授课老师', value: '按目标匹配' }],
      price: '¥468 起', summary: '老师根据个人基础和练习目标安排课程，上课时间灵活，可选择一对一或一对二。',
      audience: '希望获得单独指导、有明确训练目标，或团课时间不方便的会员。',
      features: ['首次课进行基础情况沟通和动作观察', '根据个人情况安排四周练习重点', '每完成四节课回顾一次学习进度'],
      process: ['目标沟通', '动作观察', '定制练习', '进度回顾'],
      notice: '私教课属于运动指导，不提供诊断和治疗。工作人员会根据健康问询判断是否适合上课。',
      relatedIds: ['beginners', 'flow'], seoDescription: '了解松息一对一瑜伽私教的预约方式、课程安排、适合人群、上课时长、价格和服务边界。'
    }
  ],

  profiles: [
    {
      id: 'lin-qiao', slug: 'lin-qiao', name: '林乔', role: '哈他瑜伽老师', imageKey: 'scene01', experience: '9 年教学经验',
      focus: '基础哈他、呼吸练习、肩颈舒缓', quote: '先把基础练扎实，再一点点增加难度。',
      intro: '林乔主要教授零基础哈他和肩颈舒缓课程，擅长把复杂动作讲得简单易懂。她会根据会员的柔韧性和力量基础调整动作难度，课堂节奏清楚，适合第一次接触瑜伽或停练后重新开始的会员。',
      credentials: ['RYT-500 瑜伽老师认证', '运动解剖与瑜伽辅具课程进修', '松息零基础课程教研老师'],
      offeringIds: ['beginners', 'mobility'], seoDescription: '查看松息瑜伽林乔老师的教授课程、教学经验、擅长方向、培训经历和预约方式。'
    },
    {
      id: 'shen-zhi', slug: 'shen-zhi', name: '沈知', role: '流瑜伽老师', imageKey: 'scene03', experience: '7 年教学经验',
      focus: '流瑜伽、核心力量、体式进阶', quote: '动作可以有挑战，但节奏不能乱。',
      intro: '沈知主要教授流瑜伽和一对一私教，擅长动作串联与力量训练。他会先分段讲解动作，再带领会员完整练习，让大家在跟上节奏的同时保持正确发力。课程有一定运动强度，适合有基础、喜欢流动练习的会员。',
      credentials: ['流瑜伽专项老师培训结业', '功能性力量训练课程进修', '松息中级课程教研老师'],
      offeringIds: ['flow', 'private'], seoDescription: '查看松息瑜伽沈知老师的教授课程、教学经验、擅长方向、培训经历和预约方式。'
    },
    {
      id: 'zhou-tang', slug: 'zhou-tang', name: '周棠', role: '阴瑜伽老师', imageKey: 'scene04', experience: '8 年教学经验',
      focus: '阴瑜伽、修复瑜伽、放松练习', quote: '慢下来，才能知道身体真正需要什么。',
      intro: '周棠主要教授阴瑜伽和肩颈舒缓课程。她注重辅具的使用，会根据每位会员的情况调整瑜伽砖、抱枕和毯子的高度。课堂以坐姿和卧姿为主，讲解细致，适合工作压力较大或希望进行舒缓练习的会员。',
      credentials: ['阴瑜伽与修复瑜伽专项培训结业', '正念减压课程进修', '松息放松类课程教研老师'],
      offeringIds: ['mobility', 'restorative'], seoDescription: '查看松息瑜伽周棠老师的教授课程、教学经验、擅长方向、培训经历和预约方式。'
    },
    {
      id: 'luo-yuan', slug: 'luo-yuan', name: '罗园', role: '孕产瑜伽老师', imageKey: 'scene05', experience: '6 年教学经验',
      focus: '孕期瑜伽、产后恢复、女性瑜伽', quote: '每个阶段的身体，都有适合自己的练法。',
      intro: '罗园主要教授孕产瑜伽和女性私教课程。第一次上课前，她会详细了解孕周、运动经历和医生建议，再安排适合的练习内容。课程以温和活动、呼吸和骨盆稳定为主，不安排不适合孕产期的高难度动作。',
      credentials: ['孕产瑜伽专项老师认证', '产后运动课程进修', '基础急救培训结业'],
      offeringIds: ['prenatal', 'private'], seoDescription: '查看松息瑜伽罗园老师的教授课程、教学经验、擅长方向、培训经历和预约方式。'
    }
  ],

  articleCategories: [
    { id: 'practice', slug: 'practice', name: '瑜伽入门', title: '新手常见问题，一篇说清楚', description: '介绍课程区别、基础体式、呼吸方法和拉伸注意事项，帮助第一次练瑜伽的会员提前了解。' },
    { id: 'wellness', slug: 'wellness', name: '健康生活', title: '办公室和家里都能做的简单练习', description: '整理久坐活动、睡前放松和日常拉伸方法。文章只提供一般运动信息，不能代替诊断和治疗。' },
    { id: 'events', slug: 'events', name: '活动指南', title: '近期课程和活动通知', description: '发布户外瑜伽、主题工作坊和门店开放日安排，包括时间、费用、报名方式和注意事项。' },
    { id: 'stories', slug: 'stories', name: '练习记录', title: '记录练习过程', description: '用可重复的方法观察动作、呼吸和练习习惯。' }
  ],

  articles: [
    {
      id: 'breath-before-stretch', slug: 'breath-before-stretch', categoryId: 'practice', date: '2026-07-26', author: '林乔', imageKey: 'scene02', readingMinutes: 4,
      title: '初学者拉伸，做到什么程度合适', summary: '拉伸不是越疼越有效。练习时注意支撑是否稳定、呼吸是否顺畅，以及有没有出现异常疼痛。',
      lead: '刚开始练瑜伽时，很多人会把“拉得疼”当成动作到位。实际上，能稳定保持、正常呼吸，才是更重要的判断标准。',
      sections: [
        { title: '先把身体撑稳', body: '进入动作前，先确认双脚、双手或坐骨已经稳稳接触地面。支撑不稳时，身体容易从腰、肩或膝盖借力，动作看起来更大，却不一定安全。' },
        { title: '不要憋气硬撑', body: '如果练习时必须憋住呼吸，说明动作可能做得太深。可以减小幅度或使用瑜伽砖，让呼吸保持自然，再慢慢增加停留时间。' },
        { title: '出现这些感觉要停下来', body: '正常拉伸通常是均匀的牵拉感。如果出现尖锐疼痛、麻木或放射到其他部位的不适，应立即退出动作；不适持续时请及时就医。' }
      ], relatedIds: ['yin-or-hatha', 'desk-reset']
    },
    {
      id: 'desk-reset', slug: 'desk-reset', categoryId: 'wellness', date: '2026-07-18', author: '周棠', imageKey: 'scene04', readingMinutes: 4,
      title: '上班久坐，试试这套 12 分钟放松练习', summary: '不用瑜伽垫，在椅子旁就能完成，主要活动肩膀、上背部和髋部。',
      lead: '坐得太久之后，不建议一上来就用力拉伸。先做几组幅度较小的活动，让肩背和髋部慢慢放松。',
      sections: [
        { title: '第 1 步：坐好并调整呼吸', body: '坐在椅子前半段，双脚踩稳地面。保持三分钟自然呼吸，不必刻意吸得很深，注意放松肩膀和下巴。' },
        { title: '第 2 步：活动肩背和髋部', body: '依次做肩膀向后绕环、上背部左右转动和交替抬腿。每个动作重复 6 至 8 次，幅度以舒服为准。' },
        { title: '第 3 步：起身走一走', body: '扶住椅背慢慢站起再坐下，重复 6 次，注意膝盖和脚尖方向一致。结束后在办公室走动一分钟。' }
      ], relatedIds: ['sleep-ritual', 'breath-before-stretch']
    },
    {
      id: 'autumn-courtyard', slug: 'autumn-courtyard', categoryId: 'events', date: '2026-07-12', author: '松息瑜伽', imageKey: 'hero', readingMinutes: 4,
      title: '户外瑜伽体验前，需要准备什么', summary: '从天气、场地到练习强度，户外课程开始前先确认这些安排。',
      lead: '户外练习更受天气、地面和噪音影响。报名或自行练习前，先确认课程强度、场地条件与临时改期办法。',
      sections: [
        { title: '先看天气和地面', body: '提前查看降雨、风力和温度。地面应平整、不湿滑，并留出足够的活动间距；天气不适宜时应改到室内或调整时间。' },
        { title: '确认课程安排', body: '向组织者确认课程强度、时长、老师、是否提供瑜伽垫，以及取消或改期规则。身体有不适时不要勉强参加。' },
        { title: '注意事项', body: '请穿方便活动的衣服，自带水杯和薄外套。如遇降雨，应按已确认的安排改期。' }
      ], relatedIds: ['first-month-notes', 'desk-reset']
    },
    {
      id: 'first-month-notes', slug: 'first-month-notes', categoryId: 'stories', date: '2026-07-04', author: '松息瑜伽内容团队', imageKey: 'scene06', readingMinutes: 4,
      title: '练习一个月后，怎样记录自己的变化', summary: '记录呼吸、动作熟悉度与练习频率，用具体观察代替效果想象。',
      lead: '刚开始练习时，容易只关注动作做得是否漂亮。更有帮助的办法是记录呼吸是否平稳、动作是否更熟悉，以及能否规律安排练习。',
      sections: [
        { title: '第一周：熟悉基础动作', body: '记录哪些站姿和坐姿还不熟悉，什么时候需要瑜伽砖或毯子辅助。不要为了跟上别人而勉强拉伸。' },
        { title: '第二周：观察呼吸和用力', body: '选两个常练的动作，留意肩膀是否耸起、呼吸是否屏住。每次只调整一项，比记住所有提示更容易执行。' },
        { title: '第四周：回看练习节奏', body: '比较这几周的出勤、疲劳程度与动作理解，和老师讨论是否继续当前课程。柔韧性和力量的变化因人而异，不必追求固定进度。' }
      ], relatedIds: ['breath-before-stretch', 'autumn-courtyard']
    },
    {
      id: 'yin-or-hatha', slug: 'yin-or-hatha', categoryId: 'practice', date: '2026-06-22', author: '林乔', imageKey: 'scene01', readingMinutes: 4,
      title: '阴瑜伽和哈他瑜伽有什么区别', summary: '两类课程在节奏、动作停留时间和训练重点上都不同，新手可以按自己的需求选择。',
      lead: '第一次选课时，很多人分不清阴瑜伽和哈他瑜伽。简单来说，哈他更适合学习基础动作，阴瑜伽的节奏更慢、停留时间更长。',
      sections: [
        { title: '想学基础动作，可以选哈他', body: '零基础哈他会讲解站姿、坐姿、呼吸和常见体式，老师也会帮助纠正发力方式，适合第一次练瑜伽的会员。' },
        { title: '想放松拉伸，可以选阴瑜伽', body: '阴瑜伽以坐姿和卧姿为主，每个动作通常停留几分钟，并会使用抱枕、毯子等辅具，整体强度比较舒缓。' },
        { title: '拿不准可以先体验', body: '两类课程都可以先体验一次。上完课后留意自己的疲劳程度和第二天的身体感受，再和老师沟通后续选课。' }
      ], relatedIds: ['breath-before-stretch', 'sleep-ritual']
    },
    {
      id: 'sleep-ritual', slug: 'sleep-ritual', categoryId: 'wellness', date: '2026-06-15', author: '周棠', imageKey: 'scene05', readingMinutes: 4,
      title: '睡前 10 分钟舒缓练习怎么做', summary: '三个简单动作，不需要复杂准备，适合在睡前做一些温和拉伸和放松。',
      lead: '睡前练习不用安排得太长。把手机放到一边，选择两三个舒服的动作，坚持十分钟，比偶尔练一次四十分钟更容易形成习惯。',
      sections: [
        { title: '先把灯光调暗', body: '关掉明亮的顶灯，离开电脑和工作界面。只要有一块可以平躺、伸直双腿的地方就能练习，不需要专门布置房间。' },
        { title: '选择两到三个动作', body: '可以选择仰卧屈膝、支撑式婴儿式和小腿放在椅子上，再加三分钟自然呼吸。每个动作都以舒服为准。' },
        { title: '不舒服就换动作', body: '如果某个姿势让你更清醒，或出现疼痛、麻木，应立即停止并换成舒服的平躺。长期失眠影响生活时，请及时就医。' }
      ], relatedIds: ['desk-reset', 'yin-or-hatha']
    }
  ],

  pages: {
    home: {
      seo: { title: '松息瑜伽｜上海精品小班瑜伽馆', description: '上海精品小班瑜伽馆，提供零基础哈他、肩颈舒缓、流瑜伽、阴瑜伽、孕产瑜伽和一对一私教。' },
      hero: { eyebrow: '上海精品小班瑜伽馆', titleLines: ['零基础也能', '安心开始练瑜伽'], summary: '8 人小班，老师会根据基础调整动作。新人可先了解体验课安排。', imageKey: 'hero', primaryCta: { label: '预约新人体验', href: '/contact/trial' }, secondaryCta: { label: '查看全部课程', href: '/courses' } },
      intro: { eyebrow: '关于松息瑜伽', titleLines: ['小班教学', '老师照顾得到每个人'], body: '松息是一家面向普通瑜伽爱好者的小班瑜伽馆。课程从零基础哈他到流瑜伽、阴瑜伽和孕产瑜伽都有安排，新会员可以先上体验课，再根据基础和时间选择课程。', cta: { label: '了解我们', href: '/about' }, primaryImageKey: 'scene02', primaryCaption: '每班不超过 8 人', secondaryImageKey: 'scene06', secondaryCaption: '团课、私教都可预约' },
      method: { eyebrow: '我们的上课方式', titleLines: ['动作讲清楚', '练习更安心'], items: [{ title: '课前沟通', body: '第一次上课先了解练习经历和需要注意的情况。' }, { title: '分步讲解', body: '老师示范动作要领、呼吸方法和常见错误。' }, { title: '调整难度', body: '同一个动作提供简单和进阶两种做法。' }, { title: '课后答疑', body: '下课后可以咨询选课和居家练习问题。' }] },
      featuredOfferings: { eyebrow: '热门课程', title: '从适合自己的课程开始', summary: '初次练习建议选择零基础哈他；想放松肩颈或拉伸身体，也有对应的舒缓课程。', cta: { label: '查看所有课程', href: '/courses' }, ids: ['beginners', 'mobility', 'flow'] },
      profileFeature: { eyebrow: '瑜伽老师', titleLines: ['不同课程', '由擅长的老师来教'], body: '四位老师分别负责哈他、流瑜伽、阴瑜伽和孕产瑜伽。老师页面列出了教授课程、教学经验和培训经历，方便您在预约前了解。', imageKey: 'scene01', metrics: [{ value: '4', label: '位常驻瑜伽老师' }, { value: '8', label: '人团课人数上限' }], cta: { label: '查看老师介绍', href: '/teachers' } },
      featuredArticles: { eyebrow: '瑜伽资讯', title: '初学者常问的练习问题', summary: '课程怎么选、拉伸做到什么程度、上班久坐怎么活动，我们会定期整理成简单文章。', cta: { label: '查看全部文章', href: '/news' }, ids: ['breath-before-stretch', 'desk-reset', 'autumn-courtyard'] },
      closingCta: { title: '第一次来松息？先约一节体验课', summary: '填写练习经验和方便上课的时间，工作人员会在营业时间内联系您确认。', label: '预约新人体验', href: '/contact/trial' }
    },
    about: {
      seo: { title: '关于我们｜松息瑜伽', description: '了解松息瑜伽的品牌起点、小班教学方式、门店预约制度和四项日常教学原则。' },
      hero: { eyebrow: '关于我们', titleLines: ['一家认真教基础的', '小班瑜伽馆'], summary: '松息瑜伽成立于 2019 年，主要服务零基础和日常练习会员，提供团课、小班课和一对一私教。', imageKey: 'hero', position: 'center 42%' },
      story: { markLines: ['松', '息'], eyebrow: '品牌介绍', titleLines: ['课程不求多', '每一类都安排专业老师'], paragraphs: ['松息瑜伽从零基础哈他课程起步，后来陆续增加肩颈舒缓、流瑜伽、阴瑜伽和孕产瑜伽。我们希望课程名称简单清楚，会员在预约前就能知道强度、时长和适合人群。', '门店采用预约制，每节团课不超过 8 人。新会员第一次到店会先确认练习经验，老师根据实际情况调整动作，不要求所有人完成同样的幅度。'], imageKey: 'scene06', cta: { label: '查看教学理念', href: '/about/method' } },
      metrics: [{ value: '2019 年', label: '松息瑜伽成立' }, { value: '8 人', label: '团课人数上限' }, { value: '6 类', label: '常规瑜伽课程' }, { value: '4 位', label: '常驻瑜伽老师' }],
      values: { eyebrow: '教学原则', title: '上好一节瑜伽课，先做好这四件事', items: [{ title: '先问基础', body: '课前了解练习经历、旧伤和需要注意的情况。' }, { title: '讲清动作', body: '说明动作要领、呼吸方法和常见错误。' }, { title: '难度可选', body: '根据会员情况提供基础版和进阶版动作。' }, { title: '不夸大效果', body: '不把瑜伽课程宣传成治疗或快速减重项目。' }] },
      closingCta: { title: '想先看看上课环境？', summary: '门店环境页面介绍了教室大小、瑜伽辅具、更衣区和第一次到店流程。', label: '查看门店环境', href: '/about/space' }
    },
    method: {
      seo: { title: '教学理念｜松息瑜伽', description: '了解松息瑜伽从课前沟通、动作讲解、难度调整到课后答疑的四步教学流程和注意事项。' },
      hero: { eyebrow: '教学理念', titleLines: ['把动作讲清楚', '让每个人都能跟得上'], summary: '从课前沟通到动作讲解、难度调整和课后答疑，松息的每节课都按照统一流程进行。', imageKey: 'scene03' },
      steps: [{ eyebrow: '课前沟通', title: '先了解您的练习基础', body: '第一次上课前，工作人员会询问练习经历、近期运动情况和需要注意的旧伤。老师根据这些信息安排动作难度。' }, { eyebrow: '动作讲解', title: '老师示范后再开始练', body: '每个新动作都会说明手脚位置、发力方法和呼吸节奏。遇到不熟悉的体式，可以先看老师示范再跟练。' }, { eyebrow: '难度调整', title: '同一个动作有不同做法', body: '老师会准备基础版和进阶版动作，并教大家使用瑜伽砖、伸展带和抱枕。会员可以按自己的情况选择。' }, { eyebrow: '课后答疑', title: '下课后有问题可以继续问', body: '课程结束后会留出答疑时间。老师也会建议适合的后续课程和几个简单的居家练习动作。' }],
      boundary: { eyebrow: '课程说明', title: '这些情况要提前说明', items: ['处于孕期、产后恢复期或近期做过手术', '有持续疼痛、麻木、眩晕或医生限制运动', '对香气、声音、温度或肢体辅助比较敏感', '不希望被拍照，或不接受老师触碰调整动作'] },
      closingCta: { title: '第一次练瑜伽，建议从基础课开始', summary: '零基础哈他从呼吸和常见体式教起，不需要有柔韧性基础。', label: '查看零基础哈他', href: '/courses/beginners' }
    },
    space: {
      seo: { title: '门店环境｜松息瑜伽', description: '查看松息瑜伽主教室、更衣储物区、瑜伽辅具和新会员第一次到店的三步流程。' },
      hero: { eyebrow: '门店环境', titleLines: ['自然采光，安静宽敞'], summary: '门店设有一间主教室、更衣区、储物柜和休息区，瑜伽垫及常用辅具均可免费使用。', imageKey: 'hero' },
      intro: { eyebrow: '教室介绍', titleLines: ['96㎡ 主教室', '团课最多 8 人'], body: '主教室靠窗，自然采光良好。白天会根据光线使用纱帘，晚课使用柔和的侧灯。门店不使用固定香薰，每节课之间预留清洁和通风时间。', facts: [{ label: '上课人数', value: '团课最多 8 人' }, { label: '免费辅具', value: '瑜伽砖、抱枕、毯子、伸展带' }, { label: '门店设施', value: '储物柜、更衣区、饮水机' }] },
      gallery: [{ imageKey: 'hero', caption: '主教室 · 团课最多 8 人', wide: true }, { imageKey: 'scene04', caption: '瑜伽辅具 · 每节课后清洁' }, { imageKey: 'scene02', caption: '休息区 · 建议提前 15 分钟到店' }],
      arrival: { eyebrow: '第一次到店', title: '建议提前 15 分钟到店', steps: [{ title: '前台签到', body: '核对预约信息，首次到店需要填写基础健康问询。' }, { title: '更衣储物', body: '门店提供储物柜，请自行保管手机和贵重物品。' }, { title: '进入教室', body: '老师会介绍瑜伽垫和本节课需要使用的辅具。' }] },
      closingCta: { title: '准备来店里看看？', summary: '查看地铁、公交和停车信息，第一次到店建议提前规划路线。', label: '查看交通路线', href: '/contact/visit' }
    },
    offerings: {
      seo: { title: '课程中心｜松息瑜伽', description: '查看松息瑜伽 6 类常规课程，了解课程难度、适合人群、上课时长、小班人数、授课老师和价格。' },
      hero: { eyebrow: '课程中心', titleLines: ['6 类常规课程', '从零基础到进阶都有安排'], summary: '点击课程可查看适合人群、上课时长、班级人数、授课老师、单次价格和注意事项。', imageKey: 'scene01' },
      filterLabel: '按课程难度筛选：',
      closingCta: { title: '不知道选哪一类课？', summary: '新人可以先预约体验课，工作人员会根据您的基础和上课时间推荐课程。', label: '预约新人体验', href: '/contact/trial' }
    },
    profiles: {
      seo: { title: '瑜伽老师｜松息瑜伽', description: '查看松息瑜伽 4 位常驻老师的教授课程、教学经验、专业方向、培训经历和预约方式。' },
      hero: { eyebrow: '瑜伽老师', titleLines: ['4 位常驻老师', '各有擅长的课程方向'], summary: '查看每位老师的教授课程、教学经验、培训经历和上课特点，预约时可以填写希望跟随的老师。', imageKey: 'scene03' },
      closingCta: { title: '想跟喜欢的老师上课？', summary: '预约时填写老师姓名和方便的时段，工作人员会根据当周课程表确认。', label: '预约课程', href: '/contact/trial' }
    },
    news: {
      seo: { title: '瑜伽资讯｜松息瑜伽', description: '阅读松息瑜伽整理的课程知识、日常练习指南、活动指南和经授权的学员练习分享。' },
      hero: { eyebrow: '瑜伽资讯', title: '课程知识、活动指南和练习记录', summary: '为瑜伽初学者整理选课、拉伸和日常练习知识，同时发布活动指南及练习方法整理。', categorySummaryTemplate: '查看松息瑜伽发布的“{category}”相关文章。', imageKey: 'scene04' },
      filterLabel: '文章分类：', countPrefix: '共', countSuffix: '篇',
      emptyNotePrefix: '本分类现有', emptyNoteSuffix: '篇文章。'
    },
    contact: {
      seo: { title: '联系我们｜松息瑜伽', description: '通过电话、邮箱或在线表单联系松息瑜伽，咨询课程、新人体验、当周课表和到店路线。' },
      hero: { eyebrow: '联系我们', titleLines: ['课程咨询、预约上课', '欢迎联系我们'], summary: '可以通过电话、邮箱或在线留言咨询课程。新人体验请直接进入预约页面填写信息。', imageKey: 'scene05' },
      info: { eyebrow: '门店联系方式', addressLabel: '门店地址', addressLinkLabel: '查看交通路线', addressLinkHref: '/contact/visit', phoneLabel: '咨询电话', phoneNotePrefix: '客服时间：', emailLabel: '联系邮箱', emailNote: '', hoursLabel: '营业时间' },
      form: { eyebrow: '在线留言', title: '在线咨询', summary: '请填写想了解的课程和方便联系的时间。', submitLabel: '提交咨询' },
      shortcuts: [{ title: '新人体验', body: '了解小班体验课程', href: '/contact/trial' }, { title: '查看课程表', body: '了解本周上课时间和老师', href: '/contact/schedule' }, { title: '上课须知', body: '查看迟到、改期和上课准备', href: '/contact/faq' }]
    },
    trial: {
      seo: { title: '新人体验预约｜松息瑜伽', description: '预约松息瑜伽新人体验课，填写练习基础和方便时段，了解首次到店、课前沟通、体验课程和选课建议流程。' },
      hero: { eyebrow: '新人体验', titleLines: ['体验一节', '零基础小班瑜伽课'], summary: '体验课约 55 分钟，包含课前沟通、基础练习和课后选课建议。每位新会员限体验一次。', imageKey: 'scene01' },
      process: { eyebrow: '体验流程', title: '第一次到店怎么安排', steps: [{ title: '提前到店', body: '请提前 15 分钟到店签到、更衣并填写基础问询。' }, { title: '课前沟通', body: '老师会了解您的瑜伽基础和需要注意的情况。' }, { title: '体验课程', body: '跟随小班完成呼吸、热身和基础体式练习。' }, { title: '选课建议', body: '下课后可咨询适合的课程和常见课包。' }] },
      price: { label: '新人体验价', value: '请咨询', note: '每位新会员限购 1 次 · 具体费用请向门店确认' },
      form: { eyebrow: '新人体验预约', title: '预约新人体验课', summary: '请填写课程和时间偏好，整理后可复制并通过已确认的渠道联系。', submitLabel: '提交预约' }
    },
    schedule: {
      seo: { title: '本周课程表｜松息瑜伽', description: '查看松息瑜伽本周七天团课时段、课程名称和授课老师。具体余位、代课和节假日安排以预约确认为准。' },
      hero: { eyebrow: '课程表', titleLines: ['本周团课安排'], summary: '课程安排可能调整，预约前请确认老师、时段和余位。', imageKey: 'scene03' },
      dateRange: '8 月 17 日—23 日', title: '一周团课课程表', legends: ['正常开课', '需要预约'], columns: ['星期', '上午', '中午 / 下午', '晚间'],
      rows: [['周一', '08:00 零基础哈他 · 林乔', '12:15 肩颈舒缓 · 周棠', '19:00 流瑜伽 · 沈知'], ['周二', '09:30 阴瑜伽 · 周棠', '—', '18:30 零基础哈他 · 林乔'], ['周三', '08:00 流瑜伽 · 沈知', '12:15 肩颈舒缓 · 周棠', '19:30 阴瑜伽 · 周棠'], ['周四', '09:30 孕产瑜伽 · 罗园', '—', '18:30 零基础哈他 · 林乔'], ['周五', '08:00 零基础哈他 · 林乔', '12:15 肩颈舒缓 · 周棠', '19:00 流瑜伽 · 沈知'], ['周六', '09:00 零基础哈他 · 林乔', '14:00 孕产瑜伽 · 罗园', '17:00 阴瑜伽 · 周棠'], ['周日', '09:30 流瑜伽 · 沈知', '14:30 肩颈舒缓 · 周棠', '—']],
      note: '所有课程需要提前预约；开课前 4 小时可免费改期一次。具体规则以正式会员协议为准。', cta: { label: '预约新人体验', href: '/contact/trial' }
    },
    faq: {
      seo: { title: '上课须知｜松息瑜伽', description: '查看松息瑜伽新人常见问题，包括零基础报名、上课准备、迟到改期、身体情况、孕期预约和拍摄说明。' },
      hero: { eyebrow: '上课须知', titleLines: ['第一次来上课', '这些问题先看一看'], summary: '从穿什么、要不要带瑜伽垫，到迟到、改期和特殊身体情况，都可以在这里找到说明。', imageKey: 'scene06' },
      intro: { eyebrow: '常见问题', title: '新人上课前须知', body: '如果没有找到想问的问题，可以拨打咨询电话或在线留言。课程与请假安排可能调整，预约前请再向门店确认一次。', cta: { label: '联系我们', href: '/contact' } },
      items: [{ question: '完全没有瑜伽基础，可以报名吗？', answer: '可以。建议先预约新人体验或零基础哈他课。老师会从呼吸和基础体式开始教，不需要提前练柔韧性。' }, { question: '上课要自己带瑜伽垫吗？', answer: '不用。门店提供瑜伽垫、瑜伽砖、毯子、抱枕和伸展带，也欢迎使用自己的瑜伽垫。' }, { question: '上课穿什么衣服合适？', answer: '建议穿舒适、有弹性、方便活动的运动服。流瑜伽出汗较多，可以自带毛巾和替换衣物。' }, { question: '迟到了还能进教室吗？', answer: '为避免错过热身，开课 10 分钟后不再入场。迟到无法上课时，请联系前台处理。具体规定请向门店确认。' }, { question: '有旧伤或身体疼痛，可以上课吗？', answer: '预约时请提前说明。急性疼痛、近期手术或医生明确限制运动时，应先咨询医生；瑜伽课程不能代替治疗。' }, { question: '孕期可以直接预约团课吗？', answer: '不建议直接预约普通团课。请先取得医生的运动许可，并由工作人员确认是否适合参加孕产瑜伽。' }, { question: '临时有事，怎样取消或改期？', answer: '取消或改期前，请先确认所购课程的规则，并尽早与门店联系。' }, { question: '上课时会拍照吗？', answer: '日常课程默认不拍照。活动如需拍摄，工作人员会提前说明并征得本人同意。' }, { question: '提交预约后多久联系？', answer: '请复制填写的内容并通过已确认的渠道联系门店，网页不会直接发送信息。' }]
    },
    visit: {
      seo: { title: '交通路线｜松息瑜伽', description: '查看松息瑜伽门店地址、地铁和公交路线、自驾停车说明及无障碍通行信息。' },
      hero: { eyebrow: '交通路线', titleLines: ['怎样到松息瑜伽'], summaryTemplate: '{address}。出行前请向门店确认具体地址和交通方式。', imageKey: 'hero' },
      map: { markerTitle: '松息', markerSubtitle: '3 楼', note: '到店路线请向工作人员确认' },
      infoEyebrow: '门店地址', methods: [{ label: '乘坐地铁', body: '地铁 10 号线上海图书馆站 1 号口出站，步行约 9 分钟。' }, { label: '乘坐公交', body: '乘坐 15 路或 93 路至乌鲁木齐中路安福路站，步行约 3 分钟。' }, { label: '自驾前往', body: '门店没有专用停车位，周边公共停车位较少，建议优先乘坐公共交通。' }, { label: '无障碍通行', body: '大楼入口设有电梯。如需工作人员协助，请在预约时提前说明。' }],
      cta: { label: '预约新人体验', href: '/contact/trial' }
    },
    notFound: {
      seo: { title: '页面未找到｜松息瑜伽', description: '当前地址没有对应页面，请返回首页或查看全部课程。' },
      eyebrow: '404 页面不存在', title: '没有找到这个页面', summary: '页面可能已经删除或更换地址。您可以返回首页，也可以查看所有课程。', primaryCta: { label: '返回首页', href: '/' }, secondaryCta: { label: '查看所有课程', href: '/courses' }
    }
  },

  forms: {
    fields: {
      name: { label: '您的姓名 *', name: 'name', type: 'text', required: true, autocomplete: 'name', placeholder: '请输入姓名' },
      phone: { label: '手机号码 *', name: 'phone', type: 'tel', required: true, inputmode: 'tel', pattern: '[0-9 +()-]{7,18}', placeholder: '用于工作人员联系' },
      email: { label: '电子邮箱', name: 'email', type: 'email', required: false, autocomplete: 'email', placeholder: '选填' },
      message: { label: '咨询内容 *', name: 'message', type: 'textarea', required: true, rows: 5, placeholder: '请输入想咨询的课程或问题' },
      trialMessage: { label: '其他需要说明的情况 *', name: 'message', type: 'textarea', required: true, rows: 5, placeholder: '如有旧伤、孕期或其他需要注意的情况，请在这里说明' },
      experience: { label: '瑜伽基础 *', name: 'experience', type: 'select', required: true, placeholder: '请选择', options: ['从来没有练过', '练习不满半年', '练习半年以上', '以前练过，停了一段时间'] },
      preferredTime: { label: '方便上课的时间 *', name: 'time', type: 'select', required: true, placeholder: '请选择', options: ['工作日上午', '工作日晚间', '周末上午', '周末下午'] }
    },
    consentText: '我已阅读隐私说明，同意工作人员使用以上信息与我联系。本页仅在浏览器中整理信息，不会直接发送。'
  }
};

export const ROUTES = [
  '/', '/about', '/about/method', '/about/space', '/courses',
  ...SITE_CONTENT.offerings.map(item => `/courses/${item.slug}`),
  '/teachers', ...SITE_CONTENT.profiles.map(item => `/teachers/${item.slug}`),
  '/news', ...SITE_CONTENT.articleCategories.map(item => `/news/category/${item.slug}`),
  ...SITE_CONTENT.articles.map(item => `/news/${item.slug}`),
  '/contact', '/contact/trial', '/contact/schedule', '/contact/faq', '/contact/visit'
];
