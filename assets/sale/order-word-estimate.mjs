import { maxKeywordLength, wordDifficulties, wordDifficultyFee } from './quote-pricing.mjs?v=tier-names-1';
import { orderSelect } from './order-select.mjs?v=custom-select-2';

function escapeAttribute(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function wordEstimateView({ chapter, tier, config, words, fromReview }, money) {
  const tierLabel = tier === 'advanced' ? '高阶版' : '基础版';
  const difficultyChoices = wordDifficulties.map(level => [level.id, `${level.label}${level.price ? ` +${money(level.price)}` : ''}`, level.label]);
  return `<section class="order-word-estimate" aria-labelledby="order-word-heading">
    <header class="order-word-header">
      <button type="button" class="order-text-button" data-action="leave-word-estimate">← 返回${fromReview ? '核对报价' : '交付选配'}</button>
      <h2 id="order-word-heading" tabindex="-1">选词估价</h2>
      <p>${chapter.title} · ${tierLabel}${config.targetLabel ? ` · ${config.targetLabel}` : ''}</p>
    </header>
    <form id="order-word-form" class="order-word-layout">
      <div class="order-word-list">
        <div class="order-word-list-intro">
          <h3>优化关键词 <span id="order-word-progress">0 / ${config.count}</span></h3>
          <p>填写 ${config.count} 个不同的关键词，并按当前竞争情况选择难度。</p>
          <details>
            <summary>批量填入关键词</summary>
            <label for="order-word-bulk" class="order-visually-hidden">批量关键词</label>
            <textarea id="order-word-bulk" rows="3" placeholder="每行一个关键词"></textarea>
            <button type="button" class="order-text-button" data-action="insert-word-list">填入关键词</button>
            <span id="order-word-bulk-message" role="status"></span>
          </details>
        </div>
        <p class="order-word-list-head" aria-hidden="true"><span>关键词</span><span>优化难度</span><span>难度及目标费</span></p>
        <ol>${words.map(({ term, difficulty }, index) => `<li>
          <label class="order-visually-hidden" for="order-word-term-${index}">关键词 ${index + 1}</label>
          <input id="order-word-term-${index}" data-word-index="${index}" data-word-property="term" value="${escapeAttribute(term)}" maxlength="${maxKeywordLength}" placeholder="输入关键词" autocomplete="off">
          <label class="order-visually-hidden" id="order-word-level-${index}-label" for="order-word-level-${index}">关键词 ${index + 1} 的难度</label>
          ${orderSelect({ id: `order-word-level-${index}`, choices: difficultyChoices, selected: difficulty, sourceAttributes: `data-word-index="${index}" data-word-property="difficulty"` })}
          <span id="order-word-fee-${index}">${money(wordDifficultyFee(config, difficulty))}</span>
        </li>`).join('')}</ol>
      </div>
      <aside class="order-quote-card order-word-total" aria-labelledby="order-word-total-heading">
        <div class="order-quote-header"><h3 id="order-word-total-heading">关键词估价</h3><span class="order-badge">演示价格</span></div>
        <dl>
          <div><dt>档位包含</dt><dd>${config.allowance} 个词</dd></div>
          <div><dt>超额费用 · ${money(config.unitPrice)}/个</dt><dd id="order-word-overage"></dd></div>
          <div><dt>难度及目标费用</dt><dd id="order-word-difficulty"></dd></div>
        </dl>
        <div class="order-total"><strong>本章关键词费用</strong><b id="order-word-total"></b></div>
        <p id="order-word-projected" class="order-word-projected" hidden></p>
        <p id="order-word-validation" class="order-word-validation" role="status"></p>
        <button type="submit" class="order-button order-primary" disabled>应用估价并返回</button>
      </aside>
    </form>
  </section>`;
}
