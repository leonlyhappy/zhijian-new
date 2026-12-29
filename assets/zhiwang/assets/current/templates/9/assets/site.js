import { SITE_CONTENT as C, ROUTES } from './site-content.js';

const app = document.querySelector('#app');
const arrow = '<span aria-hidden="true">↗</span>';
const number = index => String(index + 1).padStart(2, '0');
const lines = values => values.join('<br>');
const image = key => C.images[key];
const offeringById = id => C.offerings.find(item => item.id === id);
const profileById = id => C.profiles.find(item => item.id === id);
const articleById = id => C.articles.find(item => item.id === id);
const categoryById = id => C.articleCategories.find(item => item.id === id);

function setDocumentMeta(seo) {
  const finalSeo = { ...C.settings.defaultSeo, ...(seo || {}) };
  document.documentElement.lang = C.settings.language;
  document.title = finalSeo.title;
  const setMeta = (name, value, property = false) => {
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    let tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(property ? 'property' : 'name', name);
      document.head.append(tag);
    }
    tag.setAttribute('content', value || '');
  };
  setMeta('description', finalSeo.description);
  setMeta('keywords', (finalSeo.keywords || C.settings.defaultSeo.keywords).join(','));
  setMeta('theme-color', C.settings.themeColor);
  setMeta('og:title', finalSeo.title, true);
  setMeta('og:description', finalSeo.description, true);
  setMeta('og:image', finalSeo.shareImage || C.settings.defaultSeo.shareImage, true);
  setMeta('og:type', 'website', true);
  setMeta('og:url', `${C.settings.siteUrl}${window.templateRoute.pathname}`, true);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = `${C.settings.siteUrl}${window.templateRoute.pathname}`;
}

function button(config, kind = 'dark') {
  return `<a class="button button-${kind}" href="${config.href}">${config.label} ${arrow}</a>`;
}

function navBranch(item) {
  const children = item.children || [];
  if (!children.length) return `<a class="nav-direct" href="${item.href}">${item.label}</a>`;
  return `<div class="nav-branch">
    <a class="nav-parent" href="${item.href}">${item.label}<span aria-hidden="true">⌄</span></a>
    <div class="nav-panel" aria-label="${item.label}${C.navigation.submenuSuffix}">
      <div class="nav-panel-intro"><small>${C.brand.englishName}</small><strong>${item.label}</strong><p>${item.intro}</p></div>
      <div class="nav-panel-links">${children.map((child, index) => `<a href="${child.href}"><em>${number(index)}</em><span>${child.label}</span>${arrow}</a>`).join('')}</div>
    </div>
  </div>`;
}

function header(path) {
  return `<header class="site-header ${path === '/' ? 'is-overlay' : ''}">
    <a class="brand" href="/" aria-label="${C.navigation.brandHomeLabel}"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span class="brand-copy"><span>${C.brand.shortName}</span><small>${C.brand.englishLogoLines.join('<br>')}</small></span></a>
    <nav class="desktop-nav" aria-label="${C.navigation.desktopAriaLabel}">${C.navigation.items.map(navBranch).join('')}</nav>
    <a class="header-cta" href="${C.navigation.headerCta.href}">${C.navigation.headerCta.label}</a>
    <button class="menu-toggle" type="button" aria-label="${C.navigation.openMenuLabel}" aria-expanded="false"><i></i><i></i></button>
    <div class="mobile-drawer">
      <div class="mobile-drawer-head"><span>${C.brand.englishName}</span><button type="button" class="drawer-close" aria-label="${C.navigation.closeMenuLabel}">×</button></div>
      <nav aria-label="${C.navigation.mobileAriaLabel}">${C.navigation.items.map(item => `<details><summary>${item.label}<span>＋</span></summary><div>${item.href !== '/' ? `<a href="${item.href}">${C.navigation.overviewLabel}</a>` : ''}${(item.children || []).map(child => `<a href="${child.href}">${child.label}</a>`).join('')}</div></details>`).join('')}</nav>
      ${button(C.navigation.mobileCta, 'gold')}
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="footer-top shell">
      <div class="footer-brand"><div class="seal">${C.brand.shortName.split('').join('<br>')}</div><div><h2>${C.brand.fullName}</h2><p>${C.brand.tagline}</p></div></div>
      <div class="footer-links"><h3>${C.footer.serviceTitle}</h3>${C.footer.serviceLinks.map(link => `<a href="${link.href}">${link.label}</a>`).join('')}</div>
      <div class="footer-links"><h3>${C.footer.contactTitle}</h3><span>${C.brand.phoneDisplay}</span>${C.brand.email ? `<a href="mailto:${C.brand.email}">${C.brand.email}</a>` : ''}<p>${C.brand.addressFull}</p></div>
      <div class="footer-hours"><h3>${C.footer.hoursTitle}</h3>${C.brand.businessHours.map(row => `<p><span>${row.label}</span> ${row.value}</p>`).join('')}<p class="demo-note">${C.footer.demoNote}</p></div>
    </div>
    <div class="footer-bottom shell"><span>${C.brand.copyright}</span><span>${C.brand.legalLinksText}</span></div>
  </footer>`;
}

function pageHero(config) {
  const media = image(config.imageKey);
  return `<section class="page-hero">
    <img src="${media.src}" alt="${media.alt}" style="object-position:${config.position || media.position}">
    <div class="page-hero-shade"></div>
    <div class="shell page-hero-content reveal"><p class="eyebrow light">${config.eyebrow}</p><h1>${lines(config.titleLines || [config.title])}</h1><p>${config.summary}</p></div>
  </section>`;
}

function sectionHead(config, action = '') {
  return `<div class="section-head reveal"><div><p class="eyebrow">${config.eyebrow}</p><h2>${config.title}</h2></div>${config.summary ? `<p>${config.summary}</p>` : ''}${action}</div>`;
}

function closingCta(config) {
  return `<section class="closing-cta"><div class="shell reveal"><p class="eyebrow light">${config.eyebrow || C.common.closingCtaEyebrow}</p><h2>${config.title}</h2><p>${config.summary}</p>${button({ label: config.label || C.common.defaultClosingCtaLabel, href: config.href || C.common.defaultClosingCtaHref }, 'gold')}</div></section>`;
}

function offeringCard(offering) {
  const media = image(offering.imageKey);
  return `<article class="course-card reveal" data-category="${offering.category}"><a class="course-card-media" href="/courses/${offering.slug}"><img src="${media.src}" alt="${media.alt}"><span>${offering.category}</span></a><div class="course-card-body"><small>${offering.englishTitle}</small><h3><a href="/courses/${offering.slug}">${offering.title}</a></h3><p>${offering.summary}</p><dl>${offering.meta.map(row => `<div><dt>${row.label}</dt><dd>${row.value}</dd></div>`).join('')}</dl><div class="card-foot"><strong>${offering.price}</strong><a href="/courses/${offering.slug}">${C.ui.viewOffering} ${arrow}</a></div></div></article>`;
}

function homePage() {
  const p = C.pages.home;
  const heroMedia = image(p.hero.imageKey);
  const introPrimary = image(p.intro.primaryImageKey);
  const introSecondary = image(p.intro.secondaryImageKey);
  const profileMedia = image(p.profileFeature.imageKey);
  return `<main id="main-content">
    <section class="home-hero">
      <img src="${heroMedia.src}" alt="${heroMedia.alt}"><div class="hero-shade"></div><div class="hero-grain"></div>
      <div class="home-hero-copy shell"><p class="eyebrow light hero-enter d1">${p.hero.eyebrow}</p><h1 class="hero-enter d2">${lines(p.hero.titleLines)}</h1><p class="hero-enter d3">${p.hero.summary}</p><div class="hero-actions hero-enter d4">${button(p.hero.primaryCta, 'gold')}${button(p.hero.secondaryCta, 'line')}</div></div>
      <a class="scroll-cue" href="#philosophy"><span>${C.ui.scrollCue}</span><i></i></a>
    </section>
    <section class="philosophy shell section-space" id="philosophy">
      <div class="philosophy-copy reveal"><p class="eyebrow">${p.intro.eyebrow}</p><h2>${lines(p.intro.titleLines)}</h2><p class="lead">${p.intro.body}</p>${button(p.intro.cta, 'text')}</div>
      <figure class="portrait-media reveal"><img src="${introPrimary.src}" alt="${introPrimary.alt}"><figcaption><span>01</span> ${p.intro.primaryCaption}</figcaption></figure>
      <figure class="small-media reveal"><img src="${introSecondary.src}" alt="${introSecondary.alt}"><figcaption>${p.intro.secondaryCaption}</figcaption></figure>
    </section>
    <section class="method-band"><div class="shell method-grid"><div class="method-title reveal"><p class="eyebrow light">${p.method.eyebrow}</p><h2>${lines(p.method.titleLines)}</h2></div><div class="method-list">${p.method.items.map((item, index) => `<article class="method-row reveal"><span>${number(index)}</span><h3>${item.title}</h3><p>${item.body}</p></article>`).join('')}</div></div></section>
    <section class="section-space shell">${sectionHead(p.featuredOfferings, button(p.featuredOfferings.cta, 'text'))}<div class="course-feature-grid">${p.featuredOfferings.ids.map(offeringById).filter(Boolean).map(offeringCard).join('')}</div></section>
    <section class="teacher-stage"><div class="teacher-stage-media"><img src="${profileMedia.src}" alt="${profileMedia.alt}"></div><div class="teacher-stage-copy reveal"><p class="eyebrow light">${p.profileFeature.eyebrow}</p><h2>${lines(p.profileFeature.titleLines)}</h2><p>${p.profileFeature.body}</p><dl>${p.profileFeature.metrics.map(row => `<div><dt>${row.value}</dt><dd>${row.label}</dd></div>`).join('')}</dl>${button(p.profileFeature.cta, 'gold')}</div></section>
    <section class="section-space shell">${sectionHead(p.featuredArticles, button(p.featuredArticles.cta, 'text'))}<div class="journal-list">${p.featuredArticles.ids.map(articleById).filter(Boolean).map((article, index) => { const category = categoryById(article.categoryId); const media = image(article.imageKey); return `<a class="journal-row reveal" href="/news/${article.slug}"><span class="journal-index">${number(index)}</span><div><small>${category.name} · ${article.date}</small><h3>${article.title}</h3><p>${article.summary}</p></div><img src="${media.src}" alt="${media.alt}">${arrow}</a>`; }).join('')}</div></section>
    ${closingCta(p.closingCta)}
  </main>`;
}

function aboutPage() {
  const p = C.pages.about;
  const storyMedia = image(p.story.imageKey);
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="story section-space shell"><div class="story-mark reveal">${p.story.markLines.join('<br>')}</div><div class="story-copy reveal"><p class="eyebrow">${p.story.eyebrow}</p><h2>${lines(p.story.titleLines)}</h2>${p.story.paragraphs.map(text => `<p>${text}</p>`).join('')}${button(p.story.cta, 'text')}</div><figure class="story-image reveal"><img src="${storyMedia.src}" alt="${storyMedia.alt}"></figure></section>
    <section class="numbers"><div class="shell numbers-grid">${p.metrics.map(row => `<div class="reveal"><strong>${row.value}</strong><span>${row.label}</span></div>`).join('')}</div></section>
    <section class="section-space shell">${sectionHead(p.values)}<div class="values-grid">${p.values.items.map((item, index) => `<article class="value reveal"><span>${number(index)}</span><h3>${item.title}</h3><p>${item.body}</p></article>`).join('')}</div></section>
    ${closingCta(p.closingCta)}
  </main>`;
}

function methodPage() {
  const p = C.pages.method;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell method-detail">${p.steps.map((item, index) => `<article class="method-detail-row reveal"><span>${number(index)}</span><div><p class="eyebrow">${item.eyebrow}</p><h2>${item.title}</h2></div><p>${item.body}</p></article>`).join('')}</section>
    <section class="boundary-band"><div class="shell boundary-grid"><div class="reveal"><p class="eyebrow light">${p.boundary.eyebrow}</p><h2>${p.boundary.title}</h2></div><ul class="reveal">${p.boundary.items.map(item => `<li>${item}</li>`).join('')}</ul></div></section>
    ${closingCta(p.closingCta)}
  </main>`;
}

function spacePage() {
  const p = C.pages.space;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell space-intro"><div class="reveal"><p class="eyebrow">${p.intro.eyebrow}</p><h2>${lines(p.intro.titleLines)}</h2></div><div class="reveal"><p>${p.intro.body}</p><dl>${p.intro.facts.map(row => `<div><dt>${row.label}</dt><dd>${row.value}</dd></div>`).join('')}</dl></div></section>
    <section class="space-gallery shell">${p.gallery.map(item => { const media = image(item.imageKey); return `<figure class="${item.wide ? 'wide ' : ''}reveal"><img src="${media.src}" alt="${media.alt}"><figcaption>${item.caption}</figcaption></figure>`; }).join('')}</section>
    <section class="section-space shell">${sectionHead(p.arrival)}<div class="arrival-grid">${p.arrival.steps.map((item, index) => `<article class="reveal"><span>${number(index)}</span><h3>${item.title}</h3><p>${item.body}</p></article>`).join('')}</div></section>
    ${closingCta(p.closingCta)}
  </main>`;
}

function offeringsPage() {
  const p = C.pages.offerings;
  const categories = [C.ui.allFilter, ...new Set(C.offerings.map(item => item.category))];
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell"><div class="filter-bar" data-filter="courses"><span>${p.filterLabel}</span>${categories.map((item, index) => `<button class="${index ? '' : 'is-active'}" data-value="${item}" type="button">${item}</button>`).join('')}</div><div class="course-grid">${C.offerings.map(offeringCard).join('')}</div></section>
    ${closingCta(p.closingCta)}
  </main>`;
}

function offeringDetail(offering) {
  const media = image(offering.imageKey);
  const d = C.common.offeringDetail;
  const related = offering.relatedIds.map(offeringById).filter(Boolean);
  return `<main id="main-content"><section class="detail-hero"><div class="detail-hero-media"><img src="${media.src}" alt="${media.alt}"></div><div class="detail-hero-copy"><a class="back-link" href="/courses">${C.ui.backToOfferings}</a><p class="eyebrow">${offering.category} · ${offering.englishTitle}</p><h1>${offering.title}</h1><p>${offering.summary}</p><div class="detail-meta">${offering.meta.map(row => `<div><span>${row.label}</span><strong>${row.value}</strong></div>`).join('')}</div><div class="price-line"><strong>${offering.price}</strong>${button({ label: d.ctaLabel, href: d.ctaHref }, 'gold')}</div></div></section>
    <section class="section-space shell course-detail-body"><div class="course-detail-main"><article class="reveal"><p class="eyebrow">${d.audienceKicker}</p><h2>${d.audienceTitle}</h2><p>${offering.audience}</p></article><article class="reveal"><p class="eyebrow">${d.contentKicker}</p><h2>${d.contentTitle}</h2><ol>${offering.features.map((item, index) => `<li><span>${number(index)}</span>${item}</li>`).join('')}</ol></article><article class="reveal"><p class="eyebrow">${d.processKicker}</p><h2>${d.processTitle}</h2><div class="flow-line">${offering.process.map((item, index) => `<span>${item}</span>${index < offering.process.length - 1 ? '<i></i>' : ''}`).join('')}</div></article></div><aside class="course-note reveal"><p class="eyebrow">${d.noticeKicker}</p><h3>${d.noticeTitle}</h3><p>${offering.notice}</p><hr><p>${d.noticeCommon}</p><a href="${d.noticeLinkHref}">${d.noticeLinkLabel} ${arrow}</a></aside></section>
    <section class="related section-space shell">${sectionHead({ eyebrow: d.relatedKicker, title: d.relatedTitle })}<div class="course-feature-grid">${related.map(offeringCard).join('')}</div></section>
  </main>`;
}

function profilesPage() {
  const p = C.pages.profiles;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell teacher-list">${C.profiles.map((profile, index) => { const media = image(profile.imageKey); return `<article class="teacher-row reveal"><div class="teacher-photo"><img src="${media.src}" alt="${media.alt}"><span>${number(index)}</span></div><div class="teacher-summary"><p class="eyebrow">${profile.role}</p><h2>${profile.name}</h2><blockquote>“${profile.quote}”</blockquote><dl><div><dt>${C.common.profileMetaLabels[0]}</dt><dd>${profile.focus}</dd></div><div><dt>${C.common.profileMetaLabels[1]}</dt><dd>${profile.experience}</dd></div></dl><p>${profile.intro}</p>${button({ label: C.ui.viewProfile, href: `/teachers/${profile.slug}` }, 'text')}</div></article>`; }).join('')}</section>
    ${closingCta(p.closingCta)}
  </main>`;
}

function profileDetail(profile) {
  const media = image(profile.imageKey);
  const d = C.common.profileDetail;
  const offerings = profile.offeringIds.map(offeringById).filter(Boolean);
  return `<main id="main-content"><section class="teacher-profile-hero"><div class="teacher-profile-copy"><a class="back-link" href="/teachers">${C.ui.backToProfiles}</a><p class="eyebrow">${profile.role}</p><h1>${profile.name}</h1><blockquote>“${profile.quote}”</blockquote><dl><div><dt>${C.common.profileMetaLabels[0]}</dt><dd>${profile.focus}</dd></div><div><dt>${C.common.profileMetaLabels[1]}</dt><dd>${profile.experience}</dd></div></dl></div><div class="teacher-profile-media"><img src="${media.src}" alt="${media.alt}"></div></section>
    <section class="section-space shell profile-body"><div class="reveal"><p class="eyebrow">${d.introKicker}</p><h2>${profile.name}</h2><p>${profile.intro}</p><h3>${d.credentialTitle}</h3><ul>${profile.credentials.map(item => `<li>${item}</li>`).join('')}</ul></div><aside class="reveal"><span class="quote-mark">“</span><p>${profile.quote}</p><small>${profile.name} · ${profile.role}</small></aside></section>
    <section class="related section-space shell">${sectionHead({ eyebrow: d.relatedKicker, title: `${profile.name}${d.relatedTitleSuffix}` })}<div class="course-feature-grid">${offerings.map(offeringCard).join('')}</div></section>
    ${closingCta({ title: d.ctaTitleTemplate.replace('{name}', profile.name), summary: C.pages.profiles.closingCta.summary, label: C.pages.profiles.closingCta.label, href: C.pages.profiles.closingCta.href })}
  </main>`;
}

function newsPage(categorySlug) {
  const p = C.pages.news;
  const currentCategory = C.articleCategories.find(item => item.slug === categorySlug);
  const currentName = currentCategory?.name || C.ui.allFilter;
  const list = currentCategory ? C.articles.filter(item => item.categoryId === currentCategory.id) : C.articles;
  const hero = { ...p.hero, titleLines: [currentCategory?.name || p.hero.title], summary: currentCategory ? p.hero.categorySummaryTemplate.replace('{category}', currentCategory.name) : p.hero.summary };
  return `<main id="main-content">${pageHero(hero)}
    <section class="section-space shell"><div class="filter-bar news-filter"><span>${p.filterLabel}</span><a class="${currentCategory ? '' : 'is-active'}" href="/news">${C.ui.allFilter}</a>${C.articleCategories.map(item => `<a class="${item.id === currentCategory?.id ? 'is-active' : ''}" href="/news/category/${item.slug}">${item.name}</a>`).join('')}</div>${currentCategory ? `<div class="category-context reveal"><span>${p.countPrefix} ${list.length} ${p.countSuffix}</span><h2>${currentCategory.title}</h2><p>${currentCategory.description}</p></div>` : ''}<div class="news-grid">${list.map(articleCard).join('')}</div>${list.length < 3 ? `<div class="category-note">${p.emptyNotePrefix} ${list.length} ${p.emptyNoteSuffix}<a href="/news">${C.ui.viewAllArticles} ${arrow}</a></div>` : ''}</section>
  </main>`;
}

function articleCard(article) {
  const category = categoryById(article.categoryId);
  const media = image(article.imageKey);
  return `<article class="news-card reveal"><a href="/news/${article.slug}" class="news-media"><img src="${media.src}" alt="${media.alt}"><span>${category.name}</span></a><div><small>${article.date} · ${article.author}</small><h2><a href="/news/${article.slug}">${article.title}</a></h2><p>${article.summary}</p><a class="text-link" href="/news/${article.slug}">${C.ui.viewArticle} ${arrow}</a></div></article>`;
}

function articlePage(article) {
  const category = categoryById(article.categoryId);
  const media = image(article.imageKey);
  const related = article.relatedIds.map(articleById).filter(Boolean).slice(0, 2);
  return `<main id="main-content"><article class="article"><header class="article-head shell"><a class="back-link" href="/news">${C.ui.backToNews}</a><p class="eyebrow">${category.name}</p><h1>${article.title}</h1><p class="article-summary">${article.summary}</p><div class="article-byline"><span>${article.date}</span><span>${article.author}</span><span>${C.ui.articleReadingPrefix} ${article.readingMinutes} ${C.ui.articleReadingSuffix}</span></div></header><figure class="article-cover shell"><img src="${media.src}" alt="${media.alt}"></figure><div class="article-layout shell"><aside><span>${C.ui.articleCategoryLabel}</span><strong>${category.name}</strong><p>${C.ui.articleAsideNote.replace('\n', '<br>')}</p></aside><div class="article-body"><p class="article-lead">${article.lead}</p>${article.sections.map(section => `<section><h2>${section.title}</h2><p>${section.body}</p></section>`).join('')}<div class="article-notice"><strong>${C.ui.defaultArticleDisclaimerTitle}</strong><p>${article.disclaimer || C.ui.defaultArticleDisclaimer}</p></div></div></div></article>
    <section class="related section-space shell">${sectionHead({ eyebrow: C.ui.relatedArticlesKicker, title: C.ui.relatedArticlesTitle })}<div class="news-grid compact">${related.map(articleCard).join('')}</div></section>
  </main>`;
}

function fieldMarkup(field, full = false) {
  const attrs = [`name="${field.name}"`, field.required ? 'required' : '', field.autocomplete ? `autocomplete="${field.autocomplete}"` : '', field.inputmode ? `inputmode="${field.inputmode}"` : '', field.pattern ? `pattern="${field.pattern}"` : ''].filter(Boolean).join(' ');
  if (field.type === 'textarea') return `<label class="${full ? 'full' : ''}"><span>${field.label}</span><textarea ${attrs} rows="${field.rows}" placeholder="${field.placeholder}"></textarea></label>`;
  if (field.type === 'select') return `<label class="${full ? 'full' : ''}"><span>${field.label}</span><select ${attrs}><option value="">${field.placeholder}</option>${field.options.map(item => `<option>${item}</option>`).join('')}</select></label>`;
  return `<label class="${full ? 'full' : ''}"><span>${field.label}</span><input type="${field.type}" ${attrs} placeholder="${field.placeholder}"></label>`;
}

function contactForm(config, trial = false) {
  const f = C.forms.fields;
  const middle = trial ? `${fieldMarkup(f.experience)}${fieldMarkup(f.preferredTime)}` : fieldMarkup(f.email, true);
  return `<form class="contact-form reveal" data-demo-form><p class="eyebrow">${config.eyebrow}</p><h2>${config.title}</h2><p>${config.summary}</p><div class="form-grid">${fieldMarkup(f.name)}${fieldMarkup(f.phone)}${middle}${fieldMarkup(trial ? f.trialMessage : f.message, true)}<label class="consent full"><input type="checkbox" required><span>${C.forms.consentText}</span></label></div><button class="button button-gold" type="submit">${config.submitLabel} ${arrow}</button><p class="form-status" role="status"></p></form>`;
}

function contactPage() {
  const p = C.pages.contact;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell contact-grid"><div class="contact-info reveal"><p class="eyebrow">${p.info.eyebrow}</p><h2>${C.brand.fullName}</h2><dl><div><dt>${p.info.addressLabel}</dt><dd>${C.brand.addressFull}</dd><a href="${p.info.addressLinkHref}">${p.info.addressLinkLabel} ${arrow}</a></div><div><dt>${p.info.phoneLabel}</dt><dd>${C.brand.phoneDisplay}</dd><small>${p.info.phoneNotePrefix}${C.brand.customerServiceHours}</small></div>${C.brand.email ? `<div><dt>${p.info.emailLabel}</dt><dd>${C.brand.email}</dd><small>${p.info.emailNote}</small></div>` : ''}<div><dt>${p.info.hoursLabel}</dt><dd>${C.brand.businessHours.map(row => `${row.label} ${row.value}`).join('<br>')}</dd></div></dl></div>${contactForm(p.form)}</section>
    <section class="contact-shortcuts shell">${p.shortcuts.map((item, index) => `<a href="${item.href}"><span>${number(index)}</span><h3>${item.title}</h3><p>${item.body}</p>${arrow}</a>`).join('')}</section>
  </main>`;
}

function trialPage() {
  const p = C.pages.trial;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell trial-layout"><div class="trial-copy reveal"><p class="eyebrow">${p.process.eyebrow}</p><h2>${p.process.title}</h2>${p.process.steps.map((item, index) => `<div class="trial-step"><span>${number(index)}</span><div><h3>${item.title}</h3><p>${item.body}</p></div></div>`).join('')}<div class="trial-price"><span>${p.price.label}</span><strong>${p.price.value}</strong><small>${p.price.note}</small></div></div>${contactForm(p.form, true)}</section>
  </main>`;
}

function schedulePage() {
  const p = C.pages.schedule;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell"><div class="schedule-head"><div><p class="eyebrow">${p.dateRange}</p><h2>${p.title}</h2></div><div><span class="dot dot-green"></span>${p.legends[0]} <span class="dot dot-gold"></span>${p.legends[1]}</div></div><div class="schedule-table"><div class="schedule-row schedule-label"><strong>${p.columns[0]}</strong>${p.columns.slice(1).map(item => `<span>${item}</span>`).join('')}</div>${p.rows.map(row => `<div class="schedule-row"><strong>${row[0]}</strong>${row.slice(1).map(item => `<span>${item}</span>`).join('')}</div>`).join('')}</div><div class="schedule-note"><p>${p.note}</p>${button(p.cta, 'dark')}</div></section>
  </main>`;
}

function faqPage() {
  const p = C.pages.faq;
  return `<main id="main-content">${pageHero(p.hero)}
    <section class="section-space shell faq-layout"><div><p class="eyebrow">${p.intro.eyebrow}</p><h2>${p.intro.title}</h2><p>${p.intro.body}</p>${button(p.intro.cta, 'text')}</div><div class="faq-list">${p.items.map((item, index) => `<details class="reveal"><summary><span>${number(index)}</span><strong>${item.question}</strong><i>＋</i></summary><p>${item.answer}</p></details>`).join('')}</div></section>
  </main>`;
}

function visitPage() {
  const p = C.pages.visit;
  const hero = { ...p.hero, summary: p.hero.summaryTemplate.replace('{address}', C.brand.addressFull) };
  return `<main id="main-content">${pageHero(hero)}
    <section class="section-space shell visit-layout"><div class="map-placeholder reveal"><div class="map-grid"></div><div class="map-pin"><span>${p.map.markerTitle}</span><small>${p.map.markerSubtitle}</small></div><p>${p.map.note}</p></div><div class="visit-info reveal"><p class="eyebrow">${p.infoEyebrow}</p><h2>${C.brand.addressShort}</h2>${p.methods.map(item => `<div><span>${item.label}</span><p>${item.body}</p></div>`).join('')}${button(p.cta, 'gold')}</div></section>
  </main>`;
}

function notFound() {
  const p = C.pages.notFound;
  return `<main id="main-content"><section class="not-found"><p class="eyebrow">${p.eyebrow}</p><h1>${p.title}</h1><p>${p.summary}</p><div>${button(p.primaryCta, 'dark')}${button(p.secondaryCta, 'text')}</div></section></main>`;
}

function renderRoute() {
  const path = window.templateRoute.pathname.replace(/\/+$/, '') || '/';
  const offering = C.offerings.find(item => path === `/courses/${item.slug}`);
  const profile = C.profiles.find(item => path === `/teachers/${item.slug}`);
  const article = C.articles.find(item => path === `/news/${item.slug}`);
  const categorySlug = path.startsWith('/news/category/') ? path.split('/').pop() : '';
  let content;
  let seo;
  if (path === '/') { content = homePage(); seo = C.pages.home.seo; }
  else if (path === '/about') { content = aboutPage(); seo = C.pages.about.seo; }
  else if (path === '/about/method') { content = methodPage(); seo = C.pages.method.seo; }
  else if (path === '/about/space') { content = spacePage(); seo = C.pages.space.seo; }
  else if (path === '/courses') { content = offeringsPage(); seo = C.pages.offerings.seo; }
  else if (offering) { content = offeringDetail(offering); seo = { title: `${offering.title}｜${C.brand.fullName}`, description: offering.seoDescription }; }
  else if (path === '/teachers') { content = profilesPage(); seo = C.pages.profiles.seo; }
  else if (profile) { content = profileDetail(profile); seo = { title: `${profile.name}｜${C.brand.fullName}`, description: profile.seoDescription }; }
  else if (path === '/news') { content = newsPage(); seo = C.pages.news.seo; }
  else if (categorySlug && C.articleCategories.some(item => item.slug === categorySlug)) { content = newsPage(categorySlug); const category = C.articleCategories.find(item => item.slug === categorySlug); seo = { title: `${category.name}｜${C.brand.fullName}`, description: category.description }; }
  else if (article) { content = articlePage(article); seo = { title: `${article.title}｜${C.brand.fullName}`, description: article.summary }; }
  else if (path === '/contact') { content = contactPage(); seo = C.pages.contact.seo; }
  else if (path === '/contact/trial') { content = trialPage(); seo = C.pages.trial.seo; }
  else if (path === '/contact/schedule') { content = schedulePage(); seo = C.pages.schedule.seo; }
  else if (path === '/contact/faq') { content = faqPage(); seo = C.pages.faq.seo; }
  else if (path === '/contact/visit') { content = visitPage(); seo = C.pages.visit.seo; }
  else { content = notFound(); seo = C.pages.notFound.seo; }
  setDocumentMeta(seo);
  const skipLink = document.querySelector('[data-content-slot="ui.skipLink"]');
  if (skipLink) skipLink.textContent = C.ui.skipLink;
  app.innerHTML = `${header(path)}${content}${footer()}`;
  bindInteractions();
}

function bindInteractions() {
  const toggle = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  const close = document.querySelector('.drawer-close');
  const setDrawer = open => {
    drawer.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
  };
  toggle?.addEventListener('click', () => setDrawer(true));
  close?.addEventListener('click', () => setDrawer(false));

  document.querySelectorAll('[data-filter="courses"] button').forEach(buttonEl => buttonEl.addEventListener('click', () => {
    document.querySelectorAll('[data-filter="courses"] button').forEach(item => item.classList.toggle('is-active', item === buttonEl));
    document.querySelectorAll('.course-card').forEach(card => { card.hidden = buttonEl.dataset.value !== C.ui.allFilter && card.dataset.category !== buttonEl.dataset.value; });
  }));

  document.querySelectorAll('[data-demo-form]').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    const status = form.querySelector('.form-status');
    status.textContent = C.ui.formPending;
    window.setTimeout(() => { status.textContent = C.ui.formSuccess; }, 250);
  }));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  } else document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const url = new URL(link.href, window.location.origin);
  if (url.origin !== window.location.origin || link.target === '_blank' || url.pathname === window.templateRoute.pathname && url.hash) return;
  event.preventDefault();
  history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
  renderRoute();
  window.scrollTo({ top: 0, behavior: 'auto' });
});

window.addEventListener('popstate', renderRoute);
renderRoute();

export { renderRoute, ROUTES };
