import { parse } from 'acorn';
import { analyze } from 'eslint-scope';
import { createHash } from 'node:crypto';

// This public repository ships the CMS as one precompiled IIFE. The boundaries below
// are top-level statements in that exact build. Never apply them to another release.
// Keep the original script for static hosting, and for new builds pending review.
const reviewed = 'b2e844926fb673ad4076a0861cda6664ab2296b40488ae52922f8f174e3a250b';
const groups = {
  controls: [[1087,2274], [2280,2297], [2405,2520], [3067,3098]],
  keywords: [[2298,2344]],
  editor: [[2347,2404], [2521,3066], [3099,3489], [8237,8243]],
  marketing: [[3513,8236], [8244,8325], [8328,8481], [8521,8521]],
};
const views = {
  keywords: ['fHe'],
  editor: ['V9e', 'Ttt', 'Pwn', 'Hwn'],
  marketing: ['yOn', 'Okn', 'mAn'],
};

function statementIndex(body, node) {
  let a = 0, b = body.length;
  while (a < b) {
    const i = (a + b) >> 1;
    if (body[i].end <= node.start) a = i + 1;
    else b = i;
  }
  return a;
}

export function splitCMS(source, asset, optimize) {
  if (createHash('sha256').update(source).digest('hex') !== reviewed) {
    console.warn('New CMS build. Retaining the original runtime until its component boundaries are reviewed.');
    return optimize(source);
  }
  // The list only needs the initial filter values. Move that one initializer
  // next to the page size, keeping the date picker and dictionary off its path.
  const initial = source.match(/,dHe=\{type:``,name:``,coreKeyword:``,createdAtStart:``,createdAtEnd:``\}/);
  if (!initial) throw Error('Missing keyword filter defaults');
  source = source.replace(initial[0], '').replace('var pHe=20;function mHe', 'var pHe=20' + initial[0] + ';function mHe');
  const tree = parse(source, { ecmaVersion: 'latest', ranges: true });
  const scope = analyze(tree, { ecmaVersion: 2024 }).scopes[1];
  const body = scope.block.body.body;
  const owners = body.map(() => 'core');
  for (const [name, ranges] of Object.entries(groups)) {
    for (const [a, b] of ranges) owners.fill(name, a, b + 1);
  }
  const owner = node => owners[statementIndex(body, node)];
  // Resolve top-level bindings only. Do not match shadowed locals or strings.
  const links = {};
  for (const id of new Set(owners)) links[id] = { inputs: new Set(), outputs: new Set(), parts: [] };
  for (const variable of scope.variables) {
    if (!variable.defs.length) continue;
    const from = owner(variable.defs[0].name);
    for (const ref of variable.references) {
      const to = owner(ref.identifier);
      if (from === to) continue;
      if (ref.isWrite()) throw Error('Mutable cross-module reference ' + variable.name);
      if (to === 'core' && !views[from]?.includes(variable.name)) throw Error('Unexpected dependency ' + variable.name);
      links[from].outputs.add(variable.name);
      links[to].inputs.add(variable.name);
    }
  }
  body.forEach((statement, index) => {
    links[owners[index]].parts.push(source.slice(statement.start, statement.end));
  });
  const urls = {};
  for (const name of Object.keys(groups)) {
    const { inputs, outputs, parts } = links[name];
    const module = 'export default function({' + [...inputs] + '}){\n' +
      parts.join('\n') + '\nreturn {' + [...outputs] + '};\n}';
    parse(module, { sourceType: 'module', ecmaVersion: 'latest' });
    urls[name] = asset('cms-' + name + '.mjs', optimize(module));
  }
  const { parts, outputs } = links.core;
  const entries = Object.entries(views).flatMap(([name, components]) =>
    components.map(id => 'const ' + id + '=cmsView("' + name + '","' + id + '");'));
  const init = `
    const cmsURLs=${JSON.stringify(urls)};
    const cmsCache={};
    function cmsLoad(id) {
      if (cmsCache[id]) return cmsCache[id];
      const depends = id === "controls" ? [] : id === "editor" ? ["controls","keywords"] : ["controls"];
      return cmsCache[id] = Promise.all([import(cmsURLs[id]), ...depends.map(cmsLoad)])
        .then(([chunk,...libs]) => chunk.default(Object.assign({${[...outputs]}},...libs)))
        .catch(error => { delete cmsCache[id]; throw error; });
    }
    function cmsView(group, id) {
      const View = b.lazy(() => cmsLoad(group).then(lib => ({default:lib[id]})).catch(() => ({
        default:() => w.jsx("a",{href:location.href,children:"加载中断，点击重试"})
      })));
      return props => w.jsx(b.Suspense,{
        fallback:group === "keywords"
          ? w.jsx("div",{role:"status",style:{height:40,lineHeight:"40px",fontSize:14,opacity:0.72},children:"正在加载筛选条件…"})
          : w.jsx("div",{role:"status",style:{padding:32,textAlign:"center"},children:"正在加载，请稍候…"}),
        children:w.jsx(View,props)
      });
    }
    ${entries.join('\n')}
  `;
  // Insert the lazy components before the final createRoot call, after React is ready.
  parts.splice(-1, 0, init);
  const runtime = source.slice(0, body[0].start) + parts.join('\n') + source.slice(body.at(-1).end);
  parse(runtime, { ecmaVersion: 'latest' });
  return optimize(runtime);
}

// The standalone reports import the CMS release as an ES module. Its legacy
// keyword dictionary, article editor, dashboard and marketing tools are private,
// but their top-level initialization prevents ordinary bundler tree shaking.
const reportBuild = 'f653bd4a0d3d9015125b258b1ab9e1671003b05dafa85d30a5ad8b077d4f33b7';
export function reportOnly(source) {
  if (createHash('sha256').update(source).digest('hex') !== reportBuild) return source;
  const opts = { ecmaVersion: 2024, sourceType: 'module' };
  const tree = parse(source, { ...opts, ranges: true });
  const scope = analyze(tree, opts).scopes[1];
  const body = tree.body;
  const discard = new Set();
  for (const [a,b] of [[2513,2552], [2805,3419], [3453,3894], [5174,7358], [9259,9424]]) {
    for (let i=a; i<=b; i++) discard.add(i);
  }
  // Remove private callers as well. Never change public exports or the report boot sequence.
  const callers = body.map(() => new Set());
  for (const variable of scope.variables) {
    for (const def of variable.defs) {
      const at = statementIndex(body, def.name);
      for (const ref of variable.references) {
        const caller = statementIndex(body, ref.identifier);
        callers[at].add(caller);
        if (ref.isWrite()) callers[caller].add(at);
      }
    }
  }
  for (const i of discard) {
    if (i >= body.length - 6 || body[i].type.startsWith('Export')) throw Error('Report entry affected');
    for (const caller of callers[i]) discard.add(caller);
  }
  return body.filter((_,i) => !discard.has(i)).map(node => source.slice(node.start,node.end)).join('\n');
}
