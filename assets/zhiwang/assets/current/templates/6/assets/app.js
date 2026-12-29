/**
 * 第 2 套官网模板：结构与交互程序
 * 客户内容只允许在 site-content.js 中维护。
 */
const C = window.SITE_CONTENT;

if (!C) throw new Error('SITE_CONTENT 未加载，请确认 site-content.js 位于 app.js 之前。');

const arrow = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const chevron = `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
}[char]));

function normalizePath() {
  let path = window.templateRoute.pathname.replace(/\/index\.html$/, '/');
  if (!path.endsWith('/')) path += '/';
  return path;
}

function setMeta(name, content) {
  let meta = document.querySelector(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = name;
    document.head.appendChild(meta);
  }
  meta.content = content || '';
}

function applySeo(seo) {
  const data = seo || {};
  document.documentElement.lang = C.site.locale || 'zh-CN';
  document.title = data.title || C.site.defaultTitle;
  setMeta('description', data.description || C.site.metaDescription);
  setMeta('keywords', (data.keywords || []).join(','));
  setMeta('theme-color', C.site.themeColor);
  setMeta('author', C.site.legalName);

  let icon = document.querySelector('link[rel="icon"]');
  if (!icon) {
    icon = document.createElement('link');
    icon.rel = 'icon';
    document.head.appendChild(icon);
  }
  const mark = encodeURIComponent(C.site.brandMark || C.site.brandName.slice(0, 1));
  const color = encodeURIComponent(C.site.themeColor);
  icon.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='${color}'/%3E%3Ctext x='32' y='42' text-anchor='middle' font-size='34' fill='white'%3E${mark}%3C/text%3E%3C/svg%3E`;
}

function button(data, className = 'btn btn-primary', withArrow = true) {
  return `<a class="${className}" href="${esc(data.href)}">${esc(data.label)} ${withArrow ? arrow : ''}</a>`;
}

function isActive(item, path) {
  if (item.href === '/') return path === '/';
  return path.startsWith(item.href) || (item.children || []).some(child => isActive(child, path));
}

function desktopItem(item, path) {
  const hasChildren = item.children?.length;
  return `<div class="nav-item">
    <a class="nav-link ${isActive(item, path) ? 'active' : ''}" href="${esc(item.href)}">${esc(item.label)}${hasChildren ? chevron : ''}</a>
    ${hasChildren ? `<div class="dropdown">${item.children.map(child => child.children?.length
      ? `<div class="sub-group"><a class="drop-link" href="${esc(child.href)}">${esc(child.label)}</a><div class="sub-dropdown">${child.children.map(third => `<a class="drop-link" href="${esc(third.href)}">${esc(third.label)}</a>`).join('')}</div></div>`
      : `<a class="drop-link" href="${esc(child.href)}">${esc(child.label)}</a>`).join('')}</div>` : ''}
  </div>`;
}

function mobileItem(item) {
  const children = item.children || [];
  const links = children.map(child => `<a href="${esc(child.href)}">${esc(child.label)}</a>${(child.children || []).map(third => `<a class="level3" href="${esc(third.href)}">— ${esc(third.label)}</a>`).join('')}`).join('');
  const expandLabel = `${C.ui.expandMenuPrefix}${item.label}`;
  return `<div class="mobile-nav-item"><div class="mobile-top"><a href="${esc(item.href)}">${esc(item.label)}</a>${children.length ? `<button class="mobile-expand" aria-label="${esc(expandLabel)}" aria-expanded="false" data-label="${esc(item.label)}">＋</button>` : ''}</div>${children.length ? `<div class="mobile-sub">${links}</div>` : ''}</div>`;
}

function header(path) {
  return `<header class="site-header"><div class="nav-shell">
    <a class="brand" href="/" aria-label="${esc(C.ui.homeAriaLabel)}"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span>${esc(C.site.brandName)}</span></a>
    <nav class="desktop-nav" aria-label="${esc(C.ui.desktopNavAriaLabel)}">${C.navigation.map(item => desktopItem(item, path)).join('')}</nav>
    ${button(C.header.cta, 'btn btn-primary header-cta', false)}
    <button class="menu-toggle" aria-label="${esc(C.ui.openMenuAriaLabel)}" aria-expanded="false"><span></span><span></span><span></span></button>
  </div></header><nav class="mobile-panel" aria-label="${esc(C.ui.mobileNavAriaLabel)}">${C.navigation.map(mobileItem).join('')}${button(C.header.cta)}</nav>`;
}

function footer() {
  const columns = C.footer.columns.map(column => `<div><div class="footer-title">${esc(column.title)}</div><div class="footer-links">${column.links.map(link => `<a href="${esc(link.href)}">${esc(link.label)}</a>`).join('')}</div></div>`).join('');
  return `<section class="cta-band"><div class="container cta-row"><h2>${esc(C.footer.cta.title)}</h2>${button(C.footer.cta.button, 'btn btn-light')}</div></section>
  <footer class="site-footer"><div class="container"><div class="footer-grid">
    <div><a class="brand" href="/"><img class="brand-logo-ai" src="assets/brand-logo-ai.png" width="320" height="320" alt="" aria-hidden="true"><span>${esc(C.site.brandName)}</span></a><p>${C.footer.summary.map(esc).join('<br>')}</p></div>
    ${columns}
    <div><div class="footer-title">${esc(C.footer.contactTitle)}</div><p>${esc(C.footer.contact.address)}<br>${esc(C.footer.contact.phone)}<br>${esc(C.footer.contact.email)}</p></div>
  </div><div class="copyright"><span>${esc(C.footer.copyright)}</span><span>${C.footer.values.map(esc).join(' · ')}</span></div></div></footer>
  <button class="to-top" aria-label="${esc(C.ui.backToTopAriaLabel)}">↑</button>`;
}

function sectionHeading(data, center = false) {
  const title = data.titleLines ? data.titleLines.map(esc).join('<br>') : esc(data.title);
  return `<div class="section-head ${center ? 'center' : ''}" data-reveal><div class="eyebrow">${esc(data.eyebrow)}</div><h2>${title}</h2>${data.description ? `<p class="lead">${esc(data.description)}</p>` : ''}</div>`;
}

function newsCards(items) {
  return items.map(item => `<article class="news-card" data-category="${esc(item.category)}" data-reveal><a class="news-cover" href="/news/${esc(item.id)}/" aria-label="阅读${esc(item.title)}"><img src="${esc(item.image.src)}" alt="${esc(item.image.alt)}"></a><div class="news-card-body"><div class="news-meta"><span>${esc(item.category)}</span><span>${esc(item.date)}</span></div><h3><a href="/news/${esc(item.id)}/">${esc(item.title)}</a></h3><p>${esc(item.excerpt)}</p><div class="news-byline"><span>作者：${esc(item.author)}</span><a href="/news/${esc(item.id)}/">${esc(C.ui.readMoreLabel)} ${arrow}</a></div></div></article>`).join('');
}

function home() {
  const data = C.home;
  const heroNote = data.hero.floatingNote.enabled ? `<div class="sun-note"><strong>${esc(data.hero.floatingNote.label)}</strong>${esc(data.hero.floatingNote.text)}</div>` : '';
  const principles = data.principles.cards.map(card => `<article class="principle" data-reveal><div class="principle-icon">${esc(card.icon)}</div><h3>${esc(card.title)}</h3><p>${esc(card.description)}</p></article>`).join('');
  const divisions = data.divisions.cards.map(card => `<article class="division" data-reveal><div class="division-media"><img src="${esc(card.image.src)}" alt="${esc(card.image.alt)}"></div><div class="division-body"><div class="eyebrow">${esc(card.kicker)}</div><h3>${esc(card.title)}</h3><p>${esc(card.description)}</p><div class="tag-row">${card.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join('')}</div>${button(card.button, 'btn btn-ghost')}</div></article>`).join('');
  const featured = data.featuredCase;
  const latestItems = data.latestNews.itemIds.map(id => C.news.items.find(item => item.id === id)).filter(Boolean);

  return `<main id="main">
    <section class="hero"><div class="hero-grid"><div class="hero-copy"><div class="hero-kicker"><i></i>${esc(data.hero.kicker)}</div><h1>${esc(data.hero.titleLines[0])}<br><span>${esc(data.hero.titleLines[1])}</span></h1><p class="lead">${esc(data.hero.description)}</p><div class="actions">${button(data.hero.primaryButton)}${button(data.hero.secondaryButton, 'btn btn-light', false)}</div></div><div class="hero-image"><img src="${esc(data.hero.image.src)}" alt="${esc(data.hero.image.alt)}">${heroNote}</div></div><svg class="hero-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0,32 C240,58 410,8 690,32 C980,55 1160,12 1440,30 L1440,60 L0,60Z"/></svg></section>
    <section class="section"><div class="container">${sectionHeading(data.principles.heading, true)}<div class="philosophy-grid">${principles}</div></div></section>
    <section class="section soft"><div class="container">${sectionHeading(data.divisions.heading)}<div class="division-list">${divisions}</div></div></section>
    <section class="story-strip"><div class="story-photo"><img src="${esc(featured.image.src)}" alt="${esc(featured.image.alt)}"></div><div class="story-copy"><div class="eyebrow">${esc(featured.eyebrow)}</div><h2>${esc(featured.title)}</h2><p class="lead">${esc(featured.description)}</p><div class="proof-line">${featured.facts.map(fact => `<div><strong>${esc(fact.value)}</strong><span class="small">${esc(fact.label)}</span></div>`).join('')}</div><div class="actions">${button(featured.button, 'btn btn-light')}</div></div></section>
    <section class="section"><div class="container">${sectionHeading(data.latestNews.heading)}<div class="news-grid">${newsCards(latestItems)}</div><div class="actions">${button(data.latestNews.moreButton, 'btn btn-light')}</div></div></section>
  </main>`;
}

function breadcrumb(hero) {
  return `<div class="breadcrumb"><a href="/">${esc(C.ui.breadcrumbHomeLabel)}</a><span>／</span><span>${esc(hero.kicker)}</span></div>`;
}

function pageHero(hero) {
  return `<section class="page-hero"><img src="${esc(hero.image.src)}" alt="${esc(hero.image.alt)}"><div class="container">${breadcrumb(hero)}<div class="eyebrow">${esc(hero.kicker)}</div><h1>${esc(hero.title)}</h1><p class="lead">${esc(hero.description)}</p></div></section>`;
}

function intro(data) {
  return `<div class="sticky" data-reveal><div class="eyebrow">${esc(data.eyebrow || C.ui.introEyebrow)}</div><h2>${esc(data.title)}</h2><p class="lead">${esc(data.description)}</p></div>`;
}

function blocks(items) {
  return items.map(item => `<article class="content-block"><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></article>`).join('');
}

function programs(items) {
  return `<div class="program-grid">${items.map((item, index) => `<article class="program" data-reveal><div class="program-index">${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</div><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></article>`).join('')}</div>`;
}

function quote(text) {
  return `<div class="quote">${esc(text)}</div>`;
}

function introSplit(page, rightContent) {
  return `<section class="section"><div class="container intro-split">${intro(page.intro)}<div class="content-stack" data-reveal>${rightContent}</div></div></section>`;
}

function gallery(images) {
  return `<div class="gallery">${images.map(image => `<figure><img src="${esc(image.src)}" alt="${esc(image.alt)}"></figure>`).join('')}</div>`;
}

function faqMarkup(ids) {
  const items = ids.map(id => C.faqs[id]).filter(Boolean);
  return `<div class="faq">${items.map((item, index) => `<div class="faq-item ${index === 0 ? 'open' : ''}"><button class="faq-q" aria-expanded="${index === 0 ? 'true' : 'false'}"><span>${esc(item.question)}</span><span>＋</span></button><div class="faq-a"><div><p>${esc(item.answer)}</p></div></div></div>`).join('')}</div>`;
}

function formField(field, formId) {
  const id = `${formId}-${field.name}`;
  const common = `id="${esc(id)}" name="${esc(field.name)}" ${field.required ? 'required' : ''}`;
  let control = '';
  if (field.type === 'select') {
    control = `<select ${common}><option value="">${esc(field.placeholder)}</option>${field.options.map(option => `<option>${esc(option)}</option>`).join('')}</select>`;
  } else if (field.type === 'textarea') {
    control = `<textarea ${common} rows="${Number(field.rows || 5)}" placeholder="${esc(field.placeholder)}"></textarea>`;
  } else {
    control = `<input ${common} type="${esc(field.type)}" ${field.inputmode ? `inputmode="${esc(field.inputmode)}"` : ''} placeholder="${esc(field.placeholder)}">`;
  }
  return `<div class="field ${field.full ? 'full' : ''}"><label for="${esc(id)}">${esc(field.label)}</label>${control}</div>`;
}

function formMarkup(formId) {
  const instance = C.forms.instances[formId];
  const policy = instance.privacyPolicyUrl ? ` <a href="${esc(instance.privacyPolicyUrl)}">${esc(instance.privacyPolicyLabel || '')}</a>` : '';
  return `<form class="inquiry-form" data-form-id="${esc(formId)}"><div class="form-grid">${C.forms.sharedFields.map(field => formField(field, formId)).join('')}<div class="field full"><button class="btn btn-primary" type="submit">${esc(instance.submitLabel)} ${arrow}</button></div></div>${instance.note ? `<p class="form-note">${esc(instance.note)}${policy}</p>` : ''}</form>`;
}

function renderPageBody(page) {
  switch (page.layout) {
    case 'introBlocksFacts':
      return introSplit(page, `${blocks(page.blocks)}<div class="facts">${page.facts.map(fact => `<div class="fact"><strong>${esc(fact.value)}</strong>${esc(fact.label)}</div>`).join('')}</div>`);
    case 'introTimeline':
      return introSplit(page, `${quote(page.quote)}<div class="milestones">${page.milestones.map(item => `<div class="milestone"><strong>${esc(item.date)}</strong><div><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div></div>`).join('')}</div>`);
    case 'introBlocksQuote':
      return introSplit(page, `${blocks(page.blocks)}${quote(page.quote)}`);
    case 'introBlocks':
      return introSplit(page, blocks(page.blocks));
    case 'team':
      return `<section class="section"><div class="container">${sectionHeading(page.heading)}<div class="faculty-grid">${page.people.map(person => `<article class="faculty-card" data-reveal><div class="avatar">${esc(person.name.slice(0, 1))}</div><div class="faculty-role">${esc(person.role)}</div><h3>${esc(person.name)}</h3><p>${esc(person.description)}</p></article>`).join('')}</div></div></section>`;
    case 'program':
      return `<section class="section soft"><div class="container">${sectionHeading(page.heading)}${programs(page.cards)}</div></section>`;
    case 'projectSteps':
      return `<section class="section"><div class="container intro-split">${intro(page.intro)}<div class="content-stack">${blocks(page.steps)}</div></div></section>`;
    case 'caseStudy':
      return `<section class="section"><div class="container">${sectionHeading(page.heading)}<article class="fieldnote" data-reveal><div class="pin">${esc(page.note.pin)}</div><h3>${esc(page.note.title)}</h3><p>${esc(page.note.description)}</p><div class="tag-row">${page.note.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join('')}</div></article><div class="section-sm">${programs(page.cards)}</div></div></section>`;
    case 'gallery':
      return `<section class="section"><div class="container">${sectionHeading(page.heading)}${gallery(page.images)}</div></section>`;
    case 'schedule':
      return `<section class="section"><div class="container intro-split">${intro(page.intro)}<div class="day-list">${page.items.map(item => `<div class="day-item"><div class="day-time">${esc(item.time)}</div><div><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div></div>`).join('')}</div></div></section>`;
    case 'galleryProgram':
      return `<section class="section"><div class="container">${sectionHeading(page.heading)}${gallery(page.images)}<div class="section-sm">${programs(page.cards)}</div></div></section>`;
    case 'newsList':
      return `<section class="section"><div class="container"><div class="filter-bar">${page.filters.map((filter, index) => `<button class="filter-btn ${index === 0 ? 'active' : ''}" data-filter="${esc(filter)}">${esc(filter)}</button>`).join('')}</div><div class="news-grid">${newsCards(C.news.items)}</div></div></section>`;
    case 'conversion':
      return `<section class="section"><div class="container">${sectionHeading(page.heading)}${programs(page.steps)}<div class="section-sm contact-grid"><div><h2>${esc(page.notice.title)}</h2><p class="lead">${esc(page.notice.description)}</p>${quote(page.notice.complianceNote)}</div>${formMarkup(page.formId)}</div><div class="section-sm"><div class="section-head"><h2>${esc(page.faqHeading)}</h2></div>${faqMarkup(page.faqIds)}</div></div></section>`;
    case 'event':
      return `<section class="section"><div class="container contact-grid"><div>${sectionHeading(page.heading)}<div class="contact-list">${page.rows.map(row => `<div class="contact-row"><strong>${esc(row.title)}</strong>${esc(row.description)}</div>`).join('')}</div></div>${formMarkup(page.formId)}</div></section>`;
    case 'faq':
      return `<section class="section"><div class="container intro-split">${intro(page.intro)}${faqMarkup(page.faqIds)}</div></section>`;
    case 'contact':
      return `<section class="section"><div class="container contact-grid"><div>${sectionHeading(page.heading)}<div class="contact-list">${page.rows.map(row => `<div class="contact-row"><strong>${esc(row.title)}</strong>${row.descriptionLines ? row.descriptionLines.map(esc).join('<br>') : esc(row.description)}</div>`).join('')}</div></div>${formMarkup(page.formId)}</div></section>`;
    default:
      return '';
  }
}

function renderInnerPage(page) {
  return `<main id="main">${pageHero(page.hero)}${renderPageBody(page)}</main>`;
}

function newsArticle(item) {
  const hero = { kicker: item.category, title: item.title, description: item.excerpt, image: item.image };
  const related = C.news.items.filter(candidate => candidate.id !== item.id).slice(0, 2);
  return `<main id="main">${pageHero(hero)}<section class="section"><article class="container article"><div class="article-meta"><span>${esc(item.category)}</span><span>作者：${esc(item.author)}</span><time datetime="${esc(item.isoDate)}">发布于 ${esc(item.date)}</time></div><p class="article-lead">${esc(item.article.lead)}</p><figure><img src="${esc(item.image.src)}" alt="${esc(item.image.alt)}"><figcaption>${esc(item.image.caption || item.title)}</figcaption></figure>${item.article.sections.map(section => `<section class="article-section"><h2>${esc(section.heading)}</h2>${section.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}</section>`).join('')}<div class="related">${sectionHeading(C.news.relatedHeading)}<div class="news-grid">${newsCards(related)}</div></div></article></section></main>`;
}

function notFound() {
  const data = C.system.notFound;
  return `<main id="main" class="not-found"><div><div class="big">${esc(data.code)}</div><h1>${esc(data.title)}</h1><p class="lead">${esc(data.description)}</p><div class="actions" style="justify-content:center">${button(data.button)}</div></div></main>`;
}

function showToast(message, copyText = '') {
  document.querySelector('.site-toast')?.remove();
  const toast = document.createElement('div');
  toast.className = 'site-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  const label = document.createElement('span');
  label.textContent = message;
  toast.appendChild(label);
  if (copyText) {
    const preview = document.createElement('textarea');
    preview.readOnly = true;
    preview.value = copyText;
    preview.setAttribute('aria-label', '可复制的咨询内容');
    toast.appendChild(preview);
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = '复制内容';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copyText); label.textContent = '内容已复制，请联系学校确认。网页未发送。'; }
      catch { preview.focus(); preview.select(); label.textContent = '请手动复制上方内容，网页未发送。'; }
    });
    toast.appendChild(copy);
  }
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), copyText ? 14000 : 5500);
}

async function submitForm(form) {
  const formId = form.dataset.formId;
  const instance = C.forms.instances[formId];
  const payload = Object.fromEntries(new FormData(form).entries());

  {
    const copyText = `${instance.submitLabel}\n${Object.entries(payload).map(([key, value]) => `${C.forms.sharedFields.find(field => field.name === key)?.label.replace(' *', '') || key}：${value}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(copyText);
      showToast('内容已复制，请联系学校确认预约。网页未发送。');
    } catch {
      showToast('内容已整理，网页未发送。', copyText);
    }
    return;
  }

}

function bindInteractions() {
  const toggle = document.querySelector('.menu-toggle');
  const panel = document.querySelector('.mobile-panel');
  toggle?.addEventListener('click', () => {
    const open = !panel.classList.contains('open');
    panel.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? C.ui.closeMenuAriaLabel : C.ui.openMenuAriaLabel);
    document.body.classList.toggle('menu-open', open);
  });
  document.querySelectorAll('.mobile-expand').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.mobile-nav-item');
    const open = !item.classList.contains('open');
    item.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', `${open ? C.ui.collapseMenuPrefix : C.ui.expandMenuPrefix}${btn.dataset.label}`);
    btn.textContent = open ? '−' : '＋';
  }));
  document.querySelectorAll('.faq-q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    item.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(item.classList.contains('open')));
  }));
  document.querySelectorAll('.inquiry-form').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    submitForm(form);
  }));
  document.querySelectorAll('.inquiry-form [required]').forEach(field => {
    field.addEventListener('invalid', () => field.setCustomValidity(C.ui.formRequiredMessage));
    field.addEventListener('input', () => field.setCustomValidity(''));
    field.addEventListener('change', () => field.setCustomValidity(''));
  });
  document.querySelectorAll('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(item => item.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.news-card').forEach(card => {
      card.style.display = btn.dataset.filter === C.pages['/news/'].filters[0] || card.dataset.category === btn.dataset.filter ? '' : 'none';
    });
  }));
  const top = document.querySelector('.to-top');
  window.addEventListener('scroll', () => top?.classList.toggle('show', window.scrollY > 650), { passive: true });
  top?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
}

const path = normalizePath();
let body = '';
let seo = null;

if (path === '/') {
  body = home();
  seo = C.home.seo;
} else if (path.startsWith('/news/') && path !== '/news/') {
  const id = path.split('/').filter(Boolean)[1];
  const item = C.news.items.find(candidate => candidate.id === id);
  body = item ? newsArticle(item) : notFound();
  seo = item ? { title: `${item.title}｜${C.site.brandName}`, description: item.excerpt, keywords: [item.category, C.site.brandName] } : null;
} else if (C.pages[path]) {
  body = renderInnerPage(C.pages[path]);
  seo = C.pages[path].seo;
} else {
  body = notFound();
}

document.getElementById('app').innerHTML = `<a class="skip-link" href="#main">${esc(C.ui.skipToContent)}</a>${header(path)}${body}${footer()}`;
applySeo(seo);
bindInteractions();
