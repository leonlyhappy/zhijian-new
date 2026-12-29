import { siteContent, nav, pages, productPaths, newsItems } from './site-content.js';

const app = document.querySelector('#app');
const { seo, brand, header: headerContent, footer: footerContent, home: homeContent, labels, productIndex, contact, notFound: notFoundContent } = siteContent;
let mobileOpen = false;
let openMobileGroup = '';
let heroSlide = 0;
let heroTimer;

const esc = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
const icon = (name) => ({
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 4.5C13 4.5 7 7.3 5 13.2c3.2-2.4 6.2-3.5 9.7-4.2-4 1.8-6.8 4.2-8.8 7.7-.7 1.3-.9 2.2-.9 2.8"/><path d="M5.2 16.8c5 .8 10.2-1.4 12.5-5.2 1.4-2.3 1.8-4.8 1.8-7.1Z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>'
})[name] || '';

const button = (label, href, variant = '') => `<a class="route-link btn ${variant}" href="${href}"><span>${esc(label)}</span>${icon('arrow')}</a>`;
const sectionTitle = (eyebrow, title, intro = '') => `<div class="section-heading reveal"><span>${esc(eyebrow)}</span><h2>${esc(title)}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}</div>`;

function header() {
  const current = window.templateRoute.pathname;
  return `
    <header class="site-header ${current === '/' ? 'home-header' : ''}">
      <a class="brand-mark route-link" href="/" aria-label="${esc(brand.logoAlt)}">
        <img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span><b>${esc(brand.name)}</b><small>${esc(brand.nameEn)}</small></span>
      </a>
      <button class="mobile-trigger" aria-label="${mobileOpen ? esc(headerContent.mobileCloseLabel) : esc(headerContent.mobileOpenLabel)}" aria-expanded="${mobileOpen}"><i></i><i></i><i></i></button>
      <nav class="desktop-nav" aria-label="${esc(headerContent.navAria)}">
        ${nav.map((item) => `
          <div class="nav-item ${item.href === '/' ? current === '/' : current.startsWith(item.href.split('/').slice(0, 2).join('/')) ? 'active' : ''}">
            <a class="route-link nav-primary" href="${item.href}"><span>${esc(item.label)}</span><small>${esc(item.en)}</small></a>
            ${item.children ? `
              <div class="mega-menu">
                <div class="mega-intro"><small>${esc(item.en)}</small><strong>${esc(item.label)}</strong><p>${esc(headerContent.megaIntroPrefix)}${esc(item.label)}${esc(headerContent.megaIntroSuffix)}</p></div>
                <div class="mega-links">
                  ${item.children.map((child) => `
                    <div class="mega-group">
                      <a class="route-link mega-parent" href="${child.href}"><span>${esc(child.label)}<small>${esc(child.desc || '')}</small></span>${icon('arrow')}</a>
                      ${child.children ? `<div class="third-links">${child.children.map((third) => `<a class="route-link" href="${third.href}">${esc(third.label)}</a>`).join('')}</div>` : ''}
                    </div>`).join('')}
                </div>
              </div>` : ''}
          </div>`).join('')}
      </nav>
      <a class="header-contact route-link" href="${headerContent.contactHref}">${esc(headerContent.contactLabel)}</a>
    </header>
    <div class="mobile-panel ${mobileOpen ? 'open' : ''}" aria-hidden="${!mobileOpen}">
      <div class="mobile-nav-head"><span>${esc(headerContent.mobilePanelTitle)}</span><small>${esc(brand.nameEn)}</small></div>
      ${nav.map((item) => `
        <div class="mobile-nav-item ${openMobileGroup === item.href ? 'expanded' : ''}">
          <div class="mobile-nav-line"><a class="route-link" href="${item.href}">${esc(item.label)}<small>${esc(item.en)}</small></a>${item.children ? `<button class="mobile-expand" data-group="${item.href}" aria-label="${esc(headerContent.mobileExpandPrefix + item.label)}">＋</button>` : ''}</div>
          ${item.children ? `<div class="mobile-subnav">${item.children.map((child) => `<div><a class="route-link" href="${child.href}">${esc(child.label)}</a>${child.children ? `<div>${child.children.map((third) => `<a class="route-link third" href="${third.href}">${esc(third.label)}</a>`).join('')}</div>` : ''}</div>`).join('')}</div>` : ''}
        </div>`).join('')}
      <a class="mobile-contact route-link" href="${headerContent.contactHref}">${esc(headerContent.mobileContactLabel)}</a>
    </div>`;
}

function footer() {
  return `
    <footer class="site-footer">
      <div class="footer-main wrap">
        <div class="footer-brand"><div class="footer-logo"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><strong>${esc(brand.name)}</strong></div><p>${esc(brand.tagline)}</p><p>${esc(brand.summary)}</p></div>
        ${footerContent.groups.map((group) => `<div class="footer-links"><h3>${esc(group.title)}</h3>${group.links.map(([label, href]) => `<a class="route-link" href="${href}">${esc(label)}</a>`).join('')}</div>`).join('')}
        <div class="footer-contact"><h3>${esc(footerContent.contactTitle)}</h3>${footerContent.contacts.map((item) => `<p>${icon(item.icon)}<span><small>${esc(item.label)}</small>${esc(item.value)}</span></p>`).join('')}</div>
      </div>
      <div class="footer-bottom wrap"><span>${esc(footerContent.copyright)}</span><span>${esc(footerContent.legalNote)}</span></div>
    </footer>`;
}

function home() {
  const slides = homeContent.slides;
  const slide = slides[heroSlide % slides.length];
  const verticalName = brand.verticalName.join('<br>');
  const verticalSupport = brand.verticalSupport.join('<br>');
  return `
    <main id="main-content">
      <section class="home-hero" style="--hero-image:url('${new URL(slide.image,document.baseURI).href}')" aria-label="${esc(slide.imageAlt)}">
        <div class="hero-shade"></div>
        <div class="hero-vertical"><b>${verticalName}</b><span></span><small>${verticalSupport}</small></div>
        <div class="hero-copy"><span class="hero-kicker">${esc(slide.kicker)}</span><h1>${esc(slide.title)}</h1><p>${esc(slide.body)}</p><div class="hero-actions">${button(...homeContent.primaryCta)}${button(homeContent.secondaryCta[0], homeContent.secondaryCta[1], 'outline')}</div></div>
        <div class="hero-pager" aria-label="${esc(homeContent.pagerAria)}">${slides.map((_, i) => `<button class="hero-dot ${i === heroSlide ? 'active' : ''}" data-slide="${i}" aria-label="${esc(homeContent.slideAriaPrefix)} ${i + 1} ${esc(homeContent.slideAriaSuffix)}"><span>${String(i + 1).padStart(2, '0')}</span></button>`).join('')}</div>
        <a class="route-link hero-scroll" href="#home-products"><span>${esc(homeContent.scrollLabel)}</span><i></i></a>
      </section>
      <section class="home-products section" id="home-products"><div class="wrap">
        ${sectionTitle(homeContent.featured.eyebrow, homeContent.featured.title, homeContent.featured.intro)}
        <div class="editorial-products">${homeContent.featured.items.map((item, i) => `<article class="editorial-product reveal ${i % 2 ? 'reverse' : ''}"><a class="route-link product-image" href="${item.href}"><img src="${item.image}" alt="${esc(item.imageAlt)}"></a><div class="product-copy"><span class="product-no">${esc(item.number)}</span><small>${esc(item.category)}</small><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p>${button(homeContent.featured.itemCta, item.href, 'text')}</div></article>`).join('')}</div>
        <div class="center-action reveal">${button(...homeContent.featured.allCta)}</div>
      </div></section>
      <section class="taste-section section"><div class="taste-image reveal"><img src="${homeContent.quality.image}" alt="${esc(homeContent.quality.imageAlt)}"></div><div class="taste-content">
        ${sectionTitle(homeContent.quality.eyebrow, homeContent.quality.title, homeContent.quality.intro)}
        <div class="taste-list">${homeContent.quality.items.map((item) => `<a class="route-link reveal" href="${homeContent.quality.href}"><span>${esc(item[0])}</span><div><h3>${esc(item[1])}</h3><p>${esc(item[2])}</p></div>${icon('arrow')}</a>`).join('')}</div>
      </div></section>
      <section class="brand-story section"><div class="wrap brand-story-grid"><div class="brand-story-copy">${sectionTitle(homeContent.story.eyebrow, homeContent.story.title, homeContent.story.intro)}<blockquote>${esc(homeContent.story.quote)}</blockquote>${button(...homeContent.story.cta)}</div><div class="story-collage reveal"><img class="story-main" src="${homeContent.story.primaryImage}" alt="${esc(homeContent.story.primaryImageAlt)}"><img class="story-small" src="${homeContent.story.secondaryImage}" alt="${esc(homeContent.story.secondaryImageAlt)}"><span>${esc(homeContent.story.number)}<small>${esc(homeContent.story.numberLabel)}</small></span></div></div></section>
      <section class="home-cta" style="--section-image:url('${new URL(homeContent.finalCta.backgroundImage,document.baseURI).href}')"><div class="wrap reveal"><span>${esc(homeContent.finalCta.eyebrow)}</span><h2>${esc(homeContent.finalCta.title)}</h2><p>${esc(homeContent.finalCta.body)}</p><div>${button(...homeContent.finalCta.primaryCta)}${button(homeContent.finalCta.secondaryCta[0], homeContent.finalCta.secondaryCta[1], 'light')}</div></div></section>
    </main>`;
}

function breadcrumbs(path, title) {
  const top = nav.find((item) => item.href !== '/' && path.startsWith(`/${item.href.split('/')[1]}`));
  return `<nav class="breadcrumbs" aria-label="${esc(labels.breadcrumbAria)}"><a class="route-link" href="/">${esc(labels.home)}</a><span>/</span>${top ? `<a class="route-link" href="${top.href}">${esc(top.label)}</a><span>/</span>` : ''}<b>${esc(title)}</b></nav>`;
}

const pageHero = (page, path) => `<section class="page-hero" style="--page-image:url('${new URL(page.image || labels.defaultHeroImage,document.baseURI).href}')"><div class="page-hero-shade"></div><div class="wrap page-hero-content">${breadcrumbs(path, page.title)}<span>${esc(page.eyebrow)}</span><h1>${esc(page.title)}</h1><p>${esc(page.intro)}</p></div></section>`;
const storyPage = (page) => `<section class="section story-page"><div class="wrap split-story"><div class="reveal"><span class="vertical-label">${esc(labels.storyVerticalLabel)}</span><img src="${page.image}" alt="${esc(labels.storyImageAlt)}"></div><div class="story-prose reveal">${page.paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}<blockquote>${esc(page.quote)}</blockquote></div></div><div class="wrap stat-row">${page.stats.map((item) => `<div class="reveal"><strong>${esc(item[0])}</strong><span>${esc(item[1])}</span></div>`).join('')}</div></section>`;
const timelinePage = (page) => `<section class="section"><div class="wrap">${sectionTitle(labels.timelineEyebrow, labels.timelineTitle)}<div class="timeline">${page.timeline.map((item, i) => `<article class="reveal ${i % 2 ? 'right' : ''}"><span>${esc(item[0])}</span><div><small>${String(i + 1).padStart(2, '0')}</small><h3>${esc(item[1])}</h3><p>${esc(item[2])}</p></div></article>`).join('')}</div></div></section>`;
const valuesPage = (page) => `<section class="section"><div class="wrap principle-grid">${page.features.map((item) => `<a class="route-link principle reveal" href="${item[3]}"><span>${esc(item[0])}</span><h2>${esc(item[1])}</h2><p>${esc(item[2])}</p><b>${esc(labels.principleCta)} ${icon('arrow')}</b></a>`).join('')}</div></section>`;
const detailPage = (page) => `<section class="section"><div class="wrap detail-intro"><div class="detail-image reveal"><img src="${page.image}" alt="${esc(page.title)}"></div><div class="detail-sections">${page.sections.map((item, i) => `<article class="reveal"><span>${String(i + 1).padStart(2, '0')}</span><div><h2>${esc(item[0])}</h2><p>${esc(item[1])}</p></div></article>`).join('')}</div></div>${page.facts ? `<div class="wrap fact-strip">${page.facts.map((text) => `<span>${icon('leaf')}${esc(text)}</span>`).join('')}</div>` : ''}</section>`;
const peoplePage = (page) => `<section class="section"><div class="wrap people-grid">${page.people.map((item, i) => `<article class="person reveal"><div class="person-photo"><img src="${labels.peopleImages[i]}" alt="${esc(item[0])}"><span>${String(i + 1).padStart(2, '0')}</span></div><small>${esc(item[1])}</small><h2>${esc(item[0])}</h2><p>${esc(item[2])}</p></article>`).join('')}</div></section>`;

function productCard(path) {
  const page = pages[path];
  return `<a class="route-link tea-card reveal" href="${path}"><div><img src="${page.image}" alt="${esc(page.title)}"><span>${esc(page.specs[0][1])}</span></div><small>${esc(page.eyebrow)}</small><h3>${esc(page.title)}</h3><p>${esc(page.intro)}</p><b>${esc(labels.productCardCta)} ${icon('arrow')}</b></a>`;
}

const productsPage = () => `<section class="section"><div class="wrap filter-head"><span>${esc(productIndex.countLabel)}</span><div>${productIndex.filters.map((item, i) => `<button class="product-filter ${i === 0 ? 'active' : ''}" data-filter="${esc(item.value)}">${esc(item.label)}</button>`).join('')}</div></div><div class="wrap tea-grid">${productPaths.map(productCard).join('')}</div></section>`;
const collectionPage = (page) => `<section class="section"><div class="wrap collection-aside"><aside><span>${esc(page.eyebrow)}</span><h2>${esc(labels.collectionTitle)}</h2><p>${esc(labels.collectionIntro)}</p></aside><div class="tea-grid compact">${page.items.map(productCard).join('')}</div></div></section>`;
const productPage = (page) => `<section class="section product-detail"><div class="wrap product-detail-grid"><div class="product-gallery reveal"><img src="${page.image}" alt="${esc(page.title)}"><span>${esc(labels.galleryNotice)}</span></div><div class="product-info reveal"><small>${esc(page.eyebrow)}</small><h2>${esc(page.title)}</h2><p>${esc(page.intro)}</p><dl>${page.specs.map((item) => `<div><dt>${esc(item[0])}</dt><dd>${esc(item[1])}</dd></div>`).join('')}</dl><div class="product-actions">${button(...labels.productPrimaryCta)}${button(labels.productSecondaryCta[0], labels.productSecondaryCta[1], 'outline-dark')}</div></div></div></section><section class="brew-note"><div class="wrap"><span>${esc(labels.productNote.eyebrow)}</span><h2>${esc(labels.productNote.title)}</h2><p>${esc(labels.productNote.body)}</p></div></section>`;
const servicePage = (page) => `<section class="section"><div class="wrap service-layout"><div>${sectionTitle(...labels.serviceHeading)}<div class="service-steps">${page.steps.map((item) => `<article class="reveal"><span>${esc(item[0])}</span><div><h3>${esc(item[1])}</h3><p>${esc(item[2])}</p></div></article>`).join('')}</div>${button(page.cta, headerContent.contactHref)}</div><div class="service-image reveal"><img src="${page.image}" alt="${esc(page.title)}"><div><b>${esc(labels.serviceNoticeTitle)}</b><p>${esc(labels.serviceNoticeBody)}</p></div></div></div></section>`;
const guidePage = (page) => `<section class="section"><div class="wrap metric-row">${page.metrics.map((item) => `<div class="reveal"><strong>${esc(item[0])}</strong><span>${esc(item[1])}</span></div>`).join('')}</div><div class="wrap guide-grid">${page.sections.map((item, i) => `<article class="reveal"><span>${String(i + 1).padStart(2, '0')}</span><h2>${esc(item[0])}</h2><p>${esc(item[1])}</p></article>`).join('')}</div><div class="wrap guide-tip"><b>${esc(labels.guideTipTitle)}</b><p>${esc(labels.guideTipBody)}</p></div></section>`;
const newsPage = (page) => `<section class="section"><div class="wrap"><div class="news-categories"><a class="route-link ${page.category === '全部' ? 'active' : ''}" href="/news">全部</a>${['品牌动态','岩茶课堂','茶会活动'].map((name, i) => `<a class="route-link ${page.category === name ? 'active' : ''}" href="${['/news/brand','/news/mountain','/news/events'][i]}">${name}</a>`).join('')}</div><div class="news-list">${newsItems.filter((item) => page.category === '全部' || item.category === page.category).map((item, i) => `<a class="route-link news-row reveal" href="${item.href}"><div class="news-photo"><img src="${item.image}" alt="${esc(item.title)}"><span>${String(i + 1).padStart(2, '0')}</span></div><div><small>${esc(item.category)} · 作者：岩上茶事内容团队 · 发布：${esc(item.date)}</small><h2>${esc(item.title)}</h2><p>${esc(item.summary)}</p><b>${esc(labels.newsCta)} ${icon('arrow')}</b></div></a>`).join('')}</div></div></section>`;
const articlePage = (page) => `<article class="section"><div class="wrap article-layout"><aside class="article-meta">${page.meta.map((text) => `<span>${esc(text)}</span>`).join('')}</aside><div class="article-body"><img src="${page.image}" alt="${esc(page.title)}">${page.sections ? page.sections.map((section) => `<section><h2>${esc(section[0])}</h2><p>${esc(section[1])}</p></section>`).join('') : page.paragraphs.map((text, i) => `<section><h2>${['品鉴背景','观察方法','实践建议'][i] || '延伸阅读'}</h2><p>${esc(text)}</p></section>`).join('')}<div class="article-sign">${esc(labels.articleAuthor)}</div>${button(...labels.articleCta)}</div></div></article>`;
const faqItems = [
['第一次买岩茶，怎样选入门口味？','先说清楚自己常喝的茶和对焙火香的接受程度。喜欢清扬香气可以从轻火茶试起，喜欢醇厚汤感可以比较中火茶；先买小规格更容易找到偏好。'],
['岩茶和红茶应该怎样保存？','避光、防潮、隔绝异味，并保持包装密封。日常饮用尽量分装，减少反复开封；储藏条件与包装方式会影响风味变化。'],
['岩茶冲泡一定要用沸水吗？','盖碗冲泡通常可以先用沸水快速出汤，再按茶量与个人口味调整。想喝得淡一些，先缩短出汤时间。'],
['如何比较两款茶的香气和滋味？','使用相同器具、投茶量、水温和出汤时间，先看香气，再比较茶汤厚薄、苦涩转化和回甘。记录每泡变化，比只喝一口更可靠。'],
['送礼时怎样确定茶品组合？','确认预算、收礼人的饮茶习惯、包装规格和交付日期。若不了解对方口味，可以搭配风格不同的小规格茶品。'],
['到店品鉴需要提前准备什么？','提前说明人数、日期、喜欢的茶类和是否有赠礼需求。出行前请确认门店地址、营业时间及预约安排。'],
['企业茶礼如何确认交付内容？','将茶品名称、规格、包装样式、祝福卡、收货地址和验收方式写进清单，确认打样与交付时间后再安排制作。'],
['合作咨询需要提供哪些信息？','建议准备所在城市、门店条件、经营经验、资金计划和预计时间。双方应核对合同、费用、供货和退出条款。']
];
const faqPage = () => `<section class="section"><div class="wrap faq-list">${faqItems.map((item, i) => `<details><summary><span>${String(i+1).padStart(2,'0')}</span>${esc(item[0])}</summary><p>${esc(item[1])}</p></details>`).join('')}</div></section>`;
const cooperationPage = (page) => `<section class="section"><div class="wrap advantage-grid">${page.advantages.map((item, i) => `<article class="reveal"><span>${String(i + 1).padStart(2, '0')}</span><h2>${esc(item[0])}</h2><p>${esc(item[1])}</p></article>`).join('')}</div><div class="wrap cooperation-banner reveal"><div><small>${esc(labels.cooperationEyebrow)}</small><h2>${esc(labels.cooperationTitle)}</h2><p>${esc(labels.cooperationBody)}</p></div>${button(...labels.cooperationCta)}</div></section>`;
const processPage = (page) => `<section class="section"><div class="wrap process-list">${page.steps.map((item, i) => `<article class="reveal"><div><small>${esc(labels.processStepLabel)}</small><span>${esc(item[0])}</span></div><h2>${esc(item[1])}</h2><p>${esc(item[2])}</p>${i < page.steps.length - 1 ? '<i></i>' : ''}</article>`).join('')}</div><div class="center-action">${button(...labels.processCta)}</div></section>`;

function contactPage() {
  const form = contact.form;
  return `<section class="section contact-section"><div class="wrap contact-grid"><div><span class="eyebrow">${esc(contact.eyebrow)}</span><h2>${esc(contact.title)}</h2><p>${esc(contact.intro)}</p><div class="contact-details">${contact.details.map((item) => `<p>${icon(item.icon)}<span><small>${esc(item.label)}</small><b>${esc(item.value)}</b><em>${esc(item.note)}</em></span></p>`).join('')}</div></div><form class="contact-form" id="contact-form"><div class="form-row"><label>${esc(form.nameLabel)}<input name="name" required placeholder="${esc(form.namePlaceholder)}"></label><label>${esc(form.phoneLabel)}<input name="phone" required inputmode="tel" placeholder="${esc(form.phonePlaceholder)}"></label></div><label>${esc(form.typeLabel)}<select name="type" required><option value="">${esc(form.typePlaceholder)}</option>${form.typeOptions.map((option) => `<option>${esc(option)}</option>`).join('')}</select></label><label>${esc(form.messageLabel)}<textarea name="message" required rows="5" placeholder="${esc(form.messagePlaceholder)}"></textarea></label><label class="checkbox"><input type="checkbox" required><span>${esc(form.privacyNotice)}</span></label><button class="btn submit-btn" type="submit"><span>${esc(form.submitLabel)}</span>${icon('arrow')}</button><p class="form-status" role="status"></p></form></div></section><section class="location-strip" style="--section-image:url('${new URL(contact.location.backgroundImage,document.baseURI).href}')"><div class="wrap"><span>${esc(contact.location.eyebrow)}</span><h2>${esc(contact.location.title)}</h2><p>${esc(contact.location.body)}</p></div></section>`;
}

function bodyFor(page) {
  const renderers = { story: storyPage, timeline: timelinePage, values: valuesPage, detail: detailPage, people: peoplePage, products: productsPage, collection: collectionPage, product: productPage, service: servicePage, guide: guidePage, news: newsPage, article: articlePage, faq: faqPage, cooperation: cooperationPage, process: processPage, contact: contactPage };
  return (renderers[page.kind] || detailPage)(page);
}

const notFound = () => `<main id="main-content" class="not-found"><span>${esc(notFoundContent.code)}</span><h1>${esc(notFoundContent.title)}</h1><p>${esc(notFoundContent.body)}</p>${button(...notFoundContent.cta)}</main>`;

function updateMetadata(page, path) {
  document.documentElement.lang = seo.language;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', seo.themeColor);
  document.querySelector('meta[name="description"]')?.setAttribute('content', page?.intro || seo.description);
  document.title = path === '/' ? seo.homeTitle : page ? seo.titleTemplate.replace('{pageTitle}', page.title) : seo.notFoundTitle;
}

function render({ scroll = true } = {}) {
  clearInterval(heroTimer);
  const path = window.templateRoute.pathname.replace(/\/$/, '') || '/';
  const page = pages[path];
  document.body.classList.toggle('menu-open', mobileOpen);
  app.innerHTML = `${header()}${path === '/' ? home() : page ? `<main id="main-content">${pageHero(page, path)}${bodyFor(page)}</main>` : notFound()}${footer()}`;
  updateMetadata(page, path);
  bind();
  requestAnimationFrame(observeReveals);
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  if (path === '/' && homeContent.slides.length > 1) heroTimer = setInterval(() => { heroSlide = (heroSlide + 1) % homeContent.slides.length; render({ scroll: false }); }, 7000);
}

function bind() {
  document.querySelectorAll('a.route-link').forEach((link) => link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    const url = new URL(href, location.origin);
    if (url.origin !== location.origin) return;
    event.preventDefault();
    mobileOpen = false;
    history.pushState({}, '', url.pathname + url.hash);
    render();
    if (url.hash) requestAnimationFrame(() => document.querySelector(url.hash)?.scrollIntoView({ behavior: 'smooth' }));
  }));
  document.querySelector('.mobile-trigger')?.addEventListener('click', () => { mobileOpen = !mobileOpen; render({ scroll: false }); });
  document.querySelectorAll('.mobile-expand').forEach((element) => element.addEventListener('click', () => { openMobileGroup = openMobileGroup === element.dataset.group ? '' : element.dataset.group; render({ scroll: false }); }));
  document.querySelectorAll('.hero-dot').forEach((element) => element.addEventListener('click', () => { heroSlide = Number(element.dataset.slide); render({ scroll: false }); }));
  document.querySelectorAll('.product-filter').forEach((element) => element.addEventListener('click', () => {
    document.querySelectorAll('.product-filter').forEach((item) => item.classList.toggle('active', item === element));
    document.querySelectorAll('.tea-card').forEach((card) => {
      const page = pages[new URL(card.href).pathname];
      card.hidden = element.dataset.filter !== 'all' && page.specs[0][1] !== element.dataset.filter;
    });
  }));
  document.querySelector('#contact-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    event.currentTarget.querySelector('.form-status').textContent = contact.form.successMessage;
    event.currentTarget.reset();
  });
}

function observeReveals() {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

window.addEventListener('popstate', () => { mobileOpen = false; render(); });
render();
