import {
  React, useTheme, HelpIcon, FeedbackIcon, ChevronDownIcon, MoonIcon,
} from './release.mjs?v=20261208-report-home';
import { geoDemoProfile } from './mock.mjs?v=20261207-advanced-access';

const { createElement: h } = React;

export function WorkspaceHeader({ home, navLabel, brand = '360智见', renderLogo, salesURL, children }) {
  const { isDark, toggleTheme } = useTheme();
  const company = geoDemoProfile.corp_name;
  const logoSrc = `./assets/logo-${isDark ? 'dark' : 'light'}.png`;
  return h('header', { className: 'fusion-topbar' },
    h('div', { className: 'fusion-topbar-inner' },
      h('a', { className: 'fusion-logo', href: home, 'aria-label': '返回首页' },
        renderLogo ? renderLogo(logoSrc) : h('img', { src: logoSrc, alt: brand })),
      h('nav', { className: 'fusion-primary-nav', 'aria-label': navLabel }, children),
      h('div', { className: 'fusion-top-tools' },
        salesURL && h('a', {
          className: 'fusion-top-tool fusion-sales-link', href: salesURL(),
          onClick: event => { event.currentTarget.href = salesURL(); },
        }, '销售系统'),
        h('span', { className: 'fusion-top-tool' },
          h(HelpIcon, { size: 16, 'aria-hidden': true }), h('span', null, '帮助中心')),
        h('span', { className: 'fusion-top-tool' },
          h(FeedbackIcon, { size: 16, 'aria-hidden': true }), h('span', null, '反馈')),
        h('button', { type: 'button', className: 'fusion-top-appearance', onClick: toggleTheme,
          'aria-label': isDark ? '切换浅色主题' : '切换深色主题' },
        h(MoonIcon, { size: 18, 'aria-hidden': true })),
        h('span', { className: 'fusion-top-account' },
          h('span', { className: 'fusion-avatar', 'aria-hidden': true }, company[0]),
          h('span', { className: 'fusion-top-company' }, company),
          h(ChevronDownIcon, { size: 12, 'aria-hidden': true }))),
    ));
}
