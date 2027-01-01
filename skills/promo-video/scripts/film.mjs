#!/usr/bin/env node
// The film tool. Needs Node 20 or newer, Playwright with Chromium, ffmpeg, and for sound Python with numpy, scipy and soundfile.
//   film.mjs doctor                                is everything here that is needed?
//   film.mjs new <folder> [--from <example>] [--size 1080x1920]    start a film; `new` alone lists the examples
//   film.mjs sheet <folder> [out.png] [--every 0.5] [--from 0] [--to 8] [--at 1,2.5,4] [--cols 8]     frames side by side: look at it often
//   film.mjs still <folder> <second> [out.png]     one frame, full size
//   film.mjs video <folder> [--fps 60] [--from 0] [--to 8] [--workers 4]     silent.mp4; with --patch only these seconds are drawn again, inside it
//   film.mjs sound <folder>                        what the film asks for with hear(), the bed and the voice in sound.json: film.wav
//   film.mjs join <folder>                         silent.mp4 and film.wav: film.mp4
//   film.mjs make <folder>                         sound, video, join and check
//   film.mjs check <folder or film.mp4>            length, loudness, peaks, frozen, black and silent stretches
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, writeFileSync, rmSync, readFileSync, cpSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { cpus, tmpdir } from 'node:os'
import { join, resolve, dirname, basename } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url)), SKILL = join(HERE, '..'), KIT = join(SKILL, 'kit')
const [cmd, ...argv] = process.argv.slice(2), opt = {}, rest = []
for (let i = 0; i < argv.length; i++) argv[i].startsWith('--') ? (opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true) : rest.push(argv[i])
const die = (m) => { console.error(m); process.exit(1) }, num = (k, d) => (opt[k] === undefined ? d : Number(opt[k]))
const page = (f) => { if (!f) die('Name the folder of the film.'); const p = f.endsWith('.html') ? f : join(f, 'film.html'); if (!existsSync(p)) die(`There is no ${p}`); return p }
const py = () => ['python3', 'python'].find((x) => spawnSync(x, ['-V']).status === 0), studio = join(HERE, 'sound', 'studio.py')

async function browser() {
  let pw; for (const at of [process.cwd() + '/x.js', import.meta.url, '/x.js']) { try { pw = createRequire(at)('playwright'); break } catch { /* next */ } }
  if (!pw) die('Playwright is missing. Run: npm install playwright && npx playwright install chromium')
  const o = { args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] }
  try { return await pw.chromium.launch(o) } catch (e) { const own = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p)); if (own) return pw.chromium.launch({ ...o, executablePath: own }); die('Playwright has no browser. Run: npx playwright install chromium\n' + e.message.split('\n')[0]) }
}
/** Opens the film, waits until it is ready, and gives a function that draws one moment. */
async function open(file) {
  const b = await browser(), p = await b.newPage({ viewport: { width: 1080, height: 1080 } }), bad = []
  p.on('pageerror', (e) => bad.push(String(e))); p.on('requestfailed', (r) => bad.push('missing: ' + r.url()))
  const stop = async (when = '') => { await b.close(); throw new Error(when + bad.join('\n')) }
  await p.goto(pathToFileURL(resolve(file)).href + '#still'); if (bad.length) await stop()
  const size = await p.evaluate(async () => { await document.fonts.ready; await window.film?.ready?.(); await Promise.all([...document.images].filter((i) => i.getAttribute('src')).map((i) => i.decode().catch(() => { throw new Error('picture: ' + i.src) }))); await film.seek(0); await document.fonts.ready; return { width: F.W, height: F.H } }); if (bad.length) await stop()
  await p.setViewportSize(size); const cdp = await p.context().newCDPSession(p)
  const shot = async (t, quality = 97, format = 'jpeg') => { await p.evaluate((t) => film.seek(t), t); if (bad.length) await stop(`at ${t}: `); return Buffer.from((await cdp.send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality } : {}), optimizeForSpeed: true })).data, 'base64') }
  return { b, p, shot, size, length: await p.evaluate(() => film.length) }
}
const ffmpeg = (args, feed) => new Promise((ok, no) => { const f = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); f.on('error', () => no(new Error('ffmpeg is missing'))); f.on('close', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok())); Promise.resolve(feed?.(f.stdin)).then(() => f.stdin.end(), no) })
const put = (s, d) => new Promise((ok) => (s.write(d) ? ok() : s.once('drain', ok)))

async function doctor() {
  let good = true; const say = (ok, what, how) => { console.log(`  ${ok ? 'yes' : 'NO '}  ${what}${ok ? '' : '   → ' + how}`); good &&= ok }
  say(+process.versions.node.split('.')[0] >= 20, 'Node ' + process.versions.node, 'install Node 20 or newer')
  const b = await browser(); say(true, 'Chromium ' + b.version()); await b.close()
  say(spawnSync('ffmpeg', ['-version']).status === 0, 'ffmpeg', 'brew install ffmpeg, apt install ffmpeg or winget install ffmpeg')
  const p = py(); say(!!p, 'Python', 'install Python 3.9 or newer (only for sound)'); if (p) say(spawnSync(p, ['-c', 'import numpy, scipy, soundfile']).status === 0, 'numpy, scipy, soundfile', 'pip install numpy scipy soundfile (only for sound)')
  process.exit(good ? 0 : 1)
}

function fresh() {
  const ex = join(SKILL, 'examples'), names = existsSync(ex) ? readdirSync(ex).filter((d) => existsSync(join(ex, d, 'film.html'))) : [], to = rest[0]
  if (!to) return console.log(`film.mjs new <folder> [--from <example>] [--size 1080x1920]\nExamples: ${names.join(', ') || 'none'}`)
  if (existsSync(join(to, 'film.html'))) die(`${to} already holds a film. Nothing was changed.`)
  if (opt.from && !names.includes(opt.from)) die(`There is no example "${opt.from}". There are: ${names.join(', ')}`)
  mkdirSync(to, { recursive: true })
  if (opt.from) cpSync(join(ex, opt.from), to, { recursive: true }); else writeFileSync(join(to, 'film.html'), blank(opt.size === true ? undefined : opt.size))
  cpSync(KIT, join(to, 'kit'), { recursive: true }); const f = join(to, 'film.html'); writeFileSync(f, readFileSync(f, 'utf8').replaceAll('../../kit/', 'kit/')); if (!existsSync(join(to, 'sound.json'))) writeFileSync(join(to, 'sound.json'), '{\n  "bed": { "name": "marimba", "start": 0, "drop": 2.5, "end": 4.5 }\n}\n')
  console.log(`${f} is ready. Open it in a browser to watch it while you work.${opt.from ? ' Its name, words and prices belong to an invented company.' : ''}`)
}
function blank(size = '1080x1920') {
  let d = resolve('.'), b; while (!(b = existsSync(join(d, 'brand.json')) && JSON.parse(readFileSync(join(d, 'brand.json'), 'utf8'))) && dirname(d) !== d) d = dirname(d); b ||= {}; const c = b.colours || {}
  return `<!doctype html><html lang="en" data-size="${size}"><meta charset="utf-8"><title>${b.name || 'Film'}</title>
<link rel="stylesheet" href="kit/base.css"><script src="kit/film.js"></script><script src="kit/moves.js"></script><script src="kit/player.js"></script>
<style>
.stage { background: ${c.ground || '#ffffff'}; color: ${c.ink || '#111318'} }
</style><body><div class="stage" id="S"></div><script>
const S = document.getElementById('S'), { p, k, put, el, css, clamp, mix, hear, W, H } = F
const b = M.beat(120)                     // b(bar, sixteenth) is a second: 120 beats a minute
const MAIN = '${c.main || '#2457ff'}', INK = '${c.ink || '#111318'}'

// 1. everything that is ever seen, made once
const ball = M.disc(S, MAIN), name = M.word(S, '${b.name || 'Name'}', W * .2, { colour: INK })

// 2. what is heard, tied to the same moments
hear(b(0, 6), 'land', .9); hear(b(0, 12), 'land', .7); hear(b(1, 4) - .34, 'suck', .5); hear(b(1, 4), 'bloom', .8)

// 3. every frame, from t alone
const seek = t => {
  const o = M.hop(t, [{ t: -.2, x: W / 2, y: -H * .2 }, { t: b(0, 6), x: W / 2, y: H * .6, h: 0 }, { t: b(0, 12), x: W / 2, y: H * .5, h: H * .18 }], 60)
  M.dot(ball, o, mix(60, Math.hypot(W, H), E.io(clamp((t - b(1, 4)) / .5))))
  put(name, { o: t > b(1, 6) ? 1 : 0 }); css(name, { color: '#fff' }); M.fall(name, t, i => b(1, 8) + i * .06)
}
window.film = { length: 6.5, ready: async () => { await document.fonts.load('600 40px Inter'); M.measure(name) }, seek }
</script></body></html>
`
}

async function sheet(f, out) {
  const file = page(f), first = await open(file), times = opt.at ? String(opt.at).split(',').map(Number) : []
  if (!times.length) { const every = num('every', .5); for (let t = num('from', 0); t < num('to', first.length); t += every) times.push(Math.round(t * 1000) / 1000) }
  const pages = [first, ...(await Promise.all(times.length > 6 ? [open(file), open(file)] : []))], got = []
  await Promise.all(pages.map(async (q, k) => { for (let i = k; i < times.length; i += pages.length) got[i] = await q.shot(times[i], 90) })); await Promise.all(pages.map((q) => q.b.close()))
  const wide = first.size.width > first.size.height, cols = num('cols', Math.min(times.length, wide ? 5 : 8)), dir = mkdtempSync(join(tmpdir(), 'sheet-')); got.forEach((g, i) => writeFileSync(join(dir, String(i).padStart(4, '0') + '.jpg'), g))
  const label = times.map((t, i) => `drawtext=text='${t}':enable='eq(n,${i})':fontsize=${Math.round(first.size.width * (wide ? .035 : .06))}:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=8:x=12:y=12`).join(',')
  out ||= join(dirname(file), 'sheet.png'); await ffmpeg(['-i', join(dir, '%04d.jpg'), '-vf', `${label},scale=${num('wide', wide ? 400 : 260)}:-2,tile=${cols}x${Math.ceil(times.length / cols)}:padding=6:color=0x777799`, '-frames:v', '1', out]); rmSync(dir, { recursive: true }); console.log(out)
}
async function video(f) {
  if (opt.patch && !existsSync(join(dirname(page(f)), 'silent.mp4'))) die('There is no silent.mp4 yet to draw into again. Run video without --patch once.')
  const file = page(f), fps = num('fps', 60), n = num('workers', Math.min(4, cpus().length)), started = Date.now(), pages = await Promise.all(Array.from({ length: n }, () => open(file)))
  const length = pages[0].length, a = Math.round(num('from', 0) * fps), z = Math.round(num('to', length) * fps), dir = mkdtempSync(join(tmpdir(), 'film-')), size = 60, out = join(dirname(file), 'silent.mp4')
  // Short pieces handed out in turn, because some scenes are slower to draw than others.
  const pieces = Array.from({ length: Math.ceil((z - a) / size) }, (_, i) => [a + i * size, Math.min(z, a + (i + 1) * size), join(dir, `${String(i).padStart(4, '0')}.mkv`)]), todo = [...pieces]
  await Promise.all(pages.map(async (q) => { for (let job; (job = todo.shift()); ) await ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-pix_fmt', 'yuv420p', job[2]], async (s) => { for (let i = job[0]; i < job[1]; i++) await put(s, await q.shot(i / fps)) }); await q.b.close() }))
  writeFileSync(join(dir, 'list.txt'), pieces.map((x) => `file '${x[2].replaceAll('\\', '/')}'`).join('\n'))
  const part = opt.patch ? join(dir, 'part.mp4') : out; await ffmpeg(['-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-c', 'copy', part])
  if (opt.patch) {
    const whole = join(dir, 'whole.mp4'), cut = [a > 0 && `[0:v]trim=end_frame=${a},setpts=PTS-STARTPTS`, '[1:v]setpts=PTS-STARTPTS', z < Math.round(length * fps) && `[0:v]trim=start_frame=${z},setpts=PTS-STARTPTS`].filter(Boolean)
    await ffmpeg(['-i', out, '-i', part, '-filter_complex', cut.map((c, i) => `${c}[p${i}];`).join('') + cut.map((_, i) => `[p${i}]`).join('') + `concat=n=${cut.length}:v=1:a=0[v]`, '-map', '[v]', '-r', String(fps), '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-pix_fmt', 'yuv420p', whole]); cpSync(whole, out)
  }
  rmSync(dir, { recursive: true }); console.log(`${out}: ${z - a} frames${opt.patch ? ` drawn again from ${a / fps} to ${z / fps} s` : ''} in ${Math.round((Date.now() - started) / 1000)} s`)
}
async function sound(f) {
  const file = page(f), dir = dirname(file), { b, p } = await open(file), own = existsSync(join(dir, 'sound.json')) ? JSON.parse(readFileSync(join(dir, 'sound.json'), 'utf8')) : {}
  const got = await p.evaluate(() => ({ length: film.length, heard: [...F.heard].sort((a, b) => a[0] - b[0]) })); await b.close(); writeFileSync(join(dir, 'cues.json'), JSON.stringify({ ...own, length: got.length, heard: [...got.heard, ...(own.heard ?? [])] }, null, 1))
  const r = spawnSync(py() ?? die('Python is missing'), [studio, 'mix', join(dir, 'cues.json'), join(dir, 'film.wav')], { stdio: 'inherit' }); if (r.status) process.exit(r.status)
}
async function joined(f) { const d = dirname(page(f)), out = join(d, 'film.mp4'); await ffmpeg(['-i', join(d, 'silent.mp4'), '-i', join(d, 'film.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(num('crf', 18)), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', out]); console.log(`${out}: ${(statSync(out).size / 1e6).toFixed(1)} MB`) }
function check(f) {
  const file = statSync(f).isDirectory() ? join(f, 'film.mp4') : f, run = (c, a) => spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1e8 }), info = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]).stdout), bad = [], ask = [], L = +info.format.duration, v = info.streams.find((s) => s.codec_type === 'video'), a = info.streams.find((s) => s.codec_type === 'audio')
  const log = run('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'scale=270:-2,freezedetect=n=0.0004:d=2,blackdetect=d=0.4:pix_th=0.04', ...(a ? ['-af', 'ebur128=peak=true,silencedetect=n=-55dB:d=1.4'] : []), '-f', 'null', '-']).stderr
  if (a) { const tail = log.slice(log.lastIndexOf('Summary:')), loud = +tail.match(/I:\s+(-?[\d.]+)/)[1], peak = +tail.match(/Peak:\s+(-?[\d.]+)/)[1]; console.log(`${v.width}×${v.height}, ${L.toFixed(2)} s, ${(info.format.size / 1e6).toFixed(1)} MB, ${loud} LUFS, peak ${peak} dB`); if (Math.abs(loud + 14) > 1) bad.push(`${loud} LUFS, wants -14`); if (peak > -1) bad.push(`peaks at ${peak} dB, wants under -1`); if (Math.abs(v.duration - a.duration) > .1) bad.push('picture and sound are not the same length'); for (const [, s] of log.matchAll(/silence_start: ([\d.]+)/g)) if (+s < L - 2) ask.push(`silent at ${(+s).toFixed(1)} s`) } else { console.log(`${v.width}×${v.height}, ${L.toFixed(2)} s`); ask.push('it has no sound') }
  const freeze = [...log.matchAll(/freeze_start: ([\d.]+)[\s\S]*?freeze_duration: ([\d.]+)/g)]; for (const [, s, d] of freeze) if (+d > 2.5 && +s + +d < L - .2) ask.push(`nothing moves from ${(+s).toFixed(1)} for ${(+d).toFixed(1)} s`); for (const [, s, d] of log.matchAll(/black_start:([\d.]+).*?black_duration:([\d.]+)/g)) ask.push(`black at ${s} for ${d} s`)
  console.log([...bad.map((x) => ' x ' + x), ...ask.map((x) => ' ? ' + x)].join('\n') || ' nothing measured is wrong. Now look at a sheet of every quarter second.'); process.exitCode = bad.length ? 1 : 0
}
const run = { doctor, new: fresh, sheet: () => sheet(rest[0], rest[1]), still: async () => { const q = await open(page(rest[0])), out = rest[2] || join(dirname(page(rest[0])), 'still.png'); writeFileSync(out, await q.shot(+rest[1], 0, 'png')); await q.b.close(); console.log(out) }, video: () => video(rest[0]), sound: () => sound(rest[0]), join: () => joined(rest[0]), make: async () => { await sound(rest[0]); await video(rest[0]); await joined(rest[0]); check(dirname(page(rest[0]))) }, check: () => check(rest[0]) }[cmd]
if (!run) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0) }
Promise.resolve(run()).catch((e) => die(e.message))
