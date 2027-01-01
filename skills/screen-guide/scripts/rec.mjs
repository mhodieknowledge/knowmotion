#!/usr/bin/env node
// The screen recorder: films a real page exactly, 60 frames a second, however slow this computer is. Needs Node 22, Chromium's headless shell, ffmpeg.
//   rec.mjs doctor                           is everything here that is needed?
//   rec.mjs try <film> [scene ...]           goes through the steps and keeps one small picture in 45, as a sheet to look at. Seconds
//   rec.mjs film <film> [scene ...]          the real pictures. About 3 s of work for each second of a scene
//   rec.mjs again <film> [scene ...]         a second pass with small pictures, and every place where the first one stood still
//   rec.mjs start <film> <scene> --until 12  films only the beginning once more and puts it in front of the rest
//   rec.mjs list <film>                      what has been filmed, from when to when
// Options: --at-once 3 (scenes at a time)   --every 45 (for try)   --quality 88   --soft (the way a Mac has to do it)
// <film> is a folder with scenes.mjs; its form is in references/recording.md. Everything filmed goes into clips.js, which the film page loads.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { open, shell } from './browser.mjs'

const FPS = 60, DT = 1000 / FPS, [cmd, ...argv] = process.argv.slice(2), opt = {}, rest = []
for (let i = 0; i < argv.length; i++) argv[i].startsWith('--') ? (opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') && !['soft'].includes(argv[i].slice(2)) ? argv[++i] : true) : rest.push(argv[i])
const die = (m) => { console.error(m); process.exit(1) }, num = (k, d) => (opt[k] === undefined ? d : Number(opt[k]))
const json = (f, other) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : other)
const own = (d) => { mkdirSync(d, { recursive: true }); if (!existsSync(join(d, '.gitignore'))) writeFileSync(join(d, '.gitignore'), '*\n'); return d } // large, or private: stays on this computer

/* ------------------------------------------------ the plan of a film */
async function plan(folder) {
  const dir = resolve(folder ?? die('Name the folder of the film.')), f = join(dir, 'scenes.mjs'); if (!existsSync(f)) die(`There is no ${f}. references/recording.md shows what goes in it.`)
  const g = (await import(pathToFileURL(f).href)).default; if (!g?.scenes) die('scenes.mjs must export default { scenes: { … } }')
  const w = {}; if (existsSync(join(dir, 'cues.js'))) for (const [, k, v] of readFileSync(join(dir, 'cues.js'), 'utf8').matchAll(/^window\.(\w+) = (.*)$/gm)) w[k] = JSON.parse(v)
  const flat = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}$']/gu, '')
  /** The second a word of the voice is said: say('b'), say('b', 'knee'), say('b', 'end'). say.card('one') is [from, to] of a chapter card. */
  const say = (id, word, nth = 0) => { const c = w.CUES?.[id] ?? die(`There is no spoken line "${id}" in cues.js`); if (word === undefined) return c.at; if (word === 'end') return c.at + c.length; const hit = typeof word === 'number' ? c.words[word] : c.words.filter((x) => flat(x.w) === flat(word))[nth]; return hit ? c.at + hit.s : die(`"${word}" is not said in line ${id}`) }
  say.card = (id) => w.CARDS?.[id] ?? die(`There is no card "${id}" in cues.js`)
  return { ...g, dir, say }
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp4': 'video/mp4' }
/** A folder of plain pages, for this computer only. /kit/ is the film's own kit, so that a page can use its fonts. */
const serve = (folder) => new Promise((ok) => {
  const pages = resolve(folder), kit = existsSync(join(pages, '../kit')) ? resolve(pages, '../kit') : join(dirname(fileURLToPath(import.meta.url)), '../kit'), s = createServer((q, r) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname), root = path.startsWith('/kit/') ? kit : pages; let f = join(root, path.replace(/^\/kit\//, '/')); if (f !== root && !f.startsWith(root + sep)) return r.writeHead(403).end()
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f) && !extname(f)) f = existsSync(f + '.html') ? f + '.html' : join(root, 'index.html')
    if (!existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); r.end(readFileSync(f))
  }); s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }))
})
/** '2027-03-09 08:12' is meant as the clock on that wall shows it; with Z or +02:00 it is taken as it stands. */
export const moment = (s, zone) => {
  if (typeof s === 'number') return s; const t = s.trim().replace(' ', 'T'); if (/(Z|[+-]\d\d:?\d\d)$/.test(t)) return Date.parse(t)
  const as = Date.parse(t + 'Z'), wall = (ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(ms).map((x) => [x.type, x.value])); return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`) + (ms % 1000) }
  let u = as; for (let i = 0; i < 3; i++) u += as - wall(u); return u
}

/* ------------------------------------------------ finding things on the page */
const HELP = `(()=>{
 const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&+c.opacity>0.02}
 const name=e=>(e.getAttribute('aria-label')||e.innerText||e.textContent||e.value||e.placeholder||'').replace(/\\s+/g,' ').trim()
 const open=()=>[...document.querySelectorAll('dialog[open],[role=dialog][aria-modal=true]')].filter(vis).pop()||document
 window.__q=(sel,nth=0)=>{const root=open(),m=sel.match(/^(btn|label|text):(.*)$/s);let out=[]
  if(!m)out=[...document.querySelectorAll(sel)].filter(vis)
  else{const [,k,v]=m
   if(k==='btn'){const all=[...root.querySelectorAll('button,a,[role=button],[role=radio],[role=tab],[role=option],[role=menuitem],[role=switch],[role=checkbox],summary,label')].filter(vis);out=all.filter(e=>name(e)===v);if(!out.length)out=all.filter(e=>name(e).startsWith(v));if(!out.length)out=all.filter(e=>name(e).includes(v))}
   if(k==='label'){const all=[...root.querySelectorAll('input,textarea,select,[contenteditable=true],[role=textbox]')],hit=f=>all.filter(e=>f(e.getAttribute('aria-label')||'')||[...(e.labels||[])].some(l=>f(name(l)))||f(e.placeholder||''));out=hit(s=>s===v);if(!out.length)out=hit(s=>s.startsWith(v))}
   if(k==='text'){const w=document.createTreeWalker(root===document?document.body:root,NodeFilter.SHOW_TEXT);while(w.nextNode()){const e=w.currentNode.parentElement;if(w.currentNode.data.replace(/\\s+/g,' ').includes(v)&&vis(e))out.push(e)}}
  }
  return out[nth]}
 window.__r=(sel,nth=0)=>{const e=__q(sel,nth);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}
 window.__cur=(x,y)=>{const e=document.elementFromPoint(x,y);if(!e)return'arrow';const c=getComputedStyle(e).cursor;if(c==='pointer'||(c==='auto'&&e.closest('a[href],button:not(:disabled),label,select,summary')))return'hand';if(c==='text'||(c==='auto'&&e.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,[contenteditable=true]')))return'text';return'arrow'}
 window.__box=s=>{const d=open();return s==='sheet'?[d,...d.querySelectorAll('*')].reverse().find(e=>e.tagName!=='TEXTAREA'&&e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)):s?__q(s):document.scrollingElement}
 try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{text:'',async writeText(t){this.text=t},async readText(){return this.text}}})}catch{}
})()`
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const io = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), outQ = (x) => 1 - (1 - x) ** 4

/* ------------------------------------------------ one scene. kind: try, clips, second or parts */
async function scene(g, name, kind, base) {
  const q = g.scenes[name] ?? die(`There is no scene "${name}". There are: ${Object.keys(g.scenes).join(', ')}`), { say, dir } = g, set = (k, d) => q[k] ?? g[k] ?? d
  const phone = set('phone', false), [VW, VH] = set('size', phone ? [390, 790] : [1400, 768]), dpr = set('sharp', phone ? 3 : 2), zone = set('zone', Intl.DateTimeFormat().resolvedOptions().timeZone)
  const from = typeof q.from === 'function' ? q.from(say) : q.from ?? 0, warm = q.warm ?? 2, every = kind === 'try' ? num('every', 45) : kind === 'second' ? 4 : 1, small = kind === 'try' || kind === 'second', until = num('until', Infinity)
  // clock is the hour when this scene starts. Given once for the whole film, it is the hour at second 0 of the film.
  const zero = q.clock !== undefined ? moment(q.clock, zone) - from * 1000 : moment(g.clock ?? '2027-03-09 09:41', zone)
  const state = q.after && json(join(dir, 'state', q.after + '.json')); if (q.after && !state) die(`Scene "${name}" goes on after "${q.after}". Run that first: rec.mjs try ${g.dir} ${q.after}`)
  const b = await open({ width: VW, height: VH, dpr, phone, zone, ua: set('ua'), soft: opt.soft || undefined, start: (zero + from * 1000) / 1000 - warm - 0.5, init: `${HELP};${state ? `try{if(!sessionStorage.__rec){sessionStorage.__rec=1;const s=${JSON.stringify(state.storage)};for(const k in s)localStorage.setItem(k,s[k])}}catch{}` : ''};${set('setup', '')}` })
  const s = b.send, errs = []; b.listen('Runtime.exceptionThrown', (e) => errs.push(e.exceptionDetails.exception?.description ?? e.exceptionDetails.text))
  if (state?.cookies?.length) await s('Network.setCookies', { cookies: state.cookies })
  const out = join(own(join(dir, kind)), `.${name}-${process.pid}`); mkdirSync(out, { recursive: true })
  const clip = { from, size: [VW, VH], ...(phone ? { phone } : {}), zero, zone, at: [], cur: [], hear: [], urls: [], marks: {} }, times = []
  let n = 0, last = '', [px, py] = q.at ?? (phone ? [VW * .6, VH * .72] : [VW * .54, VH * .55]), cur = 'arrow', down = 0, seed = 1, want = false, stop = false, seen = 0
  const now = () => from + clip.at.length / FPS, fail = (m) => { throw new Error(`${name} at ${now().toFixed(2)} s: ${m}`) }
  const ev = async (e) => { const r = await s('Runtime.evaluate', { expression: e, returnByValue: true }); if (r.exceptionDetails) fail((r.exceptionDetails.exception?.description ?? r.exceptionDetails.text) + '\n  in ' + e.slice(0, 160)); return r.result.value }
  const dog = setInterval(() => { if (seen === b.at && seen) { console.log(`x ${name} stands still at ${now().toFixed(2)} s`); process.exit(3) } seen = b.at }, 20000)
  const keep = (data) => writeFileSync(join(out, String(++n).padStart(5, '0') + '.jpg'), Buffer.from(data, 'base64'))
  const roll = async () => {
    if (d.off) return b.step(DT, { draw: kind !== 'try' })
    if (now() > until) { stop = true; throw new Error('until') }
    if (clip.at.length % 4 === 0) await where()
    // Where nothing but fades and glides move, the browser may hand back the same picture until something else changes. A speck that nobody can see, changed on every frame while an animation runs, keeps it awake.
    if (!b.soft) await ev(`(()=>{if(!document.documentElement||!document.getAnimations().some(a=>a.playState==='running'))return;let i=window.__speck;if(!i||!i.isConnected){i=window.__speck=document.createElement('i');i.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;pointer-events:none;z-index:2147483647';document.documentElement.append(i)}i.style.background='rgba(0,0,0,${clip.at.length % 2 ? 0.012 : 0.024})'})()`)
    const shoot = clip.at.length % every === 0 || (want && kind === 'try'), data = await b.step(DT, { quality: shoot ? (small ? 60 : num('quality', 88)) : 0, draw: kind !== 'try' }); want = false
    if (data) { const h = createHash('md5').update(data).digest('hex'); if (h !== last || small) { last = h; keep(data); times.push([now(), px, py]) } }
    clip.at.push(n); clip.cur.push([Math.round(px * 10) / 10, Math.round(py * 10) / 10, cur, down])
  }
  const heard = (...x) => { if (!d.off) clip.hear.push([now(), ...x]) }, inside = () => px >= 0 && py >= 0 && px <= VW && py <= VH
  const mouse = (type, more = {}) => { if (!phone) s('Input.dispatchMouseEvent', { type, x: px, y: py, pointerType: 'mouse', ...more }).catch(() => {}) }
  const touch = (type) => s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] }).catch(() => {})
  const look = async () => { cur = phone ? 'touch' : inside() ? await ev(`__cur(${px},${py})`) : 'arrow' }
  const address = set('address'), where = async () => { const [href, title] = JSON.parse(await ev('JSON.stringify([location.href,document.title])')), u = new URL(href), a = typeof address === 'function' ? address(u) : `${address ?? u.host}${u.pathname === '/' ? '' : u.pathname}${u.search}`, e = [a.replace(/^https?:\/\//, ''), title]; if (clip.urls.at(-1)?.[1] !== e[0] || clip.urls.at(-1)?.[2] !== title) clip.urls.push([Math.round(now() * 100) / 100, ...e]) }
  const size = (sel, nth) => ev(`__r(${JSON.stringify(sel)},${nth ?? 0})`), words = async () => '\n  The page says: ' + (await ev('document.body?document.body.innerText.replace(/\\s+/g," ").slice(0,500):""'))
  const d = {
    /** While true the page lives on but nothing is filmed. d.skip does it for a few steps. */
    off: false, get t() { return now() }, ev, say,
    async skip(steps) { d.off = true; try { await (typeof steps === 'number' ? d.wait(steps) : steps()) } finally { d.off = false; await look() } },
    async go(u) { s('Page.navigate', { url: /^https?:/.test(u) ? u : base + u }).catch(() => {}); const was = d.off; d.off = true; await d.wait(0.1); d.off = was },
    async wait(sec) { for (let i = 0, k = Math.round(sec * FPS); i < k; i++) { await roll(); if (!d.off && i % 6 === 5) await where() } },
    async until(t) { const k = Math.round((t - now()) * FPS); if (k < -3) console.log(`  ${name}: ${(-k / FPS).toFixed(2)} s late at ${t.toFixed(2)}`); if (k > 0) await d.wait(k / FPS) },
    async has(sel) { return !!(await size(sel)) },
    /** Films on until something is there. */
    async see(sel, max = 6) { for (let i = 0; i < max * FPS; i += 3) { if (await d.has(sel)) return; await d.wait(3 / FPS) } fail(`${sel} never came` + (await words())) },
    async rect(sel, nth) { return (await size(sel, nth)) ?? fail(`nothing matches ${sel}` + (await words())) },
    /** Moves like a hand: a slight arc, quick in the middle, slowing onto the thing. */
    async move(to, { dur, nth, fx = 0.5, fy = 0.5, dx = 0, dy = 0 } = {}) {
      const aim = async () => { if (Array.isArray(to)) return to; const r = await d.rect(to, nth); return [r.x + r.w * fx + dx, r.y + r.h * fy + dy] }
      let [x, y] = await aim(); if (phone) { await d.still(to, nth); [px, py] = await aim(); await look(); await d.wait(dur ?? 0.35) } else {
        const ax = px, ay = py, far = Math.hypot(x - ax, y - ay), k = Math.max(4, Math.round((dur ?? Math.min(1, 0.3 + far / 1500)) * FPS)), side = (rnd(++seed) - 0.5) * 0.16
        // The place is looked up again on the way: a window that is still sliding in takes its buttons with it.
        for (let i = 1; i <= k; i++) { if (i % 3 === 0 && !Array.isArray(to) && (await d.has(to))) [x, y] = await aim(); const u = io(i / k), w = Math.sin(u * Math.PI) * side; px = ax + (x - ax) * u - w * (y - ay); py = ay + (y - ay) * u + w * (x - ax); if (inside()) mouse('mouseMoved'); if (i % 3 === 0 || i === k) await look(); await roll() }
      }
      if (!Array.isArray(to) && !inside()) console.log(`  ${name} at ${now().toFixed(2)}: ${to} is out of view (${px | 0}, ${py | 0}); scroll first`)
    },
    /** Waits until a thing has stopped moving. */
    async still(sel, nth, max = 2) { let was = ''; for (let i = 0; i < max * FPS; i += 2) { const r = JSON.stringify(await size(sel, nth)); if (r === was) return; was = r; await d.wait(2 / FPS) } },
    async press({ sound = phone ? 'check' : 'click', gain = phone ? 0.5 : 0.8, count = 1 } = {}) {
      want = true; await roll(); down = 1; heard(sound, gain, 0); phone ? touch('touchStart') : mouse('mousePressed', { button: 'left', buttons: 1, clickCount: count }); await d.wait(0.08)
      down = 0; phone ? touch('touchEnd') : mouse('mouseReleased', { button: 'left', clickCount: count }); await d.wait(0.05); await look()
    },
    async click(to, o = {}) { if (to) await d.move(to, o); await d.wait(o.rest ?? 0.12); if (to && !Array.isArray(to)) { await d.still(to, o.nth); const r = await d.rect(to, o.nth); if (px < r.x || py < r.y || px > r.x + r.w || py > r.y + r.h) await d.move(to, { ...o, dur: 0.25 }) } await d.press(o) },
    /** Key by key, unevenly. With a place it is clicked first: d.type('label:Name', 'Nightly backup'). */
    async type(a, b2, o = {}) {
      const [to, text, { cps = 14, gain = 0.4 }] = typeof b2 === 'string' ? [a, b2, o] : [null, a, b2 ?? {}]; if (to) await d.click(to, o)
      for (const c of text) {
        heard(c === ' ' ? 'space' : 'key', gain * (0.8 + rnd(++seed) * 0.4), (rnd(seed + 9) - 0.5) * 0.3)
        const k = c === '\n' ? { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' } : { key: c, text: c, unmodifiedText: c }; s('Input.dispatchKeyEvent', { type: 'keyDown', ...k }).catch(() => {}); s('Input.dispatchKeyEvent', { type: 'keyUp', ...k, text: undefined, unmodifiedText: undefined }).catch(() => {})
        await d.wait(Math.max(2, Math.round((FPS / cps) * (0.55 + rnd(seed + 5) * 0.9) * (c === ' ' ? 1.2 : 1))) / FPS)
      }
    },
    /** One key: 'Enter', 'Escape', 'Tab', 'ArrowDown', 'Backspace', or 'a' with { ctrl, alt, shift, meta }. */
    async key(key, { ctrl, alt, shift, meta } = {}) {
      const vk = { Enter: 13, Escape: 27, Tab: 9, Backspace: 8, Delete: 46, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35 }[key] ?? key.toUpperCase().charCodeAt(0), k = { key, code: key.length === 1 ? 'Key' + key.toUpperCase() : key, windowsVirtualKeyCode: vk, modifiers: (alt ? 1 : 0) | (ctrl ? 2 : 0) | (meta ? 4 : 0) | (shift ? 8 : 0) }
      heard('key', 0.45, 0); s('Input.dispatchKeyEvent', { type: key === 'Enter' ? 'keyDown' : 'rawKeyDown', ...k, ...(key === 'Enter' ? { text: '\r' } : {}), ...(key === 'a' && (ctrl || meta) ? { commands: ['selectAll'] } : {}) }).catch(() => {}); s('Input.dispatchKeyEvent', { type: 'keyUp', ...k }).catch(() => {}); await d.wait(0.08)
    },
    /** Two fingers on the pad, or a thumb on the glass: a push that runs out. on: 'sheet' for the open dialog, or any selector. */
    async scroll(dy, dur = 1.1, on = '') {
      const el = `__box(${JSON.stringify(on)})`, y0 = await ev(`${el}.scrollTop`), k = Math.round(dur * FPS), hand = py; heard('scroll', 0.35, 0); if (phone) down = 1
      for (let i = 1; i <= k; i++) {
        const x = i / k, u = x < 0.12 ? (x / 0.12) ** 2 * 0.16 : 0.16 + 0.84 * outQ((x - 0.12) / 0.88); await ev(`${el}.scrollTo({top:${y0 + dy * u},behavior:'instant'})`)
        if (phone) { if (down && (Math.abs(dy * u) > VH * .3 || x > .4)) down = 0; if (down) py = hand - dy * u } else if (i % 3 === 0) { mouse('mouseMoved'); await look() } await roll()
      } py = hand
    },
    /** The system draws the lists of a <select> and the calendar of a date field, so they are in no picture. This sets the value, as if it had been chosen. */
    async pick(sel, value) { await d.click(sel); await ev(`(()=>{const e=__q(${JSON.stringify(sel)}),v=${JSON.stringify(value)},o=e.options&&[...e.options].find(o=>o.value===v||o.text===v),p=Object.getPrototypeOf(e),set=Object.getOwnPropertyDescriptor(p,'value')?.set;set.call(e,o?o.value:v);for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))})()`); await d.wait(0.1) },
    /** Puts a file into a file field. Never press the field itself: that opens a window of the system. */
    async file(sel, name, text, type = 'text/plain') { await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}),t=new DataTransfer();t.items.add(new File([${JSON.stringify(text)}],${JSON.stringify(name)},{type:${JSON.stringify(type)}}));e.files=t.files;for(const k of['input','change'])e.dispatchEvent(new Event(k,{bubbles:true}))})()`); await d.wait(0.1) },
    hear(n, gain = 0.7, pan = 0) { heard(n, gain, pan) },
    /** Remembers this second, and where something is, for the camera and for rings in the film: CLIPS.name.marks.sent. */
    async mark(k, sel, nth) { clip.marks[k] = { t: Math.round(now() * 1000) / 1000, ...(sel ? await d.rect(sel, nth) : {}) } },
  }
  const began = Date.now(), finish = async () => {
    const icon = await ev(`(document.querySelector('link[rel~=icon]')||{}).href||''`); if (icon.startsWith('data:image')) clip.icon = icon; else if (icon) try { const r = await fetch(icon); if (r.ok) { const f = 'icon' + (extname(new URL(icon).pathname) || '.ico'); writeFileSync(join(out, f), Buffer.from(await r.arrayBuffer())); clip.icon = f } } catch { /* the tab goes without */ }
    if (!stop) writeFileSync(join(own(join(dir, 'state')), name + '.json'), JSON.stringify({ storage: JSON.parse(await ev('(()=>{try{const{...s}=localStorage;return JSON.stringify(s)}catch{return "{}"}})()')), cookies: (await s('Network.getAllCookies')).cookies }))
    clip.made = Date.now(); writeFileSync(join(out, 'clip.json'), JSON.stringify(clip)); const to = join(dir, kind, name); rmSync(to, { recursive: true, force: true }); renameSync(out, to)
    console.log(`${name}: ${from.toFixed(2)} to ${now().toFixed(2)} s, ${clip.at.length} frames, ${n} ${small ? 'small pictures' : 'different'}, ${((Date.now() - began) / 1000).toFixed(0)} s of work${errs.length ? '\n  the page reports: ' + [...new Set(errs)].join(' | ').slice(0, 500) : ''}`)
    if (kind === 'try') await look2(to, name, times, [VW, VH])
  }
  try {
    d.off = true; if (q.open !== undefined || q.app || g.app || g.url) await d.go(q.open ?? '/'); await d.wait(warm); for (let i = 0; i < 60 && (await ev('Date.now()')) < zero + from * 1000 - DT / 2; i++) await b.step(DT, { draw: kind !== 'try' }); await look(); d.off = false; if (!phone) mouse('mouseMoved'); await where()
    try { await q.do(d, say) } catch (e) { if (!stop) throw e } await finish()
  } catch (e) {
    let pic = ''; try { const data = await b.step(DT, { quality: 70 }); if (data) { pic = join(own(join(dir, 'try')), name + '-failed.jpg'); writeFileSync(pic, Buffer.from(data, 'base64')) } } catch { /* no picture then */ }
    rmSync(out, { recursive: true, force: true }); console.log(`x ${e.message}${pic ? '\n  The page at that moment: ' + pic : ''}${errs.length ? '\n  the page reports: ' + [...new Set(errs)].join(' | ').slice(0, 500) : ''}`); process.exitCode = 1
  }
  clearInterval(dog); await b.close()
}
/** The pictures of a try on one sheet, each with its second and the place of the pointer. */
async function look2(dir, name, times, [vw, vh]) {
  const cols = vw > vh ? 4 : 8, f = times.map(([t, x, y], i) => `drawbox=x=${Math.round(x) - 9}:y=${Math.round(y) - 9}:w=18:h=18:color=red@0.8:t=4:enable='eq(n,${i})',drawtext=text='${t.toFixed(1)}':enable='eq(n,${i})':fontsize=${vw > vh ? 40 : 30}:fontcolor=white:box=1:boxcolor=black@0.75:boxborderw=8:x=10:y=10`).join(','), out = join(dirname(dir), name + '.png')
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, '%05d.jpg'), '-vf', `scale=${vw}:${vh},${f},scale=${vw > vh ? 560 : 260}:-2,tile=${cols}x${Math.ceil(times.length / cols)}:padding=6:color=0x777799`, '-frames:v', '1', out]); if (r.status === 0) console.log('  look at ' + out)
}

/* ------------------------------------------------ comparing and joining */
const small = (dir, count, w = 200, h = 110) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', join(dir, '%05d.jpg'), '-vf', `scale=${w}:${h}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], { maxBuffer: 2 ** 31 - 1 }); if (r.status) die('ffmpeg could not read ' + dir); return (n) => r.stdout.subarray((n - 1) * w * h * 3, n * w * h * 3) }
const unlike = (a, b, level = 14) => { let c = 0; for (let i = 0; i < a.length; i += 3) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > level) c++; return c / (a.length / 3) }
function compare(dir, name) {
  const A = join(dir, 'clips', name), B = join(dir, 'second', name), x = json(join(A, 'clip.json')), y = json(join(B, 'clip.json')); if (!x || !y) return console.log(`${name}: film it first`)
  const pa = small(A), pb = small(B), runs = []
  for (let i = 1; i < Math.min(x.at.length, y.at.length); i++) { if (y.at[i] === y.at[i - 1]) continue; const v = unlike(pa(x.at[i]), pb(y.at[i])), t = x.from + i / FPS; if (v > 0.004) { const r = runs.at(-1); if (r && t - r[1] < 0.2) { r[1] = t; r[2] = Math.max(r[2], v) } else runs.push([t, t, v]) } }
  console.log(`${name}: ${x.at.length === y.at.length ? '' : `${x.at.length} frames and ${y.at.length} the second time; `}${runs.length ? 'not the same at\n' + runs.map(([a, b, v]) => `    ${a.toFixed(2)} to ${b.toFixed(2)} s, up to ${(100 * v).toFixed(1)} % of the picture`).join('\n') : 'the same both times'}`)
}
function join2(dir, name) {
  const A = join(dir, 'parts', name), B = join(dir, 'clips', name), a = json(join(A, 'clip.json')), b = json(join(B, 'clip.json')) ?? die(`${name} has not been filmed yet`), pa = small(A), pb = small(B); let k = a.at.length - 1
  while (k > 30 && unlike(pa(a.at[k - 1]), pb(b.at[k]), 30) > 0) k--
  if (b.at.length <= k || JSON.stringify(a.cur.slice(0, k)) !== JSON.stringify(b.cur.slice(0, k))) die('The two passes did not take the same steps. Film the whole scene again.')
  const to = B + '.new'; rmSync(to, { recursive: true, force: true }); mkdirSync(to); const put = new Map(), at = b.at.map((n, i) => { const src = i < k ? join(A, String(a.at[i]).padStart(5, '0') + '.jpg') : join(B, String(n).padStart(5, '0') + '.jpg'); if (!put.has(src)) { put.set(src, put.size + 1); copyFileSync(src, join(to, String(put.size).padStart(5, '0') + '.jpg')) } return put.get(src) })
  for (const f of readdirSync(B)) if (!/^\d+\.jpg$/.test(f)) copyFileSync(join(B, f), join(to, f)); writeFileSync(join(to, 'clip.json'), JSON.stringify({ ...b, at, made: Date.now() })); rmSync(B, { recursive: true }); renameSync(to, B); rmSync(A, { recursive: true }); console.log(`${name}: joined at ${(b.from + k / FPS).toFixed(2)} s`)
}
/** What the film page loads: for every scene its newest pictures, tried or real. Saved sign-ins never go in. */
function gather(dir, tell) {
  const all = {}; for (const kind of ['try', 'clips']) if (existsSync(join(dir, kind))) for (const n of readdirSync(join(dir, kind))) { const c = !n.startsWith('.') && json(join(dir, kind, n, 'clip.json')); if (c && !(all[n]?.made > c.made)) all[n] = { ...c, dir: `${kind}/${n}/` } }
  const rows = Object.entries(all).sort((a, b) => a[1].from - b[1].from); writeFileSync(join(dir, 'clips.js'), 'window.CLIPS = ' + JSON.stringify(Object.fromEntries(rows)) + '\n')
  if (tell) for (const [n, c] of rows) console.log(`${n.padEnd(12)} ${c.from.toFixed(2)} to ${(c.from + c.at.length / FPS).toFixed(2)} s   ${c.dir.startsWith('try') ? 'tried only' : 'filmed'}${Object.keys(c.marks).length ? '   marks: ' + Object.entries(c.marks).map(([k, m]) => `${k} ${m.t.toFixed(2)}`).join(', ') : ''}`)
  return rows
}

/* ------------------------------------------------ the command line */
async function run(kind) {
  const g = await plan(rest[0]), all = Object.keys(g.scenes), names = rest.length > 1 ? rest.slice(1) : all; for (const n of names) if (!g.scenes[n]) die(`There is no scene "${n}". There are: ${all.join(', ')}`)
  const srv = g.app ? await serve(join(g.dir, g.app)) : null, base = srv?.url ?? (g.url ?? '').replace(/\/$/, ''), n = num('at-once', Math.max(1, Math.min(3, cpus().length - 1))), wait = [...names], busy = new Map(), done = new Set(); let bad = 0
  if (!srv && base) await fetch(base).catch(() => die(`Nothing answers at ${base}. Start the app first.`))
  const flags = ['every', 'quality', 'until', 'soft'].flatMap((k) => (opt[k] === undefined ? [] : opt[k] === true ? ['--' + k] : ['--' + k, opt[k]]))
  process.on('SIGINT', () => { for (const c of busy.values()) c.kill('SIGTERM'); process.exit(130) })
  await new Promise((ok) => {
    const next = () => {
      // A scene that goes on after another waits for it only if that one has never been through.
      while (busy.size < n) { const i = wait.findIndex((s) => { const a = g.scenes[s].after; return !a || (kind === 'try' ? !wait.includes(a) && !busy.has(a) : existsSync(join(g.dir, 'state', a + '.json')) || (!wait.includes(a) && !busy.has(a))) }); if (i < 0) break; const [s] = wait.splice(i, 1), c = spawn(process.execPath, [fileURLToPath(import.meta.url), 'scene', g.dir, s, '--kind', kind, '--base', base || '-', ...flags], { stdio: 'inherit' }); busy.set(s, c); c.on('close', (code) => { busy.delete(s); done.add(s); if (code) bad++; next() }) }
      if (!busy.size) { if (wait.length) { console.log('x these scenes wait for each other: ' + wait.join(', ')); bad++ } ok() }
    }; next()
  })
  srv?.close(); return { g, names, bad }
}
const commands = {
  doctor() {
    let good = true; const say = (ok, what, how) => { console.log(`  ${ok ? 'yes' : 'NO '}  ${what}${ok ? '' : '   → ' + how}`); good &&= ok }
    say(+process.versions.node.split('.')[0] >= 22, 'Node ' + process.versions.node, 'install Node 22 or newer'); say(!!shell(), 'the headless shell of Chromium', 'npx playwright install chromium-headless-shell'); say(spawnSync('ffmpeg', ['-version']).status === 0, 'ffmpeg', 'brew install ffmpeg, apt install ffmpeg or winget install ffmpeg')
    if (process.platform === 'darwin') console.log('  On a Mac the animations are stepped from inside the page. Smooth scrolling by the page itself and video do not follow the clock.'); process.exit(good ? 0 : 1)
  },
  async scene() { const g = await plan(rest[0]); await scene(g, rest[1], opt.kind, opt.base === '-' ? '' : opt.base) },
  async try() { const { g, bad } = await run('try'); gather(g.dir); process.exitCode = bad ? 1 : 0 },
  async film() { const { g, bad } = await run('clips'); gather(g.dir, true); process.exitCode = bad ? 1 : 0 },
  async again() { const { g, names, bad } = await run('second'); for (const n of names) compare(g.dir, n); process.exitCode = bad ? 1 : 0 },
  async start() { if (rest.length !== 2 || !opt.until) die('rec.mjs start <film> <scene> --until <second of the film>'); const { g, names, bad } = await run('parts'); if (bad) process.exit(1); join2(g.dir, names[0]); gather(g.dir) },
  async list() { gather((await plan(rest[0])).dir, true) },
}
if (!commands[cmd]) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 10).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0) }
await commands[cmd]()
