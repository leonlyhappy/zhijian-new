import { websiteTabs, workbenchSections, websiteHref, moduleHref } from './zhiwang/routes.mjs?v=20261229-fast';

const query = new URLSearchParams(location.search);
const [tab, title] = websiteTabs.find(([id]) => id === query.get('tab')) ?? websiteTabs[0];
const [section, label] = workbenchSections.find(([id]) => id === query.get('section')) ?? workbenchSections[0];

if (tab === 'home' || tab === 'knowledge' || (tab === 'workspace' && section !== 'branches')) {
  mountPage(tab === 'workspace' ? section : tab);
} else {
  // Only React pages need the report component library and its stylesheet.
  for (const link of document.querySelectorAll('link[data-report-style]')) {
    link.href = link.dataset.reportStyle;
  }
  await import('./ai-website.mjs?v=20261229-home');
}

function navigation(nav, items, selected, linkFor) {
  for (const [id, text] of items) {
    const link = document.createElement('a');
    link.href = linkFor(id);
    if (id === selected) link.setAttribute('aria-current', 'page');
    const span = document.createElement('span');
    span.textContent = text;
    link.append(span);
    nav.append(link);
  }
}

function mountPage(page) {
  const root = document.documentElement;
  root.classList.add('website-embedded');
  const shell = document.getElementById('website-frame').content.cloneNode(true);
  shell.querySelector('.fusion-logo').href = websiteHref('home');
  navigation(shell.querySelector('.fusion-primary-nav'), websiteTabs, tab, websiteHref);
  if (tab === 'workspace') {
    navigation(shell.querySelector('.website-segmented'), workbenchSections, section,
      id => websiteHref('workspace', { section: id }));
  } else {
    shell.querySelector('.website-workbench-nav').remove();
  }

  const main = shell.querySelector('main');
  let frame;
  if (page === 'home') {
    main.removeAttribute('class');
    main.setAttribute('aria-labelledby', 'website-heading');
    main.append(document.getElementById('website-home').content.cloneNode(true));
    for (const link of main.querySelectorAll('a')) {
      const params = new URL(link.getAttribute("href"), location.href).searchParams;
      const target = params.get('section');
      link.href = websiteHref(params.get('tab'), target ? { section: target } : {});
    }
  } else {
    frame = document.createElement('iframe');
    frame.className = 'website-module';
    frame.title = page === 'knowledge' ? '官网知识库' : label;
    frame.src = moduleHref(page, query.get('create') === '1');
    main.setAttribute('aria-label', title);
    main.append(frame);
  }

  const toggle = shell.querySelector('.fusion-top-appearance');
  const logo = shell.querySelector('.website-wordmark img');
  const syncFrame = () => frame?.contentDocument?.documentElement.classList.toggle('dark', root.classList.contains('dark'));
  function setTheme(dark) {
    root.classList.toggle('dark', dark);
    root.classList.toggle('light', !dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    logo.src = dark ? './assets/logo-dark.png' : './assets/logo-light.png';
    toggle.setAttribute('aria-label', dark ? '切换浅色主题' : '切换深色主题');
    syncFrame();
  }
  setTheme(root.classList.contains('dark'));
  frame?.addEventListener('load', syncFrame);
  window.addEventListener('storage', event => {
    if (event.key === 'geo-fusion-theme') {
      setTheme(event.newValue === 'dark' || (event.newValue === 'system' && matchMedia('(prefers-color-scheme: dark)').matches));
    }
  });
  toggle.addEventListener('click', () => {
    const dark = !root.classList.contains('dark');
    setTheme(dark);
    try { localStorage.setItem('geo-fusion-theme', dark ? 'dark' : 'light'); } catch {}
  });
  if (page === 'geo') {
    document.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        frame.contentDocument?.dispatchEvent(new KeyboardEvent('keydown', event));
      }
    });
  }
  document.getElementById('root').replaceChildren(shell);
  if (tab === 'workspace' && query.get('create') === '1') {
    const url = new URL(location.href);
    url.searchParams.delete('create');
    history.replaceState(history.state, '', url);
  }
}
