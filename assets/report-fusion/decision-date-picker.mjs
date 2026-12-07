import { React, ChevronDownIcon } from './release.mjs?v=20261207-source-tables';
import { decisionDateBounds, latestDecisionRange } from './decision-chain-data.mjs?v=20261207-3';

const { createElement: h, useEffect, useRef, useState } = React;

export const decisionDateLabel = ({ start, end }) => start === end ? start : `${start} 至 ${end}`;

function CalendarIcon() {
  return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
    h('rect', { x: 3, y: 5, width: 18, height: 16, rx: 2 }),
    h('path', { d: 'M16 3v4M8 3v4M3 10h18m-13 4h2m4 0h2m-8 3h2' }));
}

export function DecisionDatePicker({ range, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(range);
  const [error, setError] = useState('');
  const root = useRef(null);
  const trigger = useRef(null);
  const firstInput = useRef(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    firstInput.current?.focus({ preventScroll: true });
    const dismiss = event => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  const choose = () => {
    setDraft(range);
    setError('');
    setOpen(!open);
  };
  const edit = (key, value) => {
    setDraft(current => ({ ...current, [key]: value }));
    setError('');
  };
  const submit = event => {
    event.preventDefault();
    const { start, end } = draft;
    if (!start || !end) return setError('请选择完整的起止日期');
    if (start > end) return setError('开始日期不能晚于结束日期');
    if (start < decisionDateBounds.start || end > decisionDateBounds.end) return setError('请选择可统计范围内的日期');
    onChange(draft);
    close();
  };

  return h('div', { className: 'decision-date-control', ref: root, onKeyDown: event => {
    if (open && event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  } },
  h('button', { className: 'report-select-trigger decision-date-trigger', type: 'button', ref: trigger,
    'aria-label': `统计日期 ${decisionDateLabel(range)}`, 'aria-haspopup': 'dialog',
    'aria-expanded': open, 'aria-controls': open ? 'decision-date-popover' : undefined,
    'data-open': open ? '' : undefined, onClick: choose },
  h(CalendarIcon), h('span', null, decisionDateLabel(range)), h(ChevronDownIcon, { size: 13, 'aria-hidden': true })),
  open && h('div', { id: 'decision-date-popover', className: 'decision-date-popover', role: 'dialog',
    'aria-labelledby': 'decision-date-heading' },
  h('h3', { id: 'decision-date-heading' }, '选择统计日期'),
  h('div', { className: 'decision-date-presets unified-pills', role: 'group', 'aria-label': '常用日期范围' },
    [7, 30].map(days => {
      const next = latestDecisionRange(days);
      return h('button', { key: days, type: 'button', 'aria-pressed': draft.start === next.start && draft.end === next.end,
        onClick: () => { setDraft(next); setError(''); } }, `近 ${days} 天`);
    })),
  h('form', { onSubmit: submit, noValidate: true },
    h('div', { className: 'decision-date-inputs' },
      [['start', '开始日期'], ['end', '结束日期']].map(([key, label]) =>
        h('label', { key }, label, h('input', { ref: key === 'start' ? firstInput : undefined,
          type: 'date', value: draft[key], min: decisionDateBounds.start, max: decisionDateBounds.end, required: true,
          onInput: event => edit(key, event.target.value) })))),
    h('p', { className: 'decision-date-bounds' }, '可选范围 ', decisionDateLabel(decisionDateBounds)),
    error && h('p', { className: 'decision-date-error', role: 'alert' }, error),
    h('div', { className: 'decision-date-actions' },
      h('button', { type: 'button', className: 'fusion-button', onClick: close }, '取消'),
      h('button', { type: 'submit', className: 'fusion-button decision-date-apply' }, '应用日期')))));
}
