const groups = [
  ['辅助工具', [
    ['order-tool', '下单工具', 'M6 4h12v16H6zM9 8h6m-6 4h6m-6 4h4'],
    ['word-expansion', '选词工具', 'm12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 15v6m-3-3h6'],
    ['keyword-coverage', '搜索词全覆盖分析工具', 'm20 20-4-4M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z'],
    ['website-diagnosis', '海外官网诊断', 'M3 12h18m-9-9c3 3 3 15 0 18m0-18c-3 3-3 15 0 18m0 0a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'],
    ['sale-baseline-measurement', '售前基线测算', 'M4 18 18 4l2 2L6 20l-2-2Zm5-5 2 2m1-5 2 2m1-5 2 2'],
    ['case-share', '案例分享', 'M4 6h6l2 2h8v11H4zM8 13h8m-8 3h5'],
  ]],
  ['分析报告', [
    ['ai-brand-analysis', '3.0 售前AI诊断分析', 'M4 4v16h16M8 15l4-5 4 3 4-5'],
    ['overseas-ai-brand-analysis', '海外售前AI诊断分析', 'M4 14h16M7 10l5-5 5 5M8 14v5m4-5v5m4-5v5'],
    ['after-sales-report', '售后效果报告分析', 'M4 4v16h16M8 16v-4m4 4V8m4 8v-6'],
  ]],
  ['协同', [
    ['sales-order', '销售跟进订单', 'M5 5h14v14H5zM5 9h14m-10 4h6m-6 3h4'],
    ['renewal-checklist', '我的续费清单', 'm8 8 1 1 2-2m-3 6 1 1 2-2m2-4h3m-3 5h3M5 4h14v16H5z'],
    ['hq-sales-dashboard', '接口订单归属看板', 'M4 5h16v14H4zM4 9h16m-9 0v10'],
    ['feedback', '问题反馈中心', 'M4 5h16v11h-9l-4 4v-4H4zM8 9h8m-8 3h5'],
  ]],
];

const query = new URLSearchParams(location.search);
const fromService = query.get('from') === 'service';
const defaultTab = 'order-tool';
const auxiliaryTabs = new Set(groups[0][1].map(([id]) => id));
const heading = document.getElementById('sale-heading');
const nav = document.querySelector('.sale-nav');
const orderTool = document.getElementById('order-tool');
const navToggle = document.querySelector('.sale-nav-toggle');

try {
  const theme = localStorage.getItem('geo-theme-mode');
  if (['light', 'dark', 'system'].includes(theme)) document.documentElement.dataset.theme = theme;
} catch {
  // The sales workspace remains usable with storage disabled.
}

const liteReport = new URL('./lite-report.html', location.href);
const serviceReport = new URL('./service-report.html', location.href);
const fallbackReport = fromService ? serviceReport : liteReport;
const backLink = document.querySelector('.sale-back');
backLink.href = `${fallbackReport.href}?tab=analysis`;

const returnTo = query.get('returnTo');
const navParams = new URLSearchParams(fromService ? { from: 'service' } : {});
if (returnTo) {
  try {
    const report = new URL(returnTo, location.href);
    if ([liteReport.href, serviceReport.href].includes(`${report.origin}${report.pathname}`)) {
      backLink.href = report.href;
      navParams.set('returnTo', `${report.pathname}${report.search}${report.hash}`);
    }
  } catch {
    // Invalid return addresses use the default report entry.
  }
}

for (const [groupLabel, items] of groups) {
  const section = document.createElement('section');
  const label = document.createElement('h2');
  label.textContent = groupLabel;
  const list = document.createElement('ul');

  for (const [id, name, iconPath] of items) {
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = `?${new URLSearchParams([['tab', id], ...navParams])}`;
    link.dataset.tab = id;
    link.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPath}"/></svg>`;
    link.append(name);
    row.append(link);
    list.append(row);
  }

  section.append(label, list);
  nav.append(section);
}

function showCurrentTab() {
  const current = new URLSearchParams(location.search).get('tab');
  const links = [...nav.querySelectorAll('a')];
  const active = links.find(link => link.dataset.tab === current) ?? links[0];

  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current', 'page');
  heading.textContent = active.textContent;
  document.title = `${active.textContent} · 销售系统`;
  const isOrder = active.dataset.tab === defaultTab;
  orderTool.hidden = !isOrder;
  document.body.classList.toggle('sale-tool-page', auxiliaryTabs.has(active.dataset.tab));
  document.body.classList.toggle('sale-order-page', isOrder);
  navToggle.setAttribute('aria-expanded', 'false');

  if (nav.contains(document.activeElement)) {
    const focusTarget = nav.offsetParent ? active : navToggle;
    focusTarget.focus({ preventScroll: true });
  }
  if (isOrder) nav.scrollTop = 0;
  else active.scrollIntoView({ block: 'nearest' });
  orderTool.dispatchEvent(new Event('sale:route-change'));
}

navToggle.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
});

nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href !== location.href) history.pushState(null, '', link.href);
  showCurrentTab();
});

if (!query.has('tab')) {
  const url = new URL(location.href);
  url.searchParams.set('tab', defaultTab);
  history.replaceState(null, '', url);
}
window.addEventListener('popstate', showCurrentTab);
showCurrentTab();
