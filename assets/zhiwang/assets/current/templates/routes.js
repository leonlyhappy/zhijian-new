// Each template has its own URL space, including slash-sensitive paths and query filters.
(() => {
  const theme = Number(document.currentScript.dataset.theme);
  if (theme === 4) {
    window.__CHENGLAN_STANDALONE__ = true;
    return;
  }
  if (theme === 5) {
    window.__offline = true;
    return;
  }
  const readRoute = () =>
    new URL(location.hash.slice(1) || "/", location.origin);
  Object.defineProperty(window, "templateRoute", { get: readRoute });
  const initial = readRoute();
  function scrollToSection() {
    const id = readRoute().hash.slice(1);
    if (id) document.getElementById(decodeURIComponent(id))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  addEventListener("load", scrollToSection);
  addEventListener("hashchange", () => {
    const next = readRoute();
    if (next.pathname !== initial.pathname || next.search !== initial.search)
      location.reload();
    else scrollToSection();
  });
  document.addEventListener(
    "click",
    (e) => {
      const link = e.target.closest("a[href]");
      if (!link || e.defaultPrevented) return;
      const path = link.getAttribute("href");
      if (!/^\/(?!\/)|^#/.test(path)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const url = new URL(path, readRoute());
      const hash = "#" + url.pathname + url.search + url.hash;
      if (e.metaKey || e.ctrlKey || link.target === "_blank")
        window.open(hash, "_blank", "noopener");
      else if (hash === location.hash) scrollToSection();
      else location.hash = hash;
    },
    true,
  );
})();
