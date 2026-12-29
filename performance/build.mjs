// Build the public static site from the checked-in files, never from local QA output.
import { build, transformSync } from 'esbuild';
import sharp from 'sharp';
import { splitCMS, reportOnly } from './cms.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = file => fs.readFileSync(file, 'utf8');
const out = 'dist';
const pages = fs.readdirSync('.').filter(name => name.endsWith('.html'));
fs.mkdirSync(out, { recursive: true });
// Never remove unrelated files if a local working copy already has a dist directory.
if (fs.readdirSync(out).length && !fs.existsSync(out + '/.zhijian-output')) {
  throw Error('Build into a clean dist directory.');
}
fs.writeFileSync(out + '/.zhijian-output', '');
for (const child of ['assets', 'fast']) fs.rmSync(path.join(out, child), { recursive: true, force: true });
fs.mkdirSync(out + '/fast', { recursive: true });
fs.cpSync('assets', out + '/assets', { recursive: true });
fs.copyFileSync('login-mock.js', out + '/login-mock.js');

// Only content-addressed files in /fast are immutable. Documents stay revalidatable.
function asset(name, data) {
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 16);
  const file = '/fast/' + hash + '-' + name;
  fs.writeFileSync(out + file, data);
  return file;
}

// Re-encode the large site previews at their existing paths. ZIP export and
// relative links in the visual editor still use the same JPEG filenames.
const previews = 'assets/zhiwang/assets/current';
for (const dir of [previews, previews + '/templates/0/assets']) {
  for (const name of fs.readdirSync(dir)) {
    if (!/\.jpe?g$/i.test(name)) continue;
    const file = dir + '/' + name;
    const bytes = fs.statSync(file).size;
    if (bytes < 180000) continue;
    const jpg = await sharp(file).rotate().resize({ width: 1600, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    if (jpg.length < bytes) fs.writeFileSync(out + '/' + file, jpg);
  }
}
const images = new Map();
for (const name of ['home-light.webp', 'home-dark.png', 'ai-website-hero.png',
                    'home-marketing.png', 'home-keywords.png', 'home-articles.png', 'ai-marketing-orbit.png']) {
  const file = 'assets/' + name;
  const image = await sharp(file).resize({ width: name.startsWith('home-') && !/light|dark/.test(name) ? 760 : 1920,
    withoutEnlargement: true }).webp({ quality: 85, effort: 5 }).toBuffer();
  images.set(file, asset(path.parse(name).name + '.webp', image));
}
for (const file of ['assets/logo-light.png', 'assets/logo-dark.png', 'assets/favicon.png']) {
  images.set(file, asset(path.basename(file), fs.readFileSync(file)));
}
function optimizeImages(source) {
  for (const [file, url] of images) source = source.replaceAll('./' + file, url);
  return source;
}

// Compile once per document family; share the chart runtime between report views.
// Keep the original relative URL bases even though output files live under /fast.
const staticDeps = new Map();
const linksFor = file => (staticDeps.get(file) || [])
  .map(url => '<link rel="modulepreload" href="' + url + '">').join('');
async function modules(entries, family) {
  const result = await build({
    entryPoints: entries, outdir: out + '/fast', entryNames: '[name]-[hash]',
    chunkNames: family + '-[hash]', bundle: true, splitting: true, format: 'esm',
    target: 'es2022', charset: 'utf8', minify: true, metafile: true, legalComments: 'eof',
    plugins: [{
      name: 'static-site',
      setup(builder) {
        // Preserve the legacy optional overseas import at its original URL.
        builder.onResolve({ filter: /^\.\/OverseasAftersaleDashboard-/ }, args =>
          ({ path: '/assets/report-fusion/' + path.basename(args.path), external: true }));
        builder.onResolve({ filter: /^\..*\.m?js\?v=/ }, args => ({
          path: path.resolve(args.resolveDir, args.path.split('?')[0]),
        }));
        builder.onLoad({ filter: /\.(mjs|js)$/ }, args => {
          const file = path.relative(process.cwd(), args.path);
          let code = read(file);
          if (file === 'assets/report-fusion/release.mjs') code = reportOnly(code);
          code = optimizeImages(code);
          // The CMS frame and the host page use the same routes from different depths.
          if (file === 'assets/zhiwang/routes.mjs') {
            const base = family === 'workspace' ? './routes.mjs' : './assets/zhiwang/routes.mjs';
            code = code.replaceAll('import.meta.url', "new URL('" + base + "', document.baseURI)");
          }
          if (file === 'assets/report-fusion/platform-icons.mjs')
            code = code.replace('./platforms/', '/assets/report-fusion/platforms/');
          return { contents: code, loader: 'js' };
        });
      },
    }],
  });
  const table = {};
  for (const [file, meta] of Object.entries(result.metafile.outputs)) {
    if (!meta.entryPoint) continue;
    table[meta.entryPoint] = file.slice(out.length);
    const files = new Set([file]);
    for (const entry of files) {
      for (const ref of result.metafile.outputs[entry].imports) {
        if (!ref.external && ref.kind === 'import-statement') files.add(ref.path);
      }
    }
    files.delete(file);
    staticDeps.set(meta.entryPoint, [...files].map(name => name.slice(out.length)));
  }
  return table;
}
const outer = await modules(['assets/ai-website-entry.mjs', 'assets/report-fusion/app.mjs'], 'outer');
const inner = await modules(['assets/zhiwang/current/main.js'], 'workspace');
const canvas = await modules(['assets/zhiwang/current/chain/canvas.js'], 'chain');

const bundles = new Map();
// Concatenate in cascade order, preserving layers, masks and relative image URLs.
function styles(files) {
  const key = files.join('|');
  if (bundles.has(key)) return bundles.get(key);
  const seen = new Set();
  function load(file) {
    if (seen.has(file)) return '';
    seen.add(file);
    const resolve = ref => {
      if (file === 'assets/cms/cms.css' && ref.startsWith('assets/')) return ref;
      return path.normalize(path.join(path.dirname(file), ref.split('?')[0]));
    };
    return read(file).replace(/url\((['"]?)([^)'"]+)\1\)/g, (raw, quote, ref) =>
      /^(data:|https?:|\/|#)/.test(ref) || ref.includes('.css') ? raw : 'url("/' + resolve(ref) + '")'
    ).replace(/@import url\(['"]([^'"]+)['"]\);/g, (_, ref) => load(resolve(ref)));
  }
  const url = asset(path.basename(files[0]), optimizeImages(files.map(load).join('\n')));
  bundles.set(key, url);
  return url;
}

function packStyles(html, dir, attribute) {
  const tag = new RegExp('<link rel="stylesheet" ' + attribute + '="([^"]+)"[^>]*>', 'g');
  const files = Array.from(html.matchAll(tag), m => path.join(dir, m[1].split('?')[0]));
  if (!files.length) return html;
  const url = styles(files);
  let first = true;
  return html.replace(tag, () => {
    if (!first) return '';
    first = false;
    return '<link rel="stylesheet" ' + attribute + '="' + url + '">';
  });
}
const scripts = new Map();
function scriptURL(ref) {
  const [file, version] = ref.split('?');
  if (!scripts.has(file)) {
    const data = file === 'assets/cms/cms.js' ? splitCMS(read(file), asset, optimizeImages) : optimizeImages(read(file));
    scripts.set(file, asset(path.basename(file), data));
  }
  return scripts.get(file) + (version ? '?' + version : '');
}
// Start the feedback timer before network-bound modules, without a new request.
// The website CSP allows this exact script only.
const loader = transformSync(read('assets/page-loading.js'), {minify:true, charset:'utf8'}).code;
const digest = createHash('sha256').update(loader).digest('base64');
for (const page of pages) {
  let html = read(page)
    .replace("script-src 'self';", "script-src 'self' 'sha256-" + digest + "';")
    .replace('<script src="./assets/page-loading.js?v=20261229"></script>', () => '<script>' + loader + '</script>');
  if (page === 'index.html' || page === 'sale.html') {
    fs.writeFileSync(out + '/' + page, html);
    continue;
  }
  if (page === 'login.html') {
    // Warm the shared style cache while a user enters the demo account.
    html = html.replace('</head>', '<link rel="prefetch" as="style" href="' +
      styles(['assets/cms/cms.css','assets/cms/workspace.css','assets/product-navigation.css']) + '"></head>');
    html = html.replace(/<script src="login-mock\.js[^"]*"><\/script>/,
      '<script>' + read('login-mock.js').replace('var script = document.currentScript;', 'var script = null;')
      .replace("script && new URL(script.src).searchParams.get('v')", "'20261209-direct-overview'") + '</script>');
    fs.writeFileSync(out + '/' + page, html);
    continue;
  }
  if (/^(lite|service)-/.test(page) && !page.endsWith('-report.html')) {
    // Match the mock CMS session gate before fetching the full application.
    const mode = page.startsWith('service-') ? 'service' : 'lite';
    const gate = `<script>(() => {
      if (new URL(location.href).searchParams.get('tab') === 'analysis') return;
      let mode;
      try { mode = JSON.parse(localStorage.getItem('geo_html_session'))?.mode; } catch {}
      if (mode !== '${mode}') location.replace('./login.html${mode === 'service' ? '?mode=service' : ''}');
    })();</script>`;
    html = html.replace('<head>', '<head>\n' + gate);
  }
  html = html.replace(/<link rel="(?:modulepreload|preload)"[^>]+>/g, '');
  // AI website: keep report styles below the base styles in their original order.
  if (page === 'ai-website.html') {
    const css = styles(['assets/report-fusion/report.css','assets/report-fusion/fusion.css',
      ...Array.from(html.matchAll(/data-report-style="\.\/([^"?]+)/g), m => m[1]).slice(1),
      'assets/product-navigation.css','assets/ai-website.css']);
    html = html.replace(/<link rel="stylesheet" data-report-style="[^"]+">/g, '')
      .replace('</head>', '<link rel="stylesheet" data-report-style="' + css + '">\n</head>');
  }
  html = packStyles(html, '.', 'href');
  if (page.endsWith('-report.html')) {
    html = html.replace('</head>', linksFor('assets/report-fusion/app.mjs') + '</head>');
  }
  if (page.endsWith('-dashboard.html')) {
    const welcome = read('performance/welcome.html') + '<script>' + read('performance/welcome.js') + '</script>';
    html = html.replace('<div id="root"></div>', () => '<div id="root"></div>\n' + welcome);
  }
  html = html.replace(/<script([^>]*) src="\.\/([^"]+)"([^>]*)><\/script>/g, (tag, before, ref, after) => {
    const file = ref.split('?')[0];
    if (outer[file]) return tag.replace('./' + ref, outer[file] + (ref.includes('?') ? '?' + ref.split('?')[1] : ''));
    if (file === 'assets/cms/home-startup.js') return '<script>' + read(file) + '</script>';
    if (file === 'assets/theme-startup.js' && !html.includes('Content-Security-Policy')) return '<script>' + read(file) + '</script>';
    const attrs = file === 'assets/cms/cms.js' ? ' id="cms-runtime"' : '';
    return '<script' + before + attrs + ' src="' + scriptURL(ref) + '"' + after + '></script>';
  });
  fs.writeFileSync(out + '/' + page, optimizeImages(html));
}

const workspaceFile = 'assets/zhiwang/index.html';
let workspace = read(workspaceFile).replace(/<link rel="modulepreload"[^>]*>/g, '');
// Keep embedded.css between the two groups of GEO overrides.
const parts = workspace.split(/(<link rel="stylesheet" href="embedded.css[^>]+>)/);
workspace = parts.map(part => packStyles(packStyles(part, 'assets/zhiwang', 'href'), 'assets/zhiwang', 'data-geo-style')).join('');
workspace = workspace.replace(/src="current\/main.js[^"]*"/, 'src="' + inner['assets/zhiwang/current/main.js'] + '"')
  .replace(/src="(current\/vendor\/[^"]+)"/g, (_, ref) => 'src="' + scriptURL('assets/zhiwang/' + ref) + '"');
// Fetch the selected route and its static imports together, without pulling
// the GEO module into the site list or the knowledge base.
const routeFiles = {};
for (const name of ['geo', 'knowledge', 'editor']) {
  const entry = 'assets/zhiwang/current/' + name + '.js';
  if (inner[entry]) routeFiles[name] = [inner[entry], ...staticDeps.get(entry)];
}
const warmRoute = `<script>(() => {
  const page = location.hash.slice(1).split('/')[0];
  const files = ${JSON.stringify(routeFiles)};
  const selected = files[page === "edit" ? "editor" : page];
  if (!Array.isArray(selected)) return;
  for (const url of selected) {
    const link = document.createElement('link');
    link.rel = 'modulepreload';
    link.href = url;
    document.head.append(link);
  }
})();</script>`;
workspace = workspace.replace('</head>', linksFor('assets/zhiwang/current/main.js') + warmRoute + '</head>');
fs.writeFileSync(out + '/' + workspaceFile, workspace);
const canvasFile = 'assets/zhiwang/current/chain/index.html';
const chain = packStyles(read(canvasFile), path.dirname(canvasFile), 'href')
  .replace(/src="\.\/canvas.js[^"]*"/, 'src="' + canvas['assets/zhiwang/current/chain/canvas.js'] + '"');
fs.writeFileSync(out + '/' + canvasFile, chain.replace('</head>', linksFor('assets/zhiwang/current/chain/canvas.js') + '</head>'));
console.log('Built', pages.length, 'pages with', fs.readdirSync(out + '/fast').length, 'cacheable resources.');
