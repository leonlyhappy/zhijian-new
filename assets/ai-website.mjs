import {
  React, ReactDOM, ThemeProvider, UIProvider, useTheme, FileTextIcon, GlobeIcon, NetworkIcon, TrendingUpIcon, ChevronDownIcon,
} from './report-fusion/release.mjs?v=20261208-report-home';
import { WorkspaceHeader } from './report-fusion/workspace-header.mjs';
import { WebsiteGrowthReport } from './report-fusion/website-growth.mjs?v=20261208-report-home';
import { useWebsiteWorkspace } from './ai-website-data.mjs';
import { edition, websiteHref, moduleHref } from './zhiwang/routes.mjs?v=20261229-chain-selection';
import { WebsiteBranches, workbenchSections } from './ai-website-workbench.mjs?v=20261223';

const { createElement: h } = React;
const tabs = [
  ['home', '首页'], ['growth', '官网增长看板'], ['knowledge', '知识库'], ['workspace', '工作台'],
];
const query = new URLSearchParams(location.search);
const [active, title] = tabs.find(([id]) => id === query.get('tab')) ?? tabs[0];

const section = workbenchSections.find(([id]) => id === query.get('section'))?.[0] ?? 'sites';
const embedded = active === 'knowledge' || (active === 'workspace' && section !== 'branches');

function websiteLogo(logoSrc) {
  return h('span', { className: 'website-wordmark', role: 'img', 'aria-label': '360智网' },
    h('img', { src: logoSrc, alt: '' }), h('span', { 'aria-hidden': true }, '网'));
}

const capabilities = [
  { title: '官网知识库', description: '集中整理企业信息、产品参数、行业案例和新闻资讯，供建站和后续更新使用。',
    action: '整理建站资料', tab: 'knowledge', tone: 'purple', icon: FileTextIcon },
  { title: 'AI 官网建设', description: '基于企业资料搭建品牌主站，持续完善产品、服务和案例页面，管理官网域名。',
    action: '管理 AI 官网', tab: 'workspace', section: 'sites', tone: 'blue', icon: GlobeIcon },
  { title: '城市分站运营', description: '按城市组织服务信息和咨询入口，集中管理分站的审核与上线状态。',
    action: '管理城市分站', tab: 'workspace', section: 'branches', tone: 'teal', icon: NetworkIcon },
  { title: '官网增长看板', description: '查看 AI 引用、官网访问与线索表现，判断哪些来源和页面值得继续优化。',
    action: '查看增长看板', tab: 'growth', tone: 'orange', icon: TrendingUpIcon },
];

function Home() {
  return h('div', { className: 'website-home' },
    h('div', { className: 'website-home-hero' },
      h('div', { className: 'website-home-inner website-hero-layout' },
        h('div', { className: 'website-hero-copy' },
          h('h1', { id: 'website-heading' }, '360智网'),
          h('p', { className: 'website-hero-lead' }, '面向搜索与 AI 的企业官网'),
          h('p', { className: 'website-hero-description' },
            '用企业知识搭建官网，持续更新产品、案例与资讯，让客户更容易找到并了解您的业务，也为 AI 检索和引用提供清晰的资料。')),
        h('img', { className: 'website-hero-image', src: './assets/ai-website-hero.png', alt: '',
          width: 960, height: 640, fetchPriority: 'high' }))),
    h('section', { className: 'website-home-inner website-features', 'aria-labelledby': 'website-feature-heading' },
      h('h2', { id: 'website-feature-heading' }, '核心能力'),
      h('div', { className: 'website-feature-grid' }, capabilities.map(({ title, description, action, tab, section, tone, icon }) =>
        h('a', { key: title, className: 'website-feature', 'data-tone': tone, href: websiteHref(tab, section ? { section } : {}) },
          h('span', { className: 'website-feature-icon' }, h(icon, { size: 23, strokeWidth: 1.65, 'aria-hidden': true })),
          h('h3', null, title), h('p', null, description),
          h('span', { className: 'website-feature-action' }, action, h(ChevronDownIcon, { size: 15, 'aria-hidden': true })))))));
}

function WebsiteModule({ page, initialCreate }) {
  const { isDark } = useTheme();
  const ref = React.useRef(null);
  const label = page === 'knowledge' ? '官网知识库' : workbenchSections.find(([id]) => id === page)[1];
  const syncTheme = () => ref.current?.contentDocument?.documentElement.classList.toggle('dark', isDark);
  React.useEffect(() => { syncTheme(); }, [isDark]);
  React.useEffect(() => {
    if (page !== 'geo') return;
    const onSearch = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        ref.current?.contentDocument?.dispatchEvent(new KeyboardEvent('keydown', event));
      }
    };
    document.addEventListener('keydown', onSearch);
    return () => document.removeEventListener('keydown', onSearch);
  }, [page]);
  return h('iframe', { ref, className: 'website-module', title: label,
    src: moduleHref(page, initialCreate), onLoad: syncTheme });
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
      key: id, href: websiteHref('workspace', { section: id }), 'aria-current': id === section ? 'page' : undefined,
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
    section === 'branches' ? h(Branches, { initialCreate })
      : h(WebsiteModule, { page: section, initialCreate }));
}

function Channel() {
  if (active === 'home') return h(Home);
  if (active === 'knowledge') return h(WebsiteModule, { page: 'knowledge' });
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
    h('main', embedded ? { className: 'website-module-layout', 'aria-label': title } : { 'aria-labelledby': 'website-heading' }, h(Channel)));
}

ReactDOM.createRoot(document.getElementById('root')).render(
  h(ThemeProvider, { storageKey: 'geo-fusion-theme', defaultMode: 'light' }, h(UIProvider, null, h(App))),
);
