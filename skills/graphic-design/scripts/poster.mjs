#!/usr/bin/env node
// The poster tool. Needs Node 20 or newer and Playwright with Chromium (npm i playwright && npx playwright install chromium).
//   poster.mjs new <folder> [--from <example>] [--size 4:5]     start a poster (no --from: a blank one); `new` alone lists the examples
//   poster.mjs png <poster.html> [out.png] [--scale 2]          1080 wide times scale
//   poster.mjs pdf <poster.html> [out.pdf] [--paper A3] [--bleed 3]   for a printer, type stays sharp at any size
//   poster.mjs check <poster.html>                              size, contrast, overlap, margins, hues, calm; also writes a phone-size view
//   poster.mjs front <picture> <out.webp> [--bits] [--fill %] [--box x,y,w,h]   cut the subject off its plain backdrop, to put words behind it
//   poster.mjs screen <picture> <mask.webp> --at x,y            find the blank screen, card or board at that point (in %)
//   poster.mjs sheet <out.png> <a.html> <b.html> ...            posters side by side
//   poster.mjs font <family>                                    fetch another open font from Fontsource into the poster's kit
//   poster.mjs doctor                                           is everything here that is needed?
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { promises as fs, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), SKILL = path.dirname(HERE);
const SIZES = { '4:5': [1080, 1350], '1:1': [1080, 1080], '3:4': [1080, 1440], '2:3': [1080, 1620], '9:16': [1080, 1920], '16:9': [1920, 1080], 'a': [1080, 1527] };
const PAPER = { A5: [148, 210], A4: [210, 297], A3: [297, 420], A2: [420, 594], A1: [594, 841], A0: [841, 1189] };
const argv = process.argv.slice(2), cmd = argv.shift(), opt = {}, rest = [];
while (argv.length) { const a = argv.shift(); if (a.startsWith('--')) opt[a.slice(2)] = argv.length && !argv[0].startsWith('--') ? argv.shift() : true; else rest.push(a); }
const die = m => { console.error(m); process.exit(1); };
const need = (f, what = 'file') => { if (!f) die(`Name the ${what}. Run without arguments for help.`); const p = path.resolve(f); if (!existsSync(p)) die(`Not found: ${p}`); return p; };

async function playwright() {
  const from = [process.cwd() + '/x.js', fileURLToPath(import.meta.url)];
  try { from.push(path.join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8', shell: process.platform === 'win32' }).trim(), 'x.js')); } catch {}
  for (const f of from) for (const name of ['playwright', 'playwright-core', '@playwright/test']) { try { return createRequire(f)(name); } catch {} }
  throw new Error('Playwright is missing. Run: npm i playwright && npx playwright install chromium');
}
async function browser() {
  const { chromium } = await playwright();
  try { return await chromium.launch(); } catch (e) { try { return await chromium.launch({ channel: 'chrome' }); } catch { throw new Error('No browser for Playwright. Run: npx playwright install chromium\n' + e.message.split('\n')[0]); } }
}

// A small local server, so that fonts and pictures load as on a website. "kit/" falls back to the skill's own files.
const TYPE = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
async function serve(root) {
  const s = createServer(async (q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), safe = path.normalize(u).replace(/^([/\\]|\.\.[/\\])+/, '');
    let f = path.join(root, safe);
    if (!existsSync(f)) { const k = safe.split(/[/\\]/), i = k.lastIndexOf('kit'); if (i >= 0) { const t = k.slice(i + 1); f = path.join(t[0] === 'fonts' ? SKILL : HERE, ...t); } }
    try { const b = await fs.readFile(f); r.writeHead(200, { 'content-type': TYPE[path.extname(f).toLowerCase()] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); }
  });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() };
}
async function open(b, file, scale = 1) {
  const srv = await serve(path.dirname(file)), page = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: scale }), faults = [];
  page.on('pageerror', e => faults.push('Script error: ' + e.message)); page.on('requestfailed', q => faults.push('Did not load: ' + q.url())); page.on('response', q => { if (q.status() >= 400 && !q.url().endsWith('favicon.ico')) faults.push('Did not load: ' + q.url().replace(srv.url, '')); });
  await page.goto(srv.url + encodeURIComponent(path.basename(file)), { waitUntil: 'load' });
  const size = await page.evaluate(async () => {
    await document.fonts.ready; if (window.K) await window.K.ready; if (window.ready) await window.ready; await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    const p = document.querySelector('.poster'); if (!p) return null; document.body.style.margin = 0; return [p.offsetWidth, p.offsetHeight];
  });
  if (!size) throw new Error('No element with class "poster" in ' + file);
  await page.setViewportSize({ width: size[0], height: size[1] }); await page.waitForTimeout(60);
  return { page, size, faults, close: async () => { await page.close(); srv.close(); } };
}
const shot = (p, o = {}) => p.page.screenshot({ clip: { x: 0, y: 0, width: p.size[0], height: p.size[1] }, ...o });

const verbs = {
  async new() {
    const ex = path.join(SKILL, 'examples'), list = existsSync(ex) ? (await fs.readdir(ex, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name) : [];
    if (!rest[0]) { for (const e of list) { const t = await fs.readFile(path.join(ex, e, 'poster.html'), 'utf8'); console.log(e.padEnd(12), (t.match(/<!--\s*([\s\S]*?)-->/)?.[1] || '').split('\n')[0].trim()); } return; }
    const to = path.resolve(rest[0]); if (existsSync(path.join(to, 'poster.html'))) die(`There is already a poster in ${to}`);
    await fs.mkdir(to, { recursive: true });
    if (opt.from) { if (!list.includes(opt.from)) die(`No example "${opt.from}". There are: ${list.join(', ')}`); await fs.cp(path.join(ex, opt.from), to, { recursive: true, filter: f => !/poster(@2x|-phone)?\.(png|webp|jpg)$/.test(f) }); }
    else {
      const [w, h] = SIZES[opt.size || '4:5'] || die(`Sizes: ${Object.keys(SIZES).join(', ')}`);
      await fs.writeFile(path.join(to, 'poster.html'), BLANK(w, h));
      const shape = opt.size && opt.size !== '4:5' ? (opt.size === 'a' ? 'portrait 5:7' : (w > h ? 'landscape ' : w === h ? 'square ' : 'portrait ') + opt.size) : 'portrait 4:5';
      await fs.mkdir(path.join(to, 'picture'), { recursive: true }); await fs.writeFile(path.join(to, 'picture', 'prompt.txt'), PROMPT(shape));
    }
    await fs.mkdir(path.join(to, 'kit'), { recursive: true });
    for (const f of ['kit.css', 'kit.js']) await fs.copyFile(path.join(HERE, f), path.join(to, 'kit', f));
    await fs.cp(path.join(SKILL, 'fonts'), path.join(to, 'kit', 'fonts'), { recursive: true });
    console.log(path.join(to, 'poster.html'));
  },

  async png() {
    const f = need(rest[0], 'poster'), out = path.resolve(rest[1] || f.replace(/\.html$/, '.png')), b = await browser();
    try { const p = await open(b, f, +(opt.scale || 2)); await shot(p, { path: out }); p.faults.forEach(x => console.log('!', x)); await p.close(); console.log(out, p.size.map(x => x * +(opt.scale || 2)).join(' x ')); } finally { await b.close(); }
  },

  async pdf() {
    const f = need(rest[0], 'poster'), paper = (opt.paper || 'A3').toUpperCase(), bleed = +(opt.bleed === true || opt.bleed === undefined ? 0 : opt.bleed);
    const out = path.resolve(rest[1] || f.replace(/\.html$/, `-${paper}.pdf`)), b = await browser();
    try {
      const p = await open(b, f), [w, h] = p.size; let mm = PAPER[paper] || die(`Paper: ${Object.keys(PAPER).join(', ')}`); if (w > h) mm = [mm[1], mm[0]];
      const MM = 96 / 25.4, pw = mm[0] * MM, ph = mm[1] * MM, B = bleed * MM, z = Math.min(pw / w, ph / h), cover = Math.max((pw + 2 * B) / (w * z), (ph + 2 * B) / (h * z));
      const slack = Math.max(pw - w * z, ph - h * z) / MM; if (slack > 2) console.log(`! The poster is ${w}:${h} and ${paper} is not that shape, so ${slack.toFixed(0)} mm stay in the ground colour. Lay it out with --size a for a full page.`);
      // Chromium cuts the page into sheets before it scales, so the poster is laid out at its own size and the sheet is scaled instead
      const Z = B ? Math.max(z, z * Math.min(cover, 1 + 2 * B / Math.min(pw, ph))) : z, sc = Math.max(.1, Math.min(2, Z)), SW = (pw + 2 * B) / sc, SH = (ph + 2 * B) / sc;
      await p.page.evaluate(([SW, SH, k, w, h]) => {
        const q = document.querySelector('.poster'), s = document.createElement('style'); s.textContent = `@page{margin:0}html,body{width:${SW}px;height:${SH}px;overflow:hidden;background:${getComputedStyle(q).backgroundColor.replace('rgba(0, 0, 0, 0)', getComputedStyle(q).getPropertyValue('--ground') || '#fff')}!important;-webkit-print-color-adjust:exact}`; document.head.append(s);
        q.style.cssText += `;position:absolute;transform-origin:0 0;transform:translate(${(SW - w * k) / 2}px,${(SH - h * k) / 2}px) scale(${k})`;
      }, [SW, SH, Z / sc, w, h]);
      // the grain: Chromium prints an SVG filter only in part, so it goes in as one picture over the whole sheet
      const grain = await p.page.evaluate(() => { const c = getComputedStyle(document.querySelector('.poster'), '::after'), on = document.querySelector('.poster').classList.contains('grain'); return on ? [c.backgroundImage, c.opacity, c.mixBlendMode] : null; });
      if (grain) {
        const g = await b.newPage({ viewport: { width: Math.ceil(SW), height: Math.ceil(SH) } }); await g.setContent('<body style="margin:0;height:100vh;background:transparent"></body>'); await g.evaluate(i => { document.body.style.backgroundImage = i; }, grain[0]); await g.waitForTimeout(60);
        const png = (await g.screenshot({ omitBackground: true })).toString('base64'); await g.close();
        await p.page.evaluate(([png, [, o, m]]) => { const s = document.createElement('style'); s.textContent = '.grain::after{display:none!important}'; document.head.append(s); const i = new Image(); i.src = 'data:image/png;base64,' + png; i.style.cssText = `position:absolute;inset:0;width:100%;height:100%;z-index:99;opacity:${o};mix-blend-mode:${m}`; document.body.append(i); document.body.style.position = 'relative'; return i.decode(); }, [png, grain]);
      }
      await p.page.pdf({ path: out, width: `${pw + 2 * B}px`, height: `${ph + 2 * B}px`, scale: sc, printBackground: true, pageRanges: '1' });
      await p.close(); console.log(out, paper, bleed ? `with ${bleed} mm bleed on every side` : 'no bleed');
    } finally { await b.close(); }
  },

  async sheet() {
    const out = path.resolve(rest.shift() || die('Name the picture to write.')), b = await browser(), cols = +(opt.cols || Math.min(4, rest.length)), w = +(opt.width || 560);
    try {
      const pics = []; for (const r of rest) { const p = await open(b, need(r), w / 1080); pics.push((await shot(p)).toString('base64')); await p.close(); }
      const g = await b.newPage({ viewport: { width: cols * (w + 28) + 28, height: 900 } });
      await g.setContent(`<body style="margin:0;background:${opt.ground || '#d9dadd'};padding:28px;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:28px;align-items:start;width:max-content;box-sizing:border-box">${pics.map(p => `<img style="width:${w}px;display:block" src="data:image/png;base64,${p}">`).join('')}`);
      await g.waitForTimeout(100); await g.screenshot({ path: out, fullPage: true }); console.log(out);
    } finally { await b.close(); }
  },

  async font() {
    const name = (rest[0] || die('Name a family, for example "space-grotesk".')).toLowerCase().replace(/\s+/g, '-'), dir = path.resolve(opt.to || (existsSync('kit/fonts') ? 'kit/fonts' : path.join(SKILL, 'fonts')));
    for (const scope of ['@fontsource-variable', '@fontsource']) {
      const meta = await fetch(`https://registry.npmjs.org/${scope}/${name}`).then(r => r.ok ? r.json() : null).catch(() => null); if (!meta) continue;
      const tmp = await fs.mkdtemp(path.join(tmpdir(), 'font-')), v = meta['dist-tags'].latest; await fs.writeFile(path.join(tmp, 'f.tgz'), Buffer.from(await (await fetch(meta.versions[v].dist.tarball)).arrayBuffer()));
      execFileSync('tar', ['xzf', 'f.tgz'], { cwd: tmp }); const src = path.join(tmp, 'package', 'files'), files = (await fs.readdir(src)).filter(f => /-latin-/.test(f) && !/ext/.test(f) && f.endsWith('.woff2'));
      const family = name.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join(' '), add = [];
      for (const st of ['normal', 'italic']) {
        if (scope.endsWith('variable')) { const f = files.find(x => x.endsWith(`-opsz-${st}.woff2`)) || files.find(x => x.endsWith(`-wght-${st}.woff2`)); if (f) { await fs.copyFile(path.join(src, f), path.join(dir, `${name}${st === 'italic' ? '-italic' : ''}.woff2`)); add.push(`@font-face{font-family:"${family}";src:url(${name}${st === 'italic' ? '-italic' : ''}.woff2);font-weight:100 900;font-style:${st}}`); } }
        else for (const f of files.filter(x => x.endsWith(`-${st}.woff2`))) { const w = f.match(/-latin-(\d+)-/)?.[1]; if (!w) continue; await fs.copyFile(path.join(src, f), path.join(dir, f)); add.push(`@font-face{font-family:"${family}";src:url(${f});font-weight:${w};font-style:${st}}`); }
      }
      const lic = path.join(tmp, 'package', 'LICENSE'); if (existsSync(lic)) await fs.copyFile(lic, path.join(dir, `LICENSE-${name}.txt`));
      await fs.appendFile(path.join(dir, 'fonts.css'), add.join('\n') + '\n'); await fs.rm(tmp, { recursive: true }); console.log(`font-family:"${family}" (${add.length} file${add.length > 1 ? 's' : ''}, licence beside it) in ${dir}`); return;
    }
    die(`Fontsource has no family "${name}".`);
  },

  async doctor() {
    console.log('Node', process.version, +process.version.slice(1).split('.')[0] >= 20 ? 'ok' : '- needs 20 or newer');
    try { const b = await browser(); console.log('Chromium', b.version(), 'ok'); await b.close(); } catch (e) { console.log(e.message); process.exitCode = 1; }
  },
  check: () => import(pathToFileURL(path.join(HERE, 'check.mjs'))).then(m => m.check({ file: need(rest[0], 'poster'), browser, open, shot, opt })),
  async front() {
    const src = need(rest[0], 'picture'), dst = path.resolve(rest[1] || die('Name the file to write, for example picture/front.webp.')), { skeleton } = await import(pathToFileURL(path.join(HERE, 'skeleton.mjs')));
    const r = await skeleton({ job: 'front', src, dst, browser, bits: !!opt.bits, fill: opt.fill ? +opt.fill : undefined, box: opt.box ? String(opt.box).split(',').map(Number) : null });
    console.log(`${dst}  ${r.size.join(' x ')}, the subject covers ${r.covers} %. Look at it on a loud colour: hair, fingers, holes.`);
  },
  async screen() {
    const src = need(rest[0], 'picture'), dst = path.resolve(rest[1] || die('Name the mask to write, for example picture/mask.webp.')), at = String(opt.at || die('--at x,y is needed: a point on the blank surface, in % of the picture.')).split(',').map(Number);
    const { skeleton } = await import(pathToFileURL(path.join(HERE, 'skeleton.mjs'))), r = await skeleton({ job: 'screen', src, dst, at, browser });
    console.log(`data-quad="${r.quad.map(q => q.join(',')).join(' ')}"\nmask ${dst}, blank colour ${r.colour}`);
  },
};

const BLANK = (w, h) => `<!doctype html>
<!-- One sentence: what is the idea? Which word of the headline does the picture act out? -->
<html lang="en"><head><meta charset="utf-8"><title>Poster</title>
<link rel="stylesheet" href="kit/kit.css">
<style>
  /* colours come out of the picture: ground, a light tone that speaks, one accent */
  :root{--w:${w};--h:${h};--ground:#2b3ad8;--ink:#fff;--accent:#ffe15a;--dark:#10133a;--tint:#2b3ad8;--note:#565a78;--shade:rgba(8,10,60,.42)}
  .poster{font-family:Jakarta;background:radial-gradient(80% 60% at 50% 66%,#5563ff,var(--ground) 62%,#1c28ab)}
</style></head><body>
<main class="poster">
  <!-- 1. the picture, made from picture/prompt.txt:  <img class="fill" src="picture/skeleton.jpg" alt="what is seen"> -->
  <!-- 2. the words. Sizes and places are in % of the poster's width: --x --y from the top left, --s type size -->
  <p class="at t" style="--x:8;--y:6.6;--s:4.2;--wt:800;--tr:-.045">Name</p>
  <h1 class="at t" style="--x:7.6;--y:15;--s:12;--lh:.97;--tr:-.058;--wt:800"><span class="l">The headline</span><span class="l" style="color:var(--accent)">goes here.</span></h1>
  <div class="at msg" style="--x:52;--y:${Math.round(h / w * 100 - 42)};--r:-5"><i><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></i><div><p class="t" style="--s:3.2;--wt:800;--tr:-.04">What happened</p><p class="t" style="--s:2.3;--wt:600;--tr:-.015">when, or to whom</p></div></div>
  <p class="at low t" style="--x:8;--y:7;--s:3.1;--lh:1.3;--wt:650;--tr:-.03"><span class="l">One line that says what it is</span><span class="l">and for whom.</span></p>
  <div class="at low right pill t" style="--x:8;--y:6;--s:3;--wt:750;--tr:-.025">example.com</div>
</main>
<script src="kit/kit.js"></script>
</body></html>
`;
const PROMPT = shape => `Photorealistic premium advertising photograph, ${shape}. This is only the picture; I add all words later, so no writing anywhere.

Subject: [who: age, work, clothes in the brand's colour (#code)] [what they do, where each hand is, their face, where they look]. [What is blank: the phone's screen, the board, and which way it faces.]

Ground: seamless saturated [colour (#code)] studio backdrop, floor and wall in one, one big soft glow of a lighter tone behind the subject, deeper towards the corners. Key light from the upper left, thin rim light along hair, shoulder and fingers. Rich texture, high local contrast, commercial retouching, like [an app launch, a fashion, a food] campaign.

Place: [the subject] fills the lower 62 percent of the picture, [how wide]. The upper 38 percent is only the backdrop, empty and even.

Leave out: letters, numbers, icons, logos, watermarks, extra people, extra fingers.
`;

if (!verbs[cmd]) { const src = await fs.readFile(fileURLToPath(import.meta.url), 'utf8'); console.log(src.split('\n').filter(l => l.startsWith('//')).slice(0, 10).map(l => l.slice(3)).join('\n')); process.exit(cmd ? 1 : 0); }
try { await verbs[cmd](); } catch (e) { die(e.message); }
