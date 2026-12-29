import {
  React, ReactDOM, ThemeProvider, UIProvider,
} from './report-fusion/release.mjs?v=20261208-report-home';
import { WorkspaceHeader } from './report-fusion/workspace-header.mjs';
import { edition, websiteHref, websiteTabs as tabs, workbenchSections } from './zhiwang/routes.mjs?v=20261229-fast';

const { createElement: h } = React;
const query = new URLSearchParams(location.search);
const [active, title] = tabs.find(([id]) => id === query.get('tab')) ?? tabs[0];

// The independent editor, GEO and knowledge routes start in ai-website-entry.mjs.
const { WebsiteGrowthReport } = active === 'growth'
  ? await import('./report-fusion/website-growth.mjs?v=20261208-report-home') : {};
let WebsiteBranches, useWebsiteWorkspace;
if (active === 'workspace') {
  [{ WebsiteBranches }, { useWebsiteWorkspace }] = await Promise.all([
    import('./ai-website-workbench.mjs?v=20261229-fast'),
    import('./ai-website-data.mjs'),
  ]);
}

function websiteLogo(logoSrc) {
  return h('span', { className: 'website-wordmark', role: 'img', 'aria-label': '360智网' },
    h('img', { src: logoSrc, alt: '' }), h('span', { 'aria-hidden': true }, '网'));
}

function Branches({ initialCreate }) {
  const [workspace, update, persistent] = useWebsiteWorkspace(edition);
  return h(React.Fragment, null,
    !persistent && h('p', { className: 'website-notice website-workbench-nav', role: 'status' }, '浏览器无法保存资料，当前修改仅在本页有效。'),
    h(WebsiteBranches, { workspace, update, initialCreate }));
}

function WorkbenchNav() {
  return h('nav', { className: 'website-segmented', 'aria-label': '官网工作台二级导航' },
    workbenchSections.map(([id, label]) => h('a', {
      key: id, href: websiteHref('workspace', { section: id }), 'aria-current': id === 'branches' ? 'page' : undefined,
    }, label)));
}

function Workbench() {
  const initialCreate = query.get('create') === '1';
  React.useEffect(() => {
    if (!initialCreate) return;
    const url = new URL(location.href);
    url.searchParams.delete('create');
    history.replaceState(history.state, '', url);
  }, [initialCreate]);
  return h(React.Fragment, null,
    h('div', { className: 'website-workbench-nav' }, h(WorkbenchNav)),
    h(Branches, { initialCreate }));
}

function Channel() {
  if (active === 'workspace') return h(Workbench);
  return h(React.Fragment, null,
    h('div', { className: 'fusion-heading' }, h('h1', { id: 'website-heading' }, title)),
    h('div', { className: 'unified-layout unified-report' }, h(WebsiteGrowthReport)));
}

function App() {
  return h('div', { className: 'fusion' },
    h(WorkspaceHeader, { home: websiteHref('home'), navLabel: 'AI官网 导航', brand: '360智网', renderLogo: websiteLogo },
      tabs.map(([id, label]) => h('a', {
        key: id, href: websiteHref(id), 'aria-current': active === id ? 'page' : undefined,
      }, h('span', null, label)))),
    h('main', { 'aria-labelledby': 'website-heading' }, h(Channel)));
}

ReactDOM.createRoot(document.getElementById('root')).render(
  h(ThemeProvider, { storageKey: 'geo-fusion-theme', defaultMode: 'light' }, h(UIProvider, null, h(App))),
);
