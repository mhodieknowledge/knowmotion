#!/usr/bin/env node
// Pictures of the real product, state by state, several times sharper than a phone shows them, with the place of everything that will be pointed at.
//   shots.mjs plan.json <film folder>/shots
// Needs Node 20 and Playwright with Chromium. plan.json:
// { "url": "http://localhost:3000", "width": 390, "height": 844, "scale": 3, "dark": false,
//   "state": "login.json",            a signed-in session saved by Playwright (never put it in the repo), may be left out
//   "hide": [".cookie-bar"],          taken out of every picture
//   "shots": [
//     { "name": "empty", "of": "#inbox", "boxes": { "send": "#send", "total": ".total" } },
//     { "name": "sent", "do": [["fill", "#to", "Sample person"], ["click", "#send"], ["wait", ".done"]], "of": "#inbox", "boxes": { "tick": ".done" } } ] }
// The steps go on from where the last shot left the page. Steps: goto <url>, click, hover, press <key>, fill <where> <text>, wait <where or milliseconds>, scroll <where>.
// "of" is an element; without it the picture is the screen as it stands, or the whole page with "full": true. "pad": 20 leaves room round an element. A box may also be a list, [x, y, w, h].
// Writes shots/<name>.webp and shots/shots.js (window.SHOTS), which kit/screens.js reads.
import { writeFileSync, mkdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'

const [planFile, out] = process.argv.slice(2), die = (m) => { console.error(m); process.exit(1) }
if (!planFile || !out) die('shots.mjs plan.json <film folder>/shots')
let pw; for (const at of [process.cwd() + '/x.js', import.meta.url, '/x.js']) { try { pw = createRequire(at)('playwright'); break } catch { /* next */ } }
if (!pw) die('Playwright is missing. Run: npm install playwright && npx playwright install chromium')
const plan = JSON.parse(readFileSync(planFile, 'utf8')), here = dirname(resolve(planFile)), args = ['--allow-file-access-from-files', '--force-color-profile=srgb']
const link = (u) => (/^[a-z]+:\/\//.test(u) ? u : pathToFileURL(resolve(here, u)).href)
let b; try { b = await pw.chromium.launch({ args }) } catch (e) { const own = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p)); if (!own) throw e; b = await pw.chromium.launch({ args, executablePath: own }) }
const scale = plan.scale ?? 3, ctx = await b.newContext({ viewport: { width: plan.width ?? 390, height: plan.height ?? 844 }, deviceScaleFactor: scale, colorScheme: plan.dark ? 'dark' : 'light', locale: plan.locale, timezoneId: plan.timezone, reducedMotion: plan.motion ? 'no-preference' : 'reduce', ...(plan.state ? { storageState: resolve(here, plan.state) } : {}) })
const p = await ctx.newPage(), turn = await ctx.newPage(), made = {}
await turn.setContent('<canvas></canvas>')
const clean = () => p.addStyleTag({ content: `${(plan.hide ?? []).map((s) => `${s}{visibility:hidden!important}`).join('')}*{caret-color:transparent!important}` }).catch(() => {})
const rest = async () => { await p.evaluate(() => document.fonts.ready); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await clean(); await p.waitForTimeout(250) }
const steps = {
  goto: async (u) => { await p.goto(link(u)); await rest() }, click: (s) => p.click(s), hover: (s) => p.hover(s), press: (k) => p.keyboard.press(k), fill: (s, t) => p.fill(s, t),
  wait: (w) => (typeof w === 'number' ? p.waitForTimeout(w) : p.waitForSelector(w)), scroll: (s) => p.locator(s).first().scrollIntoViewIfNeeded(),
}
await steps.goto(plan.url); mkdirSync(out, { recursive: true })
for (const s of plan.shots) {
  for (const [what, ...a] of s.do ?? []) { if (!steps[what]) die(`"${what}" is not a step. Steps: ${Object.keys(steps).join(', ')}`); await steps[what](...a).catch((e) => die(`${s.name}: ${what} ${a.join(' ')}: ${e.message.split('\n')[0]}`)) }
  await rest()
  // everything is measured and cut from the whole page, so that nothing that floats over it gets in the way
  const pad = s.pad ?? 0, page = await p.evaluate(() => ({ x: 0, y: 0, w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight, sx: scrollX, sy: scrollY, vh: innerHeight }))
  const place = async (q) => { if (Array.isArray(q)) return q; const e = p.locator(q).first(); const r = await e.evaluate((n) => { const c = n.getBoundingClientRect(); return [c.x + scrollX, c.y + scrollY, c.width, c.height] }).catch(() => null); if (!r || !r[2]) die(`${s.name}: nothing to be seen at ${q}`); return r }
  let clip = s.of ? await place(s.of) : s.full ? [0, 0, page.w, page.h] : [0, page.sy, page.w, page.vh]
  if (s.of && pad) { const x = Math.max(0, clip[0] - pad), y = Math.max(0, clip[1] - pad); clip = [x, y, Math.min(page.w, clip[0] + clip[2] + pad) - x, clip[1] + clip[3] + pad - y] }
  const [x, y, w, h] = clip, boxes = {}
  for (const [k, q] of Object.entries(s.boxes ?? {})) { const r = await place(q); boxes[k] = [r[0] - x, r[1] - y, r[2], r[3]].map((v) => Math.round(v * 10) / 10) }
  const png = await p.screenshot({ clip: { x, y, width: w, height: h }, fullPage: true, animations: 'disabled' })
  const webp = await turn.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.querySelector('canvas'); const k = Math.min(1, 16000 / Math.max(i.width, i.height)); c.width = i.width * k; c.height = i.height * k; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.92).split(',')[1] }, png.toString('base64'))
  const file = join(out, s.name + '.webp'); writeFileSync(file, Buffer.from(webp, 'base64'))
  made[s.name] = { src: `shots/${s.name}.webp`, w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10, scale, boxes }
  const at = Math.round(Math.min(scale, 16000 / Math.max(w, h)) * 10) / 10
  console.log(`  ${s.name}  ${Math.round(w)}×${Math.round(h)} at ${at}×${at < scale ? ' (a picture can be 16,000 px long at most; take a part with "of" for a close-up)' : ''}, ${Math.round(statSync(file).size / 1024)} KB, ${Object.keys(boxes).length} boxes`)
}
writeFileSync(join(out, 'shots.js'), 'window.SHOTS = ' + JSON.stringify(made, null, 1) + '\n'); await b.close()
console.log(`${Object.keys(made).length} shots. Look at each one: real names, numbers and addresses of customers must not be in them.`)
