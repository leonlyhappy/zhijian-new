(() => {
  const storageKey = document.currentScript.dataset.themeKey || 'geo-fusion-theme';
  let mode;
  try { mode = localStorage.getItem(storageKey); } catch {}

  const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
})();
