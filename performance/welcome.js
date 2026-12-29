// Show the welcome view without waiting for the editor and chart libraries.
// The mounted CMS remains the owner of application state and all actions.
(() => {
  const template = document.getElementById('welcome-template');
  const root = document.getElementById('root');
  const url = new URL(location.href);
  const service = url.pathname.endsWith('/service-dashboard.html');
  const mode = service ? 'service' : 'lite';
  const tab = url.searchParams.get('tab');
  let session;
  try { session = JSON.parse(localStorage.getItem('geo_html_session')); } catch {}
  if (session?.mode !== mode || tab !== 'home' || !template || root.childElementCount) return;
  const name = String(session.name || session.account || '');
  const dark = document.documentElement.classList.contains('dark');
  const view = template.content.firstElementChild;
  view.querySelector('[data-initial]').textContent = name.slice(0, 1);
  for (const node of view.querySelectorAll('[data-name]')) node.textContent = name;
  if (service) {
    view.querySelector('[data-policies]').remove();
    view.querySelector('[data-report]').href = view.querySelector('[data-report]').href.replace('lite-report.', 'service-report.');
    view.querySelector('a[href*="sale.html"]').href += '&from=service';
  }
  if (dark) {
    view.querySelector('header img').src = './assets/logo-dark.png';
    const theme = view.querySelector('button[title="切换到暗黑模式"]');
    theme.title = theme.ariaLabel = '切换到白天模式';
    for (const card of view.querySelectorAll('[data-workspace-feature]')) {
      card.className = card.className.split(' ').filter(s => !s.startsWith('bg-[') && !s.startsWith('border') && !s.startsWith('shadow-')).join(' ');
    }
  }
  const scroller = view.querySelector('.workspace-home');
  let queued, finish;
  const runtime = document.getElementById('cms-runtime');
  // Keep the latest intent even when the user clicks during the first transfer.
  view.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    queued = [...view.querySelectorAll('button')].indexOf(button);
    view.querySelector('[aria-busy]')?.removeAttribute('aria-busy');
    button.setAttribute('aria-busy', 'true');
    const feature = {marketing:'营销分析', 'ai-create':'创作发布管理', 'ai-words':'工作台'};
    const name = feature[button.dataset.workspaceFeature] || button.textContent.trim() || '首页';
    finish = window.zjLoading?.begin('queued', name);
    runtime.fetchPriority = 'high';
  });
  runtime.addEventListener('error', () => {
    window.zjLoading?.begin('queued','工作台');
    window.zjLoading?.fail();
  });
  root.append(view);
  const observer = new MutationObserver(() => {
    if (view.isConnected || !root.querySelector('header')) return;
    observer.disconnect();
    const home = root.querySelector('.workspace-home');
    if (home) home.scrollTop = scroller.scrollTop;
    if (queued != null) {
      root.querySelectorAll('button')[queued]?.click();
      requestAnimationFrame(() => finish?.());
    }
  });
  observer.observe(root, { childList: true });
})();
