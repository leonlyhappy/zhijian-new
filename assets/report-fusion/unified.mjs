import {
  React, StandardReport, ServiceReport, ServiceDaily, useStandardStats,
  TargetIcon, TrendingUpIcon, ActivityIcon, SwordsIcon, NetworkIcon, FileTextIcon,
  ClipboardCheckIcon, GlobeIcon, ChevronDownIcon,
  InclusionTrend, ExpandedWords, PublishedMedia, InclusionDetails, AnswerSnapshots, PublishedArticles,
  DiagnosticPlatforms, SourcePreferences, CompetitorSettings, ReportMotionScope,
} from './release.mjs?v=20261207-source-tables';
import { demoDiagnosis, geoDemoProfile } from './mock.mjs?v=20261207-advanced-access';
import { Panel, Pills, Select, Table } from './report-controls.mjs?v=20261207-source-tables';
import { weeklyReportResponse } from './enterprise.mjs?v=20261207-2';
import { SentimentMonitor, CompetitorMonitor } from './monitoring.mjs?v=20261207-source-tables';
import { CompetitorOvertakeReport } from './competitor-overtake.mjs?v=20261207-mention-trend-4';
import { ProductCardAnalysis } from './product-card-analysis.mjs?v=20261207-source-tables';
import { ProductCommerceReport } from './product-commerce.mjs?v=20261207-mention-trend-4';
import { WebsiteAnalysis } from './website-analysis.mjs?v=20261207-source-tables';
import { WebsiteGrowthReport } from './website-growth.mjs?v=20261207-mention-trend-4';
import { MentionOverview } from './mention-overview.mjs?v=20261207-mention-trend-4';
import { DecisionChain } from './decision-chain.mjs?v=20261207-mention-trend-4';
import { AdvancedAccess } from './advanced-access.mjs?v=20261207-advanced-access';
import { reportChapters } from './chapters.mjs?v=20261207-14';
import { AcquisitionReport } from './acquisition.mjs?v=20261207-mention-trend-4';
import { ContentExposureReport } from './content-exposure.mjs?v=20261207-mention-trend-4';
import { OwnedSourceReport } from './owned-source.mjs?v=20261207-mention-trend-4';
import { CorpusCoverageReport } from './corpus-coverage.mjs?v=20261207-mention-trend-4';
import { GrowthOverview } from './growth-overview.mjs?v=20261207-7';

const { createElement: h, Fragment, useEffect, useState } = React;
const corpId = geoDemoProfile.corp_id;
const weeklyMeta = weeklyReportResponse('/weekly-report/meta', {});
const ranges = [['history', '历史累积'], ['7d', '上周'], ['30d', '近30天']];
const periodText = period => period ? `${period.start_date} 至 ${period.end_date}` : '';
const previousDays = (date, days) => new Date(Date.parse(date) - days * 86400000).toISOString().slice(0, 10);
const weekText = end => periodText({ start_date: previousDays(end, 6), end_date: end });
const pct = amount => amount == null ? '—' : `${(amount * 100).toFixed(1)}%`;
const number = amount => new Intl.NumberFormat('zh-CN').format(amount);

function Section({ id, note, action, children }) {
  return h('section', { id, className: 'unified-section' },
    (note || action) && h('div', { className: 'unified-chapter-meta' }, note && h('p', null, note), action),
    h('div', { className: 'unified-stack lite-weekly-view' }, children));
}

function Reveal({ title, note, children }) {
  const [opened, setOpened] = useState(false);
  return h('details', { className: 'unified-disclosure', onToggle: event => setOpened(event.currentTarget.open) },
    h('summary', null, h('span', null, title), note && h('small', null, note)),
    opened && h('div', { className: 'unified-stack unified-disclosure-body' }, children));
}

function SourceChapter({ diagnostic }) {
  const [scope, setScope] = useState(null);
  const [mode, setMode] = useState('host');
  const hosts = scope?.source_hosts ?? diagnostic.source_hosts;
  const articles = scope?.source_articles ?? diagnostic.source_articles;
  const total = scope?.total_quote_count ?? diagnostic.visibility.source_total_quote_count;
  const byMedia = new Map();
  let accounted = 0;
  for (const row of hosts) {
    const type = row.media_type || '未分类';
    byMedia.set(type, (byMedia.get(type) || 0) + row.quote_count);
    accounted += row.quote_count;
  }
  if (total > accounted) byMedia.set('其他站点', total - accounted);
  const mediaMix = [...byMedia].sort((a, b) => b[1] - a[1]);
  return h(Fragment, null,
    h(SourcePreferences, { hosts: diagnostic.source_hosts, articles: diagnostic.source_articles,
      totalQuoteCount: diagnostic.visibility.source_total_quote_count, scopes: diagnostic.source_scopes,
      onScopeChange: setScope, showRankings: false }),
    h(Panel, { title: 'Top 10 信源站点排行', headingId: 'source-site-ranking' },
      h(Table, { columns: ['排名', '信源站点', '行业', '引用次数', '引用占比'], empty: '暂无信源平台引用数据',
        rows: hosts.slice(0, 10).map((row, index) => ({ key: row.host, cells: [
          row.rank || index + 1, row.platform_name || row.host, row.industries?.join('、') || '—',
          number(row.quote_count), pct(total ? row.quote_count / total : 0),
        ] })) })),
    h(Panel, { title: 'Top 10 信源文章引用排行', headingId: 'source-article-ranking' },
      h(Table, { columns: ['排名', '信源文章', '信源站点', '关联诊断场景', '行业信息', '引用平台', '引用次数'],
        empty: '暂无信源文章引用数据', rows: articles.slice(0, 10).map((row, index) => ({
          key: `${row.host}-${row.url || row.title}-${index}`, cells: [
            row.rank || index + 1,
            row.url ? h('a', { href: row.url, target: '_blank', rel: 'noopener noreferrer' }, row.title || row.platform_name)
              : row.title || row.platform_name || '—',
            row.platform_name || row.host, row.core_keywords?.filter(Boolean).join('、') || '—',
            row.industries?.join('、') || '—', row.citation_platforms?.join('、') || '—', number(row.quote_count),
          ],
        })) })),
    h(Panel, { title: '引用媒体分类构成', titleIcon: 'chart', note: '按当前平台与行业范围的引用次数计算。未列入高频站点的引用汇总到其他站点。' },
      h('div', { className: 'unified-media-mix' }, mediaMix.map(([name, count]) =>
        h('div', { key: name, className: 'unified-media-row' },
          h('span', null, name), h('div', { className: 'unified-media-track' }, h('i', { style: { width: pct(count / total) } })),
          h('b', null, pct(count / total)), h('small', null, number(count) + ' 次'))))),
    h(Panel, { title: '引用信源明细', note: '站点占比按该筛选范围的全部引用次数计算。文章视图展示高频文章样本。',
      action: h(Pills, { label: '引用信源统计对象', options: [['host', '按站点'], ['article', '按文章']], value: mode, onChange: setMode }) },
      mode === 'host'
        ? h(Table, { columns: ['信源站点', '媒体类型', '行业', '引用次数', '引用占比'],
          rows: hosts.map(row => ({ key: row.host, cells: [row.platform_name, row.media_type, row.industries.join('、'),
            number(row.quote_count), total ? pct(row.quote_count / total) : '—'] })) })
        : h(Table, { columns: ['文章', '站点', '引用平台', '引用次数', '关联问题'],
          rows: articles.map(row => ({ key: row.url, cells: [
            h('a', { href: row.url, target: '_blank', rel: 'noopener' }, row.title),
            row.platform_name, row.citation_platforms.join('、'), number(row.quote_count), row.core_keywords.join('、'),
          ] })) })));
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
      h('div', { className: 'unified-nav-chapters' }, chapters.map(item => link(item))),
      h('div', { className: 'unified-nav-footer' }, link(overviewChapter, '总览'))),
    h('button', { type: 'button', className: 'unified-sidebar-toggle', onClick: onToggle,
      'aria-controls': 'report-chapter-nav', 'aria-expanded': !collapsed, 'aria-label': toggleLabel, title: toggleLabel },
      h(ChevronDownIcon, { size: 15, 'aria-hidden': true })),
    h('div', { className: 'unified-mobile-nav' },
      h(Select, { label: '报告章节', value: active, options: [...chapters, ['overview', '总览']], onChange: onChapter })));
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
  sidebarCollapsed, onToggleSidebar, advancedAccessView, onAdvancedAccessView, advancedUpgradeURL }) {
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
    const advancedContent = enterprise ? advanced : showAdvanced && advancedAccessView && h(AdvancedAccess, {
      chapter: id, view: advancedAccessView, onViewChange: onAdvancedAccessView, upgradeURL: advancedUpgradeURL,
    }, advanced);
    return h('div', { key: id, id: id === 'mention' ? id : undefined, className: 'unified-panel-slot', hidden: !isActive },
      h('div', { id: `${id}-panel-basic`, className: 'unified-panel-slot', role: 'tabpanel',
        'aria-labelledby': `${id}-tab-basic`, hidden: !showBasic, tabIndex: 0 },
        h(ReportMotionScope, { active: showBasic }, basic)),
      h('div', { id: `${id}-panel-advanced`, className: 'unified-panel-slot', role: 'tabpanel',
        'aria-labelledby': `${id}-tab-advanced`, hidden: !showAdvanced, tabIndex: 0 },
        advancedContent && h(ReportMotionScope, { active: showAdvanced }, advancedContent)),
      isActive && showDaily && h(ReportMotionScope, { active: true }, h(ServiceDaily, { onBack: onBackDaily })));
  };
  const stats = useStandardStats(corpId, true);
  const [report, setReport] = useState(demoDiagnosis);
  const [manage, setManage] = useState(false);
  const [query, setQuery] = useState({ period_end: weeklyMeta.periods[0], platform: '', core_keyword_id: 0 });
  const change = (field, value) => setQuery(current => ({ ...current, [field]: value }));
  const diagnostic = report.diagnostics;
  const diagnosticPeriod = weekText(report.cutoff_date);
  const service = (sections, mentionOverview, sourceOverviewOnly = false) => h(ServiceReport, {
    sections, stacked: Boolean(mentionOverview), mentionOverview, hideChapterTitle: true,
    scope: query, onChangeScope: change, onOpenDaily: onDaily, sourceOverviewOnly,
  });
  const meta = stats.meta.data;
  const analysis = stats.analysis.data;
  const sentimentKeywords = enterprise ? weeklyMeta.core_keywords.map(word => word.name)
    : (meta?.targets ?? []).map(word => word.target_keyword);
  const range = suffix => h(Select, { label: suffix, value: stats.range, options: ranges, onChange: stats.changeRange });
  const basicMention = enterprise ? service(mentionSections, MentionOverview)
    : h(Section, { action: range('收录与词条统计范围'), note: '按平台和问题查看品牌出现的频次、推荐位置与回答证据。' },
      h(InclusionTrend, { resource: stats.analysis, range: stats.range }),
      h(DiagnosticPlatforms, { platforms: report.platforms, performance: diagnostic.platform_performance }),
      h(Reveal, { title: '展开词条收录和回答快照', note: '目标词拓展榜 · 平台和终端筛选 · 回答证据' },
        analysis && h(ExpandedWords, { targets: analysis.top_targets, period: analysis.period }),
        meta && h(Fragment, null,
          h(InclusionDetails, { resource: stats.entryResource, meta, filters: stats.entries, onChange: stats.setEntries }),
          h(AnswerSnapshots, { core: meta.snapshots.core, expansion: meta.snapshots.expansion,
            timeText: periodText({ start_date: meta.statistics_start_date, end_date: meta.statistics_end_date }) }))));
  return h('div', { className: 'unified-layout' },
    h(ChapterNav, { chapters, active, onChapter, collapsed: sidebarCollapsed, onToggle: onToggleSidebar }),
    h('main', { className: 'unified-report', 'aria-labelledby': 'report-chapter-heading' },
      active === 'overview' && h(GrowthOverview, { enterprise, onChapter }),
      panel('journey', h('section', { id: 'journey', className: 'unified-journey' },
        h(StandardReport, { corpId, embedded: true, allowMediaEntry: true })),
      h(AcquisitionReport, { active: active === 'journey' && chapterTab === 'advanced' && !showDaily })),
      panel('mention', basicMention, h(DecisionChain, { example: !enterprise })),
      panel('sentiment',
        h(Section, { id: 'sentiment' }, h(SentimentMonitor, { report, keywords: sentimentKeywords })),
        h(ContentExposureReport)),
      panel('product-cards', h(ProductCardAnalysis), h(ProductCommerceReport)),
      panel('competitors',
        h(Section, { id: 'competitors' }, h(CompetitorMonitor, { report, onManage: () => setManage(true) })),
        h(CompetitorOvertakeReport, { diagnostic: enterprise ? report : exampleDiagnosis, onManage: () => setManage(true) })),
      panel('sources', h('section', { id: 'sources', className: 'unified-section' },
        service(sourceSections, undefined, !enterprise),
        !enterprise && h(Section, { note: `诊断周 ${diagnosticPeriod} · 查看 AI 偏好的来源、文章与行业分布` },
          h(SourceChapter, { diagnostic }))),
      h(OwnedSourceReport)),
      panel('creation', enterprise
        ? h('section', { id: 'creation' }, service(contentSections))
        : h(Section, { id: 'creation', note: '按媒体、内容类型和关联词追溯发布结果。' },
          h(PublishedMedia, { media: stats.media }),
          h(PublishedArticles, { resource: stats.creationResource, filters: stats.creations, onChange: stats.setCreations,
            mediaTypes: stats.creationResource.data?.media_types ?? [] })),
      h(CorpusCoverageReport)),
      panel('website', h(WebsiteAnalysis), h(WebsiteGrowthReport, { example: !enterprise }))),
    h(CompetitorSettings, {
      open: manage, currentBrand: report.corp_name, onClose: () => { setManage(false); setReport(demoDiagnosis()); },
    }));
}
