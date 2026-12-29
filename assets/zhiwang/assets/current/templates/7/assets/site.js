(() => {
  "use strict";

  const content = window.SITE_CONTENT;
  if (!content) {
    document.getElementById("app").innerHTML = "<main class='admin-shell'><h1>网站内容配置未加载</h1></main>";
    return;
  }

  const {
    brand, seo, images, contact, navigation, footer: footerContent, ui, home, about,
    offeringCategories, offerings, offeringsPage, offeringDetail,
    cases, casesPage, caseDetail, articleCategories, articles, articlesPage,
    articleDetail, contactPage, adminPage, notFound
  } = content;

  const cleanPath = () => {
    const path = window.templateRoute.pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "");
    return path || "/";
  };
  const currentPath = cleanPath();
  const lines = (text) => String(text || "").replace(/\n/g, "<br>");
  const rootFor = (href) => href === "/" ? "/" : href.replace(/\/$/, "");
  const isActive = (href) => {
    const root = rootFor(href.split("?")[0].split("#")[0]);
    return root === "/" ? currentPath === "/" : currentPath === root || currentPath.startsWith(`${root}/`);
  };

  function header() {
    const solid = currentPath !== "/";
    const desktop = navigation.map((item) => `
      <div class="nav-item">
        <a class="nav-link ${isActive(item.href) ? "active" : ""}" href="${item.href}">${item.label}${item.children?.length ? '<span class="nav-caret">⌄</span>' : ""}</a>
        ${item.children?.length ? `<div class="dropdown">${item.children.map((child) => `<a href="${child.href}"><span>${child.label}</span><small>→</small></a>`).join("")}</div>` : ""}
      </div>`).join("");
    const mobile = navigation.map((item) => `
      <div class="mobile-group"><a href="${item.href}">${item.label}</a>
        ${item.children?.length ? `<div class="mobile-children">${item.children.map((child) => `<a href="${child.href}">${child.label}</a>`).join("")}</div>` : ""}
      </div>`).join("");
    const brandVisual = `<img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span class="brand-logo-text">${brand.logoText}</span>`;
    return `<header class="site-header ${solid ? "is-solid" : ""}" data-header>
      <div class="container header-inner">
        <a class="brand" href="/" aria-label="${brand.name}${ui.home}">${brandVisual}</a>
        <nav class="desktop-nav" aria-label="${ui.mainNav}">${desktop}</nav>
        <button class="menu-toggle" type="button" aria-label="${ui.openMenu}" aria-expanded="false" data-menu-toggle><span></span><span></span><span></span></button>
      </div>
      <nav class="mobile-panel" aria-label="${ui.mobileNav}" data-mobile-panel>${mobile}<div class="mobile-group"><a href="/contact/">${ui.mobileCta}</a></div></nav>
    </header>`;
  }

  function footer() {
    const navLinks = footerContent.navigationLinks.map((item) => `<a href="${item.href}">${item.label}</a>`).join("");
    const categoryLinks = offeringCategories.slice(0, 4).map((item) => `<a href="/products/?category=${encodeURIComponent(item.name)}">${item.name}</a>`).join("");
    return `<footer class="site-footer"><div class="container"><div class="footer-grid">
      <div class="footer-brand"><a class="brand" href="/"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span class="brand-logo-text">${brand.logoText}</span></a><p>${footerContent.description}</p></div>
      <div><h4>${footerContent.navigationTitle}</h4><div class="footer-links">${navLinks}</div></div>
      <div><h4>${footerContent.categoryTitle}</h4><div class="footer-links">${categoryLinks}</div></div>
      <div><h4>${footerContent.contactTitle}</h4><div class="footer-links"><span>${contact.phoneLabel}：${contact.phoneDisplay}</span><span>${contact.email}</span><a href="/contact/">${footerContent.contactAction}</a><span>${contact.hoursLabel}：${contact.serviceHours}</span></div></div>
    </div><div class="footer-bottom"><div>© ${brand.copyrightYear} ${brand.name}</div><span>${footerContent.disclaimer}</span></div></div></footer>`;
  }

  const pageHero = ({ title, description, image = images.hero }, crumb = title) => `<section class="page-hero">
    <img src="${image}" alt="${title}"><div class="page-hero-content"><div class="breadcrumbs"><a href="/">${ui.home}</a> / ${crumb}</div><h1>${title}</h1><p>${description}</p></div>
  </section>`;

  const caseCard = (item) => `<a class="case-card reveal" href="/cases/${item.slug}/"><img src="${item.image}" alt="${item.title}"><div class="case-meta"><span>${item.metaPrimary}</span><span>${item.metaSecondary}</span></div><h3>${item.title}</h3><p>${item.summary}</p></a>`;
  const offeringCard = (item) => `<a class="product-card reveal" href="/products/${item.slug}/" data-category="${item.category}"><div class="product-image"><img src="${item.image}" alt="${item.name}">${item.badge ? `<span class="product-badge">${item.badge}</span>` : ""}</div><h3>${item.name}</h3><p>${item.subtitle}</p><div class="product-bottom"><span class="price">${item.price}</span><span class="text-link">${ui.viewDetail}</span></div></a>`;
  const articleRow = (item) => `<a class="article-row reveal" href="/news/${item.slug}/"><img src="${item.image}" alt="${item.title}"><div><small>${item.category} · ${item.date} · ${articleDetail.author}</small><h3>${item.title}</h3><p>${item.summary}</p></div></a>`;
  const sectionHead = (section, action = "", href = "") => `<div class="section-head reveal"><div><p class="eyebrow">${section.eyebrow}</p><h2 class="section-title">${lines(section.title)}</h2>${section.lead ? `<p class="section-lead">${section.lead}</p>` : ""}</div>${action ? `<a class="text-link" href="${href}">${action}</a>` : ""}</div>`;

  function renderHome() {
    const feature = articles[0];
    return `${header()}<main id="main-content">
      <section class="hero" data-hero>${home.heroSlides.map((slide, index) => `<div class="hero-slide ${index === 0 ? "active" : ""}" data-slide><img src="${images.hero}" alt="${home.heroImageAlt}"><div class="hero-content"><div class="hero-kicker">${home.heroKicker}</div><h1>${lines(slide.title)}</h1><p>${slide.copy}</p><div class="hero-actions"><a class="button light" href="${home.heroPrimary.href}">${home.heroPrimary.label}</a><a class="button ghost-light" href="${home.heroSecondary.href}">${home.heroSecondary.label}</a></div></div></div>`).join("")}<div class="hero-dots" aria-label="${ui.heroSwitch}">${home.heroSlides.map((_, index) => `<button class="hero-dot ${index === 0 ? "active" : ""}" type="button" aria-label="${ui.heroSwitch} ${index + 1}" data-hero-dot="${index}"></button>`).join("")}</div></section>
      <section class="section" id="about"><div class="container story-grid"><div class="story-media reveal"><img src="${home.intro.image}" alt="${home.intro.imageAlt}"><div class="story-note"><b>${home.intro.metricValue}</b><span>${home.intro.metricLabel}</span></div></div><div class="story-copy reveal"><p class="eyebrow">${home.intro.eyebrow}</p><h2 class="section-title">${lines(home.intro.title)}</h2>${home.intro.paragraphs.map((p) => `<p>${p}</p>`).join("")}<a class="button ghost" href="${home.intro.action.href}">${home.intro.action.label}</a></div></div></section>
      <section class="section soft"><div class="container">${sectionHead(home.categoriesSection, home.categoriesSection.action, "/products/")}<div class="category-grid">${offeringCategories.map((item) => `<a class="category-card reveal" href="/products/?category=${encodeURIComponent(item.name)}"><img src="${item.image}" alt="${item.name}"><span><small>${item.note}</small>${item.name}</span></a>`).join("")}</div></div></section>
      <section class="section"><div class="container">${sectionHead(home.casesSection, home.casesSection.action, "/cases/")}<div class="case-grid">${cases.slice(0, home.casesSection.displayCount).map(caseCard).join("")}</div></div></section>
      <section class="section dark"><div class="container">${sectionHead(home.servicesSection)}<div class="value-strip reveal">${home.servicesSection.items.map((item) => `<div class="value-item"><b>${item.title}</b><span>${item.description}</span></div>`).join("")}</div></div></section>
      <section class="section soft"><div class="container">${sectionHead(home.articlesSection, home.articlesSection.action, "/news/")}<div class="news-layout"><a class="feature-article reveal" href="/news/${feature.slug}/"><img src="${feature.image}" alt="${feature.title}"><div class="article-label">${feature.category} · ${feature.date} · ${articleDetail.author}</div><h2>${feature.title}</h2><p>${feature.summary}</p><span class="text-link">${ui.viewArticle}</span></a><div class="article-list">${articles.slice(1, home.articlesSection.sideCount + 1).map(articleRow).join("")}</div></div></div></section>
    </main>${footer()}`;
  }

  function renderAbout() {
    return `${header()}<main id="main-content">${pageHero(about.hero)}
      <section class="section" id="story"><div class="container story-grid"><div class="story-copy reveal"><p class="eyebrow">${about.story.eyebrow}</p><h2 class="section-title">${lines(about.story.title)}</h2>${about.story.paragraphs.map((p) => `<p>${p}</p>`).join("")}</div><div class="story-media reveal"><img src="${about.story.image}" alt="${about.story.imageAlt}"><div class="story-note"><b>${about.story.metricValue}</b><span>${about.story.metricLabel}</span></div></div></div></section>
      <section class="section soft" id="principles"><div class="container">${sectionHead(about.principles)}<div class="principle-grid">${about.principles.items.map((item) => `<article class="principle reveal"><b>${item.label}</b><h3>${item.title}</h3><p>${item.description}</p></article>`).join("")}</div></div></section>
      <section class="section" id="process"><div class="container">${sectionHead(about.process, about.process.action, "/contact/")}<div class="process">${about.process.items.map((item) => `<div class="process-step reveal"><h3>${item.title}</h3><p>${item.description}</p></div>`).join("")}</div></div></section>
    </main>${footer()}`;
  }

  function renderOfferings() {
    const selected = new URLSearchParams(window.templateRoute.search).get("category") || offeringsPage.allFilter;
    const filtered = selected === offeringsPage.allFilter ? offerings : offerings.filter((item) => item.category === selected);
    const count = `${ui.countPrefix} ${filtered.length} ${ui.itemUnit}`;
    return `${header()}<main id="main-content">${pageHero(offeringsPage.hero)}<section class="section"><div class="container"><div class="section-head reveal"><div><p class="eyebrow">${offeringsPage.eyebrow}</p><h2 class="section-title">${offeringsPage.title}</h2><p class="section-lead">${selected === offeringsPage.allFilter ? count : `${selected} · ${count}`}</p></div></div><div class="filter-bar" aria-label="${offeringsPage.eyebrow}"><a class="filter-button ${selected === offeringsPage.allFilter ? "active" : ""}" href="/products/">${offeringsPage.allFilter}</a>${offeringCategories.map((item) => `<a class="filter-button ${selected === item.name ? "active" : ""}" href="/products/?category=${encodeURIComponent(item.name)}">${item.name}</a>`).join("")}</div>${filtered.length ? `<div class="product-grid">${filtered.map(offeringCard).join("")}</div>` : `<div class="empty-state"><h2>${offeringsPage.emptyTitle}</h2><p>${offeringsPage.emptyDescription}</p><a class="button" href="/products/">${offeringsPage.emptyAction}</a></div>`}</div></section></main>${footer()}`;
  }

  function renderOfferingDetail(item) {
    if (!item) return renderNotFound();
    const related = offerings.filter((entry) => entry.category === item.category && entry.slug !== item.slug).slice(0, offeringDetail.relatedCount);
    return `${header()}<main id="main-content" class="detail-shell"><section class="section"><div class="container detail-grid"><div class="detail-image reveal"><img src="${item.image}" alt="${item.name}"></div><div class="detail-copy reveal"><div class="breadcrumbs" style="color:#777"><a href="/">${ui.home}</a> / <a href="/products/">${offeringDetail.breadcrumbLabel}</a> / ${item.name}</div><p class="eyebrow">${item.category}</p><h1>${item.name}</h1><p class="detail-subtitle">${item.subtitle}</p><div class="detail-price">${item.price}</div><p class="section-lead">${item.lead}</p><div class="detail-facts">${item.facts.map((fact) => `<div class="fact"><span>${fact.label}</span><span>${fact.value}</span></div>`).join("")}</div><div class="detail-actions"><a class="button" href="/contact/?product=${encodeURIComponent(item.name)}">${offeringDetail.primaryAction}</a><a class="button ghost" href="/products/?category=${encodeURIComponent(item.category)}">${offeringDetail.secondaryActionPrefix}${item.category}</a></div></div></div></section><section class="section soft"><div class="container"><div class="section-head"><div><p class="eyebrow">${offeringDetail.sectionEyebrow}</p><h2 class="section-title">${offeringDetail.sectionTitle}</h2></div></div><div class="principle-grid">${item.details.map((detail) => `<article class="principle"><b>${detail.label}</b><h3>${detail.title}</h3><p>${detail.body}</p></article>`).join("")}</div></div></section>${related.length ? `<section class="section"><div class="container"><div class="section-head"><div><p class="eyebrow">${offeringDetail.relatedEyebrow}</p><h2 class="section-title">${offeringDetail.relatedTitle}</h2></div></div><div class="product-grid">${related.map(offeringCard).join("")}</div></div></section>` : ""}</main>${footer()}`;
  }

  function renderCases() {
    return `${header()}<main id="main-content">${pageHero(casesPage.hero)}<section class="section"><div class="container">${sectionHead(casesPage)}<div class="case-grid">${cases.map(caseCard).join("")}</div></div></section></main>${footer()}`;
  }

  function renderCaseDetail(item) {
    if (!item) return renderNotFound();
    const related = cases.filter((entry) => entry.slug !== item.slug).slice(0, caseDetail.relatedCount);
    const values = [item.challenge, item.solution, item.result];
    const detailImage = item.detailImage || images.gallery[(cases.indexOf(item) + 1) % images.gallery.length];
    return `${header()}<main id="main-content">${pageHero({ title: item.title, description: item.summary, image: item.image }, `<a href="/cases/">${caseDetail.breadcrumbLabel}</a> / ${item.title}`)}<section class="section"><div class="container"><div class="process">${caseDetail.processLabels.map((label, index) => `<div class="process-step reveal"><h3>${label}</h3><p>${values[index]}</p></div>`).join("")}</div></div></section><section class="section soft"><div class="container story-grid"><div class="story-media reveal"><img src="${detailImage}" alt="${item.title}"></div><div class="story-copy reveal"><p class="eyebrow">${caseDetail.detailEyebrow}</p><h2 class="section-title">${item.detailTitle}</h2><p>${item.detail1}</p><p>${item.detail2}</p><a class="button ghost" href="/contact/">${caseDetail.action}</a></div></div></section><section class="section"><div class="container"><div class="section-head"><div><p class="eyebrow">${caseDetail.moreEyebrow}</p><h2 class="section-title">${caseDetail.moreTitle}</h2></div><a class="text-link" href="/cases/">${caseDetail.backAction}</a></div><div class="case-grid">${related.map(caseCard).join("")}</div></div></section></main>${footer()}`;
  }

  function renderArticles() {
    const selected = new URLSearchParams(window.templateRoute.search).get("category") || ui.allLabel;
    const filtered = selected === ui.allLabel ? articles : articles.filter((item) => item.category === selected);
    const feature = filtered[0] || articles[0];
    return `${header()}<main id="main-content">${pageHero(articlesPage.hero)}<section class="section"><div class="container"><div class="filter-bar" aria-label="${articlesPage.allFilter}"><a class="filter-button ${selected === ui.allLabel ? "active" : ""}" href="/news/">${articlesPage.allFilter}</a>${articleCategories.map((name) => `<a class="filter-button ${selected === name ? "active" : ""}" href="/news/?category=${encodeURIComponent(name)}">${name}</a>`).join("")}</div><div class="news-layout"><a class="feature-article reveal" href="/news/${feature.slug}/"><img src="${feature.image}" alt="${feature.title}"><div class="article-label">${feature.category} · ${feature.date} · ${articleDetail.author}</div><h2>${feature.title}</h2><p>${feature.summary}</p><span class="text-link">${ui.viewArticle}</span></a><div class="article-list">${filtered.slice(1).map(articleRow).join("") || `<div class="empty-state"><p>${articlesPage.singleMessage}</p><a class="text-link" href="/news/">${articlesPage.backAction}</a></div>`}</div></div></div></section></main>${footer()}`;
  }

  function renderFaq() {
    const items = [
      ['选沙发前需要量哪些尺寸？','先量客厅墙面净宽、电视与沙发之间的距离，以及门洞、电梯和楼梯的最窄处。多人使用还要核对坐宽与通行空间；下单前把尺寸写进确认单。'],
      ['实木家具出现颜色差异正常吗？','同种木材的纹理和颜色会因取材位置、光照与使用时间不同而变化。购买前可了解样板与实物的差异范围；若出现结构开裂或影响使用的变形，应联系售后核查。'],
      ['家具到家后可以立即使用吗？','安装完成后先检查结构、门板和抽屉是否顺畅，按产品说明保持通风。清洁时使用微湿软布，避免大量水分滞留在木材表面。'],
      ['定制柜体要准备什么？','提供户型图、墙面尺寸、门窗与插座位置，并说明衣物、餐具或设备的收纳习惯。最终尺寸须在现场复尺后确认。'],
      ['如何确认配送和安装范围？','在下单前确认送货楼层、是否有电梯、搬运限制、安装项目、包装清运与额外费用。不同城市和产品的安排可能不同，应以书面确认内容为准。'],
      ['家具有异味该怎么处理？','先查看材料与涂装说明，保持室内通风，并避免覆盖家具表面。如果气味持续或伴随身体不适，应暂停使用并联系商家核查材料及检测资料。'],
      ['可以更改颜色或尺寸吗？','标准款与定制款的可选范围不同。确认修改前应核对费用、交期以及变更后的退换规则，并保留双方确认的规格清单。'],
      ['售后问题怎样记录更清楚？','拍摄整体、局部及产品标签，写明购买时间、使用环境和发现问题的日期。联系商家时请同时提供订单与照片，便于判断维修、换件或其他处理方式。']
    ];
    return `${header()}<main id="main-content">${pageHero({title:'常见问题',description:'从尺寸、材质到配送和日常养护，把购买家具前后常遇到的问题逐项说清楚。',image:images.gallery[0]})}<section class="section"><div class="container" style="max-width:920px"><p class="eyebrow">购买与使用</p><h2 class="section-title">常见问题</h2><div class="faq-list">${items.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section></main>${footer()}`;
  }

  function renderArticle(item) {
    if (!item) return renderNotFound();
    const related = articles.filter((entry) => entry.slug !== item.slug).slice(0, articleDetail.relatedCount);
    return `${header()}<main id="main-content" class="detail-shell"><article class="section"><div class="container prose"><div class="breadcrumbs" style="color:#777"><a href="/">${ui.home}</a> / <a href="/news/">${articleDetail.breadcrumbLabel}</a> / ${item.category}</div><p class="eyebrow">${item.category}</p><h1>${item.title}</h1><div class="article-info"><span>${item.date}</span><span>${articleDetail.author}</span><span>${articleDetail.readTime}</span></div><p class="detail-subtitle">${item.intro}</p><figure><img src="${item.image}" alt="${item.title}"><figcaption>${articleDetail.imageCaption}</figcaption></figure>${item.sections.map((section) => `<h2>${section.title}</h2><p>${section.body}</p>`).join("")}<blockquote class="quote">${item.quote}</blockquote><h2>${articleDetail.reminderTitle}</h2><p>${articleDetail.reminderBody}</p></div></article><section class="section soft"><div class="container"><div class="section-head"><div><p class="eyebrow">${articleDetail.relatedEyebrow}</p><h2 class="section-title">${articleDetail.relatedTitle}</h2></div><a class="text-link" href="/news/">${articleDetail.backAction}</a></div><div class="product-grid">${related.map((entry) => `<a class="product-card reveal" href="/news/${entry.slug}/"><div class="product-image"><img src="${entry.image}" alt="${entry.title}"></div><div class="article-label">${entry.category} · ${entry.date}</div><h3>${entry.title}</h3><p>${entry.summary}</p></a>`).join("")}</div></div></section></main>${footer()}`;
  }

  function renderContact() {
    const selected = new URLSearchParams(window.templateRoute.search).get("product") || "";
    const form = contactPage.form;
    return `${header()}<main id="main-content">${pageHero(contactPage.hero)}<section class="section"><div class="container contact-grid"><div class="reveal"><p class="eyebrow">${contactPage.eyebrow}</p><h2 class="section-title">${lines(contactPage.title)}</h2><p class="section-lead">${contactPage.lead}</p><div class="contact-list"><div><small>${contact.phoneLabel}</small><span>${contact.phoneDisplay}</span></div><div><small>${contact.emailLabel}</small><span>${contact.email}</span></div><div><small>${contact.addressLabel}</small><span>${contact.address}</span></div><div><small>${contact.hoursLabel}</small><span>${contact.hours}</span></div></div></div><form class="form reveal" data-contact-form><div class="field"><label for="name">${form.nameLabel}</label><input id="name" name="name" required autocomplete="name" placeholder="${form.namePlaceholder}"></div><div class="field"><label for="phone">${form.phoneLabel}</label><input id="phone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="${form.phonePlaceholder}"></div><div class="field full"><label for="topic">${form.topicLabel}</label><input id="topic" name="topic" value="${selected}" placeholder="${form.topicPlaceholder}"></div><div class="field full"><label for="brief">${form.briefLabel}</label><textarea id="brief" name="brief" rows="6" required placeholder="${form.briefPlaceholder}"></textarea></div><div class="field full"><button class="button" type="submit">${form.submitLabel}</button></div><p class="form-state" data-form-state aria-live="polite"></p></form></div></section></main>${footer()}`;
  }

  function renderAdmin() {
    return `<main id="main-content" class="admin-shell"><div class="admin-top"><div><p class="eyebrow">${adminPage.eyebrow}</p><h1>${adminPage.title}</h1></div><a class="button ghost" href="/">${adminPage.backAction}</a></div><div class="admin-panel"><table class="admin-table"><thead><tr>${adminPage.columns.map((label) => `<th>${label}</th>`).join("")}</tr></thead><tbody>${offerings.map((item, index) => `<tr><td><strong>${item.name}</strong><br><small>${adminPage.itemCodeLabel}：${item.slug}</small></td><td>${item.category}</td><td>${item.price}</td><td><span class="status">${adminPage.status}</span></td><td>${92 - (index % 4) * 3}%</td></tr>`).join("")}</tbody></table></div><p style="color:#777;font-size:13px;line-height:1.8">${adminPage.note}</p></main>`;
  }

  function renderNotFound() {
    return `${header()}<main id="main-content">${pageHero({ title: notFound.heroTitle, description: notFound.title, image: images.hero })}<section class="section"><div class="container" style="text-align:center"><h2>${notFound.title}</h2><p class="section-lead" style="margin:16px auto 30px">${notFound.description}</p><a class="button" href="/">${notFound.action}</a></div></section></main>${footer()}`;
  }

  function route() {
    if (currentPath === "/") return renderHome();
    if (currentPath === "/about") return renderAbout();
    if (currentPath === "/products") return renderOfferings();
    if (currentPath.startsWith("/products/")) return renderOfferingDetail(offerings.find((item) => item.slug === currentPath.split("/")[2]));
    if (currentPath === "/cases") return renderCases();
    if (currentPath.startsWith("/cases/")) return renderCaseDetail(cases.find((item) => item.slug === currentPath.split("/")[2]));
    if (currentPath === "/news") return renderArticles();
    if (currentPath === "/faq") return renderFaq();
    if (currentPath.startsWith("/news/")) return renderArticle(articles.find((item) => item.slug === currentPath.split("/")[2]));
    if (currentPath === "/contact") return renderContact();
    if (currentPath === "/admin/products") return renderAdmin();
    return renderNotFound();
  }

  function applySeo() {
    const pageTitle = document.querySelector("h1")?.textContent?.trim();
    const slug = currentPath.split("/")[2];
    const currentOffering = currentPath.startsWith("/products/") ? offerings.find((item) => item.slug === slug) : null;
    const currentCase = currentPath.startsWith("/cases/") ? cases.find((item) => item.slug === slug) : null;
    const currentArticle = currentPath.startsWith("/news/") ? articles.find((item) => item.slug === slug) : null;
    const pageDescription = currentPath === "/" ? seo.defaultDescription
      : currentPath === "/about" ? about.hero.description
      : currentPath === "/products" ? offeringsPage.hero.description
      : currentOffering?.lead
      || (currentPath === "/cases" ? casesPage.hero.description : currentCase?.summary)
      || (currentPath === "/news" ? articlesPage.hero.description : currentArticle?.summary)
      || (currentPath === "/faq" ? "家具尺寸、材质、配送和养护常见问题" : "")
      || (currentPath === "/contact" ? contactPage.hero.description : "")
      || notFound.description;
    const pageImage = currentOffering?.image || currentCase?.image || currentArticle?.image || images.hero;
    document.documentElement.lang = seo.language;
    document.title = currentPath === "/" ? seo.siteTitle : `${pageTitle}${seo.titleSeparator}${brand.name}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", pageDescription);
    document.querySelector('meta[name="keywords"]')?.setAttribute("content", seo.keywords);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", seo.themeColor);
    const upsertMeta = (property, value) => {
      let element = document.querySelector(`meta[property="${property}"]`);
      if (!element) { element = document.createElement("meta"); element.setAttribute("property", property); document.head.appendChild(element); }
      element.setAttribute("content", value);
    };
    upsertMeta("og:title", document.title);
    upsertMeta("og:description", pageDescription);
    upsertMeta("og:image", seo.canonicalBase && pageImage.startsWith("/") ? `${seo.canonicalBase.replace(/\/$/, "")}${pageImage}` : pageImage);
    if (seo.canonicalBase) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
      canonical.href = `${seo.canonicalBase.replace(/\/$/, "")}${window.templateRoute.pathname}`;
    }
  }

  function initInteractions() {
    const headerElement = document.querySelector("[data-header]");
    const toggle = document.querySelector("[data-menu-toggle]");
    const panel = document.querySelector("[data-mobile-panel]");
    const syncHeader = () => headerElement?.classList.toggle("scrolled", window.scrollY > 24);
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
    toggle?.addEventListener("click", () => {
      const open = !toggle.classList.contains("open");
      toggle.classList.toggle("open", open);
      panel?.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? ui.closeMenu : ui.openMenu);
      document.body.classList.toggle("menu-open", open);
    });
    const slides = [...document.querySelectorAll("[data-slide]")];
    const dots = [...document.querySelectorAll("[data-hero-dot]")];
    let activeSlide = 0;
    let timer;
    const setSlide = (next) => {
      activeSlide = (next + slides.length) % slides.length;
      slides.forEach((slide, index) => slide.classList.toggle("active", index === activeSlide));
      dots.forEach((dot, index) => dot.classList.toggle("active", index === activeSlide));
    };
    const startHero = () => {
      if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      clearInterval(timer);
      timer = setInterval(() => setSlide(activeSlide + 1), 5600);
    };
    dots.forEach((dot, index) => dot.addEventListener("click", () => { setSlide(index); startHero(); }));
    startHero();
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
      }), { threshold: .12 });
      reveals.forEach((element) => observer.observe(element));
    } else reveals.forEach((element) => element.classList.add("visible"));
    document.querySelector("[data-contact-form]")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const state = event.currentTarget.querySelector("[data-form-state]");
      if (state) state.textContent = ui.submitSuccess;
      event.currentTarget.reset();
    });
  }

  document.getElementById("app").innerHTML = route();
  applySeo();
  initInteractions();
})();
