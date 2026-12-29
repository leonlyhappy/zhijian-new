import { SITE_CONTENT as C } from './site-content.js';

const app = document.querySelector('#app');
const byId = (items, id) => items.find(item => item.id === id);
const cleanPath = value => value.replace(/\/+$/, '') || '/';

const routes = new Map();
const register = (route, type, data, parent = null) => routes.set(route, { route, type, data, parent });
register('/', 'home', C.home);
register('/about', 'aboutStory', C.about.story);
register('/about/story', 'aboutStory', C.about.story, { label: C.navigation[1].label, route: '/about' });
register('/about/philosophy', 'aboutPhilosophy', C.about.philosophy, { label: C.navigation[1].label, route: '/about' });
register('/rooms', 'coreList', C.coreOfferingsPage);
C.coreOfferings.forEach(item => register(item.route, 'coreDetail', item, { label: C.navigation[2].label, route: '/rooms' }));
register('/features', 'featureList', C.featurePage);
C.featureItems.forEach(item => register(item.route, 'featureDetail', item, { label: C.navigation[3].label, route: '/features' }));
register('/dining', 'extensionList', C.extensionPage);
C.extensionItems.forEach(item => register(item.route, 'extensionDetail', item, { label: C.navigation[4].label, route: '/dining' }));
register('/careers', 'opportunityList', C.opportunitiesPage);
C.opportunityItems.forEach(item => register(item.route, 'opportunityDetail', item, { label: C.navigation[5].label, route: '/careers' }));
register('/news', 'newsList', C.newsPage);
C.articles.forEach(item => register(item.route, 'articleDetail', item, { label: C.navigation[6].label, route: '/news' }));
register('/contact', 'contact', C.contactPages.contact);
register('/contact/directions', 'directions', C.contactPages.directions, { label: C.navigation[7].label, route: '/contact' });
register('/contact/faq', 'faq', C.contactPages.faq, { label: C.navigation[7].label, route: '/contact' });

function link(label, route, className = '', attributes = '') {
  return `<a href="${route}" class="${className}" ${route.startsWith('/') ? 'data-link' : ''} ${attributes}>${label}</a>`;
}

function image(src, alt, loading = 'lazy') {
  return `<img src="${src}" alt="${alt}" loading="${loading}">`;
}

function collectionChildren(item) {
  if (item.children) return item.children;
  const items = C[item.collection] || [];
  return items.slice(0, item.maxChildren || items.length).map(entry => ({
    label: entry.name || entry.title,
    route: entry.route
  }));
}

function brand() {
  return `<img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span class="brand-word">${C.site.brandName}<small>${C.site.brandEnglish}</small></span>`;
}

function header(currentRoute) {
  const isHome = currentRoute === '/';
  return `<header class="site-header ${isHome ? '' : 'inner'}" data-header>
    <div class="shell header-row">
      ${link(brand(), '/', 'brand')}
      <nav class="desktop-nav" aria-label="${C.navigation[0].label}">
        ${C.navigation.map(item => {
          const children = collectionChildren(item);
          const active = currentRoute === item.route || (item.route !== '/' && currentRoute.startsWith(`${item.route}/`));
          return `<div class="nav-item">
            ${link(item.label, item.route, `nav-link ${children.length ? 'has-menu' : ''} ${active ? 'active' : ''}`)}
            ${children.length ? `<div class="dropdown">${children.map(child => link(child.label, child.route)).join('')}</div>` : ''}
          </div>`;
        }).join('')}
      </nav>
      ${link(C.header.ctaLabel, C.header.ctaRoute, 'button header-cta')}
      <button class="menu-toggle" type="button" aria-label="${C.ui.openMenu}" aria-expanded="false" data-menu-toggle><span></span></button>
    </div>
    <div class="mobile-panel" data-mobile-panel>
      <nav class="shell mobile-nav" aria-label="${C.ui.openMenu}">
        ${C.navigation.map(item => {
          const children = collectionChildren(item);
          return `<div class="mobile-group">${link(item.label, item.route, 'mobile-main')}${children.length ? `<div class="mobile-sub">${children.map(child => link(child.label, child.route)).join('')}</div>` : ''}</div>`;
        }).join('')}
      </nav>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="shell footer-main">
      <div class="footer-brand">${link(brand(), '/', 'brand')}<p>${C.footer.summary}</p></div>
      ${C.footer.columns.map(column => `<div class="footer-col"><h4>${column.title}</h4>${column.links.map(item => link(item.label, item.route || item.href)).join('')}</div>`).join('')}
    </div>
    <div class="shell footer-bottom"><span>${C.site.legal.copyright}</span><span>${C.site.legal.filing}</span></div>
  </footer>`;
}

function formField(field, index, prefix) {
  const id = `${prefix}-${field.key}-${index}`;
  if (field.type === 'select') {
    return `<div class="${prefix === 'contact' ? `form-field ${field.full ? 'full' : ''}` : 'field'}"><label for="${id}">${field.label}</label><select id="${id}" name="${field.key}" ${field.required ? 'required' : ''}>${field.options.map(option => `<option>${option}</option>`).join('')}</select></div>`;
  }
  if (field.type === 'textarea') {
    return `<div class="form-field ${field.full ? 'full' : ''}"><label for="${id}">${field.label}</label><textarea id="${id}" name="${field.key}" rows="${field.rows || 5}" ${field.required ? 'required' : ''}></textarea></div>`;
  }
  return `<div class="${prefix === 'contact' ? `form-field ${field.full ? 'full' : ''}` : 'field'}"><label for="${id}">${field.label}</label><input id="${id}" name="${field.key}" type="${field.type}" ${field.required ? 'required' : ''}></div>`;
}

function queryForm() {
  return `<div class="booking-bar"><form class="shell booking-form" data-query-form>${C.queryForm.fields.map((field, index) => formField(field, index, 'query')).join('')}<button type="submit">${C.queryForm.submitLabel}</button></form></div>`;
}

function sectionHead(section, action = null) {
  return `<div class="section-head reveal"><div><p class="eyebrow">${section.eyebrow}</p><h2>${section.title}</h2><p class="lede">${section.summary}</p></div>${action ? link(action.label, action.route, 'text-link') : ''}</div>`;
}

function globalCta(override = null) {
  const content = { ...C.globalCta, ...(override || {}) };
  return `<section class="cta-banner">${image(content.image, content.imageAlt)}<div class="cta-content reveal"><p class="eyebrow light">${content.eyebrow}</p><h2>${content.title}</h2><p>${content.summary}</p>${link(content.buttonLabel, content.buttonRoute, 'button light solid')}</div></section>`;
}

function coreCard(item) {
  return `<article class="media-card reveal" data-room-type="${item.category}">${link(`<span class="image-wrap">${image(item.image, item.imageAlt)}</span><div class="card-meta"><span>${item.area}</span><span>${item.capacity}</span><span>${item.view}</span></div><h3>${item.name}</h3><p>${item.summary}</p><span class="price">${item.price} <small>${C.ui.perNightFrom}</small></span>`, item.route)}</article>`;
}

function contentCard(item) {
  return `<article class="media-card reveal">${link(`<span class="image-wrap">${image(item.image, item.imageAlt)}</span><div class="card-meta"><span>${item.category}</span><span>${item.meta || item.availability || ''}</span></div><h3>${item.name}</h3><p>${item.summary}</p>`, item.route)}</article>`;
}

function articleList(items) {
  return `<div class="editorial-list">${items.map(item => link(`<time>${item.date}</time><div><span class="tag">${item.category}</span><h3>${item.title}</h3></div><p>${item.excerpt}</p><b>${C.ui.moreArrow}</b>`, item.route, 'editorial-item reveal')).join('')}</div>`;
}

function homePage() {
  const h = C.home;
  const coreItems = h.coreSection.itemIds.map(id => byId(C.coreOfferings, id));
  const featureItems = h.featureSection.itemIds.map(id => byId(C.featureItems, id));
  const newsItems = h.newsSection.itemIds.map(id => byId(C.articles, id));
  return `<main id="main">
    <section class="hero"><div class="hero-media">${image(h.hero.image, h.hero.imageAlt, 'eager')}</div><div class="shell hero-content"><p class="eyebrow light">${h.hero.eyebrow}</p><h1>${h.hero.title}</h1><p class="lede">${h.hero.summary}</p><div class="hero-actions">${link(h.hero.primaryCta.label, h.hero.primaryCta.route, 'button light solid')}${link(h.hero.secondaryCta.label, h.hero.secondaryCta.route, 'button light')}</div></div><span class="scroll-cue">${C.ui.scroll}</span></section>
    ${queryForm()}
    <section class="section"><div class="shell intro-grid"><div class="intro-copy reveal"><p class="eyebrow">${h.intro.eyebrow}</p><h2>${h.intro.title}</h2><p class="lede">${h.intro.summary}</p>${link(h.intro.action.label, h.intro.action.route, 'text-link')}</div><div class="intro-media reveal" data-badge="${h.intro.imageBadge}">${image(h.intro.image, h.intro.imageAlt)}</div></div></section>
    <section class="section sm tint"><div class="shell">${sectionHead(h.advantages)}<div class="services-line reveal">${h.advantages.items.map(item => `<div class="service-item"><span class="service-icon">${item.icon}</span><small>${item.label}</small></div>`).join('')}</div></div></section>
    <section class="section"><div class="shell">${sectionHead(h.coreSection, h.coreSection.action)}<div class="media-grid">${coreItems.map(coreCard).join('')}</div></div></section>
    <section class="split-feature dark"><div class="media reveal">${image(h.extensionFeature.image, h.extensionFeature.imageAlt)}</div><div class="copy reveal"><p class="eyebrow light">${h.extensionFeature.eyebrow}</p><h2>${h.extensionFeature.title}</h2><p>${h.extensionFeature.summary}</p><ul class="feature-list">${h.extensionFeature.schedule.map(item => `<li><span>${item.label}</span><small>${item.value}</small></li>`).join('')}</ul>${link(h.extensionFeature.action.label, h.extensionFeature.action.route, 'button light')}</div></section>
    <section class="section tint"><div class="shell">${sectionHead(h.featureSection, h.featureSection.action)}<div class="media-grid">${featureItems.map(contentCard).join('')}</div></div></section>
    <section class="section"><div class="shell">${sectionHead(h.newsSection, h.newsSection.action)}${articleList(newsItems)}</div></section>
    ${globalCta()}
  </main>`;
}

function innerHero(hero, parent = null) {
  return `<section class="inner-hero">${image(hero.image, hero.imageAlt, 'eager')}<div class="shell breadcrumbs">${link(C.ui.home, '/')}${parent ? link(parent.label, parent.route) : ''}<span>${hero.title}</span></div><div class="shell inner-hero-content"><h1>${hero.title}</h1><p>${hero.summary}</p></div></section>`;
}

function subnav(items, currentRoute) {
  return `<nav class="subnav" aria-label="${C.ui.openMenu}"><div class="shell subnav-row">${items.map(item => link(item.label, item.route, cleanPath(currentRoute) === item.route ? 'active' : '')).join('')}</div></nav>`;
}

function aboutPage(page, currentRoute, philosophy = false) {
  const cta = { title: page.cta.title, summary: page.cta.summary };
  return `<main id="main">${innerHero(page.hero)}${subnav(C.about.submenu, currentRoute === '/about' ? '/about/story' : currentRoute)}
    <section class="section"><div class="shell story-grid reveal"><div><p class="eyebrow">${page.eyebrow}</p><div class="display">${page.displayTitle}</div></div><div class="story-copy">${page.paragraphs.map(text => `<p>${text}</p>`).join('')}</div></div>
    ${philosophy ? `<div class="shell values-grid reveal">${page.values.map(item => `<div class="value"><b>${item.number}</b><h3>${item.title}</h3><p>${item.summary}</p></div>`).join('')}</div>` : `<div class="shell timeline reveal">${page.timeline.map(item => `<div class="timeline-row"><strong>${item.stage}</strong><p>${item.description}</p></div>`).join('')}</div>`}</section>
    ${globalCta(cta)}
  </main>`;
}

function coreListPage() {
  const page = C.coreOfferingsPage;
  return `<main id="main">${innerHero(page.hero)}${queryForm()}<section class="section"><div class="shell">${sectionHead(page.section)}<div class="filter-row" data-room-filters>${C.ui.filters.map((label, index) => `<button class="filter ${index === 0 ? 'active' : ''}" data-filter="${index === 0 ? 'all' : label}">${label}</button>`).join('')}</div><div class="room-list">${C.coreOfferings.map(item => `<article class="room-row reveal" data-room-type="${item.category}"><div class="room-image">${link(image(item.image, item.imageAlt), item.route)}</div><div class="room-copy"><p class="eyebrow">${item.category}</p><h2>${item.name}</h2><div class="facts">${item.facts.map(fact => `<span>${fact.value}</span>`).join('')}</div><p>${item.summary}</p><p class="price">${item.price} <small>${C.ui.perNightFrom}</small></p>${link(page.detailText.relatedTitle, item.route, 'text-link')}</div></article>`).join('')}</div></div></section>${globalCta()}</main>`;
}

function detailPage(item, kind, parent) {
  const page = kind === 'core' ? C.coreOfferingsPage : kind === 'feature' ? C.featurePage : C.extensionPage;
  const text = page.detailText;
  const collection = kind === 'core' ? C.coreOfferings : kind === 'feature' ? C.featureItems : C.extensionItems;
  const related = collection.filter(entry => entry.id !== item.id).slice(0, 3);
  return `<main id="main">${innerHero({ title: item.name, summary: item.summary, image: item.image, imageAlt: item.imageAlt }, parent)}
    <section class="section"><div class="shell detail-intro"><div class="prose reveal"><p class="eyebrow">${text.eyebrow}</p><h2>${text.title}</h2><p class="lede">${item.detail}</p><h2>${text.noticeTitle}</h2><p>${item.detail}</p></div><aside class="detail-aside reveal">${item.facts.map(fact => `<div class="fact-row"><span>${fact.label}</span><strong>${fact.value}</strong></div>`).join('')}<div style="margin-top:28px">${link(text.ctaLabel, '/contact', 'button solid')}</div></aside></div></section>
    ${kind === 'core' ? `<section class="section sm tint"><div class="shell"><p class="eyebrow">${text.eyebrow}</p><h2>${text.amenitiesTitle}</h2><div class="amenities reveal">${item.features.map(feature => `<div class="amenity">${feature}</div>`).join('')}</div></div></section><section class="section"><div class="shell gallery reveal"><div>${image(item.image, item.imageAlt)}</div><div class="gallery-side">${item.gallery.map(media => image(media.image, media.alt)).join('')}</div></div></section>` : ''}
    <section class="section tint"><div class="shell">${sectionHead({ eyebrow: text.relatedEyebrow || C.globalCta.eyebrow, title: text.relatedTitle, summary: text.relatedSummary })}<div class="media-grid">${related.map(kind === 'core' ? coreCard : contentCard).join('')}</div></div></section>
    ${globalCta()}
  </main>`;
}

function genericListPage(page, items) {
  return `<main id="main">${innerHero(page.hero)}<section class="section"><div class="shell">${sectionHead(page.section)}<div class="media-grid">${items.map(contentCard).join('')}</div></div></section><section class="section sm dark"><div class="shell story-grid reveal"><div class="display">${page.statement.title}</div><div class="story-copy"><p style="color:rgba(255,255,255,.72)">${page.statement.summary}</p></div></div></section>${globalCta()}</main>`;
}

function opportunitiesPage() {
  const p = C.opportunitiesPage;
  return `<main id="main">${innerHero(p.hero)}<section class="section"><div class="shell story-grid reveal"><div><p class="eyebrow">${p.intro.eyebrow}</p><div class="display">${p.intro.title}</div></div><div class="story-copy">${p.intro.paragraphs.map(text => `<p>${text}</p>`).join('')}</div></div></section><section class="section tint"><div class="shell">${sectionHead(p.section)}<div class="job-list">${C.opportunityItems.map(item => link(`<div><span>${item.group}</span><h3>${item.title}</h3></div><span>${item.location} · ${item.engagementType}</span><span>${p.listAction}</span><b>${C.ui.moreArrow}</b>`, item.route, 'job-row reveal')).join('')}</div></div></section>${globalCta(p.cta)}</main>`;
}

function opportunityDetail(item, parent) {
  const t = C.opportunitiesPage.detailText;
  return `<main id="main">${innerHero({ title: item.title, summary: item.summary, image: item.image, imageAlt: item.imageAlt }, parent)}<section class="section"><div class="shell content-grid"><article class="prose reveal"><h2>${t.dutiesTitle}</h2><ul>${item.responsibilities.map(text => `<li>${text}</li>`).join('')}</ul><h2>${t.requirementsTitle}</h2><ul>${item.requirements.map(text => `<li>${text}</li>`).join('')}</ul><h2>${t.benefitsTitle}</h2><p>${t.benefits}</p><h2>${t.applyTitle}</h2><p>${t.applyPrefix} <a class="text-link" href="${item.contactHref}">${item.contact}</a>${t.applySuffix}</p></article><aside class="sidebar reveal"><div class="sidebar-block"><small>${t.groupLabel}</small>${item.group}</div><div class="sidebar-block"><small>${t.locationLabel}</small>${item.location}</div><div class="sidebar-block"><small>${t.typeLabel}</small>${item.engagementType}</div><div class="sidebar-block">${link(t.backLabel, '/careers', 'text-link')}</div></aside></div></section></main>`;
}

function newsPage() {
  const p = C.newsPage;
  const categories = ['全部', ...new Set(C.articles.map(item => item.category))];
  const active = new URLSearchParams(window.templateRoute.search).get('category') || '全部';
  const filtered = active === '全部' ? C.articles : C.articles.filter(item => item.category === active);
  return `<main id="main">${innerHero(p.hero)}<section class="section"><div class="shell">${sectionHead(p.section)}<div class="news-categories">${categories.map(name => `<a href="${name === '全部' ? '/news' : '/news?category=' + encodeURIComponent(name)}" class="${active===name?'active':''}">${name}</a>`).join('')}</div><div class="media-grid">${filtered.map(item => `<article class="media-card reveal">${link(`<span class="image-wrap">${image(item.image, item.imageAlt)}</span><div class="card-meta"><span>${item.date}</span><span>${item.category}</span><span>作者：雾岭山居内容团队</span></div><h3>${item.title}</h3><p>${item.excerpt}</p>`, item.route)}</article>`).join('')}</div></div></section>${globalCta()}</main>`;
}

function articlePage(item, parent) {
  const t = C.newsPage.detailText;
  const related = C.articles.filter(article => article.id !== item.id).slice(0, 3);
  return `<main id="main">${innerHero({ title: item.title, summary: item.lead, image: item.image, imageAlt: item.imageAlt }, parent)}<article class="section"><div class="shell content-grid"><div class="prose reveal"><p class="eyebrow">${item.category} · ${item.date} · 作者：雾岭山居内容团队</p>${item.body.map((text, index) => `<section><h2>${item.sectionTitles?.[index] || ['出发前先确认','途中注意事项','抵达后的安排'][index] || '更多建议'}</h2><p>${text}</p></section>`).join('')}<h2>${t.noticeTitle}</h2><p>${t.notice}</p></div><aside class="sidebar reveal"><div class="sidebar-block"><small>${t.categoryLabel}</small>${item.category}</div><div class="sidebar-block"><small>${t.dateLabel}</small>${item.date}</div><div class="sidebar-block"><small>${t.contactLabel}</small>${C.site.contact.phone}</div><div class="sidebar-block">${link(t.backLabel, '/news', 'text-link')}</div></aside></div></article><section class="section tint"><div class="shell">${sectionHead({ eyebrow: t.relatedEyebrow, title: t.relatedTitle, summary: t.relatedSummary })}${articleList(related)}</div></section></main>`;
}

function contactPage(currentRoute) {
  const p = C.contactPages.contact;
  const labels = p.contactLabels;
  const info = C.site.contact;
  return `<main id="main">${innerHero(p.hero)}${subnav(C.contactPages.submenu, currentRoute)}<section class="section"><div class="shell contact-grid"><div class="reveal"><p class="eyebrow">${p.eyebrow}</p><h2>${p.title}</h2><p class="lede">${p.summary}</p><div class="contact-list"><div class="contact-item"><small>${labels.address}</small>${info.address}</div><div class="contact-item"><small>${labels.phone}</small><span>${info.phone}</span></div><div class="contact-item"><small>${labels.email}</small><span>${info.email}</span></div><div class="contact-item"><small>${labels.hours}</small>${info.businessHours}</div></div></div><form class="form-grid reveal" data-contact-form>${p.form.fields.map((field, index) => formField(field, index, 'contact')).join('')}<button class="button solid" type="submit">${p.form.submitLabel}</button><p class="form-status" data-form-status aria-live="polite"></p></form></div></section></main>`;
}

function directionsPage(currentRoute) {
  const p = C.contactPages.directions;
  return `<main id="main">${innerHero(p.hero, { label: C.navigation[7].label, route: '/contact' })}${subnav(C.contactPages.submenu, currentRoute)}<section class="section"><div class="shell content-grid"><article class="prose reveal">${p.sections.map(section => `<h2>${section.title}</h2><p>${section.body}</p>`).join('')}</article><aside class="sidebar reveal">${p.sidebar.map(item => `<div class="sidebar-block"><small>${item.label}</small>${item.href ? `<a href="${item.href}">${item.value}</a>` : item.value}</div>`).join('')}<div class="sidebar-block">${link(p.cta.label, p.cta.route, 'button solid')}</div></aside></div></section></main>`;
}

function faqPage(currentRoute) {
  const p = C.contactPages.faq;
  return `<main id="main">${innerHero(p.hero, { label: C.navigation[7].label, route: '/contact' })}${subnav(C.contactPages.submenu, currentRoute)}<section class="section"><div class="shell">${sectionHead(p.section)}<div class="faq reveal">${p.items.map(item => `<details><summary>${item.question}</summary><p>${item.answer}</p></details>`).join('')}</div></div></section>${globalCta()}</main>`;
}

function notFoundPage() {
  const p = C.notFound;
  return `<main id="main" class="not-found"><div><strong>${p.code}</strong><h1>${p.title}</h1><p>${p.summary}</p>${link(p.buttonLabel, p.buttonRoute, 'button solid')}</div></main>`;
}

function applySeo(seo) {
  const data = seo || C.site.defaultSeo;
  document.documentElement.lang = C.site.language;
  document.title = data.title || C.site.defaultSeo.title;
  let description = document.querySelector('meta[name="description"]');
  if (!description) {
    description = document.createElement('meta');
    description.name = 'description';
    document.head.appendChild(description);
  }
  description.content = data.description || C.site.defaultSeo.description;
  document.querySelector('meta[name="theme-color"]').content = C.site.themeColor;
}

function pageSeo(route) {
  if (route.type.endsWith('Detail')) return route.data.seo;
  return route.data.seo || C.site.defaultSeo;
}

function render() {
  const path = cleanPath(window.templateRoute.pathname);
  const route = routes.get(path) || { type: 'notFound', data: C.notFound, route: path };
  applySeo(pageSeo(route));
  let content;
  switch (route.type) {
    case 'home': content = homePage(); break;
    case 'aboutStory': content = aboutPage(C.about.story, path, false); break;
    case 'aboutPhilosophy': content = aboutPage(C.about.philosophy, path, true); break;
    case 'coreList': content = coreListPage(); break;
    case 'coreDetail': content = detailPage(route.data, 'core', route.parent); break;
    case 'featureList': content = genericListPage(C.featurePage, C.featureItems); break;
    case 'featureDetail': content = detailPage(route.data, 'feature', route.parent); break;
    case 'extensionList': content = genericListPage(C.extensionPage, C.extensionItems); break;
    case 'extensionDetail': content = detailPage(route.data, 'extension', route.parent); break;
    case 'opportunityList': content = opportunitiesPage(); break;
    case 'opportunityDetail': content = opportunityDetail(route.data, route.parent); break;
    case 'newsList': content = newsPage(); break;
    case 'articleDetail': content = articlePage(route.data, route.parent); break;
    case 'contact': content = contactPage(path); break;
    case 'directions': content = directionsPage(path); break;
    case 'faq': content = faqPage(path); break;
    default: content = notFoundPage();
  }
  app.innerHTML = link(C.ui.skipToContent, '#main', 'skip-link') + header(path) + content + footer();
  bindInteractions();
  window.scrollTo(0, 0);
}

function bindInteractions() {
  const headerElement = document.querySelector('[data-header]');
  const onScroll = () => headerElement?.classList.toggle('scrolled', scrollY > 24);
  onScroll();
  window.onscroll = onScroll;

  const toggle = document.querySelector('[data-menu-toggle]');
  const panel = document.querySelector('[data-mobile-panel]');
  toggle?.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    toggle.setAttribute('aria-label', isOpen ? C.ui.openMenu : C.ui.closeMenu);
    panel.classList.toggle('open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
  });

  document.querySelectorAll('[data-link]').forEach(anchor => anchor.addEventListener('click', event => {
    const url = new URL(anchor.href, location.href);
    if (url.origin === location.origin) {
      event.preventDefault();
      history.pushState({}, '', url.pathname);
      document.body.classList.remove('menu-open');
      render();
    }
  }));

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

  document.querySelector('[data-query-form]')?.addEventListener('submit', event => {
    event.preventDefault();
    location.hash = C.queryForm.submitRoute;
    render();
  });

  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item === button));
    document.querySelectorAll('[data-room-type]').forEach(card => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.roomType !== button.dataset.filter;
    });
  }));

  document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
    event.preventDefault();
    event.currentTarget.querySelector('[data-form-status]').textContent = C.ui.formSaved;
    event.currentTarget.reset();
  });
}

addEventListener('popstate', render);
render();
