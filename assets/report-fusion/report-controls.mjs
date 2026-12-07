import { React, ReportDropdown, ReportNumber } from './release.mjs?v=20261207-source-tables';

const { createElement: h, useEffect, useRef } = React;

export function Select({ label, value, options, onChange }) {
  return h('label', { className: 'fusion-field' }, label,
    h(ReportDropdown, { 'aria-label': label, value, onValueChange: onChange, options }));
}

export function Panel({ title, note, action, children, titleIcon = 'table', headingId }) {
  return h('section', { className: 'unified-panel', 'aria-labelledby': headingId },
    h('header', { className: 'unified-panel-head' },
      h('div', null, h('h3', { id: headingId, 'data-report-module-icon': titleIcon || undefined }, title), note && h('p', null, note)), action),
    children);
}

export function Table({ columns, rows, empty = '当前筛选范围暂无记录' }) {
  return h('div', { className: 'unified-table-scroll', tabIndex: 0 },
    h('table', { className: 'unified-table' },
      h('thead', null, h('tr', null, columns.map(column => h('th', { key: column, scope: 'col' }, column)))),
      h('tbody', null, rows.length ? rows.map(({ key, cells }) =>
        h('tr', { key }, cells.map((cell, index) => h('td', { key: columns[index] }, cell))))
        : h('tr', null, h('td', { colSpan: columns.length }, empty)))));
}

export function Pills({ options, value, onChange, label }) {
  return h('div', { className: 'unified-pills', role: 'group', 'aria-label': label },
    options.map(([key, text]) => h('button', {
      type: 'button', key, 'aria-pressed': key === value, onClick: () => onChange(key),
    }, text)));
}

export function AnalysisMetrics({ items }) {
  return h('dl', { className: 'analysis-metrics' }, items.map(({ label, value, note, tone }) =>
    h('div', { className: 'analysis-metric', key: label, 'data-metric-tone': tone },
      h('dt', null, label),
      h('dd', null, h('strong', null, h(ReportNumber, { value, metric: label })), note && h('small', null, note)))));
}

export function AnalysisDialog({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return h('dialog', {
    ref, className: 'unified-dialog unified-dialog-large analysis-dialog',
    'aria-label': title, onClose,
  }, h('div', { className: 'unified-dialog-inner' },
    h('header', null, h('h2', null, title),
      h('button', { type: 'button', className: 'fusion-button', onClick: () => ref.current.close() }, '关闭明细')),
    children));
}

const integerFormat = new Intl.NumberFormat('zh-CN');
export const countText = count => integerFormat.format(count);
export const rate = (part, total) => total ? part / total : null;
export const percentText = value => value == null ? '—' : `${(value * 100).toFixed(1)}%`;
