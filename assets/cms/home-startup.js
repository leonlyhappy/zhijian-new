(() => {
  const url = new URL(location.href);
  if (!url.searchParams.has('tab')) {
    url.searchParams.set('tab', 'home');
    history.replaceState(null, '', url);
  }

  const root = document.documentElement;
  const dark = root.classList.contains('dark');

  const artwork = document.createElement('link');
  artwork.rel = 'preload';
  artwork.as = 'image';
  artwork.href = dark ? './assets/home-dark.png' : './assets/home-light.webp';
  root.style.setProperty('--workspace-home-art', `url("${artwork.href}")`);
  document.head.append(artwork);
})();
