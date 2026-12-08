import {
  React, StandardReport, ServiceReport, ServiceDaily,
  TargetIcon, TrendingUpIcon, ActivityIcon, SwordsIcon, NetworkIcon, FileTextIcon,
  ClipboardCheckIcon, GlobeIcon, ChevronDownIcon,
  CompetitorSettings, ReportMotionScope,
} from './release.mjs?v=20261207-source-tables';
import { demoDiagnosis, geoDemoProfile } from './mock.mjs?v=20261207-advanced-access';
import { Select } from './report-controls.mjs?v=20261207-source-tables';
import { weeklyReportResponse } from './enterprise.mjs?v=20261207-2';
import { SentimentMonitor, CompetitorMonitor } from './monitoring.mjs?v=20261208-basic-lock';
import { CompetitorOvertakeReport } from './competitor-overtake.mjs?v=20261207-mention-trend-4';
import { ProductCardAnalysis } from './product-card-analysis.mjs?v=20261207-source-tables';
import { ProductCommerceReport } from './product-commerce.mjs?v=20261208-commerce-funnel';
import { WebsiteAnalysis } from './website-analysis.mjs?v=20261207-source-tables';
import { WebsiteGrowthReport } from './website-growth.mjs?v=20261207-mention-trend-4';
import { MentionOverview } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { DecisionChain } from './decision-chain.mjs?v=20261207-mention-trend-4';
import { ReportAccess, isReportTierLocked } from './advanced-access.mjs?v=20261208-basic-lock';
import { reportChapters } from './chapters.mjs?v=20261207-14';
import { AcquisitionReport } from './acquisition.mjs?v=20261208-acquisition-icons';
import { ContentExposureReport } from './content-exposure.mjs?v=20261207-mention-trend-4';
import { OwnedSourceReport } from './owned-source.mjs?v=20261207-mention-trend-4';
import { CorpusCoverageReport } from './corpus-coverage.mjs?v=20261207-mention-trend-4';
import { GrowthOverview } from './growth-overview.mjs?v=20261208-unlock-cta';

const { createElement: h, useEffect, useState } = React;
const corpId = geoDemoProfile.corp_id;
const weeklyMeta = weeklyReportResponse('/weekly-report/meta', {});
function Section({ id, children }) {
  return h('section', { id, className: 'unified-section' },
    h('div', { className: 'unified-stack lite-weekly-view' }, children));
}

function ChapterNav({ chapters, active, onChapter, collapsed, onToggle }) {
  const toggleLabel = collapsed ? '展开侧边栏' : '收起侧边栏';
  const link = ([id, title, Icon], label = title) => h('a', {
    key: id, href: '#' + id, 'aria-current': id === active ? 'page' : undefined,
    'aria-label': label, title: collapsed ? label : undefined,
    onClick: event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (id !== active) onChapter(id);
    },
  }, h(Icon, { size: 17, strokeWidth: 1.8, 'aria-hidden': true }), h('span', { className: 'unified-nav-label' }, label));
  return h('aside', { className: 'unified-sidebar' },
    h('nav', { id: 'report-chapter-nav', className: 'unified-nav', 'aria-label': '报告章节' },
      h('div', { className: 'unified-nav-overview' }, link(overviewChapter, '总览')),
      h('div', { className: 'unified-nav-chapters' }, chapters.map(item => link(item)))),
    h('button', { type: 'button', className: 'unified-sidebar-toggle', onClick: onToggle,
      'aria-controls': 'report-chapter-nav', 'aria-expanded': !collapsed, 'aria-label': toggleLabel, title: toggleLabel },
      h(ChevronDownIcon, { size: 15, 'aria-hidden': true })),
    h('div', { className: 'unified-mobile-nav' },
      h(Select, { label: '报告章节', value: active, options: [['overview', '总览'], ...chapters], onChange: onChapter })));
}

const chapterIcons = {
  journey: TargetIcon,
  mention: TrendingUpIcon,
  'product-cards': ClipboardCheckIcon,
  sentiment: ActivityIcon,
  competitors: SwordsIcon,
  sources: NetworkIcon,
  creation: FileTextIcon,
  website: GlobeIcon,
};
const chapters = reportChapters.map(([id, title]) => [id, title, chapterIcons[id]]);
const overviewChapter = ['overview', 'GEO 增长总览', NetworkIcon];

export function getReportChapter(active) {
  if (active === 'overview') return overviewChapter;
  const chapter = active === 'citations' ? 'sources' : active;
  return chapters.find(([id]) => id === chapter) ?? chapters[0];
}

const mentionSections = ['overview', 'keywords'];
const sourceSections = ['sources'];
const contentSections = ['content'];
const exampleDiagnosis = demoDiagnosis({ example: true });

export function UnifiedReport({ enterprise, chapter: active, onChapter, showDaily, onDaily, onBackDaily, chapterTab,
  sidebarCollapsed, onToggleSidebar, accessView, onAccessView, upgradeURL }) {
  const [visited, setVisited] = useState(() => new Set([active]));
  useEffect(() => {
    setVisited(current => current.has(active) ? current : new Set([...current, active]));
    window.scrollTo(0, 0);
  }, [active, showDaily]);
  const panel = (id, basic, advanced) => {
    const isActive = id === active;
    if (!isActive && !visited.has(id)) return null;
    const showBasic = isActive && !showDaily && chapterTab === 'basic';
    const showAdvanced = isActive && !showDaily && chapterTab === 'advanced';
    const content = (tier, visible, reportContent) => {
      if (enterprise || !isReportTierLocked(id, tier)) return reportContent;
      return visible && accessView && h(ReportAccess, {
        chapter: id, tier, view: accessView, onViewChange: onAccessView, upgradeURL,
      }, reportContent);
    };
    return h('div', { key: id, id: id === 'mention' ? id : undefined, className: 'unified-panel-slot', hidden: !isActive },
      h('div', { id: `${id}-panel-basic`, className: 'unified-panel-slot', role: 'tabpanel',
        'aria-labelledby': `${id}-tab-basic`, hidden: !showBasic, tabIndex: 0 },
        h(ReportMotionScope, { active: showBasic }, content('basic', showBasic, basic))),
      h('div', { id: `${id}-panel-advanced`, className: 'unified-panel-slot', role: 'tabpanel',
        'aria-labelledby': `${id}-tab-advanced`, hidden: !showAdvanced, tabIndex: 0 },
        h(ReportMotionScope, { active: showAdvanced }, content('advanced', showAdvanced, advanced))),
      isActive && showDaily && h(ReportMotionScope, { active: true }, h(ServiceDaily, { onBack: onBackDaily })));
  };
  const [report, setReport] = useState(demoDiagnosis);
  const [manage, setManage] = useState(false);
  const [query, setQuery] = useState({ period_end: weeklyMeta.periods[0], platform: '', core_keyword_id: 0 });
  const change = (field, value) => setQuery(current => ({ ...current, [field]: value }));
  const service = (sections, mentionOverview) => h(ServiceReport, {
    sections, stacked: Boolean(mentionOverview), mentionOverview, hideChapterTitle: true,
    scope: query, onChangeScope: change, onOpenDaily: onDaily,
  });
  const sentimentKeywords = weeklyMeta.core_keywords.map(word => word.name);
  const monitoringReport = enterprise ? report : exampleDiagnosis;
  return h('div', { className: 'unified-layout' },
    h(ChapterNav, { chapters, active, onChapter, collapsed: sidebarCollapsed, onToggle: onToggleSidebar }),
    h('main', { className: 'unified-report', 'aria-labelledby': 'report-chapter-heading' },
      active === 'overview' && h(GrowthOverview, { enterprise, onChapter }),
      panel('journey', h('section', { id: 'journey', className: 'unified-journey' },
        h(StandardReport, { corpId, embedded: true, allowMediaEntry: true })),
      h(AcquisitionReport, { active: active === 'journey' && chapterTab === 'advanced' && !showDaily })),
      panel('mention', service(mentionSections, MentionOverview), h(DecisionChain, { example: !enterprise })),
      panel('sentiment',
        h(Section, { id: 'sentiment' }, h(SentimentMonitor, { report: monitoringReport, keywords: sentimentKeywords })),
        h(ContentExposureReport)),
      panel('product-cards', h(ProductCardAnalysis), h(ProductCommerceReport)),
      panel('competitors',
        h(Section, { id: 'competitors' }, h(CompetitorMonitor, { report: monitoringReport,
          onManage: enterprise ? () => setManage(true) : undefined })),
        h(CompetitorOvertakeReport, { diagnostic: monitoringReport, onManage: () => setManage(true) })),
      panel('sources', h('section', { id: 'sources', className: 'unified-section' },
        service(sourceSections)),
      h(OwnedSourceReport)),
      panel('creation', h('section', { id: 'creation' }, service(contentSections)),
      h(CorpusCoverageReport)),
      panel('website', h(WebsiteAnalysis), h(WebsiteGrowthReport, { example: !enterprise }))),
    h(CompetitorSettings, {
      open: manage, currentBrand: report.corp_name, onClose: () => { setManage(false); setReport(demoDiagnosis()); },
    }));
}
