/**
 * 第 2 套官网模板：唯一客户内容入口
 * ------------------------------------------------------------
 * 更换客户时只修改本文件，不修改 app.js、app.css 或各目录 index.html。
 * 路由数量和组件数量应保持不变；字段填写规则见模板顶层：
 * 「模板对应生产填充要求.md」。
 */
window.SITE_CONTENT = {
  site: {
    brandName: '知野学园',
    legalName: '知野学园',
    brandMark: '知',
    defaultTitle: '知野学园｜让学习扎根生活，让成长自然发生',
    metaDescription: '知野学园面向3—12岁儿童，以国家课程为基础，提供幼儿园与小学一体化的课程和成长支持。',
    themeColor: '#f6ad2f',
    locale: 'zh-CN'
  },

  ui: {
    skipToContent: '跳到主要内容',
    homeAriaLabel: '知野学园首页',
    desktopNavAriaLabel: '主导航',
    mobileNavAriaLabel: '移动端导航',
    openMenuAriaLabel: '打开菜单',
    closeMenuAriaLabel: '关闭菜单',
    expandMenuPrefix: '展开',
    collapseMenuPrefix: '收起',
    backToTopAriaLabel: '返回顶部',
    breadcrumbHomeLabel: '首页',
    readMoreLabel: '阅读全文',
    introEyebrow: '内容介绍',
    formRequiredMessage: '请完整填写必填信息',
    formFailureMessage: '提交未完成，请检查网络后重试或通过电话联系我们。'
  },

  navigation: [
    { label: '首页', href: '/' },
    { label: '走进知野', href: '/about/', children: [
      { label: '学校概况', href: '/about/', children: [
        { label: '发展历程', href: '/about/story/' },
        { label: '办学理念', href: '/about/vision/' }
      ]},
      { label: '课程理念', href: '/philosophy/' },
      { label: '师资队伍', href: '/team/' }
    ]},
    { label: '课程体系', href: '/kindergarten/', children: [
      { label: '幼儿园课程', href: '/kindergarten/', children: [
        { label: '游戏与生活', href: '/kindergarten/early/' },
        { label: '幼小衔接', href: '/kindergarten/transition/' }
      ]},
      { label: '小学课程', href: '/primary/', children: [
        { label: '低年级课程', href: '/primary/lower/' },
        { label: '高年级课程', href: '/primary/upper/' }
      ]},
      { label: '项目化学习', href: '/projects/', children: [
        { label: '自然探究', href: '/projects/nature/' },
        { label: '社区实践', href: '/projects/community/' }
      ]}
    ]},
    { label: '校园生活', href: '/campus/', children: [
      { label: '校园生活', href: '/campus/', children: [
        { label: '一日作息', href: '/campus/day/' },
        { label: '膳食与健康', href: '/campus/dining/' }
      ]},
      { label: '校园环境', href: '/campus/spaces/' }
    ]},
    { label: '动态', href: '/news/' },
    { label: '常见问题', href: '/faq/' },
    { label: '招生入学', href: '/admission/', children: [
      { label: '招生说明', href: '/admission/' },
      { label: '校园开放日', href: '/visit/' },
      { label: '联系我们', href: '/contact/' }
    ]}
  ],

  header: {
    cta: { label: '预约探校', href: '/visit/' }
  },

  footer: {
    cta: {
      title: '欢迎走进校园，看看孩子每天怎样学习和生活。',
      button: { label: '预约校园开放日', href: '/visit/' }
    },
    summary: ['让学习扎根生活，让成长自然发生。', '面向 3—12 岁儿童的幼小一体化学校。'],
    columns: [
      { title: '课程体系', links: [
        { label: '幼儿园课程', href: '/kindergarten/' },
        { label: '小学课程', href: '/primary/' },
        { label: '项目化学习', href: '/projects/' }
      ]},
      { title: '走进知野', links: [
        { label: '学校概况', href: '/about/' },
        { label: '师资队伍', href: '/team/' },
        { label: '校园动态', href: '/news/' }
      ]}
    ],
    contactTitle: '联系信息',
    contact: {
      address: '招生与探校信息请以学校正式公告为准',
      phone: '',
      email: ''
    },
    copyright: '© 2026 知野学园',
    values: ['尊重儿童', '关注成长', '家校共育']
  },

  home: {
    seo: {
      title: '知野学园｜让学习扎根生活，让成长自然发生',
      description: '知野学园面向3—12岁儿童，以国家课程为基础，提供幼儿园与小学一体化的课程和成长支持。',
      keywords: ['知野学园', '幼儿园课程', '小学课程', '综合实践']
    },
    hero: {
      kicker: '幼儿园 · 小学一体化成长',
      titleLines: ['让学习扎根生活', '让成长自然发生'],
      description: '以国家课程为基础，把阅读、科学、艺术、运动和综合实践融入校园生活，帮助孩子打好基础、发展能力。',
      primaryButton: { label: '查看招生说明', href: '/admission/' },
      secondaryButton: { label: '了解课程体系', href: '/projects/' },
      image: { src: 'assets/images/daosui-school.webp', alt: '中国学生和教师在校园雨水花园开展测量' },
      floatingNote: { enabled: true, label: '本周探究问题', text: '雨后，校园里的水去了哪里？' }
    },
    principles: {
      heading: { eyebrow: '我们的教育', titleLines: ['重视基础，也看见', '每个孩子的成长需要'], description: '课程目标清晰、学习方式丰富，让孩子在持续积累中获得进步。' },
      cards: [
        { icon: '⌁', title: '夯实学科基础', description: '落实国家课程标准，重视阅读、表达、数学思维和科学素养，为后续学习打好基础。' },
        { icon: '◌', title: '在实践中学习', description: '通过观察、调查、实验、制作和展示，让学生把课堂所学运用到具体任务中。' },
        { icon: '↗', title: '关注个体成长', description: '教师持续观察学生的学习状态，提供及时反馈，并与家长保持稳定沟通。' }
      ]
    },
    divisions: {
      heading: { eyebrow: '课程体系', title: '从幼儿园到小学，持续陪伴孩子成长' },
      cards: [
        {
          image: { src: 'assets/images/daosui-school-1.webp', alt: '中国幼儿在林地观察蘑菇' },
          kicker: '3—6 岁', title: '幼儿园课程 · 在游戏和生活中学习',
          description: '坚持保教结合，以游戏为基本活动，在一日生活、户外活动和亲身体验中促进幼儿全面发展。',
          tags: ['自主游戏', '自然体验', '生活习惯'],
          button: { label: '查看幼儿园课程', href: '/kindergarten/' }
        },
        {
          image: { src: 'assets/images/daosui-school-4.webp', alt: '中国学生访问社区长者' },
          kicker: '1—6 年级', title: '小学课程 · 夯实基础，发展能力',
          description: '落实国家课程标准，统筹学科课程、综合实践、艺术体育和劳动教育，促进学生全面发展。',
          tags: ['国家课程', '综合实践', '艺术体育'],
          button: { label: '查看小学课程', href: '/primary/' }
        }
      ]
    },
    featuredCase: {
      image: { src: 'assets/images/daosui-school-2.webp', alt: '中国学生在艺术教室共同创作' },
      eyebrow: '课程案例',
      title: '校园里的积水，怎样变成一堂综合实践课？',
      description: '学生实地测量、查找资料、访问后勤老师，并共同提出雨水花园改造方案。',
      facts: [
        { value: '观察', label: '从真实环境发现问题' },
        { value: '探究', label: '用不同学科寻找证据' },
        { value: '表达', label: '说明方案与改进理由' }
      ],
      button: { label: '查看课程案例', href: '/news/rain-garden/' }
    },
    latestNews: {
      heading: { eyebrow: '校园动态', title: '了解知野近期的课程和活动' },
      itemIds: ['rain-garden', 'street-voices', 'forest-week'],
      moreButton: { label: '查看更多校园动态', href: '/news/' }
    }
  },

  pages: {
    '/about/': {
      layout: 'introBlocksFacts',
      seo: { title: '走进知野学园｜知野学园', description: '了解知野学园的办学定位、课程安排、成长支持与学校基本情况。', keywords: ['学校概况', '课程安排', '成长支持'] },
      hero: { kicker: '学校概况', title: '走进知野学园', description: '知野学园面向 3—12 岁儿童，以国家课程为基础，为孩子提供连续、完整的成长支持。', image: { src: 'assets/images/daosui-school.webp', alt: '中国学生和教师在校园开展课程活动' } },
      intro: { eyebrow: '内容介绍', title: '办一所重基础、重习惯、重成长的学校', description: '知野坚持从儿童的身心发展规律出发，把学科学习、实践活动和校园生活统筹起来。' },
      blocks: [
        { title: '办学定位', description: '面向 3—12 岁儿童，设置幼儿园和小学两个学段，为家庭提供相对稳定、连续的成长支持。' },
        { title: '课程安排', description: '上午以学科课程为主，下午安排综合实践、艺术、体育和社团活动；各学段根据年龄特点合理安排户外活动。' },
        { title: '成长支持', description: '实行小班教学，教师关注学生的学习基础、课堂表现、同伴交往和身心状态，并通过成长档案、家长会和日常沟通反馈进步。' }
      ],
      facts: [
        { value: '2019', label: '开始办学实践' }, { value: '24', label: '人以内班额' },
        { value: '1:8', label: '师生支持比例' }, { value: '40%', label: '综合实践与活动课程' }
      ]
    },
    '/about/story/': {
      layout: 'introTimeline',
      seo: { title: '发展历程｜知野学园', description: '了解知野学园从自然教育小组到幼小一体化学校的发展过程。', keywords: ['发展历程', '创校故事', '学校发展'] },
      hero: { kicker: '发展历程', title: '我们的创校故事', description: '从周末自然教育小组到幼小一体化学校，我们始终关注孩子怎样更好地学习与生活。', image: { src: 'assets/images/daosui-school-2.webp', alt: '中国学生在艺术教室开展集体创作' } },
      intro: { eyebrow: '内容介绍', title: '从自然教育小组到一所完整的学校', description: '知野的办学实践从周末自然活动开始，在一次次课程复盘中逐步形成今天的课程体系。' },
      quote: '我们始终在思考：怎样让孩子既打好基础，又保有好奇心和主动学习的愿望？',
      milestones: [
        { date: '2019', title: '自然教育小组成立', description: '12 个家庭和 4 位教师共同开展周末自然观察与亲子实践活动。' },
        { date: '2021', title: '开设第一批日常课程', description: '课程逐步拓展到阅读、数学、科学、艺术和运动，形成稳定的一日安排。' },
        { date: '2024', title: '完善幼小课程衔接', description: '建立 3—12 岁连续课程框架和学生成长评价体系。' },
        { date: '现在', title: '拓展校外实践资源', description: '与博物馆、农场和社区机构合作，为学生提供更多实践学习机会。' }
      ]
    },
    '/about/vision/': {
      layout: 'introBlocksQuote',
      seo: { title: '办学理念｜知野学园', description: '了解知野学园的办学使命、愿景和学生培养目标。', keywords: ['办学理念', '培养目标', '学校愿景'] },
      hero: { kicker: '办学理念', title: '让每个孩子健康、从容、有担当', description: '尊重成长规律，重视基础学习，引导孩子在实践中学会合作、独立思考和承担责任。', image: { src: 'assets/images/daosui-school-4.webp', alt: '中国学生在社区开展访问实践' } },
      intro: { eyebrow: '内容介绍', title: '培养健康、明理、乐学、有担当的孩子', description: '我们既关心孩子学会了什么，也关心他是否愿意学习、懂得合作、能够照顾自己和尊重他人。' },
      blocks: [
        { title: '办学使命', description: '遵循教育规律和儿童成长规律，为每个孩子提供安全、丰富、有质量的学习生活。' },
        { title: '办学愿景', description: '建设一所课程扎实、师生关系融洽、家校沟通顺畅、与社区保持良好连接的学校。' },
        { title: '学生培养目标', description: '身心健康、习惯良好；基础扎实、乐于探究；尊重他人、善于合作；能够独立思考，并对自己的选择负责。' }
      ],
      quote: '让孩子今天在校园里获得的每一点进步，都能为未来的学习和生活打下基础。'
    },
    '/philosophy/': {
      layout: 'introBlocks',
      seo: { title: '课程理念｜知野学园', description: '了解知野学园如何落实国家课程并促进学生核心素养发展。', keywords: ['课程理念', '国家课程', '核心素养'] },
      hero: { kicker: '课程理念', title: '立足国家课程，面向核心素养', description: '既重视知识基础，也重视学习习惯、思维品质、实践能力和身心健康。', image: { src: 'assets/images/daosui-school-1.webp', alt: '中国幼儿在林地观察自然' } },
      intro: { eyebrow: '内容介绍', title: '国家课程是基础，素养发展是方向', description: '课程既要落实学段目标，也要让学生经历观察、思考、实践、表达和反思的完整学习过程。' },
      blocks: [
        { title: '打好学科基础', description: '按照国家课程标准组织教学，重视语文阅读与表达、数学思维、英语运用和科学探究。' },
        { title: '丰富学习方式', description: '教师根据学习内容安排讨论、实验、调查、合作任务和实践活动，提高学生参与度。' },
        { title: '重视过程评价', description: '通过课堂观察、日常作业、单元任务和成长档案了解学习情况，及时提供有针对性的反馈。' },
        { title: '落实全面育人', description: '将品德教育、劳动教育、艺术体育、心理健康和规则意识融入课程与校园日常。' }
      ]
    },
    '/team/': {
      layout: 'team',
      seo: { title: '师资队伍｜知野学园', description: '认识知野学园关注儿童发展、学科教学和家校沟通的教师团队。', keywords: ['师资队伍', '教师团队', '教学教研'] },
      hero: { kicker: '师资队伍', title: '懂儿童，也懂课程的教师队伍', description: '教师会观察孩子在课堂里的反应，根据学习状态调整任务，也会把具体情况及时告诉家长。', image: { src: 'assets/images/daosui-school-3.webp', alt: '中国教师与学生开展课堂交流' } },
      heading: { eyebrow: '师资介绍', title: '看得见孩子的状态，也说得清课程', description: '知野重视教师的学科素养和儿童发展知识，也重视团队教研与家校沟通能力。' },
      people: [
        { name: '林听', role: '幼儿园课程负责人', description: '学前教育专业背景，关注幼儿自主游戏、生活习惯和家园沟通。' },
        { name: '周牧', role: '小学部教学负责人', description: '长期从事小学数学教学与教研，重视数感培养和思维过程。' },
        { name: '叶澄', role: '语文教师', description: '关注儿童阅读与书面表达，带领学生建立个人阅读记录。' },
        { name: '唐一', role: '科学教师', description: '负责科学实验、劳动实践和校园生态课程。' },
        { name: '许禾', role: '艺术教师', description: '通过绘画、手工和戏剧活动培养学生的审美与表达能力。' },
        { name: '沈桥', role: '学生成长支持教师', description: '关注学生的情绪状态、同伴关系与家校沟通。' }
      ]
    },
    '/kindergarten/': {
      layout: 'program',
      seo: { title: '幼儿园课程｜知野学园', description: '了解知野学园以生活为基础、以游戏为基本活动的幼儿园课程。', keywords: ['幼儿园课程', '自主游戏', '幼儿发展'] },
      hero: { kicker: '3—6 岁', title: '幼儿园课程：在游戏和生活中学习', description: '坚持保教结合、以游戏为基本活动，让幼儿在直接感知、实际操作和亲身体验中获得发展。', image: { src: 'assets/images/daosui-school-1.webp', alt: '中国幼儿在户外开展自然观察' } },
      heading: { eyebrow: '课程介绍', title: '以生活为基础，以游戏为基本活动', description: '合理安排一日生活，为幼儿提供自主游戏、户外活动、阅读表达和艺术体验。' },
      cards: [
        { title: '生活习惯', description: '在用餐、午休、整理和劳动中培养基本自理能力与良好生活习惯。' },
        { title: '自主游戏', description: '提供充足的时间、空间和开放材料，支持幼儿自主选择、合作和创造。' },
        { title: '语言表达', description: '通过绘本阅读、日常交流、故事讲述和角色游戏发展理解与表达能力。' },
        { title: '运动与健康', description: '保证每日户外活动，通过跑、跳、攀爬和平衡等活动发展身体协调能力。' }
      ]
    },
    '/kindergarten/early/': {
      layout: 'program',
      seo: { title: '游戏与生活｜知野学园', description: '了解知野学园如何从自主游戏和一日生活支持幼儿成长。', keywords: ['自主游戏', '生活教育', '家园共育'] },
      hero: { kicker: '幼儿园课程', title: '游戏与生活：让成长自然发生', description: '从一日生活和自主游戏出发，培养良好习惯、表达能力、合作意识和探索兴趣。', image: { src: 'assets/images/daosui-school-5.webp', alt: '中国幼儿在户外使用自然材料游戏' } },
      heading: { eyebrow: '课程介绍', title: '看见游戏里的学习和成长', description: '教师认真观察幼儿的兴趣和需要，适时调整材料、空间和活动安排。' },
      cards: [
        { title: '自主游戏', description: '每天安排连续的自主游戏时间，让幼儿自己选择伙伴、材料和玩法。' },
        { title: '自然体验', description: '从季节、天气、植物和小动物入手，鼓励幼儿观察、提问和动手尝试。' },
        { title: '生活劳动', description: '参与整理、分餐、照顾植物等力所能及的劳动，增强自理能力和责任感。' },
        { title: '家园共育', description: '通过成长记录、家长沟通和亲子活动，共同了解幼儿的发展情况。' }
      ]
    },
    '/kindergarten/transition/': {
      layout: 'program',
      seo: { title: '幼小衔接｜知野学园', description: '了解知野学园如何从身心、生活、学习和社会四方面做好入学准备。', keywords: ['幼小衔接', '入学准备', '习惯培养'] },
      hero: { kicker: '入学准备', title: '幼小衔接：衔接习惯、能力和心态', description: '不提前教授小学课程，重点帮助孩子形成生活自理、专注倾听、任务管理和情绪调节能力。', image: { src: 'assets/images/daosui-school-2.webp', alt: '中国学生在教室开展合作活动' } },
      heading: { eyebrow: '课程介绍', title: '做好身心、生活和学习准备', description: '幼小衔接贯穿大班一日生活，不以提前学习小学知识代替能力培养。' },
      cards: [
        { title: '生活准备', description: '能管理个人物品，按需要饮水、如厕和增减衣物，形成规律作息。' },
        { title: '学习准备', description: '能倾听要求、保持适当专注，愿意表达问题并尝试完成任务。' },
        { title: '社会准备', description: '学会遵守基本规则、与同伴合作，遇到困难时愿意寻求帮助。' },
        { title: '校园体验', description: '通过参观小学、共同活动和作息体验，帮助幼儿熟悉小学生活。' }
      ]
    },
    '/primary/': {
      layout: 'program',
      seo: { title: '小学课程｜知野学园', description: '了解知野学园落实国家课程并统筹综合实践、艺术体育和劳动教育的小学课程。', keywords: ['小学课程', '国家课程', '综合实践'] },
      hero: { kicker: '1—6 年级', title: '小学课程：夯实基础，发展能力', description: '落实国家课程标准，通过学科教学、综合实践和丰富活动促进学生全面发展。', image: { src: 'assets/images/daosui-school.webp', alt: '中国小学生在校园进行实践测量' } },
      heading: { eyebrow: '课程介绍', title: '基础课程扎实，综合活动丰富', description: '严格落实国家课程方案和课程标准，统筹语文、数学、英语、科学、艺术、体育与劳动教育。' },
      cards: [
        { title: '国家课程', description: '明确各年级学习目标，重视课堂质量、日常练习和及时反馈。' },
        { title: '综合实践', description: '围绕校园和生活中的问题开展调查、实验、设计、劳动和社会实践。' },
        { title: '艺术体育', description: '开齐开足艺术、体育课程，安排多样化社团活动，促进身心健康。' },
        { title: '成长支持', description: '班主任和学科教师共同关注学习、习惯与同伴交往，保持家校沟通。' }
      ]
    },
    '/primary/lower/': {
      layout: 'program',
      seo: { title: '低年级课程｜知野学园', description: '了解知野学园小学低年级在阅读、数学、习惯和班级生活方面的课程安排。', keywords: ['低年级课程', '学习习惯', '阅读表达'] },
      hero: { kicker: '1—3 年级', title: '低年级：养成习惯，建立兴趣', description: '重视阅读、表达、数感和规则意识，帮助孩子顺利适应小学学习生活。', image: { src: 'assets/images/daosui-school-6.webp', alt: '中国小学生与教师进行小组讨论' } },
      heading: { eyebrow: '课程介绍', title: '帮助孩子顺利适应小学生活', description: '低年级重视习惯养成、学习兴趣和基础能力，让孩子在稳定节奏中建立信心。' },
      cards: [
        { title: '阅读与表达', description: '坚持每日阅读和朗读，学习把一件事说清楚、写明白。' },
        { title: '数学基础', description: '借助实物、图示和生活情境理解数量关系，发展数感和基本运算能力。' },
        { title: '学习习惯', description: '学会课前准备、认真倾听、独立完成任务和整理学习用品。' },
        { title: '班级生活', description: '通过值日、班会和小组活动，学习遵守规则、尊重他人和承担责任。' }
      ]
    },
    '/primary/upper/': {
      layout: 'program',
      seo: { title: '高年级课程｜知野学园', description: '了解知野学园小学高年级如何提升自主学习、信息整理和综合实践能力。', keywords: ['高年级课程', '自主学习', '综合能力'] },
      hero: { kicker: '4—6 年级', title: '高年级：学会自主，提升综合能力', description: '在扎实学习的基础上，提高信息整理、问题解决、合作交流和自主规划能力。', image: { src: 'assets/images/daosui-school-4.webp', alt: '中国高年级学生开展社区访问' } },
      heading: { eyebrow: '课程介绍', title: '提高自主学习和综合运用能力', description: '高年级在夯实学科基础的同时，逐步学习制定计划、整理信息和解决复杂问题。' },
      cards: [
        { title: '阅读与思考', description: '阅读文学和非虚构作品，学习概括信息、比较观点并有依据地表达。' },
        { title: '数学应用', description: '通过数据、比例、几何和统计解决生活中的实际问题。' },
        { title: '综合实践', description: '围绕一个主题持续开展调查、实验和制作，形成完整的学习成果。' },
        { title: '成长交流', description: '学生、家长和教师共同回顾学习情况，明确下一阶段的目标和改进方向。' }
      ]
    },
    '/projects/': {
      layout: 'projectSteps',
      seo: { title: '项目化学习｜知野学园', description: '了解知野学园项目化学习的提问、调查、实践、展示和反思过程。', keywords: ['项目化学习', '综合实践', '学习过程'] },
      hero: { kicker: '综合实践课程', title: '项目化学习：在实践中综合运用知识', description: '围绕真实问题开展调查、讨论、制作和展示，让学生在完成任务的过程中学会运用知识。', image: { src: 'assets/images/daosui-school.webp', alt: '中国学生在校园开展雨水研究' } },
      intro: { eyebrow: '学习过程', title: '项目化学习不是额外活动，而是综合运用知识的过程', description: '每个项目都有明确的学习目标、任务要求、过程指导和成果评价。' },
      steps: [
        { title: '01 · 提出问题', description: '从校园生活、自然现象或社区需求中确定值得研究的问题，明确学习任务。' },
        { title: '02 · 调查研究', description: '在教师指导下查找资料、开展观察、进行测量或访问，学习整理和判断信息。' },
        { title: '03 · 实践制作', description: '综合运用学科知识，完成模型、文章、展板、实验报告或行动方案。' },
        { title: '04 · 展示反思', description: '向同学、教师和家长介绍学习成果，根据反馈修改，并总结收获与不足。' }
      ]
    },
    '/projects/nature/': {
      layout: 'caseStudy',
      seo: { title: '自然探究课程｜知野学园', description: '了解四年级学生开展校园生物调查、数据整理和成果评价的课程案例。', keywords: ['自然探究', '科学课程', '校园生态'] },
      hero: { kicker: '自然科学课程', title: '自然探究：从校园生态开始', description: '观察水、土壤、植物和昆虫，用记录、测量和实验培养科学探究能力。', image: { src: 'assets/images/daosui-school-1.webp', alt: '中国学生在林地观察植物和土壤' } },
      heading: { eyebrow: '课程案例', title: '校园一平方米生物调查', description: '四年级学生连续六周记录校园不同区域的物种、光照和土壤湿度。' },
      note: { pin: '学生观察记录', title: '本周问题：哪些条件会影响植物生长？', description: '第一次统计时，我们认为阳光充足的地方植物种类更多。整理数据后发现，树荫边缘的种类反而更丰富。下一步，我们准备继续测量土壤湿度，并向校园园艺人员了解近期养护情况。', tags: ['现场观察', '整理证据', '修正结论'] },
      cards: [
        { title: '学习方法', description: '学习样方调查、物种识别、湿度测量和数据整理。' },
        { title: '学科融合', description: '综合运用科学、数学、语文和美术知识完成研究。' },
        { title: '学习成果', description: '形成校园微环境观察图鉴，并提出日常养护建议。' },
        { title: '成果评价', description: '科学教师、后勤老师和同学共同提出修改意见。' }
      ]
    },
    '/projects/community/': {
      layout: 'caseStudy',
      seo: { title: '社区实践课程｜知野学园', description: '了解五年级学生开展社区口述史访谈并制作声音地图的课程案例。', keywords: ['社区实践', '社会实践', '口述史'] },
      hero: { kicker: '社会实践课程', title: '社区实践：在真实生活中学习', description: '走进社区开展访问和调查，在服务他人、参与公共生活的过程中增长见识。', image: { src: 'assets/images/daosui-school-4.webp', alt: '中国学生采访社区长者' } },
      heading: { eyebrow: '课程案例', title: '社区口述史与街区地图', description: '五年级学生走访 16 位社区居民，整理口述资料，制作社区声音地图。' },
      note: { pin: '学生观察记录', title: '本周问题：不同的人怎样记住同一条街？', description: '采访后我们发现，同一个路口在不同居民的记忆中并不一样：有人记得清晨送货的声音，有人记得以前的修鞋摊，也有人记得放学后的点心香味。我们决定在地图中保留这些不同的讲述。', tags: ['现场观察', '整理证据', '修正结论'] },
      cards: [
        { title: '学习方法', description: '练习访谈提纲设计、录音整理、资料核实和地图标注。' },
        { title: '信息规范', description: '提前征得受访者同意，准确整理讲述内容并注意隐私保护。' },
        { title: '学习成果', description: '完成社区声音地图和一册学生视角的街区导览。' },
        { title: '成果展示', description: '邀请受访居民、家长和社区工作人员参加成果分享。' }
      ]
    },
    '/campus/': {
      layout: 'gallery',
      seo: { title: '校园生活｜知野学园', description: '了解知野学园课堂、运动、劳动、艺术和同伴交往组成的校园日常。', keywords: ['校园生活', '校园活动', '学生成长'] },
      hero: { kicker: '校园生活', title: '校园生活：规律、充实、有温度', description: '课程学习、户外运动、午餐午休和社团活动，共同组成孩子在校的一天。', image: { src: 'assets/images/daosui-school-2.webp', alt: '中国学生在艺术教室共同创作' } },
      heading: { eyebrow: '校园日常', title: '规律的一日安排，丰富的校园体验', description: '孩子在课堂学习、户外运动、劳动实践、艺术活动和同伴交往中度过充实的一天。' },
      images: [
        { src: 'assets/images/daosui-school-2.webp', alt: '中国学生在艺术教室创作' },
        { src: 'assets/images/daosui-school-1.webp', alt: '中国幼儿开展自然观察' },
        { src: 'assets/images/daosui-school-5.webp', alt: '中国学生进行户外探索' },
        { src: 'assets/images/daosui-school-6.webp', alt: '中国师生开展小组讨论' }
      ]
    },
    '/campus/day/': {
      layout: 'schedule',
      seo: { title: '一日作息｜知野学园', description: '了解知野学园小学部学习、运动、用餐、休息和社团活动的一日节奏。', keywords: ['一日作息', '小学生活', '课程安排'] },
      hero: { kicker: '一日安排', title: '一日作息：动静结合，劳逸有度', description: '合理安排学习、运动、用餐和自主活动，帮助孩子保持良好的身心状态。', image: { src: 'assets/images/daosui-school-5.webp', alt: '中国学生在户外开展观察活动' } },
      intro: { eyebrow: '一日作息', title: '小学部的一天', description: '各年级课表略有不同，以下安排用于展示学习、运动、用餐和活动之间的基本节奏。' },
      items: [
        { time: '08:00—08:25', title: '入校与晨间活动', description: '整理学习用品，进行阅读、值日或班级晨间活动。' },
        { time: '08:30—10:10', title: '语文、数学课程', description: '开展核心学科学习，课间安排眼保健操和短时活动。' },
        { time: '10:10—11:00', title: '体育与户外活动', description: '根据年级和季节安排体育课、大课间或户外活动。' },
        { time: '11:10—12:00', title: '英语、科学或艺术', description: '按当天课表开展英语、科学、音乐或美术课程。' },
        { time: '12:00—13:30', title: '午餐与午间休息', description: '有序用餐、完成值日，随后午休或安静阅读。' },
        { time: '13:30—15:10', title: '综合实践与学科课程', description: '开展实验、制作、劳动、社会实践或其他学科课程。' },
        { time: '15:20—16:10', title: '社团活动与班级总结', description: '参加兴趣社团，整理当天学习任务并做好离校准备。' }
      ]
    },
    '/campus/dining/': {
      layout: 'introBlocksQuote',
      seo: { title: '膳食与健康｜知野学园', description: '了解知野学园的每周食谱、食品安全、过敏管理和健康教育安排。', keywords: ['校园膳食', '食品安全', '健康教育'] },
      hero: { kicker: '膳食管理', title: '膳食与健康：让家长看得见、放心', description: '按年龄特点科学配餐，公开每周食谱，重视食品安全、过敏管理和健康教育。', image: { src: 'assets/images/daosui-school-6.webp', alt: '中国师生在明亮教室交流' } },
      intro: { eyebrow: '内容介绍', title: '吃得安全、营养，也吃得明白', description: '学校按照不同年龄段的营养需求安排膳食，并通过公开食谱和家长监督提高管理透明度。' },
      blocks: [
        { title: '每周食谱', description: '按周公布学生餐食谱，合理搭配谷薯类、肉蛋奶、蔬菜水果和豆制品。' },
        { title: '食品安全', description: '落实食材验收、留样、消毒和从业人员健康管理，定期接受相关检查。' },
        { title: '过敏管理', description: '入学时建立学生健康档案，对已确认的食物过敏情况做好标识、沟通和替代餐安排。' },
        { title: '健康教育', description: '把合理膳食、食品安全、节约粮食和日常运动纳入健康教育与校园活动。' }
      ],
      quote: '一日午餐可包含：杂粮饭、番茄炖牛肉、清炒时蔬、菌菇豆腐汤、时令水果。'
    },
    '/campus/spaces/': {
      layout: 'galleryProgram',
      seo: { title: '校园环境｜知野学园', description: '了解知野学园教室、阅读、艺术、运动和生态实践空间。', keywords: ['校园环境', '校园空间', '学习空间'] },
      hero: { kicker: '校园环境', title: '校园环境：为学习和成长服务', description: '教室、图书馆、艺术教室、运动空间和生态园地，为不同学习活动提供支持。', image: { src: 'assets/images/daosui-school.webp', alt: '中国师生在校园生态区开展实践' } },
      heading: { eyebrow: '校园环境', title: '每一处空间，都服务于孩子的学习和生活', description: '校园按照安全、实用、开放的原则设置不同功能区域，为学科学习、阅读、艺术、运动和劳动实践提供支持。' },
      images: [
        { src: 'assets/images/daosui-school.webp', alt: '校园生态实践区' },
        { src: 'assets/images/daosui-school-2.webp', alt: '艺术教室' },
        { src: 'assets/images/daosui-school-1.webp', alt: '自然观察区' },
        { src: 'assets/images/daosui-school-6.webp', alt: '阅读与讨论空间' }
      ],
      cards: [
        { title: '普通教室', description: '桌椅可根据课堂需要灵活组合，支持讲授、小组合作和独立学习。' },
        { title: '专业教室', description: '设置科学实验、艺术创作和劳动实践空间，并按年龄做好工具与材料管理。' },
        { title: '图书与阅读空间', description: '提供适合不同年龄的阅读材料，支持班级阅读、独立阅读和分享活动。' },
        { title: '校园生态实践区', description: '通过雨水花园、种植区和自然观察点开展科学与劳动实践。' }
      ]
    },
    '/news/': {
      layout: 'newsList',
      seo: { title: '校园动态｜知野学园', description: '查看知野学园近期课程实践、社会实践和校园生活动态。', keywords: ['校园动态', '课程实践', '学校新闻'] },
      hero: { kicker: '新闻中心', title: '校园动态', description: '了解学校近期活动、课程实践和学生成长故事。', image: { src: 'assets/images/daosui-school-3.webp', alt: '中国教师与学生进行课堂交流' } },
      filters: ['全部', '课程实践', '社会实践', '校园生活']
    },
    '/admission/': {
      layout: 'conversion',
      seo: { title: '招生说明｜知野学园', description: '了解知野学园招生对象、申请流程、校园参观和常见问题。', keywords: ['招生说明', '入学申请', '预约探校'] },
      hero: { kicker: '招生入学', title: '招生说明', description: '了解招生对象、申请流程和探校安排，选择适合孩子和家庭的教育环境。', image: { src: 'assets/images/daosui-school-3.webp', alt: '中国教师与学生开展课堂活动' } },
      heading: { eyebrow: '申请流程', title: '先了解，再选择', description: '建议家长在报名前认真了解学校的办学理念、课程安排、作息和家校沟通方式。' },
      steps: [
        { title: '整理入学意向', description: '梳理孩子年龄、申请年级和希望了解的问题，再通过学校正式公布的渠道联系。' },
        { title: '预约参观校园', description: '参加校园开放日，了解课程、环境、作息和学生日常。' },
        { title: '参加家长交流与适龄活动', description: '家长与学校沟通教育期待，孩子按年龄参加相应活动。具体形式以通知为准。' },
        { title: '完成报名手续', description: '根据当学年招生政策和学校通知，在规定时间内提交材料并完成后续手续。' }
      ],
      notice: { title: '当学年招生信息', description: '招生范围、报名时间、材料要求与收费安排，请以学校当学年正式公告为准。', complianceNote: '在确认入学意向前，建议核对办学资质、招生简章、收费公示与校园参访安排。' },
      formId: 'admission',
      faqHeading: '常见问题',
      faqIds: ['age-range', 'test-preparation', 'learning-feedback', 'outdoor-activity']
    },
    '/visit/': {
      layout: 'event',
      seo: { title: '校园开放日｜知野学园', description: '预约知野学园校园开放日，参观校园、了解课程并与教师交流。', keywords: ['校园开放日', '预约探校', '校园参观'] },
      hero: { kicker: '预约探校', title: '校园开放日', description: '参观校园、了解课程，与教师面对面交流孩子的学习和成长。', image: { src: 'assets/images/daosui-school-2.webp', alt: '中国学生在校园艺术空间创作' } },
      heading: { eyebrow: '参访安排', title: '走进校园，了解真实的学习日常', description: '参访通常包括校园环境、课程介绍与家长交流，具体开放时间以学校公告为准。' },
      rows: [
        { title: '幼儿阶段', description: '可重点了解一日作息、游戏活动、照护安排与家园沟通。' },
        { title: '小学阶段', description: '可重点了解课程安排、学习反馈、户外活动与接送机制。' },
        { title: '温馨提示', description: '建议家长与孩子共同参加，请提前 15 分钟签到，并穿着便于校园参观和户外活动的鞋服。' }
      ],
      formId: 'visit'
    },
    '/faq/': {
      layout: 'faq',
      seo: { title: '常见问题｜知野学园', description: '查看知野学园课程、作息、膳食、接送、申请流程和隐私保护问答。', keywords: ['招生问答', '常见问题', '入学咨询'] },
      hero: { kicker: '招生问答', title: '入学常见问题', description: '集中解答课程、作息、膳食、接送和申请流程等家长关心的问题。', image: { src: 'assets/images/daosui-school-6.webp', alt: '中国教师与学生在教室交流' } },
      intro: { eyebrow: '招生问答', title: '家长关心的问题，我们集中说明', description: '具体年级的招生安排，请以学校当学年正式公告为准。' },
      faqIds: ['age-range', 'test-preparation', 'learning-feedback', 'outdoor-activity', 'school-bus', 'privacy']
    },
    '/contact/': {
      layout: 'contact',
      seo: { title: '联系我们｜知野学园', description: '联系知野学园，咨询课程、招生信息或预约校园参观。', keywords: ['联系我们', '招生咨询', '学校地址'] },
      hero: { kicker: '联系知野', title: '联系我们', description: '欢迎咨询课程、预约探校或了解招生信息。', image: { src: 'assets/images/daosui-school-4.webp', alt: '中国学生与社区居民进行交流' } },
      heading: { eyebrow: '联系方式', title: '欢迎咨询和预约探校' },
      rows: [
        { title: '校园地址', description: '请以学校正式公布的地址及参访路线为准。' },
        { title: '招生咨询', description: '请使用学校正式公布的联系方式核实招生与参访安排。' },
        { title: '参访时间', description: '开放日日期及入校要求请以学校通知为准。' }
      ],
      formId: 'contact'
    }
  },

  faqs: {
    'age-range': { question: '知野目前招收哪些年龄段？', answer: '幼儿园招收 3—6 岁适龄幼儿，小学部招收 1—6 年级学生。具体招生计划和插班名额以当学年教育主管部门政策及学校公告为准。' },
    'test-preparation': { question: '报名需要提前准备测试吗？', answer: '不建议提前突击准备。学校将通过家长交流和适龄活动了解孩子目前的学习基础、生活习惯与成长需要。具体安排以当学年招生说明为准。' },
    'learning-feedback': { question: '学校怎样反馈孩子的学习情况？', answer: '教师通过日常沟通、家长会、书面评语和成长档案反馈学习情况。学科目标和需要改进的方面会向学生与家长说明。' },
    'outdoor-activity': { question: '学校怎样安排户外活动？', answer: '幼儿园和小学部均将户外活动纳入一日安排。实际时长会根据年龄、季节、天气和空气质量进行调整。' },
    'school-bus': { question: '学校是否提供校车？', answer: '校车线路、站点和费用请以学校当学年的正式公告为准。若有接送服务，低龄儿童上下车应由登记监护人完成交接。' },
    'privacy': { question: '学校怎样保护学生隐私？', answer: '公开发布学生照片、视频和学习记录前，应取得监护人授权。家长可以选择不公开孩子的正面影像和个人信息。' }
  },

  news: {
    relatedHeading: { eyebrow: '相关阅读', title: '继续阅读' },
    items: [
      {
        id: 'rain-garden', category: '课程实践', date: '2026.09.18', isoDate: '2026-09-18', author: '知野学园课程组',
        title: '从雨水花园出发：一堂综合实践课怎样展开',
        excerpt: '从观察校园积水到绘制方案，梳理项目学习中提问、取证、讨论和改进的完整路径。',
        image: { src: 'assets/images/daosui-school.webp', alt: '学生观察并记录校园环境', caption: '从日常环境中寻找探究问题' },
        article: {
          lead: '一个贴近生活的项目，不应从现成答案开始。雨后哪里容易积水、地面为何迟迟不干、植物与铺装会产生什么影响，都是可以带进课堂的问题。',
          sections: [
            { heading: '先把问题说清楚', paragraphs: ['教师可以带学生沿固定路线观察，在相同时间记录积水范围、地面材质和周边植物。记录表应区分亲眼看到的现象与个人推测，避免把“这里地势低”直接当成未经测量的结论。', '低年级可以使用画图和照片标注；高年级可以增加简单测量、天气记录和资料查找。不同年龄段使用不同方法，但都要回到同一个核心问题：证据能否解释眼前的现象。'] },
            { heading: '让学科知识在任务中相遇', paragraphs: ['科学课帮助学生理解雨水渗透与植物生长，数学课支持测量、制表与比较，语文课则帮助他们提问、访谈和写清建议。任务分工不宜只按“谁画图、谁写字”划分，还应让每位学生有机会解释自己的判断。', '访谈后勤人员或园艺人员时，问题应具体：现有排水口在哪里、哪些区域不能施工、日常维护由谁负责。真实约束进入课堂，方案才有讨论价值。'] },
            { heading: '提出可检验的方案', paragraphs: ['方案可以包含场地草图、植物选择理由、维护方式与预期效果。展示时，学生既要说明支持方案的证据，也要指出仍不确定的地方，例如暴雨条件下的表现或植物在不同季节的变化。', '课程结束并不意味着问题完全解决。持续观察、记录偏差，再调整设计，是项目学习中同样重要的部分。家长看成果时，可以多问一句“你们后来改变了什么想法”，往往比只看模型是否精美更能了解学习过程。'] }
          ]
        }
      },
      {
        id: 'street-voices', category: '社会实践', date: '2026.09.12', isoDate: '2026-09-12', author: '知野学园课程组',
        title: '让社区成为课堂：口述史项目的四个关键步骤',
        excerpt: '从访谈提纲、知情同意到资料核对与公开呈现，让孩子学会负责任地记录地方故事。',
        image: { src: 'assets/images/daosui-school-4.webp', alt: '学生在社区开展交流', caption: '社区访谈需要尊重受访者意愿' },
        article: {
          lead: '社区口述史的价值不只是“采访到故事”，还在于学生学会倾听、核对与克制地表达。每段记忆都属于具体的人，公开前要尊重讲述者的选择。',
          sections: [
            { heading: '从一个小问题开始', paragraphs: ['比起“介绍社区历史”这样过大的题目，孩子更适合从一条街、一家店或一处公共空间切入。先查阅地图和公开资料，再提出可追问的问题，例如“这里以前怎样使用”“什么时间发生了变化”。', '访谈提纲应保留开放问题，也允许受访者不回答。教师可以安排角色练习，让学生学会自我介绍、征求录音同意，以及在谈话偏离主题时礼貌地回到问题。'] },
            { heading: '记录之后还要核实', paragraphs: ['个人记忆可能与其他记录不同。学生整理录音时，应保留原话的语境，并用公开档案、照片日期或多位受访者的叙述交叉核对。出现分歧时，写明不同说法，比勉强统一成一种结论更诚实。', '涉及家庭住址、健康状况、未成年人身份等信息时，应先删除不必要的细节。受访者同意接受采访，并不自动等于同意把声音或照片公开发布。'] },
            { heading: '把成果还给社区', paragraphs: ['成果可以是一张标注故事位置的地图、一组经过授权的声音片段，或一份供班级阅读的小册子。呈现时注明资料来源与使用范围，让读者知道哪些信息来自口述，哪些来自可核查的资料。', '展示后邀请受访者查看内容并提出修正意见。这样，学生能够理解公共表达包含责任：既要讲得清楚，也要给被讲述的人留下回应空间。'] }
          ]
        }
      },
      {
        id: 'forest-week', category: '校园生活', date: '2026.09.05', isoDate: '2026-09-05', author: '知野学园课程组',
        title: '自然观察不止于“看见”：怎样记录一平方米的变化',
        excerpt: '选择固定观察点，连续记录天气、光照与生物变化，把好奇心转化为可讨论的证据。',
        image: { src: 'assets/images/daosui-school-1.webp', alt: '学生在户外观察自然环境', caption: '连续观察有助于发现环境变化' },
        article: {
          lead: '一平方米的土地看起来很小，却足以让孩子练习持续观察。相同地点在晴天、雨后与不同时间段，可能呈现截然不同的细节。',
          sections: [
            { heading: '固定地点，也固定记录方法', paragraphs: ['选择安全、容易重复到达的位置，用绳框或地面标记明确边界。观察记录至少包含日期、时间、天气、温度感受、植物状态和发现的小动物。照片应尽量保持同一角度，方便后来比较。', '孩子最初可能只写“今天有虫子”。教师可以继续追问：它在哪里、怎样移动、和前一次相比有什么变化。更具体的描述，才能成为后续讨论的材料。'] },
            { heading: '把猜测与证据分开', paragraphs: ['观察中常出现有意思的猜想，例如“雨后蜗牛更多”。可以先把猜想写在一栏，再在之后几次观察中寻找支持或反驳的证据。记录没有出现蜗牛的日子同样重要，因为它帮助孩子看到现象并非每次都会重复。', '不随意翻动栖息地、不带走活体、不触碰不认识的植物，是自然观察的基本边界。遇到天气风险或陌生生物，应由教师重新安排观察方式。'] },
            { heading: '用自己的话说明发现', paragraphs: ['整理记录时，可以用时间轴、简图或前后对照照片展示变化。每个结论最好能指出对应的记录，而不是只写“我觉得”。如果证据不足，也可以诚实地写“还需要继续观察”。', '家长在家中也能延续这种方法：观察阳台植物、街边树或雨后的水洼，保持相同位置、相近时间与简洁记录。重要的是提出更好的问题，而不是尽快得到标准答案。'] }
          ]
        }
      }
    ]
  },

  forms: {
    sharedFields: [
      { name: 'name', label: '家长姓名 *', type: 'text', required: true, placeholder: '请输入家长姓名' },
      { name: 'phone', label: '联系电话 *', type: 'tel', required: true, inputmode: 'tel', placeholder: '请输入手机号码' },
      { name: 'age', label: '孩子年龄 *', type: 'select', required: true, placeholder: '请选择孩子年龄', options: ['3—6 岁', '6—9 岁', '9—12 岁'] },
      { name: 'interest', label: '咨询内容 *', type: 'select', required: true, placeholder: '请选择咨询内容', options: ['幼儿园课程', '小学课程', '预约探校', '其他事项'] },
      { name: 'message', label: '留言内容', type: 'textarea', required: false, rows: 5, placeholder: '请填写申请年级、孩子的基本情况以及您希望了解的问题', full: true }
    ],
    instances: {
      admission: { submitLabel: '提交入学意向', note: '', privacyPolicyLabel: '查看隐私政策', privacyPolicyUrl: '', apiEndpoint: '' },
      visit: { submitLabel: '提交预约', note: '', privacyPolicyLabel: '查看隐私政策', privacyPolicyUrl: '', apiEndpoint: '' },
      contact: { submitLabel: '提交咨询', note: '', privacyPolicyLabel: '查看隐私政策', privacyPolicyUrl: '', apiEndpoint: '' }
    }
  },

  system: {
    notFound: { code: '404', title: '未找到相关页面', description: '页面可能已调整或删除，请返回首页重新选择栏目。', button: { label: '返回首页', href: '/' } }
  }
};
