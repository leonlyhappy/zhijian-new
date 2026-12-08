(() => {
  const currentProduct = document.body.dataset.product ?? 'geo';
  const page = location.pathname.split('/').pop();
  const service = page.startsWith('service-')
    || (['marketing', 'social', 'website'].includes(currentProduct) && new URLSearchParams(location.search).get('mode') === 'service');
  const prefix = service ? 'service' : 'lite';
  const modeQuery = service ? '?mode=service' : '';
  const script = document.currentScript;
  const revision = script?.src && new URL(script.src).searchParams.get('v');
  const homeQuery = new URLSearchParams({ tab: 'analysis' });
  if (revision) homeQuery.set('ui', revision);
  const geoHome = `./${prefix}-report.html?${homeQuery}#overview`;
  const products = [
    { id: 'geo', label: 'GEO', href: geoHome,
      icon: 'M3 19h18M5 15l5-5 4 4 6-8m-5 0h5v5' },
    { id: 'website', label: 'AI官网', href: `./ai-website.html${modeQuery}`,
      icon: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 2h18M8 14h3m-3 2h6m3-4v4' },
    { id: 'social', label: '社媒营销', href: `./social-marketing.html${modeQuery}`,
      icon: 'M20 11.5a7 7 0 0 1-7 7h-4l-5 3 1.5-5A7 7 0 0 1 11 4.5h2a7 7 0 0 1 7 7ZM8 11.5h8m-8 3h5' },
    { id: 'agent', label: 'Agent市场', href: `./${prefix}-agent.html?tab=jikeAgent`,
      icon: 'M12 5V3m-6 5h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM2 13h2m16 0h2m-13-1v2m6-2v2' },
  ];

  const rail = document.createElement('aside');
  rail.className = 'product-rail';
  const logo = document.createElement('a');
  logo.className = 'product-rail-logo';
  logo.href = `./ai-marketing.html${modeQuery}`;
  if (currentProduct === 'marketing') logo.setAttribute('aria-current', 'page');
  const mark = document.createElement('img');
  mark.src = './assets/favicon.png';
  mark.alt = '';
  logo.append(mark, '360AI营销');

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', '产品导航');
  const svgNamespace = 'http://www.w3.org/2000/svg';
  for (const { id, label, href, icon } of products) {
    const overviewLink = currentProduct === 'marketing' && document.querySelector(`[data-product-link="${id}"]`);
    if (overviewLink) overviewLink.href = href;
    const link = document.createElement('a');
    link.href = href;
    if (id === currentProduct) link.setAttribute('aria-current', 'true');
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', icon);
    svg.append(path);
    const name = document.createElement('span');
    name.textContent = label;
    link.append(svg, name);
    nav.append(link);
  }
  rail.append(logo, nav);
  document.body.prepend(rail);
})();
