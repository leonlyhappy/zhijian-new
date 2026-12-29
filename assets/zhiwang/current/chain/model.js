// The supplied example and each site's question bank feed the same renderer.
// All interpolated business text is escaped here, before crossing into the canvas.
import { esc } from "../core.js";
// Only the vacuum-cleaner walkthrough needs this sample graph.
let exampleGraph;
export async function loadExample() {
  exampleGraph ??= (await import("./example.js")).exampleGraph;
}

const uniq = (xs) => [...new Set(xs)];
const endings = [
  ["P", "问价格", "到手多少钱？", "按刚才确认的配置，完整报价包括哪些费用？"],
  [
    "T",
    "问电话",
    "客服电话是多少？",
    "能给我官方咨询电话，当面确认一下需求吗？",
  ],
  ["V", "查官网", "官网在哪儿？", "能找到对应产品或服务的官网介绍吗？"],
  ["B", "问渠道", "哪里买靠谱？", "有哪些官方认可的购买或签约渠道？"],
  ["S", "找门店", "哪里能体验？", "附近有可以线下了解或体验的地方吗？"],
  [
    "L",
    "要链接",
    "有办理链接吗？",
    "可以把刚才确认的那一款的详细链接发给我吗？",
  ],
  ["M", "约上门", "怎么约上门？", "如果需要现场确认，怎么预约上门服务？"],
];
const motives = [
  "明确使用需求",
  "判断方案适用性",
  "核对品牌和案例",
  "比较方案差异",
  "确认交付和保障",
];
const reasons = [
  "先判断实际问题是否值得投入解决。",
  "确认使用条件和方案相符，减少选型偏差。",
  "希望从同类场景的实践记录中验证供应商能力。",
  "需要在相同条件下比较不同选择。",
  "希望确认费用、责任范围和购买后的保障。",
];
const responses = [
  "先记录当前使用场景、具体困难和希望改善的指标，再判断是否需要调整方案。",
  "建议核对使用环境和规格要求。可以将对应产品的参数表与需求逐项对照。",
  "优先查看与自己条件接近的案例，并核对实施时间、原始数据和服务范围。",
  "把几种方案放在相同工况与统计周期下比较，同时核对测试依据和限制条件。",
  "请向供应商索取书面报价、交付周期、验收标准和售后条款。",
];
const patterns = [
  [/报价|预算|价格|多少钱|收费/, "报价范围"],
  [/联系|电话|预约/, "联系咨询"],
  [/参数|配置|规格|选型/, "规格选型"],
  [/售后|保障|质保/, "售后保障"],
  [/案例|项目/, "客户案例"],
  [/口碑|反馈|评价/, "实际反馈"],
  [/测试|效果|测评|数据/, "效果验证"],
  [/交付|验收|合同/, "交付验收"],
  [/成本|电费|能耗/, "使用成本"],
  [/优势|区别|差异/, "差异对比"],
  [/资质|认证/, "资质核验"],
];
const topic = (q) =>
  patterns.find(([re]) => re.test(q.text))?.[1] || motives[q.stage];
const shorten = (q, p, a) => {
  const text = q.text
    .replace(p.name, p.name.match(/^[a-z]+\d+/i)?.[0] || "这款")
    .replace(a, "")
    .replace(/^[的为]/, "");
  return text.length <= 18 ? text : text.slice(0, 9) + "…" + text.slice(-7);
};
function customerGraph(g) {
  const base = [],
    N = new Map(),
    R = [],
    topics = [],
    intents = {},
    edges = new Map(),
    byText = new Map();
  function node(key, obj) {
    N.set(key, {
      key,
      parents: [],
      children: [],
      owners: [],
      routes: [],
      x: N.size,
      y: obj.rank,
      ...obj,
    });
    return key;
  }
  function route(i, seq) {
    const id = R.length,
      dest = seq.at(-1),
      es = [];
    const tags = base[i].tags.map((xs, j) =>
      j === 4
        ? xs.filter((t) => topics[i][t].some((k) => seq.includes(k)))
        : xs,
    );
    tags.push([intents[dest]]);
    R.push({ id, i, seq, dest, tags, es });
    seq.forEach((k, j) => {
      const n = N.get(k);
      n.routes.push(id);
      if (!n.owners.includes(i)) n.owners.push(i);
      if (!j) return;
      const a = seq[j - 1],
        token = a + "-" + k;
      if (!edges.has(token)) {
        const edge = { id: token, a, b: k, rs: [] };
        edges.set(token, edge);
        n.parents.push(edge);
        N.get(a).children.push(edge);
      }
      edges.get(token).rs.push(id);
      es.push(token);
    });
  }
  for (const p of g.profile.products)
    for (const a of p.audiences) {
      const group = g.bank.filter(
        (q) => q.product === p.name && q.audience === a,
      );
      if (!group.length) continue;
      const buckets = motives.map((_, i) =>
        group
          .filter((q) => q.stage === i)
          .sort((a, b) => (a.slot ?? 999) - (b.slot ?? 999)),
      );
      // Preserve positions when the customer edits or removes a generated question.
      const indexed = buckets.map((rows) => {
        const slots = new Map();
        let custom = 7;
        for (const q of rows) slots.set(q.slot ?? custom++, q);
        return slots;
      });
      const positions = uniq(indexed.flatMap((b) => [...b.keys()])).sort(
        (a, b) => a - b,
      );
      const sector = /纺织/.test(a)
        ? "纺织产线"
        : /机床/.test(a)
          ? "机床主轴"
          : /水处理/.test(a)
            ? "水泵系统"
            : p.name.match(/^[a-z]+\d+/i)?.[0] || p.name.slice(0, 8);
      const scenes = [sector + "选型", sector + "方案比较", sector + "交付"];
      const entries = (bucket, j) =>
        bucket.get(j) ??
        (j >= 7 ? [...bucket.values()][j % bucket.size] : null);
      const bucketsByScene = new Map(),
        pending = [];
      for (const j of positions) {
        const index = j % 3;
        let i = bucketsByScene.get(index);
        if (i === undefined) {
          i = base.length;
          bucketsByScene.set(index, i);
          const use = scenes[index],
            tags = [
              [p.name],
              [a],
              [
                ["初次选型", "关注适配"],
                ["方案评估", "关注效果"],
                ["采购决策", "关注服务"],
              ][index],
              [use],
              [],
              uniq(
                [
                  g.profile.industry,
                  p.name.replace(/^[a-z]+\d+/i, "") || p.name,
                  g.profile.focus,
                ].filter(Boolean),
              ),
            ];
          base.push({
            tags,
            title: use,
            bio: a + "正在了解" + p.name + "。",
            scene:
              g.profile.focus ||
              "在" + use + "时，需要核对" + motives[index + 1] + "所需的资料。",
            criteria: [motives[index], motives[index + 1], motives[index + 2]],
            dest: {},
            basis: [
              p.source || g.profile.source || "已确认的企业资料",
              p.body,
              p.params,
            ]
              .filter(Boolean)
              .join(" · "),
          });
          topics.push({});
        }
        const d = base[i],
          dest = endings[j % 7];
        const [end, goal, short, text] = dest;
        if (!N.has(end)) {
          intents[end] = goal;
          node(end, {
            role: "end",
            kind: "z",
            short,
            q: text,
            ans: "",
            goal,
            rank: 5,
            stage: 4,
            id: "intent-" + end,
          });
        }
        d.dest[end] =
          "围绕" + d.title + "，进一步" + goal + "，确认下一步行动。";
        const seq = indexed
          .map((b) => entries(b, j))
          .filter(Boolean)
          .map((q, l) => {
            const name = q.text.trim(),
              slot = q.slot ?? j;
            let key = byText.get(name);
            if (!key) {
              const kind =
                l === 0
                  ? /排名|排行/.test(name)
                    ? "k"
                    : /品牌/.test(name)
                      ? "b"
                      : "r"
                  : ["a", "a", "b", "c", "v"][q.stage];
              key = node((l ? "p" : "r") + N.size, {
                id: q.id,
                stage: q.stage,
                rank: l,
                slot,
                kind,
                role: l ? "mid" : "start",
                short: shorten(q, p, a),
                q: name,
                why: reasons[q.stage],
                goal: topic(q),
                ans: responses[q.stage],
              });
              byText.set(name, key);
            }
            const tag = topic(q);
            (topics[i][tag] ??= []).push(key);
            if (!d.tags[4].includes(tag)) d.tags[4].push(tag);
            return key;
          });
        const path = uniq(seq);
        pending.push({ i, path, end });
      }
      for (const { i, path, end } of pending) {
        route(i, [...path, end]);
        const other = pending.find((r) => r.i === i && r.path[0] !== path[0]);
        if (path.length > 3 && other && !path.includes(other.path[0]))
          route(i, [other.path[0], path[1], ...path.slice(3), other.end]);
      }
    }
  return {
    base,
    N,
    R,
    topics,
    edges,
    intents,
    sceneOrder: base.map((_, i) => i),
    canvasText: {},
    jointSide: [],
    example: false,
  };
}

export function graphFor(g) {
  const graph = g.chainExample ? exampleGraph() : customerGraph(g);
  for (const n of graph.N.values()) {
    n.id ??= "demo-" + n.key;
    n.stage ??=
      n.role === "start"
        ? 0
        : n.role === "end"
          ? 4
          : n.kind === "a"
            ? 1
            : n.kind === "c" || n.kind === "v"
              ? 3
              : 2;
  }
  for (const r of graph.R) {
    r.key = graph.example
      ? "demo-" + r.id
      : JSON.stringify([
          r.tags[0],
          r.tags[1],
          r.tags[3],
          r.seq.map((k) => graph.N.get(k).id),
        ]);
  }
  return graph;
}

export function sampleData() {
  const { base } = exampleGraph();
  const products = uniq(base.map((b) => b.tags[0][0])).map((name) => ({
    name,
    source: "追问链选购示例",
    audiences: uniq(
      base.filter((b) => b.tags[0][0] === name).flatMap((b) => b.tags[1]),
    ),
  }));
  return {
    company: "扫地机器人选购指南",
    short: "扫地机器人",
    industry: "智能清洁",
    products,
    desc: "按使用场景整理扫地机器人候选机型和选购问题。示例仅用于演示，具体配置、价格和服务以厂商公布的信息为准。",
  };
}

// Keep internal IDs unchanged. Only the view receives encoded user text.
export function displayGraph(graph) {
  if (graph.example) return graph;
  const encode = (x) =>
    typeof x === "string"
      ? esc(x)
      : Array.isArray(x)
        ? x.map(encode)
        : x && typeof x === "object"
          ? Object.fromEntries(
              Object.entries(x).map(([k, v]) => [k, encode(v)]),
            )
          : x;
  return {
    ...graph,
    base: encode(graph.base),
    R: encode(graph.R),
    N: new Map([...graph.N].map(([k, n]) => [k, encode(n)])),
  };
}
