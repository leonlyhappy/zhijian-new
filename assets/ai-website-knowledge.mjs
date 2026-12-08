import { React, ClipboardCheckIcon, FileTextIcon, GlobeIcon, NetworkIcon, ReportPagination } from './report-fusion/release.mjs?v=20261208-report-home';
import { emptyCompany } from './ai-website-data.mjs';
import { Action, Dialog, formValues } from './ai-website-ui.mjs';

const { createElement: h, useState } = React;
const sections = [
  { id: 'company', label: '企业信息', icon: GlobeIcon, description: '维护官网展示的企业、品牌和联系方式。' },
  { id: 'products', label: '产品信息', icon: NetworkIcon, item: '产品', name: '产品名称', detail: '产品参数', content: '产品描述', description: '整理官网展示的产品、图片和参数。' },
  { id: 'cases', label: '行业案例', icon: ClipboardCheckIcon, item: '案例', name: '案例名称', detail: '所属行业', description: '整理客户案例和落地成果。' },
  { id: 'news', label: '新闻资讯', icon: FileTextIcon, item: '文章', name: '文章标题', detail: '栏目', description: '整理官网发布的企业动态与行业资讯。' },
];
const fields = [
  ['name', '公司名称', true], ['contact', '联系方式', true], ['email', 'E-mail'], ['industry', '所属行业'],
  ['address', '联系地址', true], ['contactName', '联系人姓名'], ['shortName', '公司简称'],
];
const requiredFields = ['name', 'contact', 'address', 'intro'];

function ImageField({ label, value, onChange, onError }) {
  const choose = event => {
    const item = event.currentTarget.files[0];
    if (!item) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(item.type) || item.size > 512 * 1024) {
      onError('请选择不超过 512 KB 的 PNG、JPG 或 WebP 图片。');
      event.currentTarget.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.onerror = () => onError('图片读取失败，请重新选择。');
    reader.readAsDataURL(item);
  };
  return h('div', { className: 'website-image-field' },
    h('h3', null, label),
    value && h('img', { src: value, alt: label }),
    h('div', null,
      h('label', { className: 'website-file-field' }, value ? `更换${label}` : `上传${label}`,
        h('input', { type: 'file', onChange: choose, accept: 'image/png,image/jpeg,image/webp' })),
      value && h(Action, { tone: 'link', onClick: () => onChange('') }, '移除图片')));
}

function CompanyForm({ company, onSave, onNotice }) {
  const [images, setImages] = useState({ logo: company.logo, photo: company.photo });
  const image = (key, label) => h(ImageField, {
    label, value: images[key], onError: onNotice, onChange: value => setImages(current => ({ ...current, [key]: value })),
  });
  return h('form', { className: 'website-form website-company-form', onSubmit: event => {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    if (requiredFields.some(key => !values[key])) return onNotice('请填写完整的四项建站必填资料。');
    onSave({ ...values, ...images });
  } },
  h('div', { className: 'website-subheading' }, h('h3', null, '企业核心字段'),
    h('p', null, '公司名称、业务介绍、联系方式和联系地址为必填项。')),
  h('div', { className: 'website-field-grid' }, fields.map(([key, label, required]) =>
    h('label', { key }, h('span', null, label, required && h('span', { className: 'website-required' }, ' *')),
      h('input', { name: key, type: key === 'email' ? 'email' : 'text', required,
        defaultValue: company[key], maxLength: key === 'contactName' ? 10 : 160, placeholder: `请输入${label}` })))),
  image('logo', '企业 Logo'),
  h('label', null, h('span', null, '业务介绍', h('span', { className: 'website-required' }, ' *')),
    h('textarea', { name: 'intro', required: true, rows: 4, defaultValue: company.intro, placeholder: '填写主营业务、产品或服务' })),
  image('photo', '公司图片'),
  h('label', null, '荣誉资质', h('input', { name: 'honor', defaultValue: company.honor, placeholder: '填写荣誉或资质名称（选填）' })),
  h('div', { className: 'website-form-actions' }, h(Action, { tone: 'primary', type: 'submit' }, '保存企业信息')));
}

function RecordDialog({ section, record, onSave, onClose }) {
  const [photo, setPhoto] = useState(record.photo ?? '');
  const [error, setError] = useState('');
  const editing = Boolean(record.id);
  return h(Dialog, { title: `${editing ? '编辑' : '新增'}${section.item}`, onClose },
    h('form', { className: 'website-form', onSubmit: event => {
      event.preventDefault();
      const { name, body, detail } = formValues(event.currentTarget);
      if (name) onSave({ id: record.id ?? crypto.randomUUID(), name, body, detail, photo,
        source: record.source, published: record.published });
    } },
    h('label', null, section.name, h('input', { name: 'name', defaultValue: record.name, required: true, maxLength: 100 })),
    h('label', null, section.detail, h('input', { name: 'detail', defaultValue: record.detail, maxLength: 80 })),
    h('label', null, section.content ?? '详细内容', h('textarea', { name: 'body', rows: 5, defaultValue: record.body })),
    h(ImageField, { label: `${section.item}图片`, value: photo, onChange: setPhoto, onError: setError }),
    error && h('p', { className: 'website-notice', role: 'status' }, error),
    h('div', { className: 'website-form-actions' }, h(Action, { type: 'submit', tone: 'primary' }, '保存'))));
}

const recordSources = ['人工录入', 'Word 导入', 'Excel 导入', 'HTML 导入', '官网抓取', '官网文章'];

function RecordList({ section, records, setDialog, editRecords }) {
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const isNews = section.id === 'news';
  const sourceName = record => record.source ?? '人工录入';
  const statusName = record => isNews ? (record.published ? '已发布' : '草稿') : '有效';
  const filtered = records.filter(record => record.name.toLowerCase().includes(search.trim().toLowerCase())
    && (!source || sourceName(record) === source) && (!status || statusName(record) === status));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / size)));
  const visible = filtered.slice((currentPage - 1) * size, currentPage * size);
  const change = (setter, value) => { setter(value); setPage(1); };
  const option = label => h('option', { key: label, value: label }, label);

  return h('div', { className: 'website-records' },
    h('div', { className: 'website-controls website-record-filters', 'aria-label': `${section.label}筛选` },
      h('input', { type: 'search', 'aria-label': '搜索名称', placeholder: '搜索名称', value: search, onChange: event => change(setSearch, event.target.value) }),
      h('select', { 'aria-label': '来源筛选', value: source, onChange: event => change(setSource, event.target.value) },
        h('option', { value: '' }, '全部来源'), recordSources.map(option)),
      h('select', { 'aria-label': '状态筛选', value: status, onChange: event => change(setStatus, event.target.value) },
        h('option', { value: '' }, '全部状态'), (isNews ? ['草稿', '已发布'] : ['有效']).map(option)),
      h('select', { 'aria-label': '每页数量', value: size, onChange: event => change(setSize, Number(event.target.value)) },
        [20, 50].map(value => h('option', { key: value, value }, `${value} 条/页`)))),
    visible.length ? visible.map(record => h('article', { key: record.id, className: 'website-record' },
      record.photo && h('img', { className: 'website-record-photo', src: record.photo, alt: '', loading: 'lazy' }),
      h('div', { className: 'website-record-content' },
        h('div', { className: 'website-row' }, h('h3', null, record.name),
          h('div', { className: 'website-controls' },
            h(Action, { tone: 'link', onClick: () => setDialog({ type: 'edit', record }) }, '编辑'),
            isNews && h(Action, { tone: 'link', onClick: () => editRecords(items => items.map(item =>
              item.id === record.id ? { ...item, published: !item.published } : item)) }, record.published ? '改为草稿' : '发布资讯（演示）'),
            h(Action, { tone: 'danger-link', onClick: () => setDialog({ type: 'delete', record }) }, '删除'))),
        h('div', { className: 'website-controls' }, h('span', { className: 'website-status' }, sourceName(record)),
          isNews && h('span', { className: 'website-status', 'data-status': record.published ? 'online' : 'draft' }, statusName(record))),
        (record.body || record.detail) && h('div', { className: 'website-record-description' },
          record.body && h('p', null, record.body),
          record.detail && h('small', { className: 'website-muted' }, `${section.detail} · ${record.detail}`)))))
      : h('p', { className: 'website-empty' }, `没有符合条件的${section.item}。`),
    filtered.length > size && h(ReportPagination, { total: filtered.length, page: currentPage, pageSize: size, pageSizes: [20, 50],
      onPage: setPage, onPageSize: value => change(setSize, value), label: `${section.item}分页` }));
}

export function WebsiteKnowledge({ workspace, update, createHref }) {
  const [category, setCategory] = useState('company');
  const [notice, setNotice] = useState('');
  const [dialog, setDialog] = useState(null);
  const [companyFormKey, setCompanyFormKey] = useState(0);
  const section = sections.find(item => item.id === category);
  const records = workspace.library[category] ?? [];
  const filled = requiredFields.filter(key => workspace.company[key]?.trim()).length;
  const completed = Number(filled === requiredFields.length) + sections.slice(1).filter(({ id }) => workspace.library[id].length).length;
  const close = () => setDialog(null);
  const editRecords = change => update(current => ({ ...current, library: {
    ...current.library, [category]: change(current.library[category]),
  } }));

  return h('div', { className: 'website-channel website-knowledge' },
    h('header', { className: 'website-row website-channel-heading' },
      h('div', null, h('h1', { id: 'website-heading' }, '官网知识库'), h('p', null, '整理企业资料，为官网页面提供可用内容。')),
      h(Action, { tone: 'danger', onClick: () => setDialog({ type: 'clear' }) }, '一键清空')),
    h('section', { className: 'website-info-banner website-row', 'aria-label': '建站资料状态' },
      h('div', null, h('strong', null, filled === requiredFields.length ? '建站必填资料已完善' : '待完善建站资料'),
        h('p', null, `建站必填 ${filled}/4 · 内容模块 ${completed}/4`)),
      filled === requiredFields.length
        ? h('a', { className: 'website-button', 'data-tone': 'primary', href: createHref }, '下一步：创建官网')
        : h(Action, { tone: 'primary', disabled: true }, '下一步：创建官网')),
    h('div', { className: 'website-knowledge-mode' }, '录入信息'),
    h('div', { className: 'website-controls website-imports', 'aria-label': '文档录入工具' },
      h(Action, { tone: 'primary', disabled: true }, '上传 Excel/Word 解析'),
      h(Action, { disabled: true }, 'Word 模板'), h(Action, { disabled: true }, 'Excel 模板'),
      h('span', null, '文档导入暂未接入，支持手动录入。')),
    notice && h('p', { className: 'website-notice', role: 'status' }, notice),
    h('div', { className: 'website-knowledge-layout' },
      h('aside', { className: 'website-card website-knowledge-side' }, h('h2', null, '资料分类'),
        h('nav', { 'aria-label': '资料分类' }, sections.map(({ id, label, icon }) =>
          h('button', { key: id, type: 'button', 'aria-current': category === id ? 'true' : undefined,
            onClick: () => { setCategory(id); setNotice(''); } }, h(icon, { size: 16, 'aria-hidden': true }), label)))),
      h('section', { className: 'website-card website-knowledge-section', 'aria-labelledby': 'knowledge-category-heading' },
        h('header', { className: 'website-row website-card-heading' },
          h('div', null, h('h2', { id: 'knowledge-category-heading' }, section.label,
            category !== 'company' && h('span', { className: 'website-record-total' }, `共 ${records.length} 条`)), h('p', null, section.description)),
          category !== 'company' && h(Action, { tone: 'primary', onClick: () => setDialog({ type: 'edit', record: {} }) }, `新增${section.item}`)),
        category === 'company'
          ? h(CompanyForm, { key: companyFormKey, company: workspace.company, onNotice: setNotice,
            onSave: company => { update(current => ({ ...current, company })); setNotice('企业信息已保存。'); } })
          : h(RecordList, { key: category, section, records, setDialog, editRecords }))),
    dialog?.type === 'edit' && h(RecordDialog, { section, record: dialog.record, onClose: close, onSave: record => {
      editRecords(items => items.some(item => item.id === record.id)
        ? items.map(item => item.id === record.id ? record : item) : [...items, record]);
      setNotice(`${section.item}已保存。`);
      close();
    } }),
    dialog?.type === 'delete' && h(Dialog, { title: `删除${section.item}`, onClose: close },
      h('p', null, `确认删除「${dialog.record.name}」？`),
      h('div', { className: 'website-form-actions' }, h(Action, { tone: 'danger', onClick: () => {
        editRecords(items => items.filter(item => item.id !== dialog.record.id)); close();
      } }, '确认删除'))),
    dialog?.type === 'clear' && h(Dialog, { title: '清空官网知识库', onClose: close },
      h('p', null, '确认清空本地企业信息、产品、案例和资讯？'),
      h('div', { className: 'website-form-actions' }, h(Action, { tone: 'danger', onClick: () => {
        update(current => ({ ...current, company: emptyCompany(), library: { products: [], cases: [], news: [] } }));
        setCompanyFormKey(key => key + 1);
        setNotice('本地知识库已清空。');
        close();
      } }, '确认清空'))));
}
