import { React, NetworkIcon, ReportDropdown } from './release.mjs?v=20261207-source-tables';
import { AnalysisMetrics, Table, countText, percentText } from './report-controls.mjs?v=20261207-source-tables';
import {
  buildDecisionChain, decisionMetrics, decisionOverview, decisionPlatforms, decisionScenarios, latestDecisionRange,
} from './decision-chain-data.mjs?v=20261207-3';
import { DecisionSummary } from './decision-summary.mjs?v=20261207-mention-trend-4';
import { DecisionDatePicker, decisionDateLabel } from './decision-date-picker.mjs?v=20261207-source-tables';

const { createElement: h, useMemo, useRef, useState } = React;
const platformOptions = [['', '全部 AI 平台'], ...decisionPlatforms.map(name => [name, name])];
const rankText = (rank, unit = '') => rank == null ? '—' : rank.toFixed(1) + unit;
const stageNames = ['首问', '阶段一', '阶段二', '阶段三', '阶段四'];

function ChainToolbar({ range, onRange }) {
  return h('header', { className: 'decision-chain-heading' },
    h('div', { className: 'decision-chain-title' },
      h('h2', { id: 'decision-chain-heading' },
        h('span', { className: 'decision-chain-icon', 'aria-hidden': true }, h(NetworkIcon, { size: 17 })),
        '用户决策链地图')),
    h(DecisionDatePicker, { range, onChange: onRange }));
}

function ChainStage({ stage, index, active, focused, stats, onPick }) {
  const first = index === 0;
  const shareLabel = first ? '首问占比' : '追问占比';
  const headingId = `decision-stage-${index}`;
  return h('section', { className: 'decision-chain-step', 'data-tone': stage.tone, 'data-first': first || undefined, 'aria-labelledby': headingId },
    h('div', { className: 'decision-chain-stage' },
      h('header', { className: 'decision-chain-stage-head' },
        h(first ? 'h3' : 'h4', { id: headingId },
          !first && h('small', null, stageNames[index]), stage.name,
          index === 4 && h('small', { className: 'decision-chain-end-label' }, '尾问')),
        stage.hint && h('p', null, stage.hint)),
      h('div', { className: 'decision-chain-question-grid decision-chain-labels', 'aria-hidden': true },
        h('span', null, '热度'), h('span', null, first ? '首问' : '追问'), h('span', null, shareLabel),
        h('span', null, '品牌提及率'), h('span', null, '平均排名')),
      h('ol', { className: 'decision-chain-questions', 'aria-label': first ? '热门首问' : stage.name + '热门追问' },
        stage.questions.map(question => {
          const onPath = question.id === active.id;
          const current = focused && onPath;
          const { mentionRate, averageRank } = stats.get(question.id);
          return h('li', { key: question.id },
            h('button', { className: 'decision-chain-question-grid decision-chain-question', type: 'button',
              'aria-current': current || undefined, 'data-on-path': onPath || undefined,
              'aria-controls': 'decision-question-metrics', onClick: () => onPick(index, question) },
              h('span', { className: 'decision-chain-top' }, `Top ${question.top}`),
              h('span', { className: 'decision-chain-question-text' }, question.text),
              ...[
                ['share', shareLabel, `${question.share}%`],
                ['result', '品牌提及率', percentText(mentionRate)],
                ['result', '平均排名', rankText(averageRank, ' 位')],
              ].map(([type, label, value]) => h('span', { key: label, className: `decision-chain-${type}`,
                'aria-label': `${label} ${value}` }, h('small', { 'aria-hidden': true }, label), value))));
        }))));
}

function QuestionDetails({ question, stage, stats, path, onFocus, inspectorRef, onBack }) {
  return h('aside', { className: 'decision-chain-side', 'aria-label': '所选问题与当前分支' },
    h('section', { id: 'decision-question-metrics', ref: inspectorRef, tabIndex: -1, className: 'decision-chain-inspector',
      'aria-labelledby': 'decision-question-heading' },
      h('header', { className: 'decision-chain-inspector-head' },
        h('h3', { id: 'decision-question-heading' }, '问题指标'),
        h('button', { className: 'decision-chain-jump', type: 'button', onClick: onBack }, '返回所选问题')),
      h('div', { className: 'decision-chain-inspector-body' },
        h('div', { 'aria-live': 'polite' },
          h('p', { className: 'decision-chain-position' },
            stage ? `${stageNames[question.round]} · ${stage.name} · Top ${question.top}` : `首问 · Top ${question.top}`),
          h('h4', null, question.text)),
        h('p', { className: 'decision-chain-context' }, `示例品牌：晴禾 · ${stage ? '追问' : '首问'}占比 ${question.share}%`),
        h(AnalysisMetrics, { items: [
          { label: '品牌提及率', value: percentText(stats.mentionRate), tone: 'blue' },
          { label: '平均排名', value: rankText(stats.averageRank, ' 位'), tone: 'purple' },
          { label: '有效回答', value: countText(stats.answers) + ' 条', tone: 'teal' },
        ] }),
        h('section', { className: 'decision-chain-platforms', 'aria-labelledby': 'decision-platform-heading' },
          h('h4', { id: 'decision-platform-heading' }, '分 AI 平台表现'),
          h(Table, { columns: ['AI 平台', '回答数', '提及率', '平均排名'], rows: stats.platforms.map(row => ({
            key: row.name,
            cells: [row.name, countText(row.answers), percentText(row.mentionRate), rankText(row.averageRank)],
          })) })),
        h('p', { className: 'decision-chain-context' }, '提及率按有效回答计算。平均排名按有排名的品牌提及计算。'))),
    h('section', { className: 'decision-chain-route', 'aria-labelledby': 'decision-route-heading' },
      h('h4', { id: 'decision-route-heading' }, '当前分支'),
      h('ol', null, path.map((step, index) => h('li', { key: index },
        h('button', { type: 'button', 'aria-current': question === step || undefined,
          'aria-controls': 'decision-question-metrics', onClick: () => onFocus(index), title: step.text },
        h('span', null, step.label), h('small', null, index === 4 ? '尾问' : stageNames[index])))))));
}

function focusSection(element) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: 'start' });
}

export function DecisionChain({ example = false }) {
  const [scenario, setScenario] = useState(decisionScenarios[0]);
  const [choices, setChoices] = useState([]);
  const [focus, setFocus] = useState(3);
  const [scope, setScope] = useState(() => ({ range: latestDecisionRange(7), platform: '' }));
  const flowRef = useRef(null);
  const inspectorRef = useRef(null);
  const { path, rounds } = useMemo(() => buildDecisionChain(scenario, choices), [scenario, choices]);
  const overview = useMemo(() => decisionOverview(scenario, scope), [scenario, scope]);
  const statsFor = question => decisionMetrics(question.round ? scenario : question, question, path, scope.range, scope.platform);
  const pickQuestion = (index, question) => {
    if (!index) {
      if (scenario.id !== question.id) {
        setScenario(question);
        setChoices([]);
      }
      setFocus(0);
      return;
    }
    if (path[index].id !== question.id) {
      setChoices([...path.slice(1, index).map(step => step.id), question.id]);
    }
    setFocus(index);
  };
  const openDetails = () => focusSection(inspectorRef.current);
  const backToQuestion = () => focusSection(flowRef.current?.querySelector('button[aria-current="true"]'));
  const detailsShortcut = index => index === focus &&
    h('button', { className: 'decision-chain-jump decision-chain-jump-details', type: 'button',
      onClick: openDetails, 'aria-controls': 'decision-question-metrics' }, '查看所选问题指标');
  const renderStage = (stage, index) => h(React.Fragment, { key: index },
    h(ChainStage, { stage, index, active: path[index], focused: focus === index,
      stats: new Map(stage.questions.map(question => [question.id, statsFor(question)])), onPick: pickQuestion }),
    detailsShortcut(index));
  const scopeControls = [
    h('span', { key: 'date', className: 'decision-summary-period' }, '统计日期 ', decisionDateLabel(scope.range)),
    h(ReportDropdown, { key: 'platform', 'aria-label': 'AI 平台', options: platformOptions, value: scope.platform,
      onValueChange: platform => setScope(current => ({ ...current, platform })) }),
  ];

  return h('div', { className: 'decision-report' },
    h(DecisionSummary, { overview, scenario, scopeControls, example }),
    h('section', { className: 'decision-chain', 'aria-labelledby': 'decision-chain-heading' },
      h(ChainToolbar, { range: scope.range, onRange: range => setScope(current => ({ ...current, range })) }),
      h('div', { className: 'decision-chain-layout' },
        h('div', { className: 'decision-chain-flow', ref: flowRef },
          renderStage({ name: '首问', tone: 'blue', questions: decisionScenarios }, 0),
          h('section', { className: 'decision-chain-followups', 'aria-labelledby': 'decision-followups-heading' },
            h('h3', { id: 'decision-followups-heading' }, '追问'),
            rounds.map((stage, index) => renderStage(stage, index + 1)))),
        h(QuestionDetails, { question: path[focus], stage: rounds[focus - 1], stats: statsFor(path[focus]), path, onFocus: setFocus,
          inspectorRef, onBack: backToQuestion })),
      h('p', { className: 'decision-chain-foot' },
        '首问 Top 1–5 按首问频次排序。各阶段 Top 1–5 按所选上游问题的追问频次排序。追问占比以该上游问题的全部追问为分母。')));
}
