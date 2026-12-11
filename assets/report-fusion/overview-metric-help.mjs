import { React } from './release.mjs?v=20261208-report-home';

const { cloneElement, createElement: h, useEffect, useId, useRef, useState } = React;
const allChannelLeads = '统计期内由 AI 平台、社媒平台、搜索引擎等渠道产生的新增线索，按线索记录去重，含来源未知的线索。';

const definitions = {
  '核心词': '截至统计结束日，已加入词库的核心关键词数量，覆盖品牌、产品或服务的主要搜索需求。',
  '拓展词': '截至统计结束日，由核心词扩展并加入词库的长尾词、场景词和相关问法数量。',
  '发文量': '统计期内成功发布的文章记录数。同一内容发布到多个媒体，按各次成功发布分别计数。',
  '已收录内容': '同批成功发布的内容中，已确认被收录的去重内容数。斜线后的数字为该批成功发布的内容总数。',
  '内容收录率': '同批成功发布的内容中，已确认收录的去重内容数占比。分子和分母均按内容去重，当前为演示口径。',
  '语料库覆盖度': '可用语料覆盖的素材需求项 ÷ 计划选题所需的全部素材项。按「选题 × 素材项」统计，资料须已核验、适用且有效。',
  '信源覆盖': '截至统计结束日，已发布内容覆盖的媒体或网站数量，按信源主体去重。',
  '信源引用率': '本期发布且截至统计期末已被 AI 引用的去重内容数 ÷ 本期发布内容数。',
  '自有信源引用率': '至少引用一次自有信源的有效 AI 回答数 ÷ 全部有效回答数。同一回答只计一次。',
  '搜索量合计': '统计期内，监测关键词在国内各搜索引擎的搜索次数之和。',
  '百度搜索指数': '用于反映监测关键词在百度的搜索热度，按百度平台口径展示。',
  '360 搜索指数': '用于反映监测关键词在 360 搜索的搜索热度，按 360 搜索平台口径展示。',
  '品牌收录次数': '监测的 AI 回答中出现品牌的次数。同一回答重复提及品牌只计一次。',
  '品牌提及率': '提及品牌的有效回答数 ÷ 当前范围内全部有效回答数。',
  '前三率': '品牌进入推荐前三位的有效回答数 ÷ 参与排名统计的有效回答数，包含首位。',
  '全链提及率': '首问及全部监测分支中，提及品牌的有效回答数 ÷ 全链有效回答数。',
  '中正率': '提及品牌的回答中，正面和中性内容的字数占比。',
  '正面提及率': '提及品牌的回答中，判定为正面的回答占比。',
  '负面提及率': '提及品牌的回答中，判定为负面的回答占比。',
  '目标信息曝光率': '准确表达的目标信息点次数 ÷ 应曝光机会数。每条有效回答中的每项适用信息各计一次。',
  '竞品提及率': '同一监测范围内，提及竞品的有效回答数 ÷ 全部有效回答数。',
  '提及差': '本品提及率减去同一监测范围内的竞品提及率，以百分点表示。',
  '平均排名': '对品牌获得明确推荐名次的样本取算术平均，分别统计本品和竞品。名次越小，位置越靠前。',
  '赶超率': '分别在基线提及率或平均排名持平或落后的交集问题中，统计本期本品超过竞品的问题占比。',
  '官网曝光量': '监测的 AI 回答中，展示官网链接或官网信息的次数。',
  '官网引用率': '明确引用企业官网的有效 AI 回答数 ÷ 全部有效回答数。同一回答引用多个官网页面也只计一次。',
  '官网访问量（PV）': '已接入官网的页面浏览次数。重复浏览或刷新会再次计数。',
  '电话点击量': '用户在已接入官网点击电话号码或拨号按钮的次数。统计的是点击行为。',
  '咨询留资量': '通过已接入官网发起咨询或提交联系方式形成的线索记录数，按线索记录去重。',
  '到访留资转化率': '产生至少一条有效线索的 AI 到访会话数 ÷ 全部可归因的 AI 到访会话数。',
  '电话曝光量': 'AI 回答中展示企业电话号码的次数。统计的是号码展示。',
  '地址曝光量': 'AI 回答中展示企业地址或经营地点的次数。统计的是地址展示。',
  '商品卡曝光量': 'AI 回答中展示目标商品卡或产品推荐卡的次数。',
  '商品卡曝光率': '出现目标商品卡的监测对话数 ÷ 当前范围内全部监测对话数。',
  '商品卡下单量': '用户点击商品卡后，在 7 天归因窗口内支付的去重订单数，剔除全额退款订单。',
  '增量 GMV': '对有可比对照的商品，用实际净支付 GMV 减去按同期对照估出的未优化 GMV。两者采用同一覆盖范围并扣除退款。',
  '下单量 · 增量 GMV': '下单量统计商品卡归因的有效支付订单。增量 GMV 对同一范围内商品的实际净支付额与未优化预期作差估算。',
  '线索量': allChannelLeads,
  '全渠道新增线索': allChannelLeads,
};

export function OverviewMetricHelp({ label, locked, children }) {
  const id = useId();
  const button = useRef(null);
  const tooltip = useRef(null);
  const pinned = useRef(false);
  const timer = useRef(null);
  const [open, setOpen] = useState(false);

  const position = () => {
    const anchor = button.current.getBoundingClientRect();
    const panel = tooltip.current;
    const inset = 12;
    const gap = 7;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const right = anchor.right + gap;
    const left = anchor.left - panel.offsetWidth - gap;
    const below = anchor.bottom + gap;
    const beside = right + panel.offsetWidth <= width - inset || left >= inset;
    const x = beside ? (right + panel.offsetWidth <= width - inset ? right : left) : anchor.left;
    const y = beside ? anchor.top - 7 : (below + panel.offsetHeight <= height - inset ? below : anchor.top - panel.offsetHeight - gap);
    panel.style.left = `${Math.max(inset, Math.min(x, width - panel.offsetWidth - inset))}px`;
    panel.style.top = `${Math.max(inset, Math.min(y, height - panel.offsetHeight - inset))}px`;
  };
  const show = () => {
    clearTimeout(timer.current);
    if (!tooltip.current.matches(':popover-open')) {
      const visible = document.querySelector('.ov-metric-tooltip:popover-open');
      visible?.hidePopover();
      tooltip.current.showPopover();
    }
    position();
  };
  const close = () => {
    clearTimeout(timer.current);
    pinned.current = false;
    if (tooltip.current.matches(':popover-open')) tooltip.current.hidePopover();
  };
  const dismissHover = () => {
    clearTimeout(timer.current);
    if (pinned.current) return;
    timer.current = setTimeout(() => {
      if (!button.current.matches(':hover, :focus-visible') && !tooltip.current.matches(':hover')) close();
    }, 120);
  };

  useEffect(() => {
    if (!open) return;
    const sync = () => {
      const anchor = button.current.getBoundingClientRect();
      if (anchor.bottom <= 0 || anchor.top >= window.innerHeight) close();
      else position();
    };
    const onEscape = event => { if (event.key === 'Escape') close(); };
    const onOutside = event => {
      if (!button.current.contains(event.target) && !tooltip.current.contains(event.target)) close();
    };
    window.addEventListener('scroll', sync, true);
    window.addEventListener('resize', sync);
    window.addEventListener('keydown', onEscape);
    window.addEventListener('pointerdown', onOutside);
    return () => {
      window.removeEventListener('scroll', sync, true);
      window.removeEventListener('resize', sync);
      window.removeEventListener('keydown', onEscape);
      window.removeEventListener('pointerdown', onOutside);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const trigger = {
    ref: button, className: 'ov-metric-help-trigger', 'aria-describedby': id,
    onPointerEnter: event => { if (event.pointerType !== 'touch') show(); },
    onPointerLeave: dismissHover,
    onFocus: event => { if (event.currentTarget.matches(':focus-visible')) show(); },
    onBlur: close,
  };

  return h('span', { className: 'ov-metric-help' },
    children ? cloneElement(children, trigger) : h('button', { ...trigger, type: 'button',
      onClick: () => {
        if (pinned.current && tooltip.current.matches(':popover-open')) close();
        else {
          pinned.current = true;
          show();
        }
      },
    }, label),
    h('span', { ref: tooltip, id, className: 'ov-metric-tooltip', popover: 'manual', role: 'tooltip',
      onPointerEnter: () => clearTimeout(timer.current),
      onPointerLeave: dismissHover,
      onToggle: event => {
        const visible = event.currentTarget.matches(':popover-open');
        if (!visible) pinned.current = false;
        setOpen(visible);
      },
    }, h('span', { className: 'ov-tooltip-title' }, label), h('span', null, definitions[label]),
    locked && h('span', { className: 'ov-tooltip-access' }, 'Ultra版可用')));
}
