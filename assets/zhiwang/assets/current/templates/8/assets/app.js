import { SITE_CONTENT as C } from "./site-content.js";

const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const action = (item, className = "button") => `<a class="${esc(className)}" href="${esc(item.href)}">${esc(item.label)}</a>`;
const image = (item, className = "") => `<img${className ? ` class="${esc(className)}"` : ""} src="${esc(item.src)}" alt="${esc(item.alt)}" />`;

function cleanPath() {
  const path = window.templateRoute.pathname.replace(/\/+/g, "/").replace(/\/$/, "");
  return path || "/";
}

function header(path) {
  const desktopSections = C.navigation.sections.map((section) => {
    const active = path === section.href || path.startsWith(`${section.href}/`);
    return `<li class="nav-item ${active ? "active" : ""}">
      <a class="nav-trigger" href="${esc(section.href)}" aria-haspopup="true">${esc(section.label)}</a>
      <div class="mega-menu">
        <div class="menu-intro"><p class="menu-eyebrow">${esc(section.introLabel)}</p><strong>${esc(section.introTitle)}</strong><p>${esc(section.introDescription)}</p></div>
        ${section.groups.map((group) => `<div><span class="menu-group-title">${esc(group.title)}</span><div class="menu-links">${group.links.map((link) => action(link, "")).join("")}</div></div>`).join("")}
      </div>
    </li>`;
  }).join("");

  const mobileSections = C.navigation.sections.map((section) => `<div class="mobile-group">
    <button type="button" aria-expanded="false">${esc(section.label)}</button>
    <div class="mobile-sub">${section.groups.flatMap((group) => group.links).map((link) => action(link, "")).join("")}</div>
  </div>`).join("");

  return `<header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/" aria-label="${esc(C.brand.homeAriaLabel)}"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span>${esc(C.brand.name)}</span></a>
      <nav class="desktop-nav" aria-label="${esc(C.ui.mainNavAriaLabel)}"><ul class="nav-list"><li class="nav-item home ${path === "/" ? "active" : ""}"><a class="nav-trigger" href="/">${esc(C.ui.homeLabel)}</a></li>${desktopSections}</ul></nav>
      ${action(C.brand.headerAction, "header-cta")}
      <button class="mobile-toggle" type="button" aria-label="${esc(C.ui.openMenuLabel)}" aria-expanded="false"><span></span></button>
    </div>
    <nav class="mobile-nav" aria-label="${esc(C.ui.mobileNavAriaLabel)}"><a class="mobile-home" href="/">${esc(C.ui.homeLabel)}</a>${mobileSections}${action(C.brand.headerAction)}</nav>
  </header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="container"><div class="footer-grid">
    <div class="footer-brand"><a class="brand" href="/"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span>${esc(C.brand.name)}</span></a><p>${esc(C.footer.brandDescription)}</p></div>
    ${C.footer.columns.map((column) => `<div class="footer-col"><h3>${esc(column.title)}</h3>${column.links.map((link) => action(link, "")).join("")}</div>`).join("")}
    <div class="footer-col"><h3>${esc(C.footer.contactTitle)}</h3>${C.footer.contacts.map((item) => `<p>${esc(item.label)}：${esc(item.value)}</p>`).join("")}</div>
  </div><div class="footer-bottom"><span>${esc(C.footer.copyright)}</span><span>${esc(C.footer.legalText)}</span></div></div></footer>`;
}

function breadcrumbs(items) {
  return `<div class="breadcrumbs"><a href="/">${esc(C.ui.homeLabel)}</a>${items.map((item) => `<span>/</span>${item.href ? `<a href="${esc(item.href)}">${esc(item.name)}</a>` : `<span>${esc(item.name)}</span>`}`).join("")}</div>`;
}

function pageHero(data, crumbs = []) {
  return `<section class="page-hero">${image(data.image)}<div class="page-hero-copy">${breadcrumbs(crumbs)}<p class="eyebrow">${esc(data.eyebrow)}</p><h1>${esc(data.title)}</h1><p>${esc(data.description)}</p></div></section>`;
}

function sectionHead(data, actionItem) {
  return `<div class="section-head reveal"><div><p class="eyebrow">${esc(data.eyebrow)}</p><h2 class="section-title">${esc(data.title)}</h2></div>${data.description ? `<p class="section-desc">${esc(data.description)}</p>` : actionItem ? action(actionItem, "button link") : ""}</div>`;
}

function ctaBand(data) {
  return `<section class="cta-band"><div class="container cta-inner"><div><h2>${esc(data.title)}</h2><p>${esc(data.description)}</p></div>${action(data.action)}</div></section>`;
}

function serviceCards(cards) {
  return `<div class="service-grid">${cards.map((card) => `<article class="service-card reveal"><span class="service-card-icon">${esc(card.marker)}</span><h3>${esc(card.title)}</h3><p>${esc(card.description)}</p>${action(card.action, "button link")}</article>`).join("")}</div>`;
}

function catalogCard(item) {
  return `<article class="vehicle-card reveal">${image(item.image)}<div class="vehicle-card-copy"><p class="eyebrow">${esc(item.code)}</p><h3>${esc(item.name)}</h3><p>${esc(item.tag)} · ${esc(item.price)}</p><div class="vehicle-meta">${item.attributes.slice(0, 3).map((attribute) => `<span>${esc(attribute.value)}</span>`).join("")}</div><a class="button" href="${esc(item.route)}">${esc(C.ui.detailActionLabel)}</a></div></article>`;
}

function articleCard(item) {
  return `<article class="news-card reveal" data-category="${esc(item.category)}"><a class="news-card-media" href="${esc(item.route)}">${image(item.image)}</a><p class="news-date">${esc(item.category)} · ${esc(item.date)} · 作者：路笺租车编辑部</p><h3><a href="${esc(item.route)}">${esc(item.title)}</a></h3><p>${esc(item.summary)}</p><a class="button link" href="${esc(item.route)}">${esc(C.articles.listPage.cardActionLabel)}</a></article>`;
}

function homePage() {
  const home = C.home;
  return `<main id="main">
    <section class="home-hero" aria-label="${esc(home.heroAriaLabel)}">
      ${home.heroSlides.map((slide, index) => `<article class="hero-slide ${index === 0 ? "active" : ""}" aria-hidden="${index !== 0}">${image(slide.image)}<div class="hero-copy"><p class="hero-kicker">${esc(slide.kicker)}</p><h1 class="hero-title">${esc(slide.title)}</h1><p class="hero-desc">${esc(slide.description)}</p><div class="hero-actions">${action(slide.primaryAction)}${action(slide.secondaryAction, "button ghost")}</div></div></article>`).join("")}
      <button class="hero-arrow prev" type="button" aria-label="${esc(C.ui.previousSlideLabel)}">‹</button><button class="hero-arrow next" type="button" aria-label="${esc(C.ui.nextSlideLabel)}">›</button>
      <div class="hero-controls">${home.heroSlides.map((_, index) => `<button class="hero-dot ${index === 0 ? "active" : ""}" type="button" aria-label="${esc(C.ui.slideLabelTemplate.replace("{index}", String(index + 1)))}"></button>`).join("")}</div>
    </section>
    <section class="section"><div class="container">${sectionHead(home.catalogSection)}<div class="vehicle-grid">${C.catalog.items.map(catalogCard).join("")}</div><div style="margin-top:34px;text-align:center">${action(home.catalogSection.action, "button dark")}</div></div></section>
    <section class="section mist"><div class="container"><div class="feature-strip reveal">${home.advantages.map((item) => `<div class="feature-item"><span class="feature-num">${esc(item.marker)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div>`).join("")}</div></div></section>
    <section class="section"><div class="container">${sectionHead(home.articleSection, home.articleSection.action)}<div class="news-grid">${C.articles.items.map(articleCard).join("")}</div></div></section>
    <section class="service-banner">${image(home.assuranceBanner.image)}<div class="service-banner-content reveal"><p class="eyebrow">${esc(home.assuranceBanner.eyebrow)}</p><h2>${esc(home.assuranceBanner.title)}</h2><p>${esc(home.assuranceBanner.description)}</p><div class="service-points">${home.assuranceBanner.points.map((point) => `<span>${esc(point)}</span>`).join("")}</div>${action(home.assuranceBanner.action)}</div></section>
  </main>`;
}

function catalogListPage() {
  const page = C.catalog.listPage;
  return `<main id="main">${pageHero(page.hero, [{ name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}<div class="vehicle-grid">${C.catalog.items.map(catalogCard).join("")}</div></div></section>${ctaBand(page.cta)}</main>`;
}

function catalogDetailPage(item) {
  const detail = C.catalog.detail;
  const hero = { ...item, eyebrow: detail.heroEyebrow, title: item.name, description: `${item.code} · ${item.tag} · ${item.price}` };
  return `<main id="main">${pageHero(hero, [{ name: C.catalog.listPage.hero.title, href: C.catalog.listRoute }, { name: item.name }])}<section class="section"><div class="container detail-layout"><article class="prose reveal"><h2>${esc(item.summary)}</h2><p>${esc(detail.attributeIntro)}</p><h2>${esc(detail.factsTitle)}</h2><table class="fact-table"><tbody>${item.attributes.map((attribute) => `<tr><th>${esc(attribute.label)}</th><td>${esc(attribute.value)}</td></tr>`).join("")}<tr><th>${esc(detail.sideEyebrow)}</th><td>${esc(item.price)}</td></tr></tbody></table><h2>${esc(detail.featuresTitle)}</h2><ul>${item.features.map((feature) => `<li>${esc(feature)}</li>`).join("")}</ul><h2>${esc(detail.bookingTitle)}</h2><p>${esc(detail.bookingDescription)}</p></article><aside class="side-panel"><p class="eyebrow">${esc(detail.sideEyebrow)}</p><p class="side-price">${esc(item.price)}</p><p>${esc(detail.sideDescription)}</p>${action(detail.primaryAction)}${action(detail.secondaryAction, "button dark")}</aside></div></section></main>`;
}

function planListPage() {
  const page = C.plans.listPage;
  return `<main id="main">${pageHero(page.hero, [{ name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}<div class="news-grid">${C.plans.items.map((item) => `<article class="news-card reveal"><a class="news-card-media" href="${esc(item.route)}">${image(item.image)}</a><p class="news-date">${esc(item.eyebrow)}</p><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p><p class="side-price" style="font-size:28px">${esc(item.price)}</p><a class="button link" href="${esc(item.route)}">${esc(page.cardActionLabel)}</a></article>`).join("")}</div></div></section>${ctaBand(page.cta)}</main>`;
}

function planDetailPage(item) {
  const detail = C.plans.detail;
  const hero = { ...item, eyebrow: detail.heroEyebrow, title: item.name, description: `${item.eyebrow} · ${item.description}` };
  return `<main id="main">${pageHero(hero, [{ name: C.plans.listPage.hero.title, href: C.plans.listRoute }, { name: item.name }])}<section class="section"><div class="container detail-layout"><article class="prose"><h2>${esc(detail.introductionTitle)}</h2><p>${esc(item.description)}</p><table class="fact-table"><tbody>${item.facts.map((fact) => `<tr><th>${esc(fact.label)}</th><td>${esc(fact.value)}</td></tr>`).join("")}<tr><th>${esc(detail.factsPriceLabel)}</th><td>${esc(item.price)}</td></tr></tbody></table><h2>${esc(detail.feeTitle)}</h2><p>${esc(detail.feeDescription)}</p><h2>${esc(detail.noticeTitle)}</h2><p>${esc(detail.noticeDescription)}</p></article><aside class="side-panel"><p class="eyebrow">${esc(detail.sideEyebrow)}</p><p class="side-price">${esc(item.price)}</p><p>${esc(detail.sideDescription)}</p>${action(detail.primaryAction)}${action(detail.secondaryAction, "button dark")}</aside></div></section></main>`;
}

function articleListPage() {
  const page = C.articles.listPage;
  return `<main id="main">${pageHero(page.hero, [{ name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}<div class="news-filters">${["全部",...new Set(C.articles.items.map(item=>item.category))].map((category,index)=>`<button type="button" class="news-filter ${index===0?"active":""}" data-news-filter="${esc(category)}">${esc(category)}</button>`).join("")}</div><div class="news-grid">${C.articles.items.map(articleCard).join("")}</div></div></section></main>`;
}

function articleDetailPage(item) {
  const detail = C.articles.detail;
  const hero = { ...item, eyebrow: `${item.category} · ${item.date}`, description: item.summary };
  return `<main id="main">${pageHero(hero, [{ name: C.articles.listPage.hero.title, href: C.articles.listRoute }, { name: item.title }])}<section class="section"><div class="container detail-layout"><article class="prose"><p class="news-byline">作者：路笺租车编辑部　·　发布于 ${esc(item.date)}</p><h2>${esc(detail.focusTitle)}</h2><p>${esc(item.summary)}</p>${item.sections.map((section) => `<h2>${esc(section.title)}</h2><p>${esc(section.body)}</p>`).join("")}<h2>${esc(detail.noteTitle)}</h2><p>${esc(detail.noteDescription)}</p></article><aside class="side-panel"><h3>${esc(detail.sideTitle)}</h3><p>${esc(detail.sideDescription)}</p>${action(detail.primaryAction, "button dark")}${action(detail.secondaryAction)}</aside></div></section></main>`;
}

function customerServicePage() {
  const page = C.customerService.landing;
  return `<main id="main">${pageHero(page.hero, [{ name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}${serviceCards(page.cards)}</div></section><section class="section mist"><div class="container">${sectionHead(page.process)}<div class="step-list">${page.process.steps.map((step) => `<div class="step"><h3>${esc(step.title)}</h3><p>${esc(step.description)}</p></div>`).join("")}</div></div></section></main>`;
}

function formFields(fields) {
  return fields.map((field) => {
    const required = field.required ? " required" : "";
    const common = `id="${esc(field.id)}"${required}`;
    let control;
    if (field.type === "select") control = `<select ${common}><option value="">${esc(field.placeholder)}</option>${field.options.map((option) => `<option>${esc(option)}</option>`).join("")}</select>`;
    else if (field.type === "textarea") control = `<textarea ${common} placeholder="${esc(field.placeholder || "")}"></textarea>`;
    else control = `<input ${common} type="${esc(field.type)}"${field.placeholder ? ` placeholder="${esc(field.placeholder)}"` : ""}${field.autocomplete ? ` autocomplete="${esc(field.autocomplete)}"` : ""} />`;
    return `<div class="field ${field.full ? "full" : ""}"><label for="${esc(field.id)}">${esc(field.label)}</label>${control}</div>`;
  }).join("");
}

function conversionPage() {
  const page = C.customerService.conversionPage;
  return `<main id="main">${pageHero(page.hero, [{ name: C.customerService.landing.hero.title, href: C.customerService.listRoute }, { name: page.hero.title }])}<section class="section"><div class="container form-layout"><div class="form-intro"><p class="eyebrow">${esc(page.intro.eyebrow)}</p><h2>${esc(page.intro.title)}</h2><p>${esc(page.intro.description)}</p><p class="form-note">${esc(page.intro.note)}</p></div><form class="form-grid demo-form">${formFields(page.fields)}<button class="button dark" type="submit">${esc(page.submitLabel)}</button><p class="form-status" role="status"></p></form></div></section></main>`;
}

function locationsPage() {
  const page = C.customerService.locationsPage;
  return `<main id="main">${pageHero(page.hero, [{ name: C.customerService.landing.hero.title, href: C.customerService.listRoute }, { name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}<div class="station-list">${page.items.map((item) => `<article class="station reveal"><small>${esc(item.region)}</small><h3>${esc(item.name)}</h3><p>${esc(page.labels.address)}：${esc(item.address)}</p><p>${esc(page.labels.hours)}：${esc(item.hours)}</p><a class="button link" href="${esc(page.actionHref)}">${esc(page.labels.action)}</a></article>`).join("")}</div></div></section></main>`;
}

function faqPage() {
  const page = C.customerService.faqPage;
  return `<main id="main">${pageHero(page.hero, [{ name: C.customerService.landing.hero.title, href: C.customerService.listRoute }, { name: page.hero.title }])}<section class="section"><div class="container" style="max-width:900px"><p class="eyebrow">${esc(page.section.eyebrow)}</p><h2 class="section-title" style="margin-bottom:46px">${esc(page.section.title)}</h2><div class="faq">${page.items.map((item, index) => `<div class="faq-item ${index === 0 ? "open" : ""}"><button class="faq-question" type="button" aria-expanded="${index === 0}">${esc(item.question)}</button><div class="faq-answer"><div><p>${esc(item.answer)}</p></div></div></div>`).join("")}</div></div></section></main>`;
}

function assurancePage() {
  const page = C.assurance.landing;
  return `<main id="main">${pageHero(page.hero, [{ name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}${serviceCards(page.cards)}</div></section>${ctaBand(page.cta)}</main>`;
}

function partnershipPage() {
  const page = C.partnership.landing;
  return `<main id="main">${pageHero(page.hero, [{ name: page.hero.title }])}<section class="section"><div class="container">${sectionHead(page.section)}${serviceCards(page.cards)}</div></section><section class="section mist"><div class="container form-layout"><div class="form-intro"><p class="eyebrow">${esc(page.form.intro.eyebrow)}</p><h2>${esc(page.form.intro.title)}</h2><p>${esc(page.form.intro.description)}</p></div><form class="form-grid demo-form">${formFields(page.form.fields)}<button class="button dark" type="submit">${esc(page.form.submitLabel)}</button><p class="form-status" role="status"></p></form></div></section></main>`;
}

function genericDetailPage(data, parent) {
  return `<main id="main">${pageHero(data, [{ name: parent.title, href: parent.href }, { name: data.title }])}<section class="section"><div class="container detail-layout"><article class="prose">${data.sections.map((section) => `<h2>${esc(section.title)}</h2><p>${esc(section.body)}</p>`).join("")}</article><aside class="side-panel"><h3>${esc(data.sidePanel.title)}</h3><p>${esc(data.sidePanel.description)}</p>${action(data.sidePanel.action)}</aside></div></section></main>`;
}

function notFoundPage() {
  const page = C.notFound;
  return `<main id="main"><section class="empty-guard"><p class="eyebrow">${esc(page.eyebrow)}</p><h1 class="section-title">${esc(page.title)}</h1><p class="section-desc" style="margin:24px auto">${esc(page.description)}</p>${action(page.action, "button dark")}</section></main>`;
}

function renderRoute(path) {
  if (path === "/") return homePage();
  if (path === C.catalog.listRoute) return catalogListPage();
  const catalogItem = C.catalog.items.find((item) => item.route === path);
  if (catalogItem) return catalogDetailPage(catalogItem);
  if (path === C.plans.listRoute) return planListPage();
  const plan = C.plans.items.find((item) => item.route === path);
  if (plan) return planDetailPage(plan);
  if (path === C.articles.listRoute) return articleListPage();
  const article = C.articles.items.find((item) => item.route === path);
  if (article) return articleDetailPage(article);
  if (path === C.customerService.listRoute) return customerServicePage();
  if (path === C.customerService.conversionPage.route) return conversionPage();
  if (path === C.customerService.locationsPage.route) return locationsPage();
  if (path === C.customerService.faqPage.route) return faqPage();
  if (path === C.assurance.listRoute) return assurancePage();
  const assuranceDetail = C.assurance.details.find((item) => item.route === path);
  if (assuranceDetail) return genericDetailPage(assuranceDetail, { title: C.assurance.landing.hero.title, href: C.assurance.listRoute });
  if (path === C.partnership.listRoute) return partnershipPage();
  const partnershipDetail = C.partnership.details.find((item) => item.route === path);
  if (partnershipDetail) return genericDetailPage(partnershipDetail, { title: C.partnership.landing.hero.title, href: C.partnership.listRoute });
  return notFoundPage();
}

function chatMarkup() {
  return `<div class="chat-panel" id="chat-panel"><h3>${esc(C.chat.title)}</h3><p>${esc(C.chat.description)}</p>${action(C.chat.action)}</div><button class="chat-button" type="button" aria-label="${esc(C.chat.openAriaLabel)}" aria-expanded="false">●</button>`;
}

function setMeta(name, content, property = false) {
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let meta = document.querySelector(selector);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute(property ? "property" : "name", name);
    document.head.append(meta);
  }
  meta.setAttribute("content", content);
}

function updateSeo() {
  document.documentElement.lang = C.seo.language;
  const heading = document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim();
  document.title = window.templateRoute.pathname === "/" ? C.seo.homeTitle : C.seo.titleTemplate.replace("{page}", heading || C.seo.siteName);
  const pageDescription = document.querySelector(".page-hero-copy > p:last-child, .hero-desc")?.textContent.trim() || C.seo.defaultDescription;
  setMeta("description", pageDescription);
  setMeta("keywords", C.seo.keywords);
  setMeta("og:title", document.title, true);
  setMeta("og:description", pageDescription, true);
  setMeta("og:image", C.seo.ogImage, true);
}

function initInteractions() {
  const toggle = document.querySelector(".mobile-toggle");
  const mobileNav = document.querySelector(".mobile-nav");
  toggle?.addEventListener("click", () => {
    const open = !mobileNav.classList.contains("open");
    mobileNav.classList.toggle("open", open);
    toggle.classList.toggle("active", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? C.ui.closeMenuLabel : C.ui.openMenuLabel);
    document.body.classList.toggle("menu-open", open);
  });
  document.querySelectorAll(".mobile-group > button").forEach((button) => button.addEventListener("click", () => {
    const group = button.closest(".mobile-group");
    const open = !group.classList.contains("open");
    group.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
  }));
  document.querySelectorAll(".faq-question").forEach((button) => button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const open = !item.classList.contains("open");
    item.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
  }));
  document.querySelectorAll('[data-news-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-news-filter]').forEach(item => item.classList.toggle('active', item === button));
    document.querySelectorAll('.news-card[data-category]').forEach(card => { card.hidden = button.dataset.newsFilter !== '全部' && card.dataset.category !== button.dataset.newsFilter; });
  }));
  document.querySelectorAll(".demo-form").forEach((form) => form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.querySelector(".form-status").textContent = C.ui.formSuccessMessage;
  }));
  const chatButton = document.querySelector(".chat-button");
  const chatPanel = document.querySelector(".chat-panel");
  chatButton?.addEventListener("click", () => {
    const open = !chatPanel.classList.contains("open");
    chatPanel.classList.toggle("open", open);
    chatButton.setAttribute("aria-expanded", String(open));
  });
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("in"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    reveals.forEach((element) => observer.observe(element));
  } else reveals.forEach((element) => element.classList.add("in"));
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".hero-dot")];
  if (slides.length) {
    let current = 0;
    let timer;
    const show = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => { slide.classList.toggle("active", slideIndex === current); slide.setAttribute("aria-hidden", String(slideIndex !== current)); });
      dots.forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === current));
    };
    const start = () => { if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(current + 1), 6500); };
    const restart = () => { clearInterval(timer); start(); };
    document.querySelector(".hero-arrow.prev")?.addEventListener("click", () => { show(current - 1); restart(); });
    document.querySelector(".hero-arrow.next")?.addEventListener("click", () => { show(current + 1); restart(); });
    dots.forEach((dot, index) => dot.addEventListener("click", () => { show(index); restart(); }));
    start();
  }
}

const path = cleanPath();
document.querySelector("#app").innerHTML = `<a class="skip-link" href="#main">${esc(C.ui.skipLinkLabel)}</a>${header(path)}${renderRoute(path)}${footer()}${chatMarkup()}`;
updateSeo();
initInteractions();
