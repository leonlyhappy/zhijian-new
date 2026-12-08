import { React, GlobeIcon, ReportPagination } from './report-fusion/release.mjs?v=20261208-report-home';
import { branchLimit, siteLimit, timestamp } from './ai-website-data.mjs';
import { Action, Dialog, formValues } from './ai-website-ui.mjs';

const { createElement: h, useState } = React;
export const workbenchSections = [['sites', 'AI官网'], ['branches', '城市分站']];

function SiteForm({ site, onSave, onClose }) {
  return h(Dialog, { title: site.id ? '编辑官网' : '创建官网', onClose },
    h('form', { className: 'website-form', onSubmit: event => {
      event.preventDefault();
      const values = formValues(event.currentTarget);
      if (values.name) onSave(values);
    } },
    h('label', null, '官网名称', h('input', { name: 'name', required: true, maxLength: 100, defaultValue: site.name })),
    h('label', null, '正式域名', h('input', { name: 'domain', maxLength: 127, defaultValue: site.domain, placeholder: '例如 company.example' })),
    h('label', null, '官网简介', h('textarea', { name: 'intro', rows: 4, defaultValue: site.intro })),
    h('div', { className: 'website-form-actions' }, h(Action, { type: 'submit', tone: 'primary' }, '保存官网'))));
}

export function WebsiteSites({ workspace, update, initialCreate, branchHref }) {
  const [dialog, setDialog] = useState(() => initialCreate ? { type: 'create' } : null);
  const { sites, company } = workspace;
  const atLimit = sites.length >= siteLimit;
  const close = () => setDialog(null);
  const create = () => setDialog({ type: 'create' });

  return h('section', { className: 'website-channel website-sites', 'aria-labelledby': 'website-heading' },
    h('header', { className: 'website-row website-channel-heading' },
      h('div', null, h('h1', { id: 'website-heading' }, '我的官网', h('span', { className: 'website-title-count' }, ` (${sites.length})`)),
        h('p', null, '创建企业官网，或继续配置和编辑现有站点。')),
      h(Action, { tone: 'primary', onClick: create }, '创建官网')),
    h('p', { className: 'website-quota-banner' }, `演示额度 · 可创建 ${siteLimit} 个官网，已使用 ${sites.length} 个。`),
    h('div', { className: 'website-site-grid' },
      h('article', { className: 'website-card website-site-card website-add-site' },
        h('div', { className: 'website-add-icon' }, h(GlobeIcon, { size: 23, 'aria-hidden': true })),
        h('h2', null, '添加官网'), h('p', null, `剩余 ${Math.max(0, siteLimit - sites.length)} 个官网名额`),
        h('div', { className: 'website-site-card-actions' },
          h(Action, { tone: 'primary', onClick: create }, '创建官网'),
          h('a', { className: 'website-button', href: branchHref }, '创建分站'))),
      sites.map(site => h('article', { key: site.id, className: 'website-card website-site-card', 'aria-label': `官网 ${site.name}` },
        h('div', { className: 'website-row' },
          h('span', { className: 'website-status', 'data-status': site.online ? 'online' : 'draft' }, site.online ? '已上线' : '待上线'),
          h('span', { className: 'website-muted' }, '企业官网')),
        h('h2', null, site.name),
        site.intro && h('p', { className: 'website-site-intro' }, site.intro),
        h('p', { className: 'website-domain' }, site.domain ? `正式域名  ${site.domain}` : '待配置正式域名'),
        h('dl', { className: 'website-site-facts' },
          h('div', null, h('dt', null, '页面'), h('dd', null, site.pages)),
          h('div', null, h('dt', null, '留资'), h('dd', null, site.leads)),
          h('div', null, h('dt', null, '最近更新'), h('dd', null, site.updated.slice(0, 10)))),
        h('div', { className: 'website-site-card-actions' },
          h(Action, { tone: 'primary', onClick: () => setDialog({ type: 'config', site }) }, '查看配置'),
          h(Action, { onClick: () => setDialog({ type: 'edit', site }) }, '编辑官网'))))),
    dialog?.type === 'config' && h(Dialog, { title: '域名与发布配置', onClose: close },
      h('p', { className: 'website-domain' }, dialog.site.domain || '待配置正式域名'),
      h('ol', { className: 'website-config-steps' }, ['域名配置', '域名权属验证', 'ICP备案', '发布上线'].map((step, index) =>
        h('li', { className: 'website-row', key: step }, h('span', null, step), h('span', {
          className: 'website-status', 'data-status': dialog.site.online ? 'online' : 'draft',
        }, dialog.site.online ? '已完成' : index === 0 && dialog.site.domain ? '待验证' : '待完成')))),
      h('p', { className: 'website-muted' }, '演示状态，域名与发布配置仅在本地展示。')),
    dialog?.type === 'create' && atLimit && h(Dialog, { title: '官网额度已用完', onClose: close },
      h('p', null, `当前演示额度为 ${siteLimit} 个官网，可继续编辑已有站点。`)),
    (dialog?.type === 'edit' || (dialog?.type === 'create' && !atLimit)) && h(SiteForm, {
      site: dialog.site ?? { name: company.name ? `${company.name}官网` : '', intro: company.intro }, onClose: close,
      onSave: values => {
        update(current => ({ ...current, sites: dialog.site
          ? current.sites.map(site => site.id === dialog.site.id ? { ...site, ...values, updated: timestamp() } : site)
          : current.sites.length < siteLimit ? [...current.sites, {
            ...values, id: crypto.randomUUID(), pages: 0, leads: 0, online: false, updated: timestamp(),
          }] : current.sites }));
        close();
      },
    }));
}

const summaries = [['all', '全部'], ['online', '已上线'], ['pending', '审核中'], ['rejected', '审核驳回'], ['draft', '未提交'], ['failed', '发布失败']];
const reviews = { online: '审核通过', approved: '审核通过', failed: '审核通过', draft: '未提交', pending: '审核中', rejected: '审核驳回' };
const publication = status => status === 'online' ? '已上线' : status === 'failed' ? '发布失败' : '未上线';
const onlineOptions = [['all', '全部'], ['offline', '未上线'], ['online', '已上线']];
const reviewOptions = [['all', '全部'], ['未提交', '未提交'], ['审核中', '审核中'], ['审核通过', '审核通过'], ['审核驳回', '审核驳回']];
const orderOptions = [['newest', '最近创建'], ['updated', '最近更新'], ['oldest', '最早创建'], ['name', '名称']];
const branchPlace = branch => [branch.province, branch.city, branch.name].filter(Boolean).join(' / ');
const orders = {
  newest: (a, b) => b.created.localeCompare(a.created), updated: (a, b) => b.updated.localeCompare(a.updated),
  oldest: (a, b) => a.created.localeCompare(b.created), name: (a, b) => a.name.localeCompare(b.name, 'zh-CN'),
};

function BranchFilter({ name, options, value, onChange }) {
  return h('label', { className: 'website-filter' }, h('span', null, name),
    h('select', { value, onChange: event => onChange(event.target.value) }, options.map(([id, label]) =>
      h('option', { key: id, value: id }, label))));
}

function BranchForm({ branch, onSave, onClose }) {
  return h(Dialog, { title: branch.id ? '编辑城市分站' : '创建城市分站', onClose },
    h('form', { className: 'website-form', onSubmit: event => {
      event.preventDefault();
      const fields = formValues(event.currentTarget);
      if (fields.name && fields.city && fields.province) onSave(fields);
    } },
    h('div', { className: 'website-field-grid' }, [
      ['name', '站点名称'], ['province', '省份'], ['city', '地级市'], ['domain', '官网域名（选填）'],
    ].map(([key, label]) => h('label', { key }, label,
      h('input', { name: key, defaultValue: branch[key], maxLength: 128, required: key !== 'domain' })))),
    h('div', { className: 'website-form-actions' }, h(Action, { type: 'submit', tone: 'primary' }, '保存分站'))));
}

export function WebsiteBranches({ workspace, update, initialCreate }) {
  const { branches } = workspace;
  const [summary, setSummary] = useState('all');
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [online, setOnline] = useState('all');
  const [review, setReview] = useState('all');
  const [order, setOrder] = useState('newest');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [selected, setSelected] = useState([]);
  const [notice, setNotice] = useState('');
  const [dialog, setDialog] = useState(() => initialCreate ? { type: 'edit', branch: {} } : null);
  const close = () => setDialog(null);
  const changeFilter = (setter, value) => { setter(value); setPage(1); setSelected([]); };
  const filtered = branches.filter(branch => (summary === 'all' || branch.status === summary)
    && (online === 'all' || (online === 'online') === (branch.status === 'online'))
    && (review === 'all' || review === reviews[branch.status])
    && `${branchPlace(branch)} ${branch.id} ${branch.domain}`.toLowerCase().includes(term.toLowerCase())).sort(orders[order]);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / size)));
  const rows = filtered.slice((currentPage - 1) * size, currentPage * size);
  const allChecked = rows.length > 0 && rows.every(branch => selected.includes(branch.id));
  const publishable = filtered.filter(branch => selected.includes(branch.id) && ['approved', 'failed'].includes(branch.status));
  const changeRows = change => update(current => ({ ...current, branches: change(current.branches) }));
  const setStatus = (ids, status) => changeRows(items => items.map(branch => ids.includes(branch.id)
    ? { ...branch, status, updated: timestamp() } : branch));
  const showRow = (branch, type) => setDialog({ type, branch });

  return h('section', { className: 'website-channel website-branches', 'aria-labelledby': 'website-heading' },
    h('header', { className: 'website-row website-channel-heading' },
      h('div', null, h('h1', { id: 'website-heading' }, '城市分站'), h('p', null, '按区域查找和管理分站，跟踪审核与上线状态。')),
      h('div', { className: 'website-controls' },
        h('span', { className: 'website-muted' }, `已用额度 ${branches.length} / ${branchLimit} · 剩余 ${Math.max(0, branchLimit - branches.length)}`),
        h(Action, { tone: 'primary', disabled: branches.length >= branchLimit, onClick: () => showRow({}, 'edit') }, '创建城市分站'))),
    h('div', { className: 'website-branch-statuses', role: 'group', 'aria-label': '分站统计' }, summaries.map(([key, label]) =>
      h('button', { key, type: 'button', 'aria-pressed': summary === key, onClick: () => changeFilter(setSummary, key) },
        h('span', null, label), h('strong', null, key === 'all' ? branches.length : branches.filter(branch => branch.status === key).length)))),
    h('div', { className: 'website-card website-branch-card' },
      h('div', { className: 'website-branch-tools', role: 'toolbar', 'aria-label': '筛选与批量操作' },
        h('div', { className: 'website-controls' },
          h('form', { className: 'website-controls', onSubmit: event => { event.preventDefault(); changeFilter(setTerm, search.trim()); } },
            h('input', { type: 'search', 'aria-label': '搜索分站', placeholder: '站点名称、城市、站点编号或域名', value: search,
              onInput: event => { setSearch(event.target.value); if (!event.target.value) changeFilter(setTerm, ''); } }),
            h(Action, { type: 'submit' }, '搜索')),
          h(BranchFilter, { name: '线上状态', options: onlineOptions, value: online, onChange: value => changeFilter(setOnline, value) }),
          h(BranchFilter, { name: '审核状态', options: reviewOptions, value: review, onChange: value => changeFilter(setReview, value) }),
          h(BranchFilter, { name: '排序', options: orderOptions, value: order, onChange: value => changeFilter(setOrder, value) })),
        h('div', { className: 'website-controls' }, h(Action, { tone: 'primary', disabled: !publishable.length, onClick: () => {
          setStatus(publishable.map(branch => branch.id), 'online'); setNotice(`已模拟发布 ${publishable.length} 个分站。`); setSelected([]);
        } }, '批量发布上线'), h('span', { className: 'website-muted' }, '审核通过且未上线的分站可批量发布。')),
        notice && h('p', { className: 'website-notice', role: 'status' }, notice)),
      h('div', { className: 'website-branch-table-wrap', tabIndex: 0, 'aria-label': '分站列表滚动区' },
        h('table', { className: 'website-branch-table', 'aria-label': '分站列表' },
          h('thead', null, h('tr', null,
            h('th', { scope: 'col' }, h('input', { type: 'checkbox', 'aria-label': '全选本页', checked: allChecked, disabled: !rows.length,
              onChange: event => setSelected(event.target.checked ? [...new Set([...selected, ...rows.map(row => row.id)])]
                : selected.filter(id => !rows.some(row => row.id === id))) })),
            ['站点', '线上状态', '审核状态', '官网链接', '创建时间', '最近更新', '操作'].map(label => h('th', { key: label, scope: 'col' }, label)))),
          h('tbody', null, rows.length ? rows.map(branch => h('tr', { key: branch.id, 'data-online': branch.status === 'online' || undefined },
            h('td', null, h('input', { type: 'checkbox', 'aria-label': `选择${branch.name}`, checked: selected.includes(branch.id),
              onChange: event => setSelected(event.target.checked ? [...selected, branch.id] : selected.filter(id => id !== branch.id)) })),
            h('td', null, h('strong', null, branch.name), h('small', null, branchPlace(branch))),
            h('td', null, h('span', { className: 'website-status', 'data-status': branch.status }, publication(branch.status))),
            h('td', null, reviews[branch.status]),
            h('td', null, branch.domain ? h(Action, { tone: 'link', onClick: () => showRow(branch, 'preview') }, '访问官网') : '—'),
            h('td', null, branch.created), h('td', null, branch.updated),
            h('td', null, h('div', { className: 'website-row-actions' },
              h(Action, { tone: 'link', 'aria-label': `预览${branch.name}`, onClick: () => showRow(branch, 'preview') }, '预览'),
              h(Action, { tone: 'link', 'aria-label': `编辑${branch.name}`, onClick: () => showRow(branch, 'edit') }, '编辑'),
              ['draft', 'rejected'].includes(branch.status) && h(Action, { tone: 'link', onClick: () => setStatus([branch.id], 'pending') }, '提交审核'),
              h(Action, { tone: 'danger-link', 'aria-label': `删除${branch.name}`, onClick: () => showRow(branch, 'delete') }, '删除')))))
            : h('tr', null, h('td', { colSpan: 8, className: 'website-empty' }, '没有符合条件的分站。'))))),
      h('footer', { className: 'website-row website-table-footer' }, h('span', null, `共 ${filtered.length} 个`),
        h(ReportPagination, { total: filtered.length, page: currentPage, pageSize: size, pageSizes: [20, 50, 100],
          onPage: setPage, onPageSize: value => { setSize(value); setPage(1); }, label: '分站列表分页' }))),
    dialog?.type === 'edit' && h(BranchForm, { branch: dialog.branch, onClose: close, onSave: fields => {
      const id = dialog.branch.id;
      changeRows(items => id ? items.map(branch => branch.id === id ? { ...branch, ...fields, updated: timestamp() } : branch)
        : items.length < branchLimit ? [...items, { ...fields, id: `BR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
          status: 'draft', created: timestamp(), updated: timestamp() }] : items);
      setNotice(id ? '分站资料已保存。' : '分站已创建，可提交审核。');
      if (!id) { setSummary('all'); setOnline('all'); setReview('all'); setSearch(''); setTerm(''); setOrder('newest'); setPage(1); }
      close();
    } }),
    dialog?.type === 'preview' && h(Dialog, { title: `预览${dialog.branch.name}`, onClose: close },
      h('dl', { className: 'website-preview-facts' },
        h('dt', null, '站点编号'), h('dd', null, dialog.branch.id),
        h('dt', null, '所属区域'), h('dd', null, branchPlace(dialog.branch)),
        h('dt', null, '官网域名'), h('dd', null, dialog.branch.domain || '未配置'),
        h('dt', null, '线上与审核状态'), h('dd', null, `${publication(dialog.branch.status)} · ${reviews[dialog.branch.status]}`))),
    dialog?.type === 'delete' && h(Dialog, { title: '删除分站', onClose: close },
      h('p', null, `确认删除本地演示分站「${dialog.branch.name}」？`),
      h('div', { className: 'website-form-actions' }, h(Action, { tone: 'danger', onClick: () => {
        changeRows(items => items.filter(branch => branch.id !== dialog.branch.id));
        setSelected(selected.filter(id => id !== dialog.branch.id)); close();
      } }, '确认删除'))));
}
