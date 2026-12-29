import CONTENT from './site-content.js?v=20261009-toast2';

const $ = (selector, scope = document) => scope.querySelector(selector);
const media = (id) => CONTENT.media[id] || CONTENT.media.hero;
const route = (path) => CONTENT.routeManifest.find((item) => item.path === path);
const offering = (id) => CONTENT.offerings.items.find((item) => item.id === id);
const proof = (id) => CONTENT.proofs.items.find((item) => item.id === id);
const article = (id) => CONTENT.knowledge.items.find((item) => item.id === id);
const about = (id) => CONTENT.about.pages.find((item) => item.id === id);
const solution = (id) => CONTENT.solutions.items.find((item) => item.id === id);

let toastTimer;
function showToast(message) {
  let toast = document.querySelector('.site-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'site-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 4500);
}

async function copyConsultation(text) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    helper.remove();
    return copied;
  }
}

const icons = {
  route: '<svg viewBox="0 0 24 24"><path d="M4 18c3-8 13-4 16-12"/><path d="m15 6 5 0 0 5"/><circle cx="5" cy="18" r="2"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 2.6 7.6 7 10 4.4-2.4 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-5"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 4.2 6.2 4.2 9S15 17.8 12 21M12 3C9 6.2 7.8 9.2 7.8 12S9 17.8 12 21"/></svg>',
  file: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="m4 7 8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 2c1.2 2.6 2.9 4.3 5.5 5.5L16 13l5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>'
};

const logo = '<img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true">';

function normalizePath(value = (window.__offline ? location.hash.slice(1) || '/' : location.pathname)) {
  const cleaned = value.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  return cleaned || '/';
}

function brandMarkup() {
  return `${logo}<span class="brand-copy"><span class="brand-name">${CONTENT.brand.name}</span><span class="brand-en">${CONTENT.brand.en}</span></span>`;
}

function header(currentPath) {
  const desktop = CONTENT.navigation.map((item) => {
    const section = item.path.split('/').filter(Boolean)[0];
    const active = item.path === '/' ? currentPath === '/' : currentPath.startsWith(`/${section}`) || item.groups?.some((group) => currentPath.startsWith(group.path));
    if (!item.groups) return `<li class="nav-item ${active ? 'active' : ''}"><a class="nav-link" href="${item.path}">${item.title}</a></li>`;
    const groups = item.groups.map((group) => `<div class="mega-group"><a class="mega-parent" href="${group.path}">${group.title}<span>进入栏目 →</span></a><div class="mega-children">${group.children.map((child) => `<a href="${child.path}">${child.title}</a>`).join('')}</div></div>`).join('');
    return `<li class="nav-item ${active ? 'active' : ''}"><a class="nav-trigger" href="${item.path}">${item.title}<i class="chevron"></i></a><div class="mega-menu"><div class="mega-grid">${groups}</div></div></li>`;
  }).join('');

  const mobile = CONTENT.navigation.map((item, index) => `<li class="mobile-item"><div class="mobile-row"><a href="${item.path}">${item.title}</a>${item.groups ? `<button class="mobile-expand" data-mobile-expand="${index}" aria-label="展开${item.title}" aria-expanded="false">＋</button>` : ''}</div>${item.groups ? `<ul class="mobile-sub" data-mobile-sub="${index}">${item.groups.map((group) => `<li><strong><a href="${group.path}">${group.title}</a></strong>${group.children.map((child) => `<a href="${child.path}">${child.title}</a>`).join('')}</li>`).join('')}</ul>` : ''}</li>`).join('');

  return `<header class="site-header"><div class="container header-inner"><a class="brand" href="/" aria-label="${CONTENT.brand.logoAriaLabel}">${brandMarkup()}</a><nav class="desktop-nav" aria-label="主导航"><ul class="nav-list">${desktop}</ul></nav><a class="btn btn-light header-cta" href="${CONTENT.global.headerCta.path}">${CONTENT.global.headerCta.label}</a><button class="menu-toggle" aria-label="打开菜单" aria-expanded="false"><span></span></button></div></header><nav class="mobile-panel" aria-label="移动端导航"><ul>${mobile}</ul><a class="btn btn-primary mobile-cta" href="${CONTENT.global.mobileCta.path}">${CONTENT.global.mobileCta.label}</a></nav>`;
}

function footer() {
  const quickLinks = CONTENT.navigation.slice(1, 5).map((item) => `<a href="${item.path}">${item.title}</a>`).join('') + `<a href="${CONTENT.global.headerCta.path}">${CONTENT.global.headerCta.label}</a>`;
  const featured = CONTENT.offerings.items.slice(0, 5).map((item) => `<a href="${item.path}">${item.title}</a>`).join('');
  const info = CONTENT.global.footer;
  return `<footer class="site-footer"><div class="container footer-grid"><div><div class="brand footer-brand">${brandMarkup()}</div><p>${CONTENT.brand.slogan}。${info.description}</p></div><div><h4>${info.quickLinksTitle}</h4><div class="footer-links">${quickLinks}</div></div><div><h4>${info.contactTitle}</h4><div class="footer-links"><a href="/contact">整理培训需求</a><span>请通过已确认的沟通渠道发送咨询内容</span></div></div><div><h4>${info.featuredTitle}</h4><div class="footer-links">${featured}</div></div></div><div class="container footer-bottom"><span>${info.copyright}</span><span class="footer-legal"><a href="/privacy">${info.privacyLabel}</a><a href="/terms">${info.termsLabel}</a></span></div></footer>`;
}

function crumbs(items) {
  return `<div class="breadcrumb"><a href="/">首页</a>${items.map((item, index) => `<span>/</span>${index === items.length - 1 ? `<span>${item.title}</span>` : `<a href="${item.path}">${item.title}</a>`}`).join('')}</div>`;
}

function pageHero(title, summary, mediaId, items = []) {
  const image = media(mediaId);
  return `<section class="page-hero"><img src="${image.src}" alt="${image.alt}"><div class="container page-hero-inner">${crumbs(items)}<h1>${title}</h1><p>${summary}</p></div></section>`;
}

function heading(kicker, title, summary, left = false) {
  return `<div class="section-heading ${left ? 'left' : ''} reveal"><p class="eyebrow">${kicker}</p><h2>${title}</h2>${summary ? `<p>${summary}</p>` : ''}</div>`;
}

function cardItems(items) {
  return `<div class="service-grid">${items.map((item) => {
    const image = media(item.mediaId);
    return `<article class="media-card reveal"><a href="${item.path}"><div class="media-card-media"><img src="${image.src}" alt="${image.alt}"><span class="media-card-label">${item.label || item.category || CONTENT.global.defaultCardLabel}</span></div><div class="media-card-body"><h3>${item.title}</h3><p>${item.cardSummary || item.summary}</p><span class="text-link">${CONTENT.global.cardLinkLabel}</span></div></a></article>`;
  }).join('')}</div>`;
}

function stats() {
  return `<section class="stats-band"><div class="container stats-grid">${CONTENT.global.stats.map((item) => `<div class="stat"><strong>${item.value}</strong><span>${item.label}</span></div>`).join('')}</div></section>`;
}

function cta(data = CONTENT.global.defaultCta) {
  return `<section class="quote-strip"><div class="container quote-strip-inner"><div><h2>${data.title}</h2><p>${data.summary}</p></div><a class="btn btn-light" href="${data.buttonPath}">${data.buttonLabel}</a></div></section>`;
}

function processGrid(items) {
  return `<div class="process-grid">${items.map((item, index) => `<div class="process-step reveal"><div class="process-number">${String(index + 1).padStart(2, '0')}</div><h3>${item.title}</h3><p>${item.summary}</p></div>`).join('')}</div>`;
}

function homePage() {
  const home = CONTENT.home;
  const heroSlides = home.hero.slides.map((id, index) => {
    const image = media(id);
    return `<div class="hero-slide ${index === 0 ? 'active' : ''}"><img src="${image.src}" alt="${image.alt}"></div>`;
  }).join('');
  return `<main id="main-content"><section class="home-hero">${heroSlides}<div class="container hero-content"><div class="hero-copy"><p class="hero-overline">${home.hero.overline}</p><h1>${home.hero.titleLines.join('<br>')}</h1><p>${home.hero.summary}</p><div class="hero-actions"><a class="btn btn-light" href="${home.hero.primaryCta.path}">${home.hero.primaryCta.label}</a><a class="btn btn-outline" href="${home.hero.secondaryCta.path}">${home.hero.secondaryCta.label}</a></div></div></div><button class="hero-control prev" aria-label="上一张">‹</button><button class="hero-control next" aria-label="下一张">›</button><div class="hero-dots">${home.hero.slides.map((_, index) => `<button class="hero-dot ${index === 0 ? 'active' : ''}" aria-label="第${index + 1}张"></button>`).join('')}</div></section><section class="section soft"><div class="container">${heading(home.method.kicker, home.method.title, home.method.summary)}<div class="feature-grid">${home.method.items.map((item) => `<article class="feature-card reveal"><div class="icon-circle">${icons[item.icon]}</div><h3>${item.title}</h3><p>${item.summary}</p></article>`).join('')}</div></div></section><section class="section"><div class="container">${heading(home.offeringsSection.kicker, home.offeringsSection.title, home.offeringsSection.summary)}${cardItems(CONTENT.offerings.items)}</div></section><section class="section"><div class="container split"><div class="split-media reveal"><img src="${media(home.intro.mediaId).src}" alt="${media(home.intro.mediaId).alt}"></div><div class="split-copy reveal"><p class="eyebrow">${home.intro.kicker}</p><h2>${home.intro.titleLines.join('<br>')}</h2><p>${home.intro.summary}</p><ul class="check-list">${home.intro.points.map((point) => `<li>${point}</li>`).join('')}</ul><a class="btn btn-primary" href="${home.intro.cta.path}">${home.intro.cta.label}</a></div></div></section><section class="section soft"><div class="container">${heading(home.proofsSection.kicker, home.proofsSection.title, home.proofsSection.summary)}${cardItems(CONTENT.proofs.items.slice(0, home.proofsSection.itemCount))}<div style="text-align:center;margin-top:42px"><a class="btn btn-primary" href="${home.proofsSection.cta.path}">${home.proofsSection.cta.label}</a></div></div></section>${cta()}</main>`;
}

function offeringLanding() {
  const page = CONTENT.offerings.landing;
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: page.title }])}<section class="section"><div class="container">${heading(page.sectionKicker, page.sectionTitle, page.sectionSummary)}${cardItems(CONTENT.offerings.items)}</div></section>${cta()}</main>`;
}

function offeringGroupPage(id) {
  const group = CONTENT.offerings.groups.find((item) => item.id === id);
  const shared = CONTENT.offerings.groupSection;
  const items = group.offeringIds.map(offering);
  return `<main id="main-content">${pageHero(group.title, group.summary, group.mediaId, [{ title: CONTENT.offerings.landing.title, path: '/products' }, { title: group.title }])}<section class="section"><div class="container">${heading(shared.kicker, group.title, shared.summary)}${cardItems(items)}</div></section><section class="section soft"><div class="container">${heading(shared.processKicker, shared.processTitle, shared.processSummary)}${processGrid(shared.process)}</div></section>${cta()}</main>`;
}

function offeringDetailPage(id) {
  const item = offering(id);
  const shared = CONTENT.offerings.detailShared;
  return `<main id="main-content">${pageHero(item.title, item.summary, item.mediaId, [{ title: CONTENT.offerings.landing.title, path: '/products' }, { title: item.title }])}<section class="section"><div class="container detail-layout"><article class="detail-copy reveal"><h2>${shared.descriptionTitle}</h2><p>${item.summary} ${shared.descriptionSuffix}</p><h2>${shared.approachTitle}</h2><ul>${item.points.map((point) => `<li>${point}</li>`).join('')}</ul><h2>${shared.preparationTitle}</h2><p>${shared.preparationText}</p><h2>${shared.boundaryTitle}</h2><p>${shared.boundaryText}</p></article><aside class="detail-aside reveal"><h3>${shared.factsTitle}</h3><dl class="facts">${item.facts.map((fact) => `<div class="fact"><dt>${fact.label}</dt><dd>${fact.value}</dd></div>`).join('')}</dl><a class="btn btn-primary" href="/contact" style="width:100%">${shared.detailCtaLabel}</a></aside></div></section><section class="section soft"><div class="container">${heading(shared.processKicker, shared.processTitle, shared.processSummary)}${processGrid(shared.process)}</div></section>${cta(shared.finalCta)}</main>`;
}

function solutionLandingPage() {
  const page = CONTENT.solutions.landing;
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: page.title }])}<section class="section"><div class="container">${heading(page.sectionKicker, page.sectionTitle, page.sectionSummary)}${cardItems(CONTENT.solutions.items)}</div></section><section class="section soft"><div class="container split"><div class="split-copy reveal"><p class="eyebrow">${page.questionKicker}</p><h2>${page.questionTitle}</h2><p>${page.questionSummary}</p><ul class="check-list">${page.questionPoints.map((point) => `<li>${point}</li>`).join('')}</ul></div><div class="split-media reveal"><img src="${media(page.questionMediaId).src}" alt="${media(page.questionMediaId).alt}"></div></div></section>${cta()}</main>`;
}

function solutionDetailPage(id) {
  const item = solution(id);
  const shared = CONTENT.solutions.detailShared;
  const related = item.relatedType === 'offering' ? item.relatedIds.map(offering) : item.relatedIds.map(proof);
  return `<main id="main-content">${pageHero(item.title, item.summary, item.mediaId, [{ title: CONTENT.solutions.landing.title, path: '/solutions' }, { title: item.title }])}<section class="section"><div class="container split"><div class="split-copy reveal"><p class="eyebrow">${shared.kicker}</p><h2>${shared.title}</h2><p>${item.summary} ${shared.bodySuffix}</p><ul class="check-list">${item.points.map((point) => `<li>${point}</li>`).join('')}</ul></div><div class="split-media reveal"><img src="${media(item.mediaId).src}" alt="${media(item.mediaId).alt}"></div></div></section><section class="section soft"><div class="container">${heading(shared.relatedKicker, shared.relatedTitle, shared.relatedSummary)}${cardItems(related)}</div></section>${cta()}</main>`;
}

function proofLandingPage(industryOnly = false) {
  const page = CONTENT.proofs.landing;
  const items = industryOnly ? CONTENT.proofs.items.slice(3) : CONTENT.proofs.items;
  const title = industryOnly ? page.industryTitle : page.title;
  return `<main id="main-content">${pageHero(title, page.summary, industryOnly ? page.industryMediaId : page.mediaId, [{ title: page.title, path: '/gallery' }, ...(industryOnly ? [{ title: page.industryTitle }] : [])])}<section class="section"><div class="container"><div class="category-tabs"><a class="${industryOnly ? '' : 'active'}" href="/gallery">${page.allLabel}</a><a class="${industryOnly ? 'active' : ''}" href="/gallery/industry">${page.industryLabel}</a>${CONTENT.proofs.items.map((item) => `<a href="${item.path}">${item.category}</a>`).join('')}</div>${cardItems(items)}</div></section>${cta()}</main>`;
}

function proofDetailPage(id) {
  const item = proof(id);
  const shared = CONTENT.proofs.detailShared;
  const related = CONTENT.proofs.items.filter((entry) => entry.id !== id).slice(0, 3);
  return `<main id="main-content">${pageHero(item.title, item.summary, item.mediaId, [{ title: CONTENT.proofs.landing.title, path: '/gallery' }, { title: item.category, path: '/gallery/industry' }, { title: item.title }])}<section class="section"><div class="container detail-layout"><article class="detail-copy reveal"><div class="article-meta"><span>${item.category}</span><span>${shared.recordLabel}</span><span>${shared.sourceStatus}</span></div><p class="article-lead">${item.metric}</p><h2>${shared.contextTitle}</h2><p>${item.detail}</p><h2>${shared.actionsTitle}</h2><ul>${item.actions.map((action) => `<li>${action}</li>`).join('')}</ul><h2>${shared.noteTitle}</h2><p>${shared.noteText}</p></article><aside class="detail-aside reveal"><h3>${shared.asideTitle}</h3><dl class="facts"><div class="fact"><dt>${shared.industryLabel}</dt><dd>${item.category}</dd></div><div class="fact"><dt>${shared.typeLabel}</dt><dd>${shared.typeValue}</dd></div><div class="fact"><dt>${shared.resultLabel}</dt><dd>${item.metric}</dd></div><div class="fact"><dt>${shared.statusLabel}</dt><dd>${shared.statusValue}</dd></div></dl><a class="btn btn-primary" href="/contact" style="width:100%">${shared.ctaLabel}</a></aside></div></section><section class="section soft"><div class="container">${heading(shared.relatedKicker, shared.relatedTitle, shared.relatedSummary)}${cardItems(related)}</div></section>${cta()}</main>`;
}

function knowledgeListPage(categoryId = null) {
  const page = CONTENT.knowledge.landing;
  const category = categoryId ? CONTENT.knowledge.categories.find((item) => item.id === categoryId) : null;
  const items = category ? CONTENT.knowledge.items.filter((item) => item.categoryId === categoryId) : CONTENT.knowledge.items;
  const title = category?.title || page.title;
  const mediaId = category?.mediaId || page.mediaId;
  return `<main id="main-content">${pageHero(title, page.summary, mediaId, [{ title: page.title, path: '/news' }, ...(category ? [{ title: category.title }] : [])])}<section class="section"><div class="container"><div class="category-tabs"><a class="${category ? '' : 'active'}" href="/news">${page.allLabel}</a>${CONTENT.knowledge.categories.map((entry) => `<a class="${entry.id === categoryId ? 'active' : ''}" href="${entry.path}">${entry.title}</a>`).join('')}</div>${cardItems(items)}</div></section>${cta(CONTENT.knowledge.categoryCta)}</main>`;
}

function knowledgeDetailPage(id) {
  const item = article(id);
  const shared = CONTENT.knowledge.detailShared;
  const category = CONTENT.knowledge.categories.find((entry) => entry.id === item.categoryId);
  const related = CONTENT.knowledge.items.filter((entry) => entry.id !== id).slice(0, 3);
  return `<main id="main-content">${pageHero(item.title, item.summary, item.mediaId, [{ title: CONTENT.knowledge.landing.title, path: '/news' }, { title: item.category, path: category.path }, { title: item.title }])}<section class="section"><div class="container detail-layout"><article class="detail-copy reveal"><div class="article-meta"><span>${item.category}</span><span>${item.date}</span><span>${shared.author}</span></div><p class="article-lead">${item.lead}</p>${item.sections.map((section) => `<h2>${section.title}</h2><p>${section.body}</p>`).join('')}<h2>${shared.usageTitle}</h2><p>${shared.usageText}</p></article><aside class="detail-aside reveal"><h3>${shared.asideTitle}</h3><dl class="facts"><div class="fact"><dt>${shared.categoryLabel}</dt><dd>${item.category}</dd></div><div class="fact"><dt>${shared.dateLabel}</dt><dd>${item.date}</dd></div><div class="fact"><dt>${shared.readingTimeLabel}</dt><dd>${shared.readingTime}</dd></div><div class="fact"><dt>${shared.sourceStatusLabel}</dt><dd>${shared.sourceStatusValue}</dd></div></dl><a class="btn btn-primary" href="/contact" style="width:100%">${shared.ctaLabel}</a></aside></div></section><section class="section soft"><div class="container">${heading(shared.relatedKicker, shared.relatedTitle, shared.relatedSummary)}${cardItems(related)}</div></section></main>`;
}

function aboutPage(id) {
  const page = about(id);
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: CONTENT.navigation.at(-1).title, path: '/about/company' }, { title: page.title }])}<section class="section"><div class="container split"><div class="split-copy reveal"><p class="eyebrow">${page.kicker}</p><h2>${page.title}</h2><p>${page.body}</p><ul class="check-list">${page.points.map((point) => `<li>${point}</li>`).join('')}</ul><a class="btn btn-primary" href="${page.cta.path}">${page.cta.label}</a></div><div class="split-media reveal"><img src="${media(page.mediaId).src}" alt="${media(page.mediaId).alt}"></div></div></section>${cta()}</main>`;
}

function historyPage() {
  const page = CONTENT.about.history;
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: CONTENT.navigation.at(-1).title, path: '/about/company' }, { title: page.title }])}<section class="section"><div class="container">${heading(page.kicker, page.sectionTitle, page.sectionSummary)}<div class="timeline">${page.items.map((item) => `<div class="timeline-item reveal"><div class="timeline-year">${item.year}</div><div class="timeline-body"><h3>${item.title}</h3><p>${item.summary}</p></div></div>`).join('')}</div></div></section>${cta()}</main>`;
}

function methodPage() {
  const page = CONTENT.about.method;
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: CONTENT.navigation.at(-1).title, path: '/about/company' }, { title: page.title }])}<section class="section soft"><div class="container">${heading(page.kicker, page.sectionTitle, page.sectionSummary)}<div class="service-grid">${page.items.map((item) => `<article class="feature-card reveal"><div class="icon-circle">${icons[item.icon]}</div><h3>${item.title}</h3><p>${item.summary}</p></article>`).join('')}</div></div></section>${cta()}</main>`;
}

function formField(field) {
  const required = field.required ? ' required' : '';
  const mark = field.required ? ' *' : '';
  const placeholder = field.placeholder ? ` placeholder="${field.placeholder}"` : '';
  const autocomplete = field.autocomplete ? ` autocomplete="${field.autocomplete}"` : '';
  if (field.type === 'textarea') return `<div class="form-field ${field.full ? 'full' : ''}"><label for="${field.name}">${field.label}${mark}</label><textarea id="${field.name}" name="${field.name}"${required}${placeholder}></textarea></div>`;
  if (field.type === 'select') return `<div class="form-field ${field.full ? 'full' : ''}"><label for="${field.name}">${field.label}${mark}</label><select id="${field.name}" name="${field.name}"${required}><option value="">${field.placeholder}</option>${CONTENT.offerings.items.map((item) => `<option>${item.title}</option>`).join('')}</select></div>`;
  return `<div class="form-field ${field.full ? 'full' : ''}"><label for="${field.name}">${field.label}${mark}</label><input id="${field.name}" name="${field.name}" type="${field.type}"${required}${placeholder}${autocomplete}></div>`;
}

function contactPage() {
  const page = CONTENT.contactPage;
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: page.title }])}<section class="section soft"><div class="container contact-grid"><div class="reveal">${heading(page.kicker, page.sectionTitle, page.sectionSummary, true)}<div class="contact-list"><div class="contact-item"><div class="icon-circle">${icons.file}</div><div><h3>说明工作任务</h3><p>写清参与岗位、团队人数和希望改善的具体工作。</p></div></div><div class="contact-item"><div class="icon-circle">${icons.clock}</div><div><h3>确认时间安排</h3><p>补充预计启动时间、课程形式和可投入的练习时间。</p></div></div><div class="contact-item"><div class="icon-circle">${icons.shield}</div><div><h3>保护内部资料</h3><p>初次沟通只提供必要信息，敏感材料应先脱敏。</p></div></div></div></div><form class="contact-form reveal" data-contact-form>${page.formFields.map(formField).join('')}<p class="form-note">${page.privacyNote}</p><button class="btn btn-primary" type="submit">${page.submitLabel}</button></form></div></section></main>`;
}

function legalPage(id) {
  const page = CONTENT.legal[id];
  return `<main id="main-content">${pageHero(page.title, page.summary, page.mediaId, [{ title: page.title }])}<section class="section"><div class="container detail-layout"><article class="detail-copy reveal">${page.sections.map((section) => `<h2>${section.title}</h2><p>${section.body}</p>`).join('')}</article><aside class="detail-aside reveal"><h3>${CONTENT.legal.asideTitle}</h3><dl class="facts">${page.meta.map((item) => `<div class="fact"><dt>${item.label}</dt><dd>${item.value}</dd></div>`).join('')}</dl><a class="btn btn-primary" href="/contact" style="width:100%">${CONTENT.legal.ctaLabel}</a></aside></div></section></main>`;
}

function notFoundPage() {
  return `<main id="main-content">${pageHero('页面地址需要确认', '当前地址没有对应页面，请返回首页或使用主导航。', 'hero', [{ title: '页面提示' }])}<section class="section"><div class="container empty-safe"><h2>未匹配到该地址</h2><p>已登记的二级和三级菜单页面均可正常访问。</p><a class="btn btn-primary" href="/">返回首页</a></div></section></main>`;
}

function renderPage(entry) {
  if (!entry) return notFoundPage();
  const renderers = {
    home: () => homePage(),
    solutionLanding: () => solutionLandingPage(),
    solutionDetail: () => solutionDetailPage(entry.id),
    offeringLanding: () => offeringLanding(),
    offeringGroup: () => offeringGroupPage(entry.id),
    offeringDetail: () => offeringDetailPage(entry.id),
    proofLanding: () => proofLandingPage(entry.id === 'industry'),
    proofDetail: () => proofDetailPage(entry.id),
    knowledgeLanding: () => knowledgeListPage(),
    knowledgeCategory: () => knowledgeListPage(entry.id),
    knowledgeDetail: () => knowledgeDetailPage(entry.id),
    about: () => aboutPage(entry.id),
    history: () => historyPage(),
    method: () => methodPage(),
    contact: () => contactPage(),
    legal: () => legalPage(entry.id)
  };
  return renderers[entry.type]?.() || notFoundPage();
}

function bindInteractions() {
  document.querySelectorAll('a[href^="/"]').forEach((link) => link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const next = normalizePath(link.getAttribute('href'));
    if (!route(next)) return;
    event.preventDefault();
    if (next === normalizePath()) {
      scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    history.pushState({}, '', window.__offline ? `#${next}` : next);
    document.body.classList.remove('menu-open');
    render();
    scrollTo(0, 0);
  }));

  const toggle = $('.menu-toggle');
  const panel = $('.mobile-panel');
  toggle?.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    document.body.classList.toggle('menu-open', open);
  });

  document.querySelectorAll('[data-mobile-expand]').forEach((button) => button.addEventListener('click', () => {
    const sub = document.querySelector(`[data-mobile-sub="${button.dataset.mobileExpand}"]`);
    const open = sub.classList.toggle('open');
    button.textContent = open ? '−' : '＋';
    button.setAttribute('aria-expanded', String(open));
  }));

  const slides = [...document.querySelectorAll('.hero-slide')];
  const dots = [...document.querySelectorAll('.hero-dot')];
  if (slides.length) {
    let index = 0;
    const show = (next) => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, itemIndex) => slide.classList.toggle('active', itemIndex === index));
      dots.forEach((dot, itemIndex) => dot.classList.toggle('active', itemIndex === index));
    };
    $('.hero-control.next')?.addEventListener('click', () => show(index + 1));
    $('.hero-control.prev')?.addEventListener('click', () => show(index - 1));
    dots.forEach((dot, itemIndex) => dot.addEventListener('click', () => show(itemIndex)));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => show(index + 1), 6500);
  }

  const form = $('[data-contact-form]');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = [...new FormData(form).entries()].filter(([, value]) => String(value).trim());
    const labels = Object.fromEntries(CONTENT.contactPage.formFields.map((field) => [field.name, field.label]));
    const consultation = fields.map(([name, value]) => `${labels[name] || name}：${value}`).join('\n');
    const copied = await copyConsultation(consultation);
    showToast(copied
      ? '咨询内容已复制，网页未发送。请通过已确认的渠道发送。'
      : '网页未发送，复制失败。请检查剪贴板权限后重试。');
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
  }
}

function updateMeta(title) {
  document.documentElement.lang = CONTENT.meta.lang;
  document.title = `${title || CONTENT.meta.siteName}｜${CONTENT.brand.name}`;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CONTENT.meta.themeColor);
  document.querySelector('meta[name="description"]')?.setAttribute('content', CONTENT.meta.defaultDescription);
}

function render() {
  const currentPath = normalizePath();
  const entry = route(currentPath);
  $('#app').innerHTML = header(currentPath) + renderPage(entry) + footer();
  updateMeta($('h1')?.textContent);
  window.__syncGeo?.(currentPath);
  bindInteractions();
}

addEventListener('popstate', render);
if (window.__offline) addEventListener('hashchange', render);
render();
