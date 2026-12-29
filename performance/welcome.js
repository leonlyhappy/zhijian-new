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
  let queued;
  const runtime = document.getElementById('cms-runtime');
  // Keep the latest intent even when the user clicks during the first transfer.
  view.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    queued = [...view.querySelectorAll('button')].indexOf(button);
    view.querySelector('[aria-busy]')?.removeAttribute('aria-busy');
    button.setAttribute('aria-busy', 'true');
    status.style.padding = '8px 16px';
    status.textContent = '正在加载，请稍候…';
    runtime.fetchPriority = 'high';
  });
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  status.style.cssText = 'position:fixed;top:72px;left:50%;z-index:50;background:var(--workspace-card);color:var(--workspace-accent);border-radius:8px;font-size:14px';
  runtime.addEventListener('error', () => {
    status.style.padding = '8px 16px';
    const retry = document.createElement('a');
    retry.href = location.href;
    retry.textContent = '加载中断，点击重试';
    status.replaceChildren(retry);
  });
  view.append(status);
  root.append(view);
  const observer = new MutationObserver(() => {
    if (view.isConnected || !root.querySelector('header')) return;
    observer.disconnect();
    const home = root.querySelector('.workspace-home');
    if (home) home.scrollTop = scroller.scrollTop;
    if (queued != null) root.querySelectorAll('button')[queued]?.click();
  });
  observer.observe(root, { childList: true });
})();
