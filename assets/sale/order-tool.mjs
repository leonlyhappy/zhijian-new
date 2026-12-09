import { basePrice, calculateQuote, createCustomQuote, getVersionQuote, quoteCatalog, quoteVersions } from './quote-catalog.mjs?v=order-list-1';
import { calculateWordEstimate, createPricing, getChapterPricing, getPricingFields, maxKeywordLength, readPricingValue, wordDifficultyFee } from './quote-pricing.mjs?v=tier-names-1';
import { wordEstimateView } from './order-word-estimate.mjs?v=custom-select-2';
import { initOrderSelects, orderSelect } from './order-select.mjs?v=custom-select-2';
import { deleteDraft, escapeHtml, getOrder, isOrderStorageKey, listOrders, migrateSavedQuote, orderNumber, putOrder } from './order-records.mjs?v=1';

const currency = new Intl.NumberFormat('zh-CN', {
  style: 'currency', currency: 'CNY', maximumFractionDigits: 0,
});
const dateTime = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'short', hour12: false,
});
const money = amount => currency.format(amount).replace('￥', '¥');
const workCategories = [
  { id: 'diagnosis', label: '梳理排查', icon: 'Search' },
  { id: 'planning', label: '优化规划', icon: 'Layers' },
  { id: 'review', label: '跟踪复核', icon: 'ClipboardCheck' },
];
const root = document.getElementById('order-tool');
const exampleDialog = document.getElementById('order-example-dialog');
const assessmentDialog = document.getElementById('order-assessment-dialog');
const deleteDialog = document.getElementById('order-delete-dialog');
const view = root.appendChild(document.createElement('div'));
const announcement = root.appendChild(document.createElement('p'));
announcement.className = 'order-visually-hidden';
announcement.setAttribute('aria-live', 'polite');
const closeOrderSelect = initOrderSelects(root);

let screen = 'list';
let activeOrder = null;
let customer = '';
let customerInvalid = false;
let pricing = createPricing();
let pricingByVersion = {};
let custom = createCustomQuote();
let version = 'basic';
let step = 'options';
let openChapter = 'mention';
let previewTier = null;
let saveMessage = null;
let listMessage = '';
let statusFilter = 'all';
let activeAssessment = null;
let activeWordEstimate = null;

function selectedVersion(id) {
  return quoteVersions.find(option => option.id === id);
}

function currentConfiguration() {
  return activeOrder?.status === 'submitted' ? createCustomQuote(activeOrder.configuration) : getVersionQuote(version, custom);
}

function pricingForVersion(id, saved) {
  const previous = createPricing(saved);
  if (id === 'custom') return previous;
  const fixed = createPricing({ assessments: previous.assessments });
  const { selections } = getVersionQuote(id, custom);
  for (const chapter of quoteCatalog) {
    const tier = selections.get(chapter.id);
    const estimate = previous.wordEstimates[chapter.id];
    if (!tier || !estimate) continue;
    const { wordConfig } = getChapterPricing(chapter, tier, fixed);
    if (wordConfig?.scope === estimate.scope && calculateWordEstimate(wordConfig, estimate.words).complete) {
      fixed.wordEstimates[chapter.id] = estimate;
    }
  }
  return fixed;
}

function snapshot({ selections }) {
  return {
    selections: Object.fromEntries(selections),
    excludedChapters: quoteCatalog.filter(chapter => chapter.included && !selections.has(chapter.id)).map(chapter => chapter.id),
  };
}

function quoteSnapshot(quote) {
  return {
    basePrice,
    subtotal: quote.subtotal,
    pending: quote.pending,
    additions: quote.additions.map(({ id, kind, label, price, extra }) => ({ id, kind, label, price, extra })),
  };
}

function importLegacyQuote() {
  try {
    migrateSavedQuote(saved => {
      const selection = createCustomQuote(saved.custom ?? saved);
      const hasCustomSelection = [...selection.selections].some(([id, tier]) =>
        tier === 'advanced' || !quoteCatalog.find(chapter => chapter.id === id).included);
      const savedVersion = selectedVersion(saved.version)?.id ?? (hasCustomSelection ? 'custom' : 'basic');
      const savedPricing = createPricing(saved.pricing);
      const configuration = getVersionQuote(savedVersion, selection);
      const timestamp = Number.isFinite(Date.parse(saved.savedAt)) ? saved.savedAt : new Date().toISOString();
      return {
        id: 'legacy', status: 'draft', customer: '', createdAt: timestamp, updatedAt: timestamp,
        version: savedVersion, pricing: savedPricing, custom: snapshot(selection), configuration: snapshot(configuration),
        quote: quoteSnapshot(calculateQuote(configuration, savedPricing)),
      };
    });
  } catch {
    listMessage = '旧报价暂时无法迁入列表，原报价仍保留。';
  }
}

function versionPicker() {
  return `<fieldset class="order-version-picker">
    <legend>选择版本</legend>
    <div class="order-version-grid">${quoteVersions.map(option => `<label class="order-version-option">
      <input type="radio" name="order-version" id="order-version-${option.id}" value="${option.id}" ${version === option.id ? 'checked' : ''}>
      <span><strong>${option.title}</strong><small>${option.description}</small></span>
    </label>`).join('')}</div>
    ${version === 'custom' ? '' : '<p class="order-version-note">当前版本的交付配置已固定。展开章节可预览，选「自定义」可调整。</p>'}
  </fieldset>`;
}

function quoteIcon(name) {
  return `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="./assets/sale/quote-icons.svg?v=20261207-1#${name}"/></svg>`;
}

function reportExample(chapter, tier) {
  const advanced = tier === 'advanced' && !chapter.advanced.pending;
  const exampleTier = advanced ? 'advanced' : 'basic';
  return {
    src: `./assets/sale/report-examples/${chapter.id}-${exampleTier}.jpg`,
    title: `${chapter.title} · ${advanced ? '高阶版' : '基础版'}报告示例`,
    label: tier === 'advanced' && !advanced ? '查看基础版示例' : '查看报告示例',
  };
}

function tierButton(value, title, detail, { selected, previewing, included }) {
  const status = previewing ? (included ? '本版包含' : selected ? '预览中' : '') : selected ? '已选' : '';
  return `<button type="button" id="order-tier-${value}" data-action="${previewing ? 'preview-tier' : 'tier'}" data-value="${value}" aria-pressed="${selected}">
    <span class="order-tier-label"><strong>${title}</strong><small>${detail}</small></span>
    ${status ? `<span class="order-tier-selected"${previewing ? '' : ' aria-hidden="true"'}>${status}</span>` : ''}
  </button>`;
}

function detailRows(label, icon, base, additions) {
  const items = [...base, ...additions];
  if (!items.length) return '';

  return `<tbody>${items.map(({ title, description }, index) => {
    const added = index >= base.length;
    return `<tr${added ? ' class="order-upgrade-row"' : ''}>
      ${index === 0 ? `<th scope="rowgroup" rowspan="${items.length}"><span class="order-detail-label"><span class="order-detail-icon">${quoteIcon(icon)}</span><span>${label}</span></span></th>` : ''}
      <th scope="row"><span class="order-detail-label"><span class="order-detail-check">${quoteIcon('Check')}<span class="order-visually-hidden">包含：</span></span><span>${added ? '<span class="order-visually-hidden">高阶新增：</span>' : ''}${title}</span></span></th>
      <td>${description}</td>
    </tr>`;
  }).join('')}</tbody>`;
}

function detailTable(headingId, itemLabel, rows) {
  return `<table class="order-detail-table" aria-labelledby="${headingId}">
    <colgroup><col class="order-detail-category-column"><col class="order-detail-item-column"><col></colgroup>
    <thead class="order-visually-hidden"><tr><th scope="col">分类</th><th scope="col">${itemLabel}</th><th scope="col">描述</th></tr></thead>
    ${rows}
  </table>`;
}

function pricingControl(field, chapter) {
  const id = `order-param-${chapter}-${field.id}`;
  const fieldAttributes = `data-price-field="${field.id}" data-price-chapter="${chapter}"`;
  return `<div class="order-param-field"><div class="order-param-label"><label id="${id}-label" for="${id}">${field.label}</label>
    ${field.id === 'words' ? `<button type="button" id="order-reset-${chapter}-words" class="order-param-reset" data-action="reset-words" data-value="${chapter}" title="恢复本章默认词数" aria-label="恢复本章默认词数" ${field.value === field.default ? 'hidden' : ''}>↺</button>` : ''}</div>
    ${field.choices ? orderSelect({ id, choices: field.choices, selected: field.value, sourceAttributes: fieldAttributes }) : `
      <div class="order-param-number">
        <button type="button" data-action="change-quantity" data-value="-1" data-field="${id}" aria-label="减少${field.label}">−</button>
        <div><input id="${id}" ${fieldAttributes} type="number" inputmode="numeric" step="1" min="${field.min}" max="${field.max}" value="${field.value}"><span aria-hidden="true">${field.unit}</span></div>
        <button type="button" data-action="change-quantity" data-value="1" data-field="${id}" aria-label="增加${field.label}">+</button>
      </div>`}
  </div>`;
}

function wordEstimateButton(id, location) {
  return `<button type="button" id="order-word-estimate-${location}-${id}" class="order-word-estimate-button" data-action="word-estimate" data-value="${id}">选词估价</button>`;
}

function assessmentButton(line, location) {
  const { id, button, title } = line.assessment;
  return `<button type="button" id="order-assess-${location}-${id}" class="order-assessment-button" data-action="assess" data-value="${id}" aria-haspopup="dialog" aria-label="${line.price === null ? button : '修改估价'}：${title}">${line.price === null ? button : '修改估价'}</button>`;
}

function pricingNotes(chapter, tier, detail, reviewing) {
  const evaluations = [detail.baseFee, detail.upgradeFee, ...detail.adjustments].filter(line => line?.assessment);
  const wordLine = detail.wordEstimate
    ? `<span class="order-assessed">${detail.wordConfig.count} 个词已估价 · ${money(detail.wordEstimate.total)}</span>`
    : '<span class="order-pending">待选词估价</span>';
  const showWordLine = detail.wordEstimate || detail.adjustments.some(line => line.wordAssessment);
  const submitted = activeOrder?.status === 'submitted';
  return `${showWordLine ? `<div class="order-param-evaluation"><span>${wordLine}</span>${reviewing && version === 'custom' && !submitted ? wordEstimateButton(chapter.id, 'summary') : ''}</div>` : ''}
    ${!tier ? '<p class="order-param-note">选中本章节后计入报价。</p>' : evaluations.map(line => `
      <div class="order-param-evaluation"><span>${line.assessment.label} <span class="${line.price === null ? 'order-pending' : 'order-assessed'}">${line.price === null ? '待评估' : money(line.price)}</span></span>
      ${submitted ? '' : assessmentButton(line, 'panel')}</div>`).join('')}`;
}

function displayedTier(tier) {
  return (version !== 'custom' && step === 'options' ? previewTier : null) ?? tier ?? 'basic';
}

function displayedPricingNotes(chapter, tier, detail) {
  if (version !== 'custom' && step === 'options' && displayedTier(tier) !== tier) {
    const note = tier === 'advanced' ? '当前查看基础档位，报价按高阶版配置。' : '当前预览档位未计入报价。';
    return `<p class="order-param-note">${note}</p>`;
  }
  return pricingNotes(chapter, tier, detail, step === 'review');
}

function pricingInputs(chapter, detail) {
  const fields = detail.fields.map(field => pricingControl(field, chapter.id));
  if (!detail.wordConfig) return fields.join('');
  const lastField = fields.pop();
  return `${fields.join('')}<div class="order-param-estimate-group">${lastField}${wordEstimateButton(chapter.id, 'field')}</div>`;
}

function pricingPanel(chapter, tier, reviewing) {
  const detail = getChapterPricing(chapter, displayedTier(tier), pricing);
  const readOnly = reviewing || version !== 'custom';
  return `<section class="order-detail-group" aria-labelledby="order-pricing-heading-${chapter.id}">
    <h4 id="order-pricing-heading-${chapter.id}">报价参数</h4>
    <div class="order-pricing-body">
      ${readOnly ? `<dl class="order-param-grid order-param-summary">${detail.fields.map(field =>
        `<div><dt>${field.label}</dt><dd>${field.display}</dd></div>`).join('')}</dl>` : `<div class="order-param-grid order-param-controls">${pricingInputs(chapter, detail)}</div>`}
      <div id="order-pricing-notes">${displayedPricingNotes(chapter, tier, detail)}</div>
    </div>
  </section>`;
}

function chapterDetails(chapter, tier) {
  const { id, basic, advanced } = chapter;
  const shownTier = displayedTier(tier);
  const upgraded = shownTier === 'advanced';
  const pending = upgraded && advanced.pending;
  const additions = upgraded && !pending ? advanced : null;
  const reviewing = step === 'review';
  const previewing = version !== 'custom';
  const example = reportExample(chapter, shownTier);
  const metrics = detailRows('交付指标', 'ClipboardCheck', basic.delivery, additions?.delivery ?? [])
    + detailRows('监控指标', 'Activity', basic.monitoring, additions?.monitoring ?? []);
  const work = workCategories.map(({ id: category, label, icon }) => detailRows(label, icon,
    basic.work.filter(item => item.category === category),
    additions?.work.filter(item => item.category === category) ?? [],
  )).join('');

  return `<div class="order-chapter-expand" id="order-details-${id}"><div class="order-chapter-clip"><div class="order-chapter-details">
    ${reviewing ? '' : `<div class="order-tier-tabs${previewing ? ' order-tier-preview' : ''}" role="group" aria-label="${previewing ? '预览交付档位' : '选择交付档位'}">
      ${tierButton('basic', '基础版', basic.name, { selected: previewing ? shownTier === 'basic' : tier === 'basic', previewing, included: tier === 'basic' })}
      ${tierButton('advanced', '高阶版', advanced.name, { selected: upgraded, previewing, included: tier === 'advanced' })}
    </div>`}
    ${pricingPanel(chapter, tier, reviewing)}
    <section class="order-detail-group" aria-labelledby="order-metrics-${id}">
      <h4 id="order-metrics-${id}">交付指标</h4>
      <div class="order-delivery">
        ${detailTable(`order-metrics-${id}`, '指标', metrics)}
        <button type="button" id="order-open-example" class="order-example-thumb" data-action="example" aria-haspopup="dialog" aria-controls="order-example-dialog" title="${example.title}">
          <img src="${example.src}" width="1197" height="845" alt="">
          <span>${quoteIcon('Maximize2')}${example.label}</span>
        </button>
      </div>
    </section>
    <section class="order-detail-group" aria-labelledby="order-worklist-${id}">
      <h4 id="order-worklist-${id}">优化工作</h4>
      <div class="order-worklist">${detailTable(`order-worklist-${id}`, '工作项', work)}</div>
    </section>
  </div></div></div>`;
}

function collapsedChapterDetails(id) {
  return `<div id="order-details-${id}" hidden></div>`;
}

function chapterRow(chapter, configuration) {
  const { id, title } = chapter;
  const tier = configuration.selections.get(id);
  const expanded = openChapter === id;
  const preset = version !== 'custom';
  const advancedLabel = chapter.advanced.pending ? '高阶版 · 范围待确认' : '高阶版 · 含基础';

  return `<section class="order-chapter" data-expanded="${expanded}">
    <div class="order-chapter-row">
      ${step === 'review' ? '' : `<label class="order-chapter-check"><input type="checkbox" id="order-select-${id}" aria-label="${preset ? `${title}，${tier ? '当前版本包含' : '当前版本未包含'}` : `选择${title}`}" data-chapter="${id}" ${tier ? 'checked' : ''} ${preset ? 'disabled' : ''}></label>`}
      <h3><button type="button" id="order-chapter-${id}" data-action="chapter" data-value="${id}" aria-expanded="${expanded}" aria-controls="order-details-${id}">
        <span class="order-chapter-title">${title}</span>
        <span class="order-chapter-trailing">${tier ? `<span class="order-badge order-tier-badge" data-tier="${tier}">${tier === 'advanced' ? advancedLabel : '基础版'}</span>` : preset ? '<span class="order-badge order-unincluded">未包含</span>' : ''}<i class="order-chevron" aria-hidden="true"></i></span>
      </button></h3>
    </div>
    ${expanded ? chapterDetails(chapter, tier) : collapsedChapterDetails(id)}
  </section>`;
}

function optionsView(configuration) {
  return `<section aria-labelledby="order-screen-heading">
    ${versionPicker()}
    <div class="order-section-heading"><h2 id="order-screen-heading" tabindex="-1">交付内容</h2></div>
    <div class="order-chapter-list">${quoteCatalog.map(chapter => chapterRow(chapter, configuration)).join('')}</div>
  </section>`;
}

function reviewView(configuration) {
  const chapters = quoteCatalog.filter(({ id }) => configuration.selections.has(id));
  const submitted = activeOrder?.status === 'submitted';
  return `<section aria-labelledby="order-screen-heading">
    <div class="order-section-heading">
      <h2 id="order-screen-heading" tabindex="-1">已选交付内容</h2>
      ${submitted ? '' : '<button type="button" class="order-text-button" data-action="step" data-value="options">返回交付选配</button>'}
    </div>
    ${chapters.length ? `<div class="order-chapter-list">${chapters.map(chapter => chapterRow(chapter, configuration)).join('')}</div>`
    : '<p class="order-review-empty">尚未选择交付内容。</p>'}
  </section>`;
}

function quoteGroup(title, lines, className = '') {
  if (!lines.length) return '';
  return `<section class="order-quote-group ${className}">
    <h3>${title}</h3>
    <ul>${lines.map(line => `<li><span>${escapeHtml(line.label)}</span>${line.price === null
      ? (line.wordAssessment ? wordEstimateButton(line.id, 'quote') : assessmentButton(line, 'quote'))
      : `<span>${line.extra && line.price ? '+' : ''}${money(line.price)}</span>`}</li>`).join('')}</ul>
  </section>`;
}

function quoteCard(quote, option, canSubmit) {
  const reviewing = step === 'review';
  const submitted = activeOrder?.status === 'submitted';
  const priced = quote.additions.filter(line => line.price !== null);
  const pending = quote.additions.filter(line => line.price === null);
  return `<aside class="order-quote-card" aria-labelledby="order-quote-heading">
    <div class="order-quote-header"><h2 id="order-quote-heading" tabindex="-1">${submitted ? '订单金额' : '预估报价'}</h2><span class="order-badge">演示价格</span></div>
    <div class="order-quote-lines">
      <div><span>${option.title} · 基础费用</span><span>${money(quote.basePrice ?? basePrice)}</span></div>
    </div>
    ${quoteGroup('升级差价', priced.filter(line => line.kind === 'upgrade'))}
    ${quoteGroup('超额费用', priced.filter(line => line.kind === 'overage'))}
    ${quoteGroup('关键词估价', priced.filter(line => line.kind === 'words'))}
    ${quoteGroup('其他已计价项目', priced.filter(line => !['upgrade', 'overage', 'words'].includes(line.kind)))}
    <div class="order-total"><strong>${submitted ? '提交时总价' : quote.pending ? '已确定小计' : '预估总价'}</strong><b>${money(quote.subtotal)}</b></div>
    ${quoteGroup(`待评估 · ${pending.length} 项`, pending, 'order-quote-pending')}
    <p class="order-billing-note">按同一服务周期计价</p>
    ${submitted ? '' : `<div class="order-quote-actions">
      <button type="button" id="order-save" class="order-button order-secondary" data-action="save-draft">保存草稿</button>
      ${reviewing
        ? `<button type="button" id="order-submit" class="order-button order-primary" data-action="submit-order" ${canSubmit ? '' : 'disabled'}>提交订单</button>`
        : '<button type="button" class="order-button order-primary" data-action="step" data-value="review">下一步：核对报价</button>'}
    </div>`}
    ${reviewing && !submitted && !canSubmit ? `<p class="order-billing-note">${quote.pending ? '完成待评估项目后即可提交。' : '至少选择一项交付内容后即可提交。'}</p>` : ''}
    ${saveMessage ? `<p class="order-save-message" data-error="${saveMessage.error}">${escapeHtml(saveMessage.text)}</p>` : ''}
  </aside>`;
}

function mobileTotalLabel(quote) {
  return quote.pending ? `已确定小计 · ${quote.pending} 项待评估` : '预估总价';
}

function mobileTotal(quote) {
  return `<div class="order-mobile-total">
    <div><span>${mobileTotalLabel(quote)}</span><strong>${money(quote.subtotal)}</strong></div>
    <button type="button" class="order-button order-primary" data-action="step" data-value="review">下一步：核对报价</button>
  </div>`;
}

function formatDate(value) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? dateTime.format(time) : '—';
}

function orderListRow(order) {
  const id = escapeHtml(order.id);
  const number = escapeHtml(orderNumber(order));
  const submitted = order.status === 'submitted';
  const openLabel = submitted ? '查看订单' : '继续编辑';
  const { subtotal, pending } = order.quote;
  return `<tr role="row">
    <th scope="row" role="rowheader" class="order-record-customer"><a href="${escapeHtml(orderURL(order.id).href)}" data-action="open-order" data-value="${id}"${order.customer ? '' : ` aria-label="未填写客户名称，${openLabel} ${number}"`}>${escapeHtml(order.customer || '—')}</a></th>
    <td role="cell" data-label="订单编号"><span class="order-record-number">${number}</span></td>
    <td role="cell" data-label="版本">${selectedVersion(order.version)?.title ?? '—'}</td>
    <td role="cell"><span class="order-badge ${submitted ? 'order-status-submitted' : 'order-status-draft'}">${submitted ? '已提交' : '草稿'}</span></td>
    <td role="cell" data-label="报价金额"><span class="order-record-amount">${money(subtotal)}</span>${pending ? `<small>${pending} 项待评估</small>` : ''}</td>
    <td role="cell" data-label="更新时间" class="order-record-time">${formatDate(order.updatedAt)}</td>
    <td role="cell"><div class="order-record-actions">
      <button type="button" id="order-open-${id}" class="order-text-button" data-action="open-order" data-value="${id}" aria-label="${openLabel} ${number}">${openLabel}</button>
      ${submitted ? '' : `<button type="button" class="order-text-button order-delete-draft" data-action="delete-draft" data-value="${id}" aria-label="删除草稿 ${number}">删除</button>`}
    </div></td>
  </tr>`;
}

function renderOrderList(focusId) {
  let orders = [];
  let notice = listMessage;
  try {
    orders = listOrders();
  } catch {
    notice = '无法读取订单，请检查浏览器的存储设置。';
  }
  const filtered = statusFilter === 'all' ? orders : orders.filter(order => order.status === statusFilter);
  view.innerHTML = `<section class="order-list" aria-labelledby="order-list-heading">
    <header class="order-list-header"><h2 id="order-list-heading" tabindex="-1">订单列表</h2>
      <button type="button" id="order-new" class="order-button order-primary" data-action="new-order"><span aria-hidden="true">＋</span> 新建下单</button></header>
    <div class="order-list-controls"><label id="order-status-filter-label" for="order-status-filter">订单状态</label>
      ${orderSelect({ id: 'order-status-filter', choices: [['all', '全部'], ['draft', '草稿'], ['submitted', '已提交']], selected: statusFilter, sourceAttributes: 'data-order-status-filter' })}
      <span>共 ${filtered.length} 条</span></div>
    ${notice ? `<p class="order-list-notice" role="status">${escapeHtml(notice)}</p>` : ''}
    <div class="order-record-table-wrap"><table class="order-record-table" role="table">
      <caption class="order-visually-hidden">订单记录</caption>
      <thead><tr>${['客户名称', '订单编号', '版本', '状态', '报价金额', '更新时间', '操作'].map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${filtered.length ? filtered.map(orderListRow).join('') : `<tr role="row"><td role="cell" colspan="7"><div class="order-list-empty">
        <strong>${orders.length ? '当前筛选没有订单' : '暂无订单'}</strong>
        <span>${orders.length ? '切换订单状态查看其他记录。' : '从上方新建下单。保存的草稿和已提交订单会显示在这里。'}</span>
      </div></td></tr>`}</tbody>
    </table></div>
  </section>`;
  if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
}

function render(focusId = document.activeElement?.id) {
  closeOrderSelect();
  if (screen === 'list') {
    renderOrderList(focusId);
    return;
  }
  const configuration = currentConfiguration();
  const submitted = activeOrder?.status === 'submitted';
  const quote = submitted ? activeOrder.quote : calculateQuote(configuration, pricing);
  const canSubmit = configuration.selections.size > 0 && quote.pending === 0;
  const heading = submitted ? '订单详情' : activeOrder ? '编辑草稿' : '新建下单';
  view.innerHTML = `<section aria-labelledby="order-flow-heading">
    <header class="order-flow-header">
      <div class="order-flow-title">
        <nav aria-label="订单路径">
          <ol class="order-breadcrumb" role="list">
            <li><a href="${escapeHtml(orderURL().href)}" data-action="order-list">订单列表</a></li>
            <li aria-current="page"><h2 id="order-flow-heading" tabindex="-1">${heading}</h2></li>
          </ol>
        </nav>
        ${activeOrder ? `<span class="order-record-number">${escapeHtml(orderNumber(activeOrder))}</span>` : ''}</div>
      ${submitted
        ? `<p class="order-flow-meta"><span class="order-badge order-status-submitted">已提交</span><span>${escapeHtml(customer || '未填写客户名称')}</span><span>提交时间 ${formatDate(activeOrder.submittedAt)}</span></p>`
        : `<ol class="order-progress" aria-label="下单步骤" role="list">
          <li ${step === 'options' ? 'aria-current="step"' : 'data-complete'}><span aria-hidden="true">${step === 'options' ? '1' : quoteIcon('Check')}</span>交付选配</li>
          <li ${step === 'review' ? 'aria-current="step"' : ''}><span aria-hidden="true">2</span>核对报价</li>
        </ol>`}
    </header>
    <div class="order-layout"><div class="order-content">
      ${submitted ? '' : `<section class="order-customer-info" aria-labelledby="order-customer-heading">
        <h2 id="order-customer-heading">客户信息</h2>
        <div class="order-customer">
          <label for="order-customer">客户名称 <span aria-hidden="true" class="order-required">*</span></label>
          <input id="order-customer" value="${escapeHtml(customer)}" maxlength="80" placeholder="请输入客户名称" autocomplete="organization" required aria-describedby="order-customer-error" ${customerInvalid ? 'aria-invalid="true"' : ''} ${step === 'review' ? 'readonly' : ''}>
          <p id="order-customer-error" class="order-customer-error" role="alert" ${customerInvalid ? '' : 'hidden'}>请输入客户名称。</p>
        </div>
      </section>`}
      ${step === 'options' ? optionsView(configuration) : reviewView(configuration)}</div>
      ${quoteCard(quote, selectedVersion(version), canSubmit)}</div>
    ${step === 'options' ? mobileTotal(quote) : ''}
  </section>`;
  if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
  return quote;
}

function showStep(next, focusId = 'order-screen-heading') {
  if (next === step || activeOrder?.status === 'submitted') return;
  if (next === 'review' && !validateCustomer()) return;
  step = next;
  previewTier = null;
  if (next === 'review') {
    const { selections } = currentConfiguration();
    if (!selections.has(openChapter)) openChapter = selections.keys().next().value ?? '';
  }
  saveMessage = null;
  render(focusId);
  document.getElementById(focusId)?.scrollIntoView({ block: 'nearest' });
}

function setCustomerInvalid(invalid) {
  customerInvalid = invalid;
  const field = document.getElementById('order-customer');
  field.setAttribute('aria-invalid', String(invalid));
  document.getElementById('order-customer-error').hidden = !invalid;
}

function validateCustomer() {
  if (customer.trim()) return true;
  if (step === 'review') showStep('options', 'order-customer');
  setCustomerInvalid(true);
  document.getElementById('order-customer').focus();
  return false;
}

function toggleChapter(button, id) {
  const top = button.getBoundingClientRect().top;
  const next = id === openChapter ? '' : id;
  if (openChapter) {
    const previous = document.getElementById(`order-chapter-${openChapter}`);
    const section = previous.closest('.order-chapter');
    section.removeAttribute('data-chapter-opening');
    section.dataset.expanded = 'false';
    previous.setAttribute('aria-expanded', 'false');
    document.getElementById(`order-details-${openChapter}`).outerHTML = collapsedChapterDetails(openChapter);
  }
  openChapter = next;
  previewTier = null;
  if (openChapter) {
    const chapter = quoteCatalog.find(option => option.id === openChapter);
    const tier = currentConfiguration().selections.get(openChapter);
    const section = button.closest('.order-chapter');
    section.dataset.expanded = 'true';
    section.setAttribute('data-chapter-opening', '');
    button.setAttribute('aria-expanded', 'true');
    document.getElementById(`order-details-${openChapter}`).outerHTML = chapterDetails(chapter, tier);
  }
  const offset = button.getBoundingClientRect().top - top;
  if (offset) window.scrollBy({ top: offset, behavior: 'instant' });
}

function showTierPreview(tier) {
  if (version === 'custom' || step !== 'options') return;
  const current = currentConfiguration().selections.get(openChapter);
  if (displayedTier(current) === tier) return;
  const chapter = quoteCatalog.find(option => option.id === openChapter);
  const panel = document.getElementById(`order-details-${openChapter}`);
  previewTier = tier;
  panel.closest('.order-chapter').removeAttribute('data-chapter-opening');
  panel.outerHTML = chapterDetails(chapter, current);
  document.getElementById(`order-tier-${tier}`).focus({ preventScroll: true });
}

function updateQuote() {
  saveMessage = null;
  announceQuote(render());
}

function announceQuote({ pending, subtotal }) {
  announcement.textContent = pending ? `已确定小计 ${money(subtotal)}，${pending} 项待评估` : `预估总价 ${money(subtotal)}`;
}

function updatePricingResults() {
  const configuration = currentConfiguration();
  const quote = calculateQuote(configuration, pricing);
  const chapter = quoteCatalog.find(option => option.id === openChapter);
  const option = selectedVersion(version);
  saveMessage = null;
  if (chapter) {
    const tier = configuration.selections.get(openChapter);
    const detail = getChapterPricing(chapter, displayedTier(tier), pricing);
    view.querySelector('#order-pricing-notes').innerHTML = displayedPricingNotes(chapter, tier, detail);
    const reset = document.getElementById(`order-reset-${chapter.id}-words`);
    if (reset) {
      const words = detail.fields.find(field => field.id === 'words');
      reset.hidden = words.value === words.default;
    }
  }
  view.querySelector('.order-quote-card').outerHTML = quoteCard(quote, option, configuration.selections.size > 0 && quote.pending === 0);
  const mobile = view.querySelector('.order-mobile-total');
  if (mobile) {
    mobile.querySelector('span').textContent = mobileTotalLabel(quote);
    mobile.querySelector('strong').textContent = money(quote.subtotal);
  }
  announceQuote(quote);
}

function orderURL(id) {
  const url = new URL(location.href);
  if (id) url.searchParams.set('order', id);
  else url.searchParams.delete('order');
  url.searchParams.delete('version');
  return url;
}

function showOrderRoute(focus = false) {
  if (root.hidden) return;
  const query = new URLSearchParams(location.search);
  const id = query.get('order');
  const preset = selectedVersion(query.get('version'));
  activeOrder = null;
  if (id && id !== 'new') {
    try { activeOrder = getOrder(id); } catch { /* Show the list and its storage error. */ }
    if (!activeOrder) {
      history.replaceState(null, '', orderURL());
      listMessage = '未找到该订单，请从列表选择其他记录。';
    }
  }
  screen = activeOrder || id === 'new' || (!id && preset) ? 'flow' : 'list';
  customer = activeOrder?.customer ?? '';
  customerInvalid = false;
  version = selectedVersion(activeOrder?.version)?.id ?? preset?.id ?? 'basic';
  custom = createCustomQuote(activeOrder?.custom);
  step = activeOrder?.status === 'submitted' ? 'review' : 'options';
  pricingByVersion = {};
  for (const { id: versionId } of quoteVersions) {
    const savedPricing = versionId === version ? activeOrder?.pricing : activeOrder?.pricingByVersion?.[versionId];
    if (savedPricing) pricingByVersion[versionId] = pricingForVersion(versionId, savedPricing);
  }
  if (version !== 'custom' && activeOrder?.pricing && !pricingByVersion.custom) {
    pricingByVersion.custom = createPricing(activeOrder.pricing);
  }
  pricing = activeOrder?.status === 'submitted' ? createPricing(activeOrder.pricing) : (pricingByVersion[version] ??= createPricing());
  previewTier = null;
  const { selections } = currentConfiguration();
  openChapter = step === 'review' && !selections.has('mention') ? selections.keys().next().value ?? '' : 'mention';
  saveMessage = null;
  activeWordEstimate = null;
  activeAssessment = null;
  if (assessmentDialog.open) assessmentDialog.close();
  if (exampleDialog.open) exampleDialog.close();
  if (deleteDialog.open) deleteDialog.close();
  render(focus ? (screen === 'list' ? 'order-list-heading' : 'order-flow-heading') : null);
  if (focus) window.scrollTo({ top: 0, behavior: 'instant' });
}

function navigateOrder(id, { replace = false } = {}) {
  const url = orderURL(id);
  if (url.href !== location.href) {
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }
  showOrderRoute(true);
}

function saveOrder(status) {
  if (activeOrder?.status === 'submitted') return;
  const submitting = status === 'submitted';
  if (submitting && !validateCustomer()) return;
  const configuration = currentConfiguration();
  const quote = calculateQuote(configuration, pricing);
  if (submitting && (quote.pending || !configuration.selections.size)) return;
  const now = new Date().toISOString();
  try {
    if (activeOrder && !getOrder(activeOrder.id)) {
      saveMessage = { text: '这份草稿已删除，请返回订单列表。', error: true };
      render();
      announcement.textContent = saveMessage.text;
      return;
    }
    const record = {
      id: activeOrder?.id ?? crypto.randomUUID(), status, customer: customer.trim(), version, pricing, pricingByVersion,
      createdAt: activeOrder?.createdAt ?? now, updatedAt: now, submittedAt: submitting ? now : undefined,
      configuration: snapshot(configuration), custom: snapshot(custom), quote: quoteSnapshot(quote),
    };
    putOrder(record);
    activeOrder = record;
    if (submitting) {
      statusFilter = 'all';
      listMessage = `订单 ${orderNumber(record)} 已提交，并保存在当前浏览器。`;
      navigateOrder(null, { replace: true });
      return;
    }
    history.replaceState(null, '', orderURL(record.id));
    saveMessage = { text: '草稿已保存到当前浏览器。', error: false };
  } catch {
    saveMessage = { text: '无法保存订单，请检查订单状态或浏览器存储设置。', error: true };
  }
  render();
  announcement.textContent = saveMessage.text;
}

function removeDraft(id) {
  try {
    listMessage = deleteDraft(id) ? '草稿已删除。' : '这份草稿已更新，请在列表中查看。';
  } catch {
    listMessage = '删除失败，请检查浏览器的存储设置后重试。';
  }
  render('order-list-heading');
}

deleteDialog.addEventListener('close', () => {
  if (deleteDialog.returnValue === 'delete') removeDraft(deleteDialog.dataset.order);
});

function controlField(input) {
  const { priceChapter, priceField } = input.dataset;
  const tier = getVersionQuote(version, custom).selections.get(priceChapter) ?? 'basic';
  return getPricingFields(priceChapter, tier, pricing).find(field => field.id === priceField);
}

function setPricingValue(input, value) {
  if (version !== 'custom' || step !== 'options') return;
  const field = controlField(input);
  const normalized = readPricingValue(field, value);
  if (normalized === undefined || normalized === field.value) return;
  const { priceChapter } = input.dataset;
  pricing.chapters[priceChapter] ??= {};
  pricing.chapters[priceChapter][field.id] = normalized;
  if (field.choices) updateQuote();
  else updatePricingResults();
}

function openWordEstimate(id, triggerId) {
  if (version !== 'custom' || activeOrder?.status === 'submitted') return;
  const chapter = quoteCatalog.find(option => option.id === id);
  const selectedTier = getVersionQuote(version, custom).selections.get(id);
  const tier = selectedTier ?? 'basic';
  const { wordConfig } = getChapterPricing(chapter, tier, pricing);
  if (!wordConfig) return;
  const previous = pricing.wordEstimates[id]?.words ?? [];
  const words = Array.from({ length: wordConfig.count }, (_, index) => (
    { term: previous[index]?.term ?? '', difficulty: previous[index]?.difficulty ?? 'standard' }
  ));
  activeWordEstimate = {
    chapter, tier, config: wordConfig, words, triggerId, scrollY: window.scrollY,
    fromReview: step === 'review',
  };
  view.innerHTML = wordEstimateView(activeWordEstimate, money);
  updateWordEstimate();
  document.getElementById('order-word-heading').focus();
  view.querySelector('.order-word-header').scrollIntoView({ block: 'start' });
}

function updateWordEstimate() {
  const { chapter, config, words } = activeWordEstimate;
  const { filled, duplicate, complete, overageFee, difficultyFee, total } = calculateWordEstimate(config, words);
  document.getElementById('order-word-progress').textContent = `${filled} / ${config.count}`;
  document.getElementById('order-word-overage').textContent = money(overageFee);
  document.getElementById('order-word-difficulty').textContent = money(difficultyFee);
  document.getElementById('order-word-total').textContent = money(total);
  document.getElementById('order-word-validation').textContent = duplicate ? '有重复关键词，请修改后再应用。'
    : complete ? '' : `还需填写 ${config.count - filled} 个关键词。`;
  view.querySelector('#order-word-form button[type="submit"]').disabled = !complete;

  const configuration = getVersionQuote(version, custom);
  const projected = document.getElementById('order-word-projected');
  projected.hidden = !complete;
  if (!complete) return;
  if (!configuration.selections.has(chapter.id)) {
    projected.textContent = '选中本章节后，关键词费用才会计入报价。';
    return;
  }
  const preview = {
    ...pricing,
    wordEstimates: { ...pricing.wordEstimates, [chapter.id]: { scope: config.scope, words } },
  };
  const { subtotal, pending } = calculateQuote(configuration, preview);
  projected.textContent = pending ? `回填后小计 ${money(subtotal)} · 另有 ${pending} 项待评估` : `回填后预估总价 ${money(subtotal)}`;
}

function returnFromWordEstimate(apply) {
  const { chapter, config, words, triggerId, scrollY } = activeWordEstimate;
  if (apply && !calculateWordEstimate(config, words).complete) return;
  if (apply) {
    pricing.wordEstimates[chapter.id] = { scope: config.scope, words: words.map(word => ({ ...word, term: word.term.trim() })) };
    saveMessage = null;
  }
  const previousChapter = openChapter;
  if (apply) openChapter = chapter.id;
  activeWordEstimate = null;
  const quote = render();
  const focus = (apply && document.getElementById(`order-word-estimate-field-${chapter.id}`))
    || document.getElementById(triggerId) || document.getElementById(`order-chapter-${chapter.id}`);
  focus?.focus({ preventScroll: true });
  if (previousChapter === openChapter && document.getElementById(triggerId)) window.scrollTo(0, scrollY);
  else focus?.scrollIntoView({ block: 'nearest' });
  if (apply) announceQuote(quote);
}

function insertWordList() {
  const terms = document.getElementById('order-word-bulk').value.split(/\r?\n/).map(term => term.trim()).filter(Boolean);
  const feedback = document.getElementById('order-word-bulk-message');
  if (!terms.length || terms.length > activeWordEstimate.config.count || terms.some(term => term.length > maxKeywordLength)) {
    feedback.textContent = `请输入 1 至 ${activeWordEstimate.config.count} 行，每行最多 ${maxKeywordLength} 个字符。`;
    return;
  }
  terms.forEach((term, index) => {
    activeWordEstimate.words[index].term = term;
    document.getElementById(`order-word-term-${index}`).value = term;
  });
  feedback.textContent = `已填入 ${terms.length} 个关键词。`;
  updateWordEstimate();
}

function openAssessment(id, triggerId) {
  const configuration = getVersionQuote(version, custom);
  const line = calculateQuote(configuration, pricing).additions.find(item => item.assessment?.id === id);
  if (!line) return;
  const { assessment } = line;
  activeAssessment = { ...assessment, triggerId };
  assessmentDialog.querySelector('h2').textContent = assessment.title;
  assessmentDialog.querySelector('.order-assessment-guide').textContent = assessment.instructions;
  assessmentDialog.querySelector('#order-assessment-scope').value = [assessment.title,
    ...assessment.fields.map(({ label, display }) => `${label}：${display}`), assessment.instructions].join('\n');
  assessmentDialog.querySelector('#order-assessment-amount').value = line.price ?? '';
  assessmentDialog.querySelector('[data-action="clear-assessment"]').hidden = line.price === null;
  assessmentDialog.querySelector('.order-assessment-feedback').textContent = '';
  assessmentDialog.showModal();
}

function finishAssessment(amount) {
  const { id, scope, triggerId } = activeAssessment;
  if (amount === null) delete pricing.assessments[id];
  else pricing.assessments[id] = { scope, amount };
  assessmentDialog.close();
  updatePricingResults();
  const nextFocus = document.getElementById(triggerId) ?? document.getElementById('order-quote-heading');
  nextFocus?.focus({ preventScroll: true });
}

assessmentDialog.querySelector('.order-assessment-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!activeAssessment) return;
  finishAssessment(assessmentDialog.querySelector('#order-assessment-amount').valueAsNumber);
});

view.addEventListener('submit', event => {
  if (event.target.id !== 'order-word-form') return;
  event.preventDefault();
  returnFromWordEstimate(true);
});

root.addEventListener('input', ({ target }) => {
  if (target.id === 'order-customer') {
    customer = target.value;
    if (customerInvalid && customer.trim()) setCustomerInvalid(false);
  }
  if (target.matches('input[data-price-field]')) setPricingValue(target, target.value);
  const { wordIndex, wordProperty } = target.dataset;
  if (wordProperty && activeWordEstimate) {
    activeWordEstimate.words[wordIndex][wordProperty] = target.value;
    if (wordProperty === 'difficulty') {
      document.getElementById(`order-word-fee-${wordIndex}`).textContent = money(wordDifficultyFee(activeWordEstimate.config, target.value));
    }
    updateWordEstimate();
  }
});

root.addEventListener('focusout', ({ target }) => {
  if (target.matches('input[data-price-field]')) target.value = controlField(target).value;
});

root.addEventListener('change', event => {
  if (event.target.hasAttribute('data-order-status-filter')) {
    statusFilter = event.target.value;
    render('order-status-filter');
    return;
  }
  if (event.target.matches('select[data-price-field]')) {
    setPricingValue(event.target, event.target.value);
    return;
  }
  const { chapter } = event.target.dataset;
  if (event.target.name === 'order-version') {
    version = event.target.value;
    pricing = pricingByVersion[version] ??= createPricing();
    previewTier = null;
  } else if (chapter && version === 'custom' && step === 'options') {
    if (event.target.checked) custom.selections.set(chapter, 'basic');
    else custom.selections.delete(chapter);
  } else return;
  updateQuote();
});

root.addEventListener('click', async event => {
  const control = event.target.closest('button[data-action], a[data-action]');
  if (!control) return;
  if (control.matches('a')) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
  }
  const { action, value } = control.dataset;
  switch (action) {
    case 'order-list':
      listMessage = '';
      navigateOrder();
      break;
    case 'new-order':
      navigateOrder('new');
      break;
    case 'open-order':
      navigateOrder(value);
      break;
    case 'delete-draft':
      deleteDialog.dataset.order = value;
      deleteDialog.returnValue = '';
      deleteDialog.showModal();
      break;
    case 'step':
      showStep(value);
      break;
    case 'chapter':
      toggleChapter(control, value);
      break;
    case 'tier':
      if (version !== 'custom' || step !== 'options' || custom.selections.get(openChapter) === value) break;
      custom.selections.set(openChapter, value);
      updateQuote();
      break;
    case 'preview-tier':
      showTierPreview(value);
      break;
    case 'change-quantity': {
      if (version !== 'custom' || step !== 'options') break;
      const input = document.getElementById(control.dataset.field);
      const { value: current, min, max } = controlField(input);
      const next = Math.min(max, Math.max(min, current + Number(value)));
      input.value = next;
      setPricingValue(input, next);
      break;
    }
    case 'reset-words':
      if (version !== 'custom' || step !== 'options') break;
      delete pricing.chapters[value].words;
      updateQuote();
      document.getElementById(`order-param-${value}-words`)?.focus({ preventScroll: true });
      break;
    case 'assess':
      openAssessment(value, control.id);
      break;
    case 'word-estimate':
      openWordEstimate(value, control.id);
      break;
    case 'leave-word-estimate':
      returnFromWordEstimate(false);
      break;
    case 'insert-word-list':
      insertWordList();
      break;
    case 'clear-assessment':
      finishAssessment(null);
      break;
    case 'copy-assessment': {
      const scope = assessmentDialog.querySelector('#order-assessment-scope');
      const feedback = assessmentDialog.querySelector('.order-assessment-feedback');
      try {
        await navigator.clipboard.writeText(scope.value);
        feedback.textContent = '评估参数已复制。';
      } catch {
        scope.focus();
        scope.select();
        feedback.textContent = '已选中评估参数，可以手动复制。';
      }
      break;
    }
    case 'example': {
      const chapter = quoteCatalog.find(option => option.id === openChapter);
      const configuration = currentConfiguration();
      const example = reportExample(chapter, displayedTier(configuration.selections.get(openChapter)));
      exampleDialog.querySelector('h2').textContent = example.title;
      const image = exampleDialog.querySelector('img');
      image.src = example.src;
      image.alt = example.title;
      exampleDialog.showModal();
      break;
    }
    case 'save-draft':
      saveOrder('draft');
      break;
    case 'submit-order':
      saveOrder('submitted');
      break;
  }
});

root.addEventListener('sale:route-change', () => {
  closeOrderSelect();
  showOrderRoute();
});
window.addEventListener('storage', event => {
  if (screen === 'list' && !root.hidden && isOrderStorageKey(event.key)) render();
});
importLegacyQuote();
showOrderRoute();
