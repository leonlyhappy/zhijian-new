// Keep the delay continuous across a slow navigation. No extra request or timer
// holds back the destination once its actual content has been mounted.
(() => {
  const delay = 320;
  const key = 'zhijian:opening';
  const html = document.documentElement;
  const file = url => url.pathname.split('/').pop();
  const names = {
    dashboard: '首页', company: '企业知识库', knowledge: '产品知识库',
    qualification: '企业资质', keywords: '工作台', articles: '创作发布管理',
    schedule: '定时发布', insight: '营销洞察', marketing: '营销分析',
    wallet: '钱包', agent: 'Agent 市场', report: 'GEO 增长看板',
    'ai-marketing': '360 AI 营销', 'social-marketing': '社媒营销',
    login: '登录页', sale: '销售系统'
  };
  function label(url) {
    const page = file(url).replace(/^(lite|service)-|\.html$/g, '');
    const q = url.searchParams;
    if (page === 'ai-website') {
      if (q.get('tab') === 'growth') return '官网增长看板';
      if (q.get('tab') === 'knowledge') return '官网知识库';
      if (q.get('section') === 'geo') return 'GEO 优化';
      if (q.get('section') === 'branches') return '城市分站';
      if (q.has('edit')) return '官网编辑器';
      return q.get('tab') === 'workspace' ? '我的官网' : 'AI 官网';
    }
    return Object.hasOwn(names, page) ? names[page] : '页面';
  }

  let host, showTimer, slowTimer, startTime, failed;
  const pending = new Map();
  function show() {
    if (!pending.size) return;
    if (!host) {
      host = document.createElement('div');
      host.id = 'zj-page-loading';
      host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;isolation:isolate';
      const root = host.attachShadow({mode:'open'});
      root.innerHTML = `<style>
        :host{--paper:246,249,255;--ink:#182e50;--hint:#586d8c;--blue:#315ffc;--aura:107,159,255}
        :host([data-dark]){--paper:11,19,36;--ink:#eff5ff;--hint:#a6b8d7;--blue:#86aaff;--aura:57,114,230}
        section{display:grid;place-items:center;height:100%;text-align:center;color:var(--ink);
          background:radial-gradient(ellipse 340px 245px at 50% 45%,rgba(var(--aura),.16),transparent),
            rgba(var(--paper),.93);backdrop-filter:blur(10px);
          font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
        article{position:relative;top:-4vh;padding:16px}
        .orbit{margin:0 auto 22px;width:80px;height:80px;position:relative;display:grid;place-items:center;
          border-radius:50%;box-shadow:0 0 0 1px rgba(var(--aura),.26),0 0 0 10px rgba(var(--aura),.07)}
        .orbit:before{content:"";position:absolute;inset:-1px;border-radius:inherit;
          background:conic-gradient(from 40deg,transparent 45%,rgba(var(--aura),.35) 75%,var(--blue));
          mask:radial-gradient(closest-side,transparent 94%,#000 96%);animation:orbit 1.2s linear infinite}
        .orbit:after{content:"";position:absolute;inset:-3px;border-radius:50%;
          background:radial-gradient(circle at 50% 3px,var(--blue) 3px,transparent 3.5px);
          transform:rotate(40deg);animation:orbit 1.2s linear infinite}
        svg{width:44px;height:44px;filter:drop-shadow(0 4px 8px #3274a21c)}
        h2{margin:0;font-size:17px;font-weight:600;letter-spacing:.4px}
        p{margin:10px auto 0;color:var(--hint);font-size:13px}
        footer{margin-top:20px}
        button{border:1px solid rgba(var(--aura),.4);background:rgb(var(--paper));color:var(--ink);
          border-radius:8px;font:inherit;padding:7px 17px;cursor:pointer;margin:0 5px}
        button:last-child{background:#2c5af4;color:white;border-color:transparent}
        @keyframes orbit{to{rotate:360deg}}
        @media(prefers-reduced-motion:reduce){.orbit:before,.orbit:after{animation:none}}
        :host([data-error]) .orbit:before,:host([data-error]) .orbit:after{display:none}
      </style>
      <section><article>
        <div class="orbit" aria-hidden="true">
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#00a955"/>
            <path fill="#ffe339" d="M1 40C7 7 45 4 72 25Q96 44 98 32Q102 43 99 60C93 93 55 96 28 75Q4 56 2 68Q-2 57 1 40"/>
            <path stroke="#12af4a" stroke-width="11" stroke-linecap="round" d="M33 50H67M50 33V67"/>
          </svg>
        </div>
        <div role="status" aria-live="polite" aria-atomic="true"><h2></h2><p hidden></p></div>
        <footer hidden><button type="button">返回</button><button type="button">重新加载</button></footer>
      </article></section>`;
      const [back, retry] = root.querySelectorAll('button');
      back.onclick = () => {
        if (pending.has('out')) { window.stop(); cancel(); }
        else if (history.length > 1) history.back();
        else location.assign('./index.html');
      };
      retry.onclick = () => {
        const next = pending.get('out');
        if (next) location.assign(next.href);
        else location.reload();
      };
      html.append(host);
    }
    host.toggleAttribute('data-dark', html.classList.contains('dark'));
    const title = pending.get('out')?.name || [...pending.values()].at(-1).name;
    const root = host.shadowRoot;
    root.querySelector('h2').textContent = failed ? title + '加载失败' : '正在打开' + (/[a-z0-9]/i.test(title[0]) ? ' ' : '') + title;
    if (failed || Date.now() - startTime >= 8000) {
      host.toggleAttribute('data-error', failed);
      const note = root.querySelector('p');
      note.hidden = root.querySelector('footer').hidden = false;
      note.textContent = failed ? '请检查网络连接后重试' : '这次加载较慢，可以继续等待或重新加载';
    }
  }
  function clear() {
    clearTimeout(showTimer);
    clearTimeout(slowTimer);
    host?.remove();
    host = null;
    failed = false;
  }
  function begin(id, name, time = Date.now(), href) {
    if (!pending.size || failed) {
      clear();
      startTime = time;
      showTimer = setTimeout(show, Math.max(0, delay + time - Date.now()));
      slowTimer = setTimeout(show, Math.max(0, 8050 + time - Date.now()));
    }
    const token = {name, href};
    pending.set(id, token);
    if (host) show();
    return () => {
      if (pending.get(id) !== token) return;
      pending.delete(id);
      if (!pending.size) clear();
      else if (host) show();
    };
  }
  function fail() {
    if (!pending.size) return;
    failed = true;
    show();
  }
  window.zjLoading = {begin, fail};

  const current = new URL(location.href);
  let time = performance.timeOrigin;
  try {
    const previous = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (previous?.file === file(current) && Date.now() - previous.time < 120000) time = previous.time;
  } catch {}
  const ready = begin('boot', label(current), time);
  const appPage = /^(?:ai-website|(?:lite|service)-.+)\.html$/.test(file(current));
  if (appPage) {
    // The welcome template is usable before the CMS loads. An iframe shell alone
    // is not ready: its route signals after rendering or showing its own retry UI.
    const observer = new MutationObserver(() => {
      const root = document.getElementById('root');
      if (!root?.firstElementChild) return;
      observer.disconnect();
      const frame = root.querySelector('iframe.website-module');
      if (frame && !frame.dataset.rendered) frame.addEventListener('zj-rendered', ready, {once:true});
      else ready();
    });
    observer.observe(html, {subtree:true,childList:true});
  } else {
    document.addEventListener('DOMContentLoaded', ready, {once:true});
  }
  addEventListener('error', event => {
    if (event.target instanceof HTMLScriptElement ||
        (event.target instanceof HTMLLinkElement && event.target.rel === 'stylesheet')) fail();
  }, true);

  let stop;
  function cancel() {
    stop?.();
    stop = null;
    try { sessionStorage.removeItem(key); } catch {}
  }
  function leaving(url) {
    if (url.origin !== location.origin || !/\.html$/.test(url.pathname)) return;
    const now = Date.now();
    stop = begin('out', label(url), now, url.href);
    try { sessionStorage.setItem(key, JSON.stringify({file:file(url),time:now})); } catch {}
  }
  if (window.navigation) {
    navigation.addEventListener('navigate', event => {
      if (event.destination.sameDocument || event.downloadRequest != null || event.formData) return;
      leaving(new URL(event.destination.url));
      event.signal.addEventListener('abort', cancel, {once:true});
    });
    navigation.addEventListener('navigateerror', cancel);
  } else {
    addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (link && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey &&
          !event.shiftKey && !event.altKey && !link.download && (!link.target || link.target === '_self')) {
        const url = new URL(link.href);
        if (url.pathname !== location.pathname || url.search !== location.search) leaving(url);
      }
    });
  }
  addEventListener('pagehide', () => { pending.clear(); clear(); });
  addEventListener('pageshow', e => { if (e.persisted) cancel(); });

  customElements.define('zj-filter-loading', class extends HTMLElement {
    connectedCallback() {
      this.style.cssText = 'display:block;height:40px;line-height:40px;font-size:14px;opacity:.72';
      this.setAttribute('role','status');
      this.timer = setTimeout(() => { this.textContent = '正在加载筛选条件…'; }, delay);
    }
    disconnectedCallback() { clearTimeout(this.timer); }
  });

  // React Suspense mounts this marker only while the requested tool is pending.
  customElements.define('zj-loading', class extends HTMLElement {
    connectedCallback() { this.done = begin(this, this.getAttribute('label') || label(new URL(location.href))); }
    disconnectedCallback() { this.done?.(); }
  });
})();
