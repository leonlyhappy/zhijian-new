import {
  React, ReactDOM, ThemeProvider, UIProvider, ShareReport, ThemeToggle, ReportDropdown,
} from './release.mjs?v=20261208-report-home';
import { demoArticle } from './mock.mjs?v=20261207-advanced-access';
import { enterpriseArticle } from './enterprise.mjs?v=20261207-2';
import { isReportTierLocked } from './advanced-access.mjs?v=20261208-report-home';
import { getReportChapter, UnifiedReport } from './unified.mjs?v=20261209-overview-search-flow';
import { WorkspaceHeader } from './workspace-header.mjs';

const { createElement: h, useEffect, useState } = React;
const roles = [['lite', '基础版'], ['enterprise', 'Ultra版']];
const uiVersion = new URL(import.meta.url).searchParams.get('v');
const defaultAudience = location.pathname.endsWith('/lite-report.html') ? 'lite' : 'enterprise';
const chapterTabParam = chapter => `${chapter}_tab`;
const chapterPreviewParam = chapter => `${chapter}_preview`;

function reportRoute(search, hash) {
  const query = new URLSearchParams(search);
  const enterprise = (query.get('view') || defaultAudience) !== 'lite';
  const daily = query.get('view') === 'daily-report' || query.get('report') === 'daily';
  const chapter = hash.slice(1);
  const [chapterId, chapterTitle] = getReportChapter(daily ? 'mention' : chapter);
  const chapterTab = !daily && chapterId !== 'overview' && query.get(chapterTabParam(chapterId)) === 'advanced' ? 'advanced' : 'basic';
  const locked = !enterprise && !daily && isReportTierLocked(chapterId, chapterTab);
  const preview = query.get(chapterPreviewParam(chapterId));
  return {
    audience: enterprise ? 'enterprise' : 'lite',
    report: daily ? 'daily' : 'unified',
    focus: query.get('focus'),
    chapterId,
    chapterTitle,
    chapterTab,
    accessView: locked ? (preview === 'example' ? 'example' : 'intro') : null,
  };
}

function useReportRoute() {
  const [route, setRoute] = useState(() => reportRoute(location.search, location.hash));
  useEffect(() => {
    const update = () => setRoute(reportRoute(location.search, location.hash));
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);
  const openRoute = (url, { scrollToTop = true } = {}) => {
    history.pushState(null, '', url);
    setRoute(reportRoute(url.search, url.hash));
    if (scrollToTop) window.scrollTo(0, 0);
  };
  const switchAudience = audience => {
    if (audience === route.audience) return;
    const url = new URL(location.href);
    url.searchParams.set('view', audience);
    if (url.searchParams.get('report') === 'daily') url.searchParams.delete('report');
    if (route.report === 'daily') {
      url.hash = route.chapterId;
      url.searchParams.delete(chapterTabParam(route.chapterId));
    }
    openRoute(url, { scrollToTop: false });
  };
  const navigate = (audience, report = 'unified', anchor = '', tier = 'basic') => {
    const url = new URL(location.href);
    url.hash = anchor;
    for (const chapter of [route.chapterId, getReportChapter(anchor)[0]]) {
      url.searchParams.delete(chapterTabParam(chapter));
      url.searchParams.delete(chapterPreviewParam(chapter));
    }
    for (const key of [...url.searchParams.keys()]) {
      if (((audience !== route.audience || !anchor) && key.startsWith('dr_')) || ['topic', 'brand', 'content', 'focus', 'mock_article', 'enterprise_article'].includes(key)) {
        url.searchParams.delete(key);
      }
    }
    url.searchParams.set('view', audience);
    if (tier === 'advanced') url.searchParams.set(chapterTabParam(anchor), tier);
    if (report === 'unified') url.searchParams.delete('report');
    else url.searchParams.set('report', report);
    openRoute(url);
  };
  const switchChapterTab = tab => {
    if (tab === route.chapterTab) return;
    const url = new URL(location.href);
    const param = chapterTabParam(route.chapterId);
    url.searchParams.delete(chapterPreviewParam(route.chapterId));
    if (tab === 'advanced') url.searchParams.set(param, tab);
    else url.searchParams.delete(param);
    openRoute(url);
  };
  const switchAccessView = view => {
    if (!route.accessView || view === route.accessView) return;
    const url = new URL(location.href);
    const param = chapterPreviewParam(route.chapterId);
    if (view === 'example') url.searchParams.set(param, view);
    else url.searchParams.delete(param);
    openRoute(url);
  };
  return [route, navigate, switchAudience, switchChapterTab, switchAccessView, openRoute];
}

function salesOrderURL(audience, version) {
  const url = new URL('./sale.html?tab=order-tool', location.href);
  if (audience === 'enterprise') url.searchParams.set('from', 'service');
  if (version) url.searchParams.set('version', version);
  url.searchParams.set('returnTo', `${location.pathname}${location.search}${location.hash}`);
  return url.href;
}

function workspaceHref(prefix, page, tab) {
  const query = new URLSearchParams({ tab });
  if (uiVersion) query.set('ui', uiVersion);
  return `./${prefix}-${page}.html?${query}`;
}

function Header({ audience, onReport }) {
  const prefix = defaultAudience === 'lite' ? 'lite' : 'service';
  const home = workspaceHref(prefix, 'dashboard', 'home');
  return h(WorkspaceHeader, { home, navLabel: 'GEO 导航', salesURL: () => salesOrderURL(audience) },
    h('a', { href: home }, h('span', null, '首页')),
    h('button', { type: 'button', 'aria-current': 'page', onClick: onReport }, h('span', null, 'GEO增长看板')),
    h('a', { href: workspaceHref(prefix, 'company', 'company') }, '知识库'),
    h('a', { href: workspaceHref(prefix, 'keywords', 'keywords') }, '工作台'));
}

const chapterTabs = [['basic', '基础'], ['advanced', '高阶']];

function ChapterTabs({ chapter, title, value, onChange }) {
  return h('div', { className: 'chapter-view-tabs', role: 'tablist', 'aria-label': `${title}视图` },
    chapterTabs.map(([id, label], index) => h('button', {
      key: id, type: 'button', role: 'tab', id: `${chapter}-tab-${id}`, 'aria-controls': `${chapter}-panel-${id}`,
      'aria-selected': id === value, tabIndex: id === value ? 0 : -1, onClick: () => onChange(id),
      onKeyDown: event => {
        const targets = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 };
        const next = targets[event.key];
        if (typeof next !== 'number') return;
        event.preventDefault();
        event.currentTarget.parentElement.children[next].focus();
        onChange(chapterTabs[next][0]);
      },
    }, label)));
}

function ReportHeading({ title, audience, onAudience, showShare, chapter, chapterTab, onChapterTab }) {
  const heading = h('h1', { id: 'report-chapter-heading' }, title);
  const overview = chapter === 'overview';
  return h('div', { className: 'fusion-heading' },
    chapterTab ? h('div', { className: 'fusion-heading-title' }, heading,
      h(ChapterTabs, { chapter, title, value: chapterTab, onChange: onChapterTab })) : heading,
    h('div', { className: 'fusion-preview-actions' },
      showShare && h(ShareReport),
      overview && h('time', { className: 'growth-overview-period', dateTime: '2026-12-06',
        'aria-label': '演示统计周期 2026年11月30日 至 12月6日' }, '2026.11.30–12.06'),
      h(ReportDropdown, { 'aria-label': '报告版本', value: audience, onValueChange: onAudience, options: roles }),
      h(ThemeToggle, { className: 'fusion-appearance-control' })));
}

function CompanyDemo({ focus, onClose }) {
  const isAddress = focus === 'company-address';
  return h('main', { className: 'fusion-demo-page', 'aria-labelledby': 'report-chapter-heading' },
    h('p', null, isAddress ? '线上从企业知识库维护公司地址。' : '当前预览已接入模拟官网，访问和线索使用演示数据。'),
    h('button', { type: 'button', className: 'fusion-button', onClick: onClose }, '返回数据报告'));
}

function useMetricTooltipBounds() {
  useEffect(() => {
    let trigger;
    let frame;
    const measure = () => {
      const tooltip = trigger?.nextElementSibling;
      if (!tooltip?.matches('[role="tooltip"]') || !tooltip.getClientRects().length) return;
      tooltip.style.removeProperty('--metric-tooltip-x');
      tooltip.style.removeProperty('--metric-tooltip-y');
      const rect = tooltip.getBoundingClientRect();
      const edge = 8;
      const contentRight = document.body.getBoundingClientRect().right;
      const x = Math.max(edge - rect.left, Math.min(0, contentRight - edge - rect.right));
      const y = rect.bottom > window.innerHeight - edge
        ? Math.max(edge - rect.top, trigger.getBoundingClientRect().top - edge - rect.bottom)
        : 0;
      tooltip.style.setProperty('--metric-tooltip-x', `${x}px`);
      tooltip.style.setProperty('--metric-tooltip-y', `${y}px`);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const activate = event => {
      const button = event.target.closest('.unified-report button[aria-label$="指标说明"]');
      if (!button) return;
      trigger = button;
      schedule();
    };
    document.addEventListener('pointerover', activate);
    document.addEventListener('focusin', activate);
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerover', activate);
      document.removeEventListener('focusin', activate);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, []);
}

function App() {
  useMetricTooltipBounds();
  const [route, navigate, switchAudience, switchChapterTab, switchAccessView, openRoute] = useReportRoute();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const query = new URLSearchParams(location.search);
  const article = demoArticle(query.get('mock_article')) || enterpriseArticle(query.get('enterprise_article'));
  const { audience, report, focus, chapterId, chapterTitle, chapterTab } = route;
  const enterprise = audience === 'enterprise';
  const companyPage = ['website', 'company-address'].includes(focus);
  const title = companyPage ? (focus === 'company-address' ? '公司地址' : '官网接入') : chapterTitle;
  const overview = !companyPage && chapterId === 'overview';
  const showChapterTabs = !companyPage && !overview && report === 'unified';

  return h('div', { className: 'fusion', id: 'overview' },
    h(Header, { audience, onReport: () => navigate(audience, 'unified', 'overview') }),
    article ? h('main', { className: 'fusion-demo-page' },
      h('p', null, `${article.media_name} · 演示文章`), h('h1', null, article.title),
      h('p', null, '先梳理办公人数、预算和日常动线，再核对类似项目的选材、工期及交付清单。'),
      h('a', { className: 'fusion-button', href: query.has('enterprise_article')
        ? '?tab=analysis&view=enterprise#creation' : '?tab=analysis&view=lite#creation' }, '返回数据报告'))
      : h('div', { className: companyPage ? 'fusion-workspace' : 'fusion-workspace has-chapter-sidebar',
        'data-growth-overview': overview || undefined,
        'data-sidebar-collapsed': !companyPage && sidebarCollapsed || undefined },
        h(ReportHeading, { title, audience, onAudience: switchAudience,
          showShare: showChapterTabs && chapterId === 'journey' && chapterTab === 'basic',
          chapter: companyPage ? undefined : chapterId, chapterTab: showChapterTabs ? chapterTab : undefined, onChapterTab: switchChapterTab }),
        companyPage
          ? h(CompanyDemo, { focus, onClose: () => navigate(audience, report) })
          : h(UnifiedReport, {
            enterprise, chapter: chapterId, showDaily: report === 'daily', chapterTab,
            accessView: route.accessView, onAccessView: switchAccessView,
            upgradeURL: route.accessView ? salesOrderURL(audience, 'ultra') : undefined,
            sidebarCollapsed, onToggleSidebar: () => setSidebarCollapsed(collapsed => !collapsed),
            onChapter: (id, tier) => navigate(audience, 'unified', id, tier),
            onDaily: () => navigate(audience, 'daily', 'mention'),
            onBackDaily: () => navigate(audience, 'unified', 'mention'),
          })),
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  h(ThemeProvider, { storageKey: 'geo-fusion-theme', defaultMode: 'light' },
    h(UIProvider, null, h(App))),
);
