import { actions as A, btn, esc, ic, ui } from "./core.js";
import { changedFacts, completedFacts } from "./chain/evidence.js?v=20261227-stages";
import { assess } from "./chain/requirements.js";
import { geo, go, v, usable } from "./geo-state.js";

// This is the two-state design preview. The local generator is synchronous.
// It never sends a job or updates an existing site when changing display modes.
const phases = [
  [0, "梳理问题与语料", "按追问链整理访客关心的问题，核对可用于官网的资料。"],
  [8, "规划页面结构", "将问题分配到对应的页面，安排板块和访问顺序。"],
  [25, "重写页面内容", "结合公开语料改写各页内容，补充场景、对比和常见追问。"],
  [65, "核对并生成预览", "检查内容依据、页面链接和移动端版式，整理改动说明。"],
];
const duration = 75;
const elapsed = () => Math.max(0, Math.floor((Date.now() - v.grStart) / 60000));
const demoKey = () =>
  "geo.rebuild.preview." + new URLSearchParams(location.search).get("mode") + "." + ui.sid;
// A refresh in the same tab can restore the simulation. Never store input
// material or use the demo timer as proof that an external task was run.
export function running() {
  if (v.grRunning === undefined) {
    try {
      const saved = Number(sessionStorage.getItem(demoKey()));
      if (saved > 0 && saved <= Date.now() && geo().pages.length) {
        v.grStart = saved;
        v.grRunning = true;
      }
    } catch {
      /* An in-memory preview also works without browser storage. */
    }
  }
  if (v.grRunning && elapsed() >= duration) v.grRunning = false;
  if (v.grRunning === false && v.grStart) {
    delete v.grStart;
    try {
      sessionStorage.removeItem(demoKey());
    } catch {}
  }
  return !!v.grRunning;
}
function start() {
  v.grStart = Date.now();
  v.grRunning = true;
  try {
    sessionStorage.setItem(demoKey(), String(v.grStart));
  } catch {}
  delete v.grScope;
}
A.evNext = () => {
  const changed = changedFacts(geo());
  if (!running() || changed) start();
  delete v.evBaseline;
  go(3);
};
A.grState = (state) => {
  if (state === "running") {
    if (!v.grRunning) start();
  } else v.grRunning = false;
  ui.render();
};

export function stateSwitch() {
  return `<div class="gr-state" role="group" aria-label="演示重构状态"><small>状态演示</small>
    <div>${btn("grState:running", "重构中", "", `aria-pressed="${!!v.grRunning}"`)}
    ${btn("grState:complete", "重构完成", "", `aria-pressed="${!v.grRunning}"`)}</div></div>`;
}

const illustration = `<svg class="progress-art" viewBox="0 0 320 132" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="gp-beam" x2="0" y2="1"><stop stop-color="#3b82ff" stop-opacity="0"/><stop offset="1" stop-color="#3b82ff" stop-opacity=".24"/></linearGradient>
    <linearGradient id="gp-face" x2="1" y2="1"><stop stop-color="#82b6ff"/><stop offset="1" stop-color="#426bff"/></linearGradient>
  </defs>
  <g stroke="#b5cdf8" stroke-dasharray="3 5"><path d="M44 50H99m122 36h58"/><ellipse cx="161" cy="69" rx="147" ry="40"/></g>
  <g fill="var(--workspace-card)" stroke="#b5cdf8">
    <rect transform="rotate(-10 58 56)" x="37" y="29" width="42" height="52" rx="6"/>
    <rect transform="rotate(10 265 71)" x="243" y="52" width="44" height="39" rx="6"/>
    <rect x="93" y="17" width="142" height="106" rx="9" fill="#d9e7ff"/>
    <rect x="87" y="12" width="142" height="106" rx="9"/>
  </g>
  <path stroke="#8fb7ff" stroke-width="3" stroke-linecap="round" d="M46 45l19-3m-17 13 19-3M50 65l11-2m197 2-6 5 4 6m17-8 5 6-7 5m-3-15-7 16"/>
  <path stroke="#c9deff" d="M87 31h142"/><path stroke="#8ab3fc" stroke-width="4" stroke-linecap="round" d="M98 22h.1m7 0h.1m7 0h.1"/>
  <rect x="99" y="41" width="118" height="36" rx="4" fill="url(#gp-face)"/>
  <path stroke="white" stroke-width="3.5" stroke-linecap="round" d="M110 54h38m-38 10h23"/>
  <path d="M174 71l12-18 7 8 6-4 11 14" fill="#cfe8ff"/>
  <path stroke="#aacbff" stroke-width="6" stroke-linecap="round" d="M103 90h46m-46 12h27m39-12h43m-43 12h31"/>
  <g class="progress-scan"><rect x="86" y="15" width="144" height="28" fill="url(#gp-beam)"/><path d="M80 43h156" stroke="#1962ff" stroke-width="2" stroke-linecap="round"/></g>
  <path d="M230 0q2 18 18 20-16 2-18 18-2-16-18-18Q228 18 230 0M78 90q1 10 10 11-9 1-10 10-1-9-10-10 9-1 10-11" fill="url(#gp-face)"/>
</svg>`;

export function currentPhase() {
  const minutes = elapsed();
  const index = phases.filter(([at]) => at <= minutes).length - 1;
  return {index, count:phases.length, title:phases[index][1], detail:phases[index][2]};
}
export function progressView() {
  const g = geo();
  const ready = g.chains?.length ? completedFacts(assess(g).tasks) : g.facts.filter(usable).length;
  v.grScope ??= [
    ["目标问题", g.questions.length, "个"],
    ["已完成语料", ready, "条"],
    ["方案页面", g.pages.length, "页"],
  ];
  const {index} = currentPhase();
  return `<section class="gr-progress" aria-label="官网重构进度">
    <div class="progress-inner">
      ${illustration}
      <h2>官网重构中<span aria-hidden="true">…</span></h2>
      <p>预计需要 <strong>1 小时以上</strong>，你可以先处理其他工作，稍后回到这里查看。</p>
      <div class="progress-scope">${v.grScope.map(([label, value, unit]) => `<span>${label} <span class="progress-amount"><b>${value}</b> ${unit}</span></span>`).join("")}</div>
      <ol>${phases
        .map(
          (
            [, title],
            i,
          ) => `<li class="${i < index ? "done" : i === index ? "gp-current" : ""}" ${i === index ? 'aria-current="step"' : ""}>
        <i>${i < index ? "✓" : i + 1}</i>${title}</li>`,
        )
        .join("")}</ol>
      <div class="progress-message" role="status">
        <div><span>${ic("refresh")}${phases[index][1]}</span><small>第 ${index + 1} / ${phases.length} 阶段</small></div>
        <p>${esc(phases[index][2])}</p>
      </div>
      <small class="progress-hint">${v.step === 4 ? "重构完成后，这里会显示技术优化成果。可返回官网重构切换演示状态。" : "本地演示 · 可在右上角切换至「重构完成」查看方案"}</small>
    </div>
  </section>`;
}

export function mountProgress() {
  if (!document.querySelector(".gr-progress, .go-busy")) return;
  const next = phases.find(([at]) => at > elapsed())?.[0] ?? duration;
  const timer = setTimeout(
    () => {
      ui.render();
    },
    Math.max(0, v.grStart + next * 60000 - Date.now()),
  );
  ui.geoCleanup = () => clearTimeout(timer);
}
