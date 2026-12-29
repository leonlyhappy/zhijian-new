// Both the outer navigation and links inside the editor use the same public URLs.
export const websiteTabs = [
  ['home', '首页'], ['growth', '官网增长看板'], ['knowledge', '知识库'], ['workspace', '工作台'],
];
export const workbenchSections = [['sites', 'AI官网'], ['branches', '城市分站'], ['geo', 'GEO优化']];
const params = new URLSearchParams(location.search);
export const edition = params.get('mode') === 'service' ? 'service' : 'lite';

export function websiteHref(tab, options = {}) {
  const url = new URL('../../ai-website.html', import.meta.url);
  url.search = new URLSearchParams({ tab, ...options });
  if (edition === 'service') url.searchParams.set('mode', edition);
  return url.href;
}

export function moduleHref(section, create) {
  const url = new URL('./index.html?v=20261229-fast', import.meta.url);
  url.searchParams.set('mode', edition);
  if (section === 'sites' && create) url.searchParams.set('create', '1');
  if (section === 'geo' && params.get('example') === 'ielts') url.searchParams.set('example', 'ielts');
  const edit = section === 'sites' && params.get('edit');
  const site = section === 'geo' && params.get('site');
  if (site === 'media-demo' && params.get('view') === 'overview') url.searchParams.set('view','overview');
  url.hash = edit ? 'edit/' + encodeURIComponent(edit)
    : site ? 'geo/' + encodeURIComponent(site) : section;
  return url.href;
}

export function navigate(path, replace = false) {
  const [page, id] = path.split('/');
  const href = page === 'knowledge' ? websiteHref('knowledge')
    : page === 'geo' ? websiteHref('workspace', { section: 'geo', site: id })
    : websiteHref('workspace', { section: 'sites', ...(page === 'edit' && { edit: id }) });
  if (replace) parent.location.replace(href);
  else parent.location.assign(href);
}
