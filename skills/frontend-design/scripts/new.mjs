// Starts a page. Copies one look (styles, fonts, behaviour) into the project, so that nothing points back at the skill, and writes a first page.
//   node scripts/new.mjs <folder> quiet|soft|dark|studio [--name "Company"]      an empty page in that look
//   node scripts/new.mjs <folder> --like cronbird|tuck|choto|stride              one of the finished pages, to take apart
// If brand.json lies in the folder, or in one above it, its colours go into brand.css, and its look is taken when none is named.
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { args } from './browser.mjs';

const skill = join(dirname(fileURLToPath(import.meta.url)), '..'), { opt, rest: [folder, look] } = args();
let dir = resolve(folder || '.'), file; while (!(file = [join(dir, 'brand.json')].find(existsSync)) && dirname(dir) !== dir) dir = dirname(dir);
const brand = file ? JSON.parse(readFileSync(file, 'utf8')) : {};
const like = { cronbird: 'quiet', tuck: 'soft', choto: 'dark', stride: 'studio' }, kind = like[opt.like] || look || brand.look;
if (!folder || !Object.values(like).includes(kind)) { console.log('node scripts/new.mjs <folder> quiet|soft|dark|studio [--name "Company"]\nnode scripts/new.mjs <folder> --like cronbird|tuck|choto|stride'); process.exit(2); }
if (existsSync(join(folder, 'index.html'))) { console.error(`${folder} already has an index.html. Nothing was changed.`); process.exit(1); }
mkdirSync(join(folder, 'look', 'fonts'), { recursive: true });
const css = readFileSync(join(skill, 'looks', kind + '.css'), 'utf8'); for (const f of ['base.css', kind + '.css', 'kit.js']) copyFileSync(join(skill, 'looks', f), join(folder, 'look', f));
for (const [, f] of css.matchAll(/url\(fonts\/([\w-]+\.woff2)\)/g)) copyFileSync(join(skill, 'looks/fonts', f), join(folder, 'look/fonts', f)); copyFileSync(join(skill, 'looks/fonts/OFL.txt'), join(folder, 'look/fonts/OFL.txt'));

if (opt.like) { const from = join(skill, 'examples', opt.like); writeFileSync(join(folder, 'index.html'), readFileSync(join(from, 'index.html'), 'utf8').replaceAll('../../looks/', 'look/')); if (existsSync(join(from, 'img'))) cpSync(join(from, 'img'), join(folder, 'img'), { recursive: true }); console.log(`${folder}/index.html is a copy of ${opt.like}. Its words, prices and pictures belong to an invented company: change all of them.`); process.exit(0); }

// the brand, if there is one
const c = brand.colours || {}, name = opt.name || brand.name || 'Company';
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = h => { const [r, g, b] = h.replace('#', '').match(/../g).map(x => parseInt(x, 16)); return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b); }, ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05), on = h => ratio(h, '#ffffff') >= 4.5 ? '#ffffff' : '#111111';
const own = []; if (c.main) own.push(`--main: ${c.main}`, `--on-main: ${on(c.main)}`, `--main-2: color-mix(in oklab, ${c.main} 84%, black)`); if (c.spot && kind === 'quiet') own.push(`--spot: ${c.spot}`, `--on-spot: ${on(c.spot)}`); if (c.ink && kind !== 'dark') own.push(`--ink: ${c.ink}`); if (c.ground && kind !== 'dark') own.push(`--ground: ${c.ground}`);
if (kind === 'studio' && c.main) own.push(`--pale: color-mix(in oklab, ${c.main} 26%, white)`, `--mist: color-mix(in oklab, ${c.main} 46%, white)`, `--tint: color-mix(in oklab, ${c.main} 8%, white)`, `--line: color-mix(in oklab, ${c.main} 20%, white)`, `--focus: ${c.main}`);
writeFileSync(join(folder, 'brand.css'), `/* What is this company's own. Only what differs from look/${kind}.css is here${file ? `, taken from ${brand.name || 'the brand'}’s brand.json` : ''}. */\n:root {\n${own.length ? own.map(l => `  ${l};`).join('\n') : '  /* --main: #0a58d0; --on-main: #fff; */'}\n}\n`);

const sym = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="lines" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></symbol><symbol id="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol><symbol id="plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol><symbol id="next" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol></svg>`, ic = n => `<svg class="ic"><use href="#${n}"/></svg>`;
const inner = `<a class="brand" href="#main">${name}</a><nav aria-label="Main"><a href="#one">First thing</a><a href="#last">Second thing</a></nav><div class="ends"><a class="btn sm press" href="#last">Do the thing</a><button class="burger" data-open="drawer" aria-label="Open the menu">${ic('lines')}</button></div>`;
const words = `<h1 class="h1">What they get, in six words</h1>`, lede = `<p class="lede">One sentence on what it is and who it is for. No adjectives.</p>`, go = `<a class="btn press" href="#last">Do the thing</a>`;
const hero = { quiet: `<section class="held"><div class="wrap sect" style="display:grid;gap:26px;justify-items:start">${words}<p class="say"><b>What it does, in one sentence.</b> Then what that means for the reader.</p>${go}</div></section>\n  <!-- next: the product itself, doing its job, in a .window -->`,
  soft: `<section class="stage in-sky" style="margin-top:-62px;padding:140px 20px 90px;text-align:center;display:grid;gap:20px;justify-items:center">${words}${lede}${go}</section>\n  <!-- inside the stage, below the button: the product, large, standing on the stage’s lower edge -->`,
  dark: `<section class="stage" style="height:calc(100svh - 16px);min-height:560px;display:flex;align-items:flex-end"><!-- <img src="img/hero.webp" alt="…"> a photograph with its own light, its dark half where the words lie --><div class="wrap" style="padding-bottom:64px;display:grid;gap:24px;justify-items:start"><h1 class="h1">What they get<br><em>and why it’s good</em></h1>${lede}${go}</div></section>`,
  studio: `<section class="wrap sect" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:40px 60px;align-items:center"><div style="display:grid;gap:26px;justify-items:start"><h1 class="h1">What they get <em>and why it’s good</em></h1>${lede}${go}</div><div class="stand" style="height:clamp(380px,40vw,560px)"><div class="who"><!-- <img src="img/person.webp" alt="…"> cut out of its background --></div></div></section>` }[kind];
const wrapped = ['quiet', 'studio'].includes(kind), sect = kind === 'quiet' ? 'held rule' : '';
writeFileSync(join(folder, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="">
<link rel="stylesheet" href="look/base.css"><link rel="stylesheet" href="look/${kind}.css"><link rel="stylesheet" href="brand.css">
<script src="look/kit.js" defer></script>
<style>
/* This page's own styles */
</style>
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
${sym}
<header class="bar"><div${wrapped ? ' class="wrap"' : ''}>${inner}</div></header>
<dialog class="drawer" id="drawer" aria-label="Menu"><button data-close aria-label="Close the menu">${ic('x')}</button><a href="#one">First thing</a><a href="#last">Second thing</a><a class="btn press" href="#last">Do the thing</a></dialog>
<main id="main">
  ${hero}
  <section class="${sect}" id="one"><div class="wrap sect" data-arrive><h2 class="h2">The first thing worth knowing</h2></div></section>
  <section class="${sect}" id="last"><div class="wrap sect"><h2 class="h2">Say it once more, shorter</h2></div></section>
</main>
</body>
</html>
`);
console.log(`${folder}/index.html is ready, in the ${kind} look${file ? ` and the colours of ${file}` : ''}.\nLook at examples/${Object.keys(like).find(k => like[k] === kind)}/index.html to see what this look can do.`);
