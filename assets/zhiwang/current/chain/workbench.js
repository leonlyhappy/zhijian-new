import { $, actions as A, site, toast, ui } from "../core.js";
import { geo, v, hooks, go, record } from "../geo-state.js";
import { graphFor, displayGraph } from "./model.js?v=20261229-fast";

const labels = {
  r: "求推荐",
  b: "选品牌",
  k: "看排名",
  a: "问适配",
  c: "做比较",
  v: "核实细节",
};
const uniq = (xs) => [...new Set(xs)];
// Each selected path contributes a context to a shared question, never a
// cross product of independent audience, product, and conversion lists.
function select(g, graph, ids) {
  const byNode = new Map();
  g.chains = ids.map((id) => {
    const r = graph.R[id],
      [products, people, traits, scenes, topics, features, goals] = r.tags;
    const path = {
      key: r.key,
      number: id + 1,
      product: products[0],
      audience: people.join(" · "),
      people,
      scene: scenes[0],
      traits,
      topics,
      features,
      intent: goals[0],
      qids: r.seq.map((k) => graph.N.get(k).id),
    };
    for (const key of r.seq) {
      const n = graph.N.get(key);
      if (!byNode.has(key))
        byNode.set(key, {
          id: n.id,
          text: n.q,
          stage: n.stage,
          goal: n.goal,
          purpose: graph.intents[key] || labels[n.kind],
          contexts: [],
          cats: hooks.categories(n.q, n.stage),
        });
      const q = byNode.get(key);
      if (n.role === "end")
        q.cats =
          {
            P: [1, 7],
            T: [0, 7],
            S: [0, 7],
            V: [0, 1],
            B: [7, 0],
            M: [7, 3],
            L: [1, 7],
          }[key] || q.cats;
      if (n.role !== "end" && !q.cats.includes(3)) q.cats.push(3);
      q.contexts.push({
        number: path.number,
        product: path.product,
        audience: path.audience,
        people,
        scene: path.scene,
        intent: path.intent,
      });
    }
    return path;
  });
  g.questions = [...byNode.values()].map((q) => ({
    ...q,
    product: uniq(q.contexts.map((c) => c.product)).join("、"),
    audience: uniq(q.contexts.flatMap((c) => c.people)).join("、"),
  }));
}

function selected(graph, g) {
  const map = new Map(graph.R.map((r) => [r.key, r.id]));
  return (g.chains || [])
    .map((r) => map.get(r.key))
    .filter((id) => id !== undefined);
}
export function rebuildBank(g) {
  const graph = graphFor(g);
  // Existing installations keep their original target questions until the
  // user changes the basket. New projects start with an empty selection.
  select(g, graph, selected(graph, g));
  return graph;
}
export function chainView() {
  return '<iframe title="目标关键词追问链" id="gcCanvas"></iframe>';
}

// Keep the same canvas mounted so fullscreen preserves filters and selection.
function fullscreen(el) {
  const root = document.documentElement;
  const frame = window.frameElement;
  const sync = (on) => {
    root.classList.toggle("gc-full", on);
    frame?.classList.toggle("gc-full", on);
    el.chain.onFullscreen?.(on);
  };
  const exit = () => {
    sync(false);
    if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {});
  };
  const changed = () => sync(document.fullscreenElement === root);
  const escape = (event) => {
    if (event.key === "Escape" && !$("#modal").open && root.classList.contains("gc-full")) exit();
  };
  document.addEventListener("fullscreenchange", changed);
  document.addEventListener("keydown", escape);
  el.chain.toggleFullscreen = () => {
    if (root.classList.contains("gc-full")) return exit();
    sync(true);
    // The viewport layout also works in embedded previews without the API.
    if (document.fullscreenEnabled) root.requestFullscreen().catch(() => {});
  };
  return () => {
    document.removeEventListener("fullscreenchange", changed);
    document.removeEventListener("keydown", escape);
    if (root.classList.contains("gc-full")) exit();
  };
}
export function mountChain() {
  const el = $("#gcCanvas");
  if (!el) return;
  const g = geo(),
    graph = graphFor(g);
  const keyForId = new Map([...graph.N.values()].map((n) => [n.id, n.key]));
  // Older target lists may still refer to a pre-deduplication id.
  const keyForText = new Map([...graph.N.values()].map(n => [n.q, n.key]));
  for (const q of g.questions)
    if (!keyForId.has(q.id)) keyForId.set(q.id, keyForText.get(q.text.trim()));
  const live = () => el.isConnected && g === site()?.geo;
  el.chain = {
    graph: displayGraph(graph),
    route: graph.R.find(
      (r) => r.key === g.chains?.find((c) => c.number === v.gcRoute)?.key,
    )?.id,
    ids: selected(graph, g),
    state: v.gcState,
    locate: keyForId.get(v.gcLocate),
    search: () => live() && A.gzSearch(),
    generate(ids) {
      if (!live() || !ids.length) return;
      delete v.evBaseline;
      select(g, graph, ids);
      hooks.sync(g, site());
      record(
        g,
        "更新优化目标 · " +
          g.chains.length +
          " 条追问链，" +
          g.questions.length +
          " 个问题",
      );
      A.gTab(2);
    },
  };
  delete v.gcLocate;
  delete v.gcRoute;
  const cleanup = fullscreen(el);
  const finish = window.frameElement?.classList.contains('website-module')
    ? parent.zjLoading?.begin('canvas', '目标关键词') : null;
  if (finish) el.addEventListener('load', finish, { once: true });
  el.src = "current/chain/index.html?v=20261229-chain-selection";
  ui.geoCleanup = () => {
    finish?.();
    cleanup();
    if (g === site()?.geo && el.chain.snapshot) v.gcState = el.chain.snapshot();
  };
}
A.gLocateQuestion = (id) => {
  if (!geo().questions.some((q) => q.id === id))
    return toast("此问题已移出目标清单");
  v.gcLocate = id;
  v.gqEditing = false;
  go(1);
};
A.gcRoute = (num, id) => {
  v.gcRoute = +num;
  A.gLocateQuestion(id);
};
