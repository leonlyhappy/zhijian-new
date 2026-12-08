import { React } from './release.mjs?v=20261207-source-tables';

const { createElement: h } = React;
const tabs = [['intro', '开通说明'], ['example', '示例报告']];
const basicIntroductions = {
  sentiment: {
    tone: 'purple',
    questions: ['AI 怎么评价你的品牌？', '哪些负面认知值得优先关注？'],
    answers: ['对照各平台的中正率和正负面提及率。', '从认知词和回答原文追溯评价来源，找出需要澄清的问题。'],
  },
  'product-cards': {
    tone: 'orange',
    questions: ['哪些 AI 平台更常展示你的商品卡？', '哪些商品在关键问题下曝光较少？'],
    answers: ['按平台、问题和商品对照商品卡提及率与排名。', '查看被展示的商品卡及来源，定位曝光缺口。'],
  },
  competitors: {
    tone: 'blue',
    questions: ['AI 更常推荐你的品牌，还是竞品？', '差距主要出在哪些平台和指标？'],
    answers: ['对照品牌提及率、首位提及率和平均排名。', '按平台和周期查看变化，确定优先对标的指标。'],
  },
};
const advancedIntroductions = {
  journey: {
    questions: ['哪些渠道带来了有效线索？', '线索最多的平台值得继续投入吗？'],
    answers: ['对照 AI 平台、社媒和搜索引擎的新增线索与有效率。', '按平台和留资入口追到明细，确定优先优化的获客环节。'],
  },
  mention: {
    questions: ['品牌在哪一步容易掉出候选？', '哪些追问值得优先优化？'],
    answers: ['定位品牌出现少、排名靠后的关键追问。', '一起定目标，用同一组问题复测提及率和平均排名。'],
  },
  sentiment: {
    questions: ['哪些希望 AI 说清的卖点被漏讲了？', '哪些平台和问法最容易漏讲？'],
    answers: ['跟踪目标信息曝光率，从回答原文核对哪些卖点被讲清。', '针对遗漏补充品牌资料，复测 AI 回答里的卖点覆盖。'],
  },
  'product-cards': {
    questions: ['商品卡的曝光带来了多少订单？', '哪些平台和商品的转化还有提升空间？'],
    answers: ['串起曝光、点击和归因成交，定位用户在哪一步流失。', '按平台和商品复盘订单与净支付金额，评估优化效果。'],
  },
  competitors: {
    questions: ['哪些问题里竞品总是排在我们前面？', '优化之后，我们在哪些问题上超过了竞品？'],
    answers: ['用同一组问题对照品牌和竞品的推荐位置与回答证据。', '圈定优先优化的问题，再用同口径复测排名差距。'],
  },
  sources: {
    questions: ['AI 更常引用我们的内容，还是第三方内容？', '哪些重要问题还没有引用自有内容？'],
    answers: ['追踪自有信源引用率和引用占比，查看被引用的页面。', '找到引用缺口，优先补充能直接回答这些问题的资料。'],
  },
  creation: {
    questions: ['哪些选题已经有足够素材，可以开始创作？', '哪些关键资料还缺失或需要更新？'],
    answers: ['按选题核对语料覆盖和备料状态。', '优先补齐关键素材，让具备条件的选题更快进入创作。'],
  },
  website: {
    questions: ['哪些官网页面经 AI 推荐后带来了访问？', '访客在哪些页面更容易留下线索？'],
    answers: ['结合官网引用率、访问量和线索量，定位增长卡点。', '按 AI 平台和落地页拆解表现，复测页面优化效果。'],
  },
};

export function isReportTierLocked(chapter, tier) {
  return tier === 'advanced' ? Object.hasOwn(advancedIntroductions, chapter) : Object.hasOwn(basicIntroductions, chapter);
}

function AccessTabs({ idPrefix, tierLabel, view, onViewChange }) {
  return h('div', { className: 'advanced-access-tabs', role: 'tablist', 'aria-label': `${tierLabel}功能预览` },
    tabs.map(([id, label], index) => h('button', {
      key: id, type: 'button', role: 'tab', id: `${idPrefix}-tab-${id}`, 'aria-controls': `${idPrefix}-${id}`,
      'aria-selected': view === id, tabIndex: view === id ? 0 : -1, onClick: () => onViewChange(id),
      onKeyDown: event => {
        const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
        if (typeof next !== 'number') return;
        event.preventDefault();
        event.currentTarget.parentElement.children[next].focus();
        onViewChange(tabs[next][0]);
      },
    }, label)));
}

export function ReportAccess({ chapter, tier, view, onViewChange, upgradeURL, children }) {
  const idPrefix = `report-access-${chapter}-${tier}`;
  const basic = tier === 'basic';
  const tierLabel = basic ? '基础' : '高阶';
  const example = view === 'example';
  const { questions, answers, tone } = (basic ? basicIntroductions : advancedIntroductions)[chapter];
  return h('div', { className: 'advanced-access', 'data-view': view, 'data-lock-tone': tone },
    h(AccessTabs, { idPrefix, tierLabel, view, onViewChange }),
    h('section', { id: `${idPrefix}-intro`, className: 'advanced-access-intro', role: 'tabpanel',
      'aria-labelledby': `${idPrefix}-tab-intro`, tabIndex: 0, hidden: example },
      h('div', { className: 'advanced-access-message' },
        h('span', { className: 'advanced-access-lock', 'aria-hidden': true }),
        h('h2', null, `${tierLabel}功能未开通`),
        h('div', { className: 'advanced-access-questions' }, questions.map(text => h('p', { key: text }, text))),
        h('div', { className: 'advanced-access-description' }, answers.map(text => h('p', { key: text }, text))),
        h('a', { className: 'advanced-access-cta', href: upgradeURL }, '去开通 Ultra版'))),
    h('section', { id: `${idPrefix}-example`, className: 'advanced-access-example', role: 'tabpanel',
      'aria-labelledby': `${idPrefix}-tab-example`, tabIndex: 0, hidden: !example },
      example && basic && h('p', { className: 'report-access-example-note' }, '示例报告使用演示数据。'),
      example && children,
      example && h('footer', { className: 'advanced-access-dock' },
        h('a', { className: 'advanced-access-cta', href: upgradeURL }, '咨询开通 Ultra版'))));
}
