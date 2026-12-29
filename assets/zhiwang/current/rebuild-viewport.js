// Keep the site's media queries independent of the comparison columns.
const widths = { desktop: 1280, mobile: 390 };
const paths = {
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  fit: "M3 5v14M21 5v14M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3",
  full: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  exit: "M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5",
};
const icon = (key) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
export function zoomTools(label) {
  const control = (key, title, content = icon(key)) =>
    `<button type="button" data-zoom="${key}" title="${title}" aria-label="${title}">${content}</button>`;
  return `<div class="gr-zoom" role="group" aria-label="${label}预览控制">
    ${control("minus", "缩小")}${control("actual", "还原至 100%", "100%")}${control("plus", "放大")}
    <i></i>${control("fit", "适应宽度")}${control("full", "全屏预览")}
  </div>`;
}

// Horizontal panning belongs to the outer viewport. Keep the actual page's
// vertical scroll, sticky navigation, forms and native links inside the frame.
function enableDrag(frame, viewport, scale, signal) {
  const doc = frame.contentDocument;
  if (!doc?.body) return;
  const win = doc.defaultView;
  let start,
    dragged = false;
  doc.addEventListener(
    "pointerdown",
    (e) => {
      dragged = false;
      if (
        e.button !== 0 ||
        !e.isPrimary ||
        e.target.closest(
          "input,select,button,textarea,a,summary,label,[contenteditable]",
        )
      )
        return;
      start = {
        x: e.screenX,
        y: e.screenY,
        left: viewport.scrollLeft,
        top: win.scrollY,
      };
    },
    { signal },
  );
  doc.addEventListener(
    "pointermove",
    (e) => {
      if (!start || !e.isPrimary) return;
      const dx = start.x - e.screenX,
        dy = start.y - e.screenY;
      if (!dragged) {
        if (Math.hypot(dx, dy) < 4) return;
        dragged = true;
        doc.documentElement.setPointerCapture(e.pointerId);
        doc.documentElement.style.cursor = "grabbing";
        win.getSelection()?.removeAllRanges();
      }
      viewport.scrollLeft = start.left + dx;
      win.scrollTo({ top: start.top + dy / scale(), behavior: "instant" });
    },
    { signal },
  );
  const end = () => {
    if (start) doc.documentElement.style.cursor = "";
    start = null;
  };
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    doc.addEventListener(name, end, { signal });
  doc.addEventListener(
    "dragstart",
    (e) => {
      if (start) e.preventDefault();
    },
    { signal },
  );
  doc.addEventListener(
    "click",
    (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true, signal },
  );
  doc.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || viewport.scrollWidth <= viewport.clientWidth) return;
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (dx && Math.abs(dx) >= Math.abs(e.deltaY)) {
        viewport.scrollLeft += dx;
        e.preventDefault();
      }
    },
    { passive: false, signal },
  );
  const style = doc.createElement("style");
  style.textContent =
    "html{scrollbar-width:thin}body{cursor:grab;user-select:none;touch-action:none}a,button,summary,label{cursor:pointer}input,textarea,[contenteditable]{user-select:text}";
  doc.head.append(style);
}

export function mountPreviews(root, state) {
  const abort = new AbortController(),
    { signal } = abort;
  const observer = new ResizeObserver((entries) =>
    entries.forEach(({ target }) => layouts.get(target)?.()),
  );
  const layouts = new Map();
  const mode = state.grMobile ? "mobile" : "desktop";
  const width = widths[mode];
  const zooms = (state.grZoom ??= {});
  let expanded;
  function setFull(card) {
    if (expanded) {
      expanded.classList.remove("gr-expanded");
      const exit = expanded.querySelector('[data-zoom="full"]');
      exit.innerHTML = icon("full");
      exit.ariaLabel = exit.title = "全屏预览";
    }
    expanded = card;
    window.frameElement?.classList.toggle("gc-full", !!card);
    if (!card) return;
    card.classList.add("gr-expanded");
    const full = card.querySelector('[data-zoom="full"]');
    full.innerHTML = icon("exit");
    full.ariaLabel = full.title = "退出全屏";
  }
  function leave() {
    if (!expanded) return;
    if (document.fullscreenElement === expanded)
      document.exitFullscreen().catch(() => {});
    setFull(null);
  }
  document.addEventListener(
    "fullscreenchange",
    () => {
      if (expanded && !document.fullscreenElement) setFull(null);
    },
    { signal },
  );
  root.addEventListener("gr-exit", leave, { signal });
  for (const card of root.querySelectorAll(".gr-frame")) {
    const viewport = card.querySelector(".gr-viewport");
    const frame = viewport?.querySelector("iframe");
    if (!frame) continue;
    const key = mode + (card.classList.contains("gr-before") ? "Old" : "New");
    const stage = frame.parentElement;
    const button = (k) => card.querySelector(`[data-zoom="${k}"]`);
    frame.style.width = width + "px";
    let scale = 1;
    const layout = () => {
      if (!viewport.clientWidth) return;
      const auto = zooms[key] == null;
      const fit = Math.min(1, viewport.clientWidth / width);
      scale = auto ? fit : zooms[key] / 100;
      stage.style.width = Math.min(width, Math.round(width * scale)) + "px";
      frame.style.transform = "scale(" + scale + ")";
      frame.style.height = Math.ceil(viewport.clientHeight / scale) + "px";
      const percent = Math.round(scale * 100);
      button("actual").textContent = percent + "%";
      button("minus").disabled = percent <= 10;
      button("plus").disabled = percent >= 100;
      button("fit").ariaPressed = String(auto);
      if (auto) viewport.scrollLeft = 0;
    };
    layouts.set(viewport, layout);
    observer.observe(viewport);
    layout();
    card.querySelector(".gr-zoom").addEventListener(
      "click",
      (event) => {
        const command = event.target.closest("button")?.dataset.zoom;
        if (!command) return;
        if (command === "full") {
          if (expanded) return leave();
          setFull(card);
          // The host can restrict the Fullscreen API. The same card also fills
          // the host viewport via the workspace's existing gc-full mode.
          if (document.fullscreenEnabled)
            card.requestFullscreen().catch(() => {});
          return;
        }
        const value = Math.round(scale * 100);
        const next = {
          minus: Math.max(10, value - 10),
          plus: Math.min(100, value + 10),
          actual: 100,
          fit: null,
        };
        zooms[key] = next[command];
        layout();
      },
      { signal },
    );
    const bind = () => enableDrag(frame, viewport, () => scale, signal);
    frame.addEventListener("load", bind, { signal });
    if (
      frame.contentDocument?.readyState === "complete" &&
      frame.contentDocument.URL !== "about:blank"
    )
      bind();
  }
  return () => {
    abort.abort();
    observer.disconnect();
    leave();
  };
}
