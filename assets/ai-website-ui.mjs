import { React } from './report-fusion/release.mjs?v=20261208-report-home';

const { createElement: h, useEffect, useId, useRef } = React;

export function Action({ children, tone, type = 'button', ...props }) {
  return h('button', { ...props, type, className: 'website-button', 'data-tone': tone }, children);
}

export function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  const heading = useId();
  useEffect(() => { ref.current.showModal(); }, []);
  return h('dialog', { ref, className: 'unified-dialog website-dialog', 'aria-labelledby': heading, onClose },
    h('div', { className: 'website-dialog-body' },
      h('header', { className: 'website-row' }, h('h2', { id: heading }, title),
        h(Action, { onClick: () => ref.current.close(), 'aria-label': '关闭弹窗' }, '关闭')),
      children));
}

export const formValues = form => Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]));
