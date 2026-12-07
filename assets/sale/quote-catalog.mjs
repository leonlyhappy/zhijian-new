import { reportChapters } from '../report-fusion/chapters.mjs';
import { createPricing, getChapterPricing } from './quote-pricing.mjs?v=tier-names-1';

// Demo pricing in CNY for one service period. Null means a price has yet to be configured.
export const basePrice = 2800;
export const quoteVersions = [
  { id: 'basic', title: '基础版', description: '包含五项基础报告与对应优化工作' },
  { id: 'ultra', title: 'Ultra版', description: '包含全部报告及已开放的高阶内容' },
  { id: 'custom', title: '自定义', description: '在基础内容上逐项选配报告，包含对应优化工作' },
];

const reportOptions = {
  journey: {
    included: true,
    basic: {
      name: 'GEO线索获客',
      delivery: [{ title: '咨询留资量', description: '统计周期内通过已接入官网完成咨询或提交联系方式的去重线索量。' }],
      monitoring: [
        { title: 'GEO投入', description: '查看核心词和拓展词的期末存量、成功发文记录和去重后的信源覆盖。' },
        { title: '品牌搜索', description: '分别查看 AI 回答中的品牌收录次数和搜索引擎中的监测关键词搜索量。' },
        { title: '官网曝光量', description: '统计 AI 回答中展示官网链接或官网信息的次数。' },
        { title: '官网访问量（PV）', description: '统计已接入官网的页面浏览次数，重复浏览或刷新会再次计数。' },
        { title: 'AI带来的线索机会', description: '按类型查看 AI 回答里电话、地址及商品卡的曝光量。' },
        { title: '电话点击量', description: '统计已接入官网的电话号码或拨号按钮点击次数。' },
        { title: '线索机会总览', description: '按事件类型查看官网访问、电话点击和咨询留资明细，以及承接入口和发生时间。' },
      ],
      work: [
        { category: 'diagnosis', title: '梳理获客事件', description: '核对官网访问、电话点击和咨询表单等线索入口。' },
        { category: 'diagnosis', title: '获客入口排查', description: '检查承接页面的联系方式和咨询路径，整理待优化项。' },
        { category: 'review', title: '复盘线索变化', description: '按周期比较线索机会和实际留资，整理下一期优先调整的入口。' },
      ],
    },
    advanced: {
      name: '全平台线索获客',
      price: null,
      delivery: [{ title: '有效线索', description: '本期新增线索中，由销售或 CRM 确认有效的数量。' }],
      monitoring: [
        { title: '新增线索', description: '按线索产生日期统计当前范围内已去重、可跟进的线索总数。' },
        { title: '有效率', description: '有效线索数占同一周期新增线索数的比例。' },
        { title: '每日新增线索', description: '按产生日期查看每日新增，对比抖音、微信视频号等平台或按渠道筛选。' },
        { title: '渠道贡献', description: '对比 AI 平台、社媒平台、搜索引擎和来源未知的线索数量、占比与有效率。' },
        { title: '平台表现', description: '逐个平台对比新增线索、有效线索和有效率。' },
        { title: '线索明细', description: '按渠道和平台查看留资入口、产生时间、跟进状态及单条线索详情。' },
      ],
      work: [
        { category: 'review', title: '全渠道线索复盘', description: '按渠道和平台对照线索，识别优先优化的获客入口。' },
        { category: 'review', title: '渠道归因校对', description: '抽查渠道标记和线索记录，排查来源缺失或重复归因。' },
      ],
    },
  },
  mention: {
    included: true,
    basic: {
      name: '常规GEO优化',
      delivery: [
        { title: '本期收录率', description: '基础版报告按 AI 平台展示收录品牌的有效回答占比，并与上期对照。' },
        { title: '品牌提及率', description: 'Ultra版报告的基础页按当前核心词和拓展词范围，统计提及品牌的有效回答占全部有效回答的比例。' },
      ],
      monitoring: [
        { title: '累计收录量明细', description: '基础版报告逐日展示各平台有效收录结果的变化。' },
        { title: '各平台品牌收录', description: '基础版报告汇总各 AI 平台的品牌收录次数和监测状态。' },
        { title: '词条收录明细', description: '基础版报告按目标词、平台和终端查看拓展词收录记录及 AI 回答快照。' },
        { title: '品牌提及次数', description: 'Ultra版报告的基础页统计提及品牌的有效回答数，同一回答多次提及只计一次。' },
        { title: '平均排名', description: '对含有品牌排名的回答取平均推荐位置。' },
        { title: '首位推荐率', description: '品牌列首位的回答数占参与排名统计的有效回答数的比例。' },
        { title: 'TOP3率', description: '品类词中品牌进入前三的有效回答数，占该词全部有效回答数的比例。' },
        { title: 'AI 提及趋势', description: 'Ultra版报告的基础页逐日对照品牌提及次数和提及率。' },
        { title: '提及位置分布', description: '按第 1 位、第 2–3 位、第 4–5 位和第 6 位及以后查看提及分布，并列出未提及。' },
        { title: '分核心词表现', description: 'Ultra版报告的基础页按词类型对比提及率或中正率，并查看核心词与语义拓展词的回答明细。' },
      ],
      work: [
        { category: 'diagnosis', title: '整理监测词与问题', description: '确认核心词和代表性问题，建立统一的提及与排名监测范围。' },
        { category: 'planning', title: '补齐内容覆盖', description: '根据词条收录或分核心词结果，为未提及或排名较低的问题整理可补充的内容主题。' },
        { category: 'review', title: '复核提及和排名', description: '抽查词条回答或采集快照中的品牌写法和推荐位置，记录需要复核的波动。' },
      ],
    },
    advanced: {
      name: '决策链GEO优化',
      price: 1200,
      delivery: [{ title: '全链提及率', description: '首问及全部监测分支中，提及品牌的有效回答占比，包含未列在 Top 5 的低频追问。' }],
      monitoring: [
        { title: '首问提及率', description: '首问中提及品牌的有效回答占比。' },
        { title: '追问提及率', description: '各分支阶段一至三中提及品牌的回答数，占这三个阶段有效回答数的比例。' },
        { title: '尾问提及率', description: '购买决策阶段中提及品牌的有效回答占比。' },
        { title: '总体趋势', description: '逐日对照全链、首问、追问和尾问的提及率。' },
        { title: '用户决策链地图', description: '展示从首问到追问、尾问的主要分支。' },
        { title: '问题指标', description: '点选决策链中的问题，查看品牌提及率、平均排名和有效回答数，并按 AI 平台对照。' },
      ],
      work: [
        { category: 'diagnosis', title: '分析关键决策链', description: '梳理首问到追问的路径，识别品牌缺席或排名较低的节点。' },
        { category: 'planning', title: '补充关键节点内容', description: '围绕重要的追问节点整理主题、素材与优化优先级。' },
        { category: 'review', title: '复测关键追问', description: '用同一组问题和平台复核提及率与平均排名，跟踪尾问是否仍有缺口。' },
      ],
    },
  },
  sentiment: {
    basic: {
      name: '品牌舆情优化',
      price: null,
      delivery: [{ title: '中正率', description: '在提及品牌的回答中，正面与中性描述字数占相关描述字数的比例。' }],
      monitoring: [
        { title: '舆情提及趋势', description: '逐日查看中正率、正面提及率和负面提及率的变化。' },
        { title: '正面提及率', description: '在提及品牌的回答中，按回答条数统计正面提及的占比。' },
        { title: '负面提及率', description: '在提及品牌的回答中，按回答条数统计负面提及的占比。' },
        { title: '正面词数量', description: '统计本期出现的不同正面认知词数量。' },
        { title: '负面词数量', description: '统计本期出现的不同负面认知词数量。' },
        { title: '认知词墙', description: '按正负面和关联问题数展示本期出现的认知词，可点选词查看明细。' },
        { title: '核心词舆情明细', description: '按核心词和 AI 平台对照中正率及正负面提及率，并查看回答原文。' },
        { title: '认知词关联明细', description: '按认知词查看提及模型、正负面、状态和本期与上期的问题数，可追溯对话及信源。' },
      ],
      work: [
        { category: 'diagnosis', title: '梳理品牌舆情', description: '结合回答原文和信源核对主要正负面认知。' },
        { category: 'planning', title: '整理舆情应对内容', description: '按重点议题整理事实材料和可补充的公开内容。' },
        { category: 'review', title: '跟踪重点议题', description: '定期回看负面认知词和相关问题，标记新增或持续出现的议题。' },
      ],
    },
    advanced: {
      name: '关键信息曝光优化',
      price: null,
      delivery: [{ title: '目标信息曝光率', description: '准确表达的目标信息点次数除以应曝光机会数，每条有效回答中的每个适用信息点各计一次。' }],
      monitoring: [
        { title: '已曝光信息点', description: '统计当前筛选下至少被准确表达过一次的适用信息点数量。' },
        { title: '品牌提及后信息缺失率', description: '已提及品牌的有效回答中，至少有一项适用信息遗漏或表达有偏差的回答占比。' },
        { title: '曝光趋势', description: '按日查看整体或单项目标信息的曝光率，并对比优化前基线。' },
        { title: '分目标信息表现', description: '逐条对照适用场景、本期与基线的曝光率，以及各 AI 平台表现。' },
        { title: '回答证据', description: '查看准确表达、遗漏或有偏差的回答片段和原文。' },
      ],
      work: [
        { category: 'planning', title: '定义目标信息', description: '整理希望 AI 在回答中准确表达的品牌信息与产品卖点。' },
        { category: 'review', title: '核对目标信息覆盖', description: '对照回答证据定位缺失或表达偏差，并整理优先补充的内容。' },
        { category: 'review', title: '复测目标信息曝光', description: '沿用同一信息点和适用场景，对照优化前基线复核曝光率与信息缺失率。' },
      ],
    },
  },
  'product-cards': {
    basic: {
      name: '商品卡曝光优化',
      price: null,
      delivery: [{ title: '商品卡提及率', description: '监测对话中出现该商品卡的对话占比。' }],
      monitoring: [
        { title: '监测对话', description: '统计成功采集到 AI 回答的对话数。' },
        { title: '提及商品卡对话', description: '按出现目标商品卡的对话去重计数。' },
        { title: '商品卡 SOV', description: '目标商品卡出现次数占全部商品卡出现次数的比例。' },
        { title: 'Top1 提及率', description: '首位命中目标商品卡的对话数，占全部监测对话数的比例。' },
        { title: 'Top3 提及率', description: '前三位命中目标商品卡的对话数，占全部监测对话数的比例。' },
        { title: '平均提及排名', description: '每条命中对话取第一个目标商品卡的位置，再计算平均名次。' },
        { title: '挂卡率', description: '命中目标商品卡的对话数，占正文提及目标商品的对话数的比例。' },
        { title: '平台表现', description: '分别对照各 AI 平台网页端和移动端的商品卡提及、排名和来源。' },
        { title: '商品卡提及率热力图', description: '按 AI 问题和平台对照整体、Top1 和 Top3 提及率，可下钻查看对话。' },
        { title: '提及率情况', description: '按品牌或商品对比商品卡覆盖、提及率和排名。' },
        { title: '提及商品卡列表', description: '查看商品卡价格、来源及出现的平台、问题和对话记录。' },
      ],
      work: [
        { category: 'diagnosis', title: '核对商品资料', description: '检查商品标题、核心卖点和落地页是否一致。' },
        { category: 'diagnosis', title: '排查商品卡覆盖缺口', description: '按问题和平台定位商品卡覆盖不足的场景。' },
        { category: 'review', title: '检查商品卡跳转', description: '抽查商品卡能否打开对应商品页，记录失效或跳错的链接。' },
      ],
    },
    advanced: {
      name: '商品卡成交优化',
      price: null,
      delivery: [{ title: '商品卡下单量', description: '商品卡点击后在 7 天归因窗口内支付的去重订单数。剔除全额退款订单，部分退款订单仍计入。' }],
      monitoring: [
        { title: '商品卡归因 GMV', description: '汇总计入商品卡归因的支付订单实付金额，扣除退款。' },
        { title: '增量 GMV', description: '按可比商品估算店铺净支付金额较未优化预期的差额。实际值和预期值采用同一对照范围，缺少对照时显示待估算。' },
        { title: '商品卡下单量趋势', description: '逐日查看归因到商品卡的有效支付订单量。' },
        { title: '增量 GMV 趋势', description: '逐日对比可比商品的实际净支付 GMV 与未优化预期。' },
        { title: '商品卡转化漏斗', description: '在完整回传的平台上查看真实曝光、点击、提交订单和有效支付。' },
        { title: 'AI 采样卡片出现率', description: '监测对话中出现目标商品卡的比例，单列展示。' },
        { title: '分平台与商品成交明细', description: '对照点击、有效支付订单、点击到支付转化率和归因 GMV，可查看订单与退款明细。' },
      ],
      work: [
        { category: 'diagnosis', title: '核对商品卡成交归因', description: '抽查商品卡点击、7 天内支付和退款记录，复核计入的订单及净支付金额。' },
        { category: 'planning', title: '排查商品卡转化流失', description: '从转化漏斗定位流失环节，结合分平台与商品明细确定优先优化的商品和落地页。' },
        { category: 'review', title: '复盘商品卡成交效果', description: '跟踪下单量和归因 GMV，在对照条件满足时复核增量 GMV 估算及覆盖范围。' },
      ],
    },
  },
  competitors: {
    basic: {
      name: 'GEO竞品对标',
      price: null,
      delivery: [{ title: 'GEO综合得分', description: '报告按品牌提及率、首位提及率和正面提及率分别以 50%、30% 和 20% 加权计算的演示评分。' }],
      monitoring: [
        { title: '品牌提及率', description: '对照本品与竞品各自被提及的回答数占全部监测回答数的比例。' },
        { title: '品牌提及次数', description: '逐品牌统计提及该品牌的回答数量。' },
        { title: '首位提及率', description: '在提及该品牌的回答中，品牌出现在第一位的回答占比。' },
        { title: '平均排名', description: '对有排名的竞品提及结果计算平均位置。' },
        { title: '正面提及率', description: '在提及该品牌的回答中，正面提及的回答占比。' },
        { title: '竞品对比趋势', description: '在相同 AI 平台和周期内，逐日对照本品与竞品的得分、提及和排名表现。' },
        { title: '竞品指标逐项对比', description: '按当前展示品牌比较综合得分、各项指标及排名趋势。' },
      ],
      work: [
        { category: 'diagnosis', title: '确认对比对象', description: '确认本品与已配置竞品，在相同平台和周期内对比。' },
        { category: 'diagnosis', title: '分析竞争差距', description: '通过逐项对比表查清提及率、首位提及率、平均排名及正面提及率的差距。' },
        { category: 'review', title: '复查竞品变化', description: '在同一组品牌和平台下复查提及、排名及综合得分趋势，更新下一期关注项。' },
      ],
    },
    advanced: {
      name: 'GEO竞品赶超',
      price: null,
      delivery: [
        { title: '提及赶超率', description: '基线提及率持平或落后的交集问题中，本期本品提及率严格高于指定竞品的问题占比。' },
        { title: '排名赶超率', description: '基线平均排名持平或落后的交集问题中，本期本品平均排名严格靠前的问题占比。仅比较双方均有明确名次的同批回答。' },
      ],
      monitoring: [
        { title: '交集问题', description: '基线期在同一监测问题下，本品和指定竞品各至少被提及一次的问题数。' },
        { title: '赶超趋势', description: '对照同一基线按所选周期滚动查看提及赶超率和排名赶超率。' },
        { title: '交集问题赶超明细', description: '逐题比较两品牌的提及率、平均排名和赶超结果，可追溯基线和本期回答。' },
      ],
      work: [
        { category: 'diagnosis', title: '确认竞品赶超基线', description: '选定竞品和交集问题，抽查双方有效回答与同答有名次的样本。' },
        { category: 'planning', title: '梳理待赶超问题', description: '针对仍落后或持平的问题核对回答证据，确定优先补充的品牌内容。' },
        { category: 'review', title: '复测竞品赶超进展', description: '沿用交集问题和基线，复核提及和排名达到赶超条件的问题。' },
      ],
    },
  },
  sources: {
    included: true,
    basic: {
      name: '信源引用优化',
      delivery: [{ title: '本期引用率', description: '本期发布且截至所选周末被引用的去重内容数，占本期发布内容数的比例。' }],
      monitoring: [
        { title: '布控信源', description: '统计所选周成功发布内容覆盖的信源数。' },
        { title: '本期发布内容', description: '统计发布日期落在所选周内的内容数量。' },
        { title: '本期被引用内容', description: '统计所选周内发生引用的去重内容，包含此前发布的内容。' },
        { title: '累计被引用内容', description: '从服务开始至所选周末，按内容 ID 去重统计被引用内容。' },
        { title: '累计引用率', description: '截至所选周末被引用的去重内容数，占累计发布内容数的比例。' },
        { title: '近4周引用趋势', description: '按周查看新发及历史发布内容的引用次数变化。' },
        { title: '行业信源倾向 · Top 10', description: '基础版报告按 AI 平台和行业查看高频信源站点、引用次数和占比。' },
        { title: 'Top 10 信源站点排行', description: '基础版报告按当前范围对比高频站点的行业、引用次数和引用占比。' },
        { title: 'Top 10 信源文章引用排行', description: '基础版报告按引用次数查看高频文章及关联场景、引用平台。' },
        { title: '引用媒体分类构成', description: '基础版报告按所选平台与行业的引用次数查看媒体类型分布。' },
        { title: '引用信源明细', description: '基础版报告按站点或文章查看引用次数、来源和关联问题。' },
        { title: '分信源数据', description: 'Ultra版报告的基础页按布控信源对照本期发布、本期及累计被引用内容和引用次数变化。' },
        { title: '布控信源引用变化', description: 'Ultra版报告的基础页按 AI 平台对照布控信源本期与上期的引用占比。' },
      ],
      work: [
        { category: 'diagnosis', title: '梳理高频信源', description: '识别 AI 常引用的站点、文章和媒体类型。' },
        { category: 'planning', title: '整理信源布局建议', description: '按主题覆盖和引用表现整理候选信源与投放顺序。' },
        { category: 'review', title: '跟踪已发布内容的引用', description: '用发布队列、近4周引用趋势及分信源数据复核内容被引用的变化。' },
      ],
    },
    advanced: {
      name: '自有信源引用优化',
      price: null,
      delivery: [{ title: '自有信源引用率', description: '至少引用一次自有信源的有效 AI 回答数，占全部有效回答数的比例。同一回答只计一次。' }],
      monitoring: [
        { title: '自有信源引用占比', description: '自有信源引用次数占全部引用次数的比例。同一回答内相同规范 URL 只计一次。' },
        { title: '自有被引页面', description: '统计至少被引用一次的自有规范 URL，同一页面跨回答只计一个。' },
        { title: '自有信源覆盖问题', description: '统计有效回答中至少有一次自有引用的监测问题数。' },
        { title: '自有信源引用趋势', description: '查看自有信源引用率和引用占比随时间的变化。' },
        { title: '分自有信源表现', description: '按自有信源查看引用次数、环比变化、引用回答数、被引页面和覆盖问题。' },
        { title: '自有被引页面明细', description: '按自有页面查看本期与上期引用次数、覆盖问题及回答证据。' },
        { title: '分问题引用覆盖', description: '逐题查看有自有引用、仅第三方引用及无自有引用的问题，并核对回答证据。' },
      ],
      work: [
        { category: 'diagnosis', title: '核对自有信源与引用证据', description: '确认自有站点范围、规范 URL 和对应回答，复核被引页面及引用归属。' },
        { category: 'planning', title: '梳理自有信源覆盖缺口', description: '优先查看仅被第三方引用覆盖的重要问题，确定需要补充或更新的自有页面。' },
        { category: 'review', title: '复测自有信源引用', description: '跟踪同一批问题的自有引用率、引用占比和被引页面变化。' },
      ],
    },
  },
  creation: {
    included: true,
    basic: {
      name: 'GEO内容发布',
      delivery: [{ title: '成功发布内容量', description: '基础版报告汇总截至报告截止日成功发布的文章量。' }],
      monitoring: [
        { title: '发布媒体类型分布', description: '基础版报告按发布媒体类型拆分历史累计成功发布的文章量及占比。' },
        { title: '媒体发布排行', description: '基础版报告按成功发布数量对比各发布媒体。' },
        { title: '创作总览', description: '基础版报告按信源配额展示最多 50 篇文章，可按标题或媒体类型检索标题、发布媒体、关联词和原文回链。' },
        { title: '本期策略分析', description: 'Ultra版报告的基础页复盘当前周期的核心词布局、内容策略、信源组合和引用情况。' },
        { title: '内容建设分析', description: 'Ultra版报告的基础页按核心词、发布信源与文章联动查看发布和引用情况。' },
        { title: '引用明细', description: 'Ultra版报告的基础页按内容核对素材类型、关联核心词、媒体、发布日期、引用情况和原文回链。' },
      ],
      work: [
        { category: 'review', title: '复盘内容交付', description: '核对发布记录、关联词和媒体覆盖，梳理内容进度。' },
        { category: 'planning', title: '制定下一期选题', description: '按当前内容覆盖和客户关注问题整理后续选题。' },
        { category: 'review', title: '核对发布链接', description: '抽查已发布内容的原文链接，记录无法打开或内容缺失的条目。' },
      ],
    },
    advanced: {
      name: '创作语料库建设',
      price: null,
      delivery: [{ title: '语料库覆盖度', description: '可用语料覆盖的素材需求项，占计划选题全部素材需求项的比例。按「选题 × 素材项」计算，资料须已核验、适用且有效。' }],
      monitoring: [
        { title: '可直接创作的选题', description: '统计关键及其他素材需求均已由可用语料覆盖的选题数。' },
        { title: '关键资料缺口', description: '统计当前选题中缺失、待核验或待更新的关键素材需求项。' },
        { title: '待核验或更新', description: '统计已找到资料、但核验未完成或资料已过有效期的素材需求项。' },
        { title: '关键资料覆盖率', description: '已覆盖的关键素材需求项占全部关键素材需求项的比例，可在语料覆盖趋势中查看。' },
        { title: '语料覆盖趋势', description: '按日跟踪语料库覆盖度和关键资料覆盖率的变化。' },
        { title: '分素材类型覆盖', description: '按素材类型核对所需、已覆盖、关键缺口、待核验或更新及缺失数量。' },
        { title: '分选题备料准备度', description: '逐题查看素材覆盖度、关键缺口、备料状态及对应资料明细。' },
      ],
      work: [
        { category: 'diagnosis', title: '核对选题与素材需求', description: '按计划选题核对所需素材、重要程度和已有资料，找出关键缺口。' },
        { category: 'planning', title: '安排关键素材补齐', description: '按素材类型和选题优先级安排补充缺失资料、核验或更新来源。' },
        { category: 'review', title: '复核选题备料状态', description: '复核补齐后的语料覆盖度与关键缺口，确认可进入创作的选题。' },
      ],
    },
  },
  website: {
    included: true,
    basic: {
      name: '官网引流优化',
      delivery: [{ title: 'AI 已归因访问', description: '具有可识别 AI 来源的官网访问会话数。' }],
      monitoring: [
        { title: '官网链接曝光 PV', description: '记录 AI 回答中出现官网链接的次数。' },
        { title: '官网链接出现率', description: '含官网链接的回答数，占当前范围内全部监测回答数的比例。' },
        { title: 'AI 访客 UV', description: '按访客标识对可归因的 AI 来源访问去重。' },
        { title: '电话点击', description: '统计可识别 AI 来源的官网访问会话中发生的电话点击。' },
        { title: '咨询留资', description: '统计可识别 AI 来源的官网访问会话中产生的咨询留资。' },
        { title: '官网链接曝光与引流趋势', description: '按日期区间对照官网链接曝光与 AI 已归因访问。' },
        { title: '从 AI 回答到官网访问', description: '顺序查看监测回答、含官网链接和已归因访问，了解各环节数量及未识别来源的访问。' },
        { title: 'AI 引擎 × Query 官网链接表现', description: '按 AI 引擎和监测问题对照官网链接曝光与归因访问，可下钻查看落地页。' },
        { title: '官网流量来源 · AI 引擎归因', description: '按可识别的 AI 引擎查看链接曝光、归因访问、访问占比和访客 UV。' },
        { title: '官网落地页分析', description: '按落地 URL 查看覆盖引擎及问题、链接曝光、已归因访问、电话点击和咨询留资。' },
      ],
      work: [
        { category: 'planning', title: '核对官网统计配置', description: '检查官网接入、链接来源标记和访问事件。' },
        { category: 'diagnosis', title: '排查重点落地页', description: '检查高曝光页面的承接路径、咨询入口和内容完整度。' },
        { category: 'review', title: '复盘官网引流表现', description: '按 AI 来源和落地页对照访问变化，标记需要继续排查的页面。' },
      ],
    },
    advanced: {
      name: '官网线索转化优化',
      price: null,
      delivery: [{ title: '官网线索量', description: 'AI 渠道到访后产生的有效表单、预约咨询和已确认来电，按线索编号去重。' }],
      monitoring: [
        { title: '官网引用率', description: '明确引用企业官网的有效 AI 回答数，占当前范围全部有效回答数的比例，同一回答只计一次。' },
        { title: '到访量（PV）', description: '可通过来源参数或引荐域归因到 AI 平台的官网页面浏览次数，一次会话可产生多次 PV。' },
        { title: '引用覆盖问题', description: '统计有官网引用的监测问题数，并对照该范围内的全部监测问题。' },
        { title: '官网被引页面', description: '统计被 AI 回答引用的去重官网 URL 数。' },
        { title: 'AI 到访会话', description: '统计可识别 AI 来源的官网访问会话数。' },
        { title: '到访留资转化率', description: '在 AI 到访会话中，产生有效线索的会话占比。' },
        { title: '官网增长趋势', description: '逐日对照本期与上一等长周期的官网引用率、到访量和官网线索量。' },
        { title: '本周期目标', description: '对照官网引用率、到访量和线索量的已设目标，查看当期达成进度。' },
        { title: '分 AI 平台表现', description: '按 AI 平台对照官网引用、到访和有效线索数据，并查看明细证据。' },
        { title: '分官网落地页表现', description: '按落地页比较适用问题引用率、访问和有效留资，并查看引用回答、到访会话与线索明细。' },
      ],
      work: [
        { category: 'diagnosis', title: '核对官网增长统计', description: '抽查官网引用回答、可识别来源的到访会话和有效线索，复核归因及去重。' },
        { category: 'planning', title: '制定官网增长目标', description: '明确引用率、到访量和官网线索量的目标，根据平台和落地页明细确定优先优化项。' },
        { category: 'review', title: '复核增长目标达成', description: '按目标和等长周期比较结果，核查重点落地页的引用、访问和留资变化。' },
      ],
    },
  },
};

const unconfiguredAdvanced = { price: null, pending: true, work: [] };

export const quoteCatalog = reportChapters.map(([id, title]) => {
  const { advanced = unconfiguredAdvanced, ...details } = reportOptions[id];
  return { id, title, ...details, advanced };
});

export function createCustomQuote(saved = {}) {
  const selections = new Map();
  const excludedChapters = Array.isArray(saved.excludedChapters) ? new Set(saved.excludedChapters) : new Set();
  for (const { id, included } of quoteCatalog) {
    const tier = saved.selections?.[id];
    if (tier === 'advanced') selections.set(id, 'advanced');
    else if (tier === 'basic' || (included && !excludedChapters.has(id))) selections.set(id, 'basic');
  }
  return { selections };
}

export function getVersionQuote(version, custom) {
  if (version === 'custom') return custom;
  if (version === 'basic') return createCustomQuote();
  const selections = Object.fromEntries(quoteCatalog.map(({ id, advanced }) => [id, advanced.pending ? 'basic' : 'advanced']));
  return createCustomQuote({ selections });
}

export function calculateQuote({ selections }, pricing = createPricing()) {
  const base = [];
  const upgrades = [];
  const parameterLines = [];
  for (const chapter of quoteCatalog) {
    const { id, title, included, basic, advanced } = chapter;
    const tier = selections.get(id);
    if (!tier) continue;
    const { baseFee, upgradeFee, adjustments } = getChapterPricing(chapter, tier, pricing);
    base.push({ id, tier: 'basic', label: `${title} · 基础`, ...basic, price: included ? 0 : basic.price, ...baseFee, included: Boolean(included) });
    if (tier === 'advanced') {
      upgrades.push({ id, tier, label: `${title} · 高阶升级`, ...advanced, ...upgradeFee, kind: 'upgrade', extra: true });
    }
    parameterLines.push(...adjustments);
  }

  const lines = [...base, ...upgrades, ...parameterLines];
  const additions = lines.filter(line => !line.included);
  return {
    lines,
    additions,
    subtotal: basePrice + additions.reduce((sum, line) => sum + (line.price ?? 0), 0),
    pending: additions.filter(line => line.price === null).length,
  };
}
