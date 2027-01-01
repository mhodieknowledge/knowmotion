/**
 * A laptop on a desk, with a screen that plays what rec.mjs filmed. One unit is one point of its 1440 by 900 screen.
 * Under: laptop, wallpaper, browser window. Then a canvas with the filmed page, drawn at the size it is seen. Over: menu bar,
 * pointer, notices, other windows. A camera (zoom, middle) moves all three alike, so any frame can be drawn alone.
 */
const MAC = (window.MAC = {})
;(() => {
const { clamp, mix, css } = F, { PI } = Math
const TOP = 126, WIDE = 1400, HIGH = 768 // where the page lies on the laptop's screen
const LEFT = (1440 - WIDE) / 2
const LIGHTS = (MAC.lights = '<div class="b-lights"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div>')
/** An icon as an outline: MAC.line(MAC.icons.mail, 24, 1.8, '#fff'). */
const line = (MAC.line = (d, s = 17, w = 1.7, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex:none">${d}</svg>`)
const G = (MAC.icons = {
  back: '<path d="M15 5l-7 7 7 7"/>', fwd: '<path d="M9 5l7 7-7 7"/>', re: '<path d="M20 11a8 8 0 1 0-2.300 6.300"/><path d="M20.500 5v6h-6"/>', lock: '<rect x="5.500" y="11" width="13" height="9" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
  dots: '<circle cx="12" cy="5" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="12" cy="19" r=".8"/>', find: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', wifi: '<path d="M3 9.500a13 13 0 0 1 18 0M6.200 13a8.500 8.500 0 0 1 11.600 0M9.400 16.400a4 4 0 0 1 5.200 0"/><circle cx="12" cy="19.300" r=".7"/>',
  mail: '<rect x="2.500" y="5" width="19" height="14" rx="2.500"/><path d="M3.500 7l8.500 6 8.500-6"/>', chat: '<path d="M4 5.500h16A1.500 1.500 0 0 1 21.500 7v9a1.500 1.500 0 0 1-1.500 1.500h-8L7 21v-3.500H4A1.500 1.500 0 0 1 2.500 16V7A1.500 1.500 0 0 1 4 5.500z"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9S15 18 12 21c-3-3-3.500-6-3.500-9S9 6 12 3z"/>', table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.500h18M3 14.700h18M9.500 4v16"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', note: '<path d="M6 3.500h12a1.500 1.500 0 0 1 1.500 1.500v14a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 19V5A1.500 1.500 0 0 1 6 3.500z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>', bin: '<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13"/>', code: '<path d="M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 5l-3 14"/>', term: '<path d="M5 7l5 5-5 5M12.500 17H19"/>', music: '<path d="M9 18V5.500l10-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', file: '<path d="M7 3h7l5 5v12a1.500 1.500 0 0 1-1.500 1.500h-10.500A1.500 1.500 0 0 1 5.500 20V4.500A1.500 1.500 0 0 1 7 3z"/><path d="M14 3v5h5"/>', down: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10z"/><path d="M10 19.800a2.200 2.200 0 0 0 4 0"/>', check: '<path d="M4.500 12.500l5 5L19.500 7"/>', tag: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.200"/>',
})
const ARROW_ = '<svg width="22" height="30" viewBox="0 0 14.600 20" style="display:block;overflow:visible;filter:drop-shadow(0 2px 2.500px #0005)"><path d="M1 1v15.200l3.700-3.500 2.400 5.700 2.700-1.100-2.400-5.600h5.200z" fill="#0b0b0f" stroke="#fff" stroke-width="1.350" stroke-linejoin="round"/></svg>'
const HAND_ = '<svg width="27" height="31" viewBox="0 0 30 34" style="display:block;overflow:visible;filter:drop-shadow(0 2px 2.500px #0005)"><path d="M10.200 17.500V5.200a2.300 2.300 0 0 1 4.600 0v8.200-1.100a2.200 2.200 0 0 1 4.400 0v1.600-.6a2.100 2.100 0 0 1 4.200 0v1.700-.3a2 2 0 0 1 4 0v7.400c0 5.400-3 9.400-8.600 9.400-4.600 0-6.800-1.800-8.800-5.200l-4.600-7.400c-1.500-2.500 1.500-4.600 3.400-2.700z" fill="#fff" stroke="#0b0b0f" stroke-width="1.800" stroke-linejoin="round"/><path d="M14.800 13.400v5M19.200 13.900v4.600M23.400 14.800v3.800" stroke="#0b0b0f" stroke-width="1.500" stroke-linecap="round"/></svg>'
const BEAM_ = '<svg width="14" height="24" viewBox="0 0 14 24" style="display:block;overflow:visible"><path d="M3 2c2.500 0 4 1 4 3v14c0 2-1.500 3-4 3M11 2c-2.500 0-4 1-4 3v14c0 2 1.500 3 4 3" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><path d="M3 2c2.500 0 4 1 4 3v14c0 2-1.500 3-4 3M11 2c-2.500 0-4 1-4 3v14c0 2 1.500 3 4 3" fill="none" stroke="#0b0b0f" stroke-width="1.700" stroke-linecap="round"/></svg>'
/* What lies in the dock, and which icon a kind of window comes from. A window may be called 'editor-2': the word before the dash counts. */
const DOCK = [['folder', '#5db4ff,#2a7bff'], ['globe', '#7fe3d2,#1aa79a'], ['mail', '#7db9ff,#3a6bff'], ['chat', '#8be0b0,#1f9d6b'], ['table', '#8be08a,#2ba84a'], ['cal', '#ff9a8a,#ef5b53'], ['note', '#ffe08a,#f5b52e'], ['code', '#8e9bff,#4a50d8'], ['term', '#50545f,#1d1f27'], ['gear', '#c3c8d4,#8d93a4'], ['bin', '#eef0f5,#cfd3de']]
const KIND = { browser: ['globe', 'Browser'], editor: ['code', 'Editor'], terminal: ['term', 'Terminal'], assistant: ['chat', 'Assistant'], mail: ['mail', 'Mail'], table: ['table', 'Tables'], notes: ['note', 'Notes'], files: ['folder', 'Files'], calendar: ['cal', 'Calendar'] }
const kind = (n) => KIND[n.split('-')[0]] ?? ['folder', n[0].toUpperCase() + n.slice(1)]
const iconX = (n) => 720 + (DOCK.findIndex(([d]) => d === kind(n)[0]) - (DOCK.length - 1) / 2) * 64
const slow = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2)

/** Plays the pictures of a clip: pic(clip, second) is a promise of the picture of that moment. */
const reel = () => {
  const kept = {}, order = [], fetch = (src) => (kept[src] ??= (() => { order.push(src); if (order.length > 14) { const o = order.shift(); kept[o]?.then((b) => b.close?.(), () => {}); delete kept[o] } const i = new Image(); i.src = src; return i.decode().then(() => createImageBitmap(i), () => { throw new Error('This picture is missing: ' + src) }) })())
  const name = (c, n) => `${c.dir}${String(n).padStart(5, '0')}.jpg`
  return async (c, t) => { const i = clamp(Math.floor((t - c.from) * 60 + 1e-6), 0, c.at.length - 1), b = await fetch(name(c, c.at[i])), nx = c.at[Math.min(c.at.length - 1, i + 1)]; if (nx !== c.at[i]) fetch(name(c, nx)).catch(() => {}); return b }
}
/** The clips of one kind in order of time. at: { name: second } puts a clip at another second of the film than it was made for. */
const clipsOf = (clips, at, phone) => Object.entries(clips).filter(([, c]) => !!c.phone === phone).map(([name, c]) => {
  const d = at[name] === undefined ? 0 : at[name] - c.from, move = (rows) => rows.map(([t, ...r]) => [t + d, ...r])
  return { name, ...c, from: c.from + d, to: c.from + d + c.at.length / 60, zero: c.zero, hear: move(c.hear), urls: move(c.urls), marks: Object.fromEntries(Object.entries(c.marks).map(([k, m]) => [k, { ...m, t: m.t + d }])) }
}).sort((a, b) => a.from - b.from)

/**
 * The laptop. Everything is optional but the clips (window.CLIPS, from clips.js).
 *   up      which window is in front, and when: [['browser', 2, 14], ['editor', 14, 22], ['browser', 22, 40]]. The pointer goes to the dock for each.
 *           A fourth value { quiet: true } changes the window without the pointer.
 *   lid     the second the laptop begins to open. Without it, it is open from the start.
 *   visit   [second, 'app.example.com']: typed into the address bar of an empty tab. The page comes with the first clip.
 *   cam     [[second, zoom, where, how long]]; where is 'all', 'cur' (the pointer), [x, y] on the page, { scr: [x, y] } on the laptop's screen, or
 *           { mark: 'clip.name' }. Without it MAC.auto looks at what is pressed and typed.
 *   clocks  [[film second, date in ms]] for the menu bar; a function of t for a day that flies by. Without it, the clock the page itself had.
 *   night   (t) => 0..1, the evening on the screen
 *   at      { clip: second }        pointer  paths of your own: [{ from, to, path: [[t, x, y, 'hand', pressed]], o }]
 *   black, wall, ground, accent, menus: the look. wall and ground are [colour, blobs], as F.light takes them.
 */
MAC.make = (root, { clips = window.CLIPS ?? {}, at = {}, up, lid, visit, cam, clocks, night, pointer = [], black = false, accent = '#2f6bff', wall = ['#e3ecfb', [['#fff2dc', 0.12, 0.05, 0.6, 0.1, 1], ['#bcd6fb', 0.85, 0.2, 0.6, 0.1, 1], ['#ffd9cd', 0.75, 1, 0.55, 0.1, 0.9]]], ground, menus = ['File', 'Edit', 'View', 'History', 'Window', 'Help'] } = {}) => {
  const m = {}, k = black ? ' black' : '', W = F.W, H = F.H; root.classList.add('mac'); root.style.setProperty('--accent', accent)
  const light = document.createElement('canvas'); light.width = W > H ? 192 : 108; light.height = W > H ? 108 : 192; root.append(light)
  const under = document.createElement('div'); under.className = 'w'; root.append(under)
  under.innerHTML = `<div class="m-shade"></div><div class="m-lid${k}"></div><div class="m-bez"></div><div class="m-scr"><canvas class="m-wall" width="360" height="225" style="width:1440px;height:900px"></canvas><div class="m-night" style="position:absolute;inset:0;background:#0b1030;opacity:0"></div>
   <div class="win browser" style="left:${LEFT}px;top:44px;width:${WIDE}px;height:${82 + HIGH}px"><div class="b-tabs">${LIGHTS}<div class="b-tab"><img width="16" height="16" alt=""><span></span><i>×</i></div></div><div class="b-tool">${line(G.back)}${line(G.fwd, 17, 1.7, '#b9bdcb')}${line(G.re, 16)}<div class="b-url">${line(G.lock, 14, 1.9)}<span></span><u class="crt" style="background:var(--accent)"></u></div>${line(G.dots, 17, 2)}</div><div class="b-load"></div></div></div><div class="m-deck${k}"><i></i></div>`
  const film = document.createElement('canvas'); film.width = W; film.height = H; root.append(film)
  const over = document.createElement('div'); over.className = 'w'; root.append(over)
  over.innerHTML = `<div class="m-bar"><b></b>${menus.map((x) => `<span>${x}</span>`).join('')}<div class="r"><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".6" y=".6" width="22.500" height="11.800" rx="3.600" fill="none" stroke="currentColor" stroke-opacity=".5"/><rect x="2.200" y="2.200" width="16" height="8.600" rx="2.200" fill="currentColor"/><path d="M24.700 4.300v4.400c1-.3 1.700-1.200 1.700-2.200s-.7-1.900-1.700-2.200z" fill="currentColor" fill-opacity=".5"/></svg>${line(G.wifi, 18, 2)}${line(G.find, 16, 2.1)}<span class="ck" style="font-variant-numeric:tabular-nums"></span></div></div><div class="m-notch"></div>`
  const q = (s, r = under) => r.querySelector(s), g = film.getContext('2d'), bar = q('.m-bar', over), win = q('.browser'), url = q('.b-url span'), caret = q('.b-url u'), tab = q('.b-tab span'), icon = q('.b-tab img'), load = q('.b-load'), dark = q('.m-night'), clock = q('.ck', over)
  const lids = [...under.querySelectorAll('.m-lid,.m-bez,.m-scr'), ...over.querySelectorAll('.m-bar,.m-notch')], deck = q('.m-deck'), shade = q('.m-shade')
  for (const [n, x, y] of [['.m-lid', -22, -22], ['.m-bez', -18, -18], ['.m-scr', 0, 0], ['.m-bar', 0, 0], ['.m-notch', 622, -1]]) [...under.querySelectorAll(n), ...over.querySelectorAll(n)].forEach((e) => (e.style.transformOrigin = `${720 - x}px ${922 - y}px`))
  const dock = F.el(q('.m-scr'), 'dock', DOCK.map(([n, c]) => `<div style="background:linear-gradient(180deg,${c})">${line(G[n], 29, 1.8, n === 'bin' ? '#6b7183' : '#fff')}</div>`).join(''))
  const layer = () => F.el(over, '', '', 'width:1440px;height:900px')
  m.windows = layer(); m.notes = layer()
  const ring = F.el(over, '', '', 'width:46px;height:46px;border-radius:50%;background:var(--accent)'), hand = F.el(over, '', `<div>${ARROW_}</div><div>${HAND_}</div><div>${BEAM_}</div>`, 'width:0;height:0'), shapes = [...hand.children]
  shapes.forEach((s) => (s.style.cssText = 'position:absolute;transform-origin:0 0'))
  const list = clipsOf(clips, at, false), pic = reel(); Object.assign(m, { root, list, dock })
  if (!list.length && (!up || up.some(([n]) => n === 'browser'))) { const say = 'The pages are not filmed yet. Run: node scripts/rec.mjs film <the folder of this film>'; F.el(document.querySelector('.stage'), '', say, 'font:500 34px/1.4 Inter,sans-serif;padding:60px;background:#fff;color:#111318'); throw new Error(say) }
  m.clipAt = (t) => list.findLast((c) => t >= c.from - 1e-6) ?? list[0]
  /** The second and the place of something the recorder marked: m.mark('make.sent') is { t, x, y, w, h } on the page. */
  m.mark = (id) => { const [c, n] = id.split('.'), r = list.find((x) => x.name === c)?.marks[n]; if (!r) throw new Error(`There is no mark "${id}"`); const s = WIDE / list.find((x) => x.name === c).size[0]; return { t: r.t, x: r.x * s, y: r.y * s, w: r.w * s, h: r.h * s } }
  up ??= [['browser', list[0]?.from ?? 0, 1e9]]
  const spans = (n) => up.filter((u) => u[0] === n), inBrowser = (t) => spans('browser').some(([, a, b]) => t >= a + 0.3 && t < b), first = list[0]?.from ?? 1e9
  const wins = {}
  /** Puts a window of your own (an element with .box and .draw(t)) in front whenever up names it. CODE.editor and CODE.terminal do this themselves. */
  m.add = (name, e) => { if (!spans(name).length) throw new Error(`up does not say when "${name}" is in front`); wins[name] = e; return e }

  /* the pointer: what was filmed; before a change of window it goes to the dock; elsewhere it rests unseen */
  const filmed = (t) => { const c = m.clipAt(t); if (!c) return { x: 720, y: 450, kind: 'arrow', down: 0, o: 0 }; const s = WIDE / c.size[0], f = (t - c.from) * 60, i = clamp(Math.floor(f), 0, c.cur.length - 1), a = c.cur[i], b = c.cur[Math.min(i + 1, c.cur.length - 1)], x = clamp(f - i); return { x: mix(a[0], b[0], x) * s + LEFT, y: mix(a[1], b[1], x) * s + TOP, kind: a[2], down: a[3], o: 1 } }
  const paths = [...pointer], own = (t) => paths.find((o) => t >= o.from && t < o.to)
  up.forEach(([n, a, , o], i) => {
    if (o?.quiet || own(a - 0.1) || a <= 0) return; const was = i && up[i - 1][0] === 'browser' && inBrowser(a - 0.8) ? filmed(a - 0.8) : { x: 980 - (i % 3) * 120, y: 560 + (i % 2) * 90 }, path = [[a - 0.8, was.x, was.y], [a - 0.08, iconX(n), 848, 'hand', 1]]
    if (n !== 'browser') return paths.push({ from: a - 0.8, to: a + 0.9, o: (t) => F.p(t, a - 0.8, a - 0.65, E.lin) * (1 - F.p(t, a + 0.35, a + 0.75, E.lin)), path: [...path, [a + 0.55, iconX(n) + 210, 640]] })
    const next = Math.max(a + 0.55, a < first ? first : 0), to = filmed(next); if (visit && a < first) path.push([visit[0] - 0.25, 430, 105, 'text', 1], [visit[0] + 0.4, 520, 118, 'text'])
    paths.push({ from: a - 0.8, to: next, o: (t) => F.p(t, a - 0.8, a - 0.65, E.lin), path: [...path, [next, to.x, to.y]] })
  })
  m.cursor = (t) => {
    const mine = own(t); if (!mine) return inBrowser(t) && t >= first ? filmed(t) : { ...(list.length ? filmed(t) : { x: 720, y: 450 }), kind: 'arrow', down: 0, o: 0 }
    const P = mine.path; let i = P.findIndex((x) => x[0] > t); if (i < 0) i = P.length
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)], d = b[0] - a[0], dur = Math.min(d, 0.3 + Math.hypot(b[1] - a[1], b[2] - a[2]) / 1500), u = d > 0 ? clamp((t - (b[0] - dur)) / dur) : 1, e = slow(u), bow = Math.sin(e * PI) * 0.05
    return { x: mix(a[1], b[1], e) + bow * (b[2] - a[2]), y: mix(a[2], b[2], e) - bow * (b[1] - a[1]), kind: u > 0.8 ? b[3] ?? 'arrow' : u > 0.2 ? 'arrow' : a[3] ?? 'arrow', down: a[4] && t < a[0] + 0.1 ? 1 : 0, o: mine.o?.(t) ?? 1 }
  }

  /* the camera */
  let FX, FY; const follow = () => { const n = Math.ceil(Math.max(...up.map((u) => Math.min(u[2], 3600)), list.at(-1)?.to ?? 0) * 30) + 90, x = new Float32Array(n), y = new Float32Array(n), a = 1 - Math.exp(-1 / 30 / 0.42); for (let i = 0; i < n; i++) { const c = m.cursor(i / 30); x[i] = clamp(c.x, 0, 1440); y[i] = clamp(c.y, 0, 900) } for (const v of [x, y]) for (let k = 0; k < 2; k++) { for (let i = 1; i < n; i++) v[i] = v[i - 1] + (v[i] - v[i - 1]) * a; for (let i = n - 2; i >= 0; i--) v[i] = v[i + 1] + (v[i] - v[i + 1]) * a } FX = x; FY = y }
  const soft = (t) => { if (!FX) follow(); const f = clamp(t * 30, 0, FX.length - 1.01), i = f | 0; return [mix(FX[i], FX[i + 1], f - i), mix(FY[i], FY[i + 1], f - i)] } // calm, ahead of the pointer and behind it
  const ALL = [720, 462], place = (w) => (w === 'all' || !w ? ALL : w === 'cur' ? null : w.scr ? w.scr : w.mark ? ((r) => [r.x + r.w / 2 + LEFT, r.y + r.h / 2 + TOP])(m.mark(w.mark)) : [w[0] + LEFT, w[1] + TOP])
  m.cam = (cam ?? MAC.auto(m, up)).map(([a, z, w, d = 1.05]) => [a, Math.log(z), place(w), d])
  m.camera = (t) => {
    let z = m.cam[0][1], c = m.cam[0][2] ?? soft(t)
    for (const [a, zz, w, d] of m.cam) { if (t < a) break; const e = E.io(clamp((t - a) / d)), q = w ?? soft(t); z = mix(z, zz, e); c = [mix(c[0], q[0], e), mix(c[1], q[1], e)] }
    z = Math.exp(z) * (1 + 0.006 * Math.sin(t * 0.31)); const hw = W / 2 / z, hh = H / 2 / z, fit = (v, h, lo, hi) => (hi - lo <= 2 * h ? (lo + hi) / 2 : clamp(v, lo + h, hi - h)), room = clamp((z - 1) / 0.5)
    return { z, x: fit(c[0], hw, mix(-190, -26, room), mix(1630, 1466, room)), y: fit(c[1], hh, mix(-90, -26, room), mix(1016, 930, room)) }
  }
  /** Where a point of the laptop's screen is in the film. */
  m.at = (t, x, y) => { const c = m.view ?? m.camera(t); return [W / 2 + (x - c.x) * c.z, H / 2 + (y - c.y) * c.z] }
  m.now = (t) => { const c = clocks?.findLast((x) => t >= x[0]) ?? clocks?.[0]; return c ? (typeof c[1] === 'function' ? c[1](t) : c[1] + (t - c[0]) * 1000) : (m.clipAt(t)?.zero ?? Date.UTC(2027, 2, 9, 7, 41)) + t * 1000 }
  const says = new Intl.DateTimeFormat('en-GB', { timeZone: list[0]?.zone ?? 'UTC', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  m.stamp = (t) => { const p = Object.fromEntries(says.formatToParts(m.now(t)).map((x) => [x.type, x.value])); return [`${p.weekday} ${p.day} ${p.month}`, `${p.hour}:${p.minute}`] }

  const keys = visit ? F.keys(visit[1], visit[0], visit[2] ?? 13, 4) : []
  /** Draws second t. o may overrule what up, lid and night say: { view, show, lid, deck, open, dock, app, typed, page, dim, pointer }. */
  m.draw = async (t, o = {}) => {
    const show = o.show ?? (lid === undefined || t > lid - 0.05); css(root, { display: show ? 'block' : 'none' }); if (!show) return false
    const front = up.findLast(([, a, b]) => t >= a && t < b + 0.2)?.[0], b0 = spans('browser').find(([, a, b]) => t >= a && t < b + 0.35), open = o.open ?? (b0 ? Math.min(clamp((t - b0[1]) / 0.5), 1 - clamp((t - b0[2]) / 0.35)) : 0)
    const L = o.lid ?? (lid === undefined ? 1 : E.out(clamp((t - lid - 0.33) / 0.8))), D = o.deck ?? (lid === undefined ? 1 : E.outExpo(clamp((t - lid) / 0.5))), dk = o.dock ?? Math.max(t < up[0][1] + 0.35 ? 1 : 0, ...up.map(([, a, , x]) => (x?.quiet ? 0 : F.io(t, a - 0.95, a + 0.4, 0.3, 0.3))))
    const v = (m.view = o.view ?? m.camera(t)), tr = `translate(${(W / 2 - v.x * v.z).toFixed(2)}px,${(H / 2 - v.y * v.z).toFixed(2)}px) scale(${v.z.toFixed(5)})`; css(under, { transform: tr }); css(over, { transform: tr })
    if (ground) F.light(light, t, ...ground); F.light(q('.m-wall'), t * 0.5, ...wall); css(dark, { opacity: String(o.dim ?? night?.(t) ?? 0) })
    const c = m.clipAt(t), e = E.outExpo(clamp(open)), s = mix(0.16, 1, e), oy = (1 - e) * 470, ox = (1 - e) * (iconX('browser') - 720), oa = clamp(open * 5)
    for (const x of lids) css(x, { transform: L >= 1 ? 'none' : `perspective(2600px) rotateX(${(-88 * (1 - L)).toFixed(2)}deg)`, visibility: L <= 0 ? 'hidden' : 'visible' })
    css(deck, { transform: `scaleX(${D.toFixed(4)})`, visibility: D <= 0.01 ? 'hidden' : 'visible' }); css(shade, { opacity: String(D) })
    css(win, { transform: `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${s.toFixed(4)})`, opacity: String(oa) })
    const page = o.page ?? (c && t >= first - 1e-6), typed = o.typed ?? (page ? undefined : visit ? visit[1].slice(0, F.typed(keys, t)) : ''), u = c?.urls.findLast((x) => x[0] <= t + 1e-6) ?? c?.urls[0]
    css(caret, { display: typed !== undefined && visit && t > visit[0] - 0.25 && (t < keys.at(-1) + 0.3 || Math.floor(t * 1.9) % 2) ? 'block' : 'none' })
    if (typed !== undefined) { url.innerHTML = typed || (visit && t > visit[0] - 0.25 ? '' : '<em>Search or type an address</em>'); tab.textContent = 'New tab'; css(icon, { display: 'none' }) }
    else if (u) { const cut = u[1].indexOf('/'); url.innerHTML = cut < 0 ? u[1] : `${u[1].slice(0, cut)}<em>${u[1].slice(cut)}</em>`; tab.textContent = u[2] || u[1]; css(icon, { display: c.icon ? 'block' : 'none' }); const src = c.icon && (c.icon.startsWith('data:') ? c.icon : c.dir + c.icon); if (src && icon.getAttribute('src') !== src) { icon.src = src; await icon.decode().catch(() => {}) } }
    const since = u && c.urls.indexOf(u) > 0 ? t - u[0] : visit && page ? t - first : 9; css(load, { width: `${clamp(0.25 + since * 2.4) * 100}%`, opacity: String(since < 0.55 ? 1 - clamp((since - 0.35) / 0.2) : 0) })
    q('b', bar).textContent = o.app ?? (front ? kind(front)[1] : 'Desktop'); const [d, h] = m.stamp(t); clock.textContent = `${d}  ${h}`
    F.put(dock, { x: 720, y: mix(960, 848, E.outExpo(clamp(dk))), o: dk > 0.01 ? 1 : 0 })
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H)
    if (page && open > 0.02) {
      const b = await pic(c, t), high = (c.size[1] * WIDE) / c.size[0]; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = oa; g.setTransform(v.z, 0, 0, v.z, W / 2 - v.x * v.z, H / 2 - v.y * v.z)
      const w0 = 720, h0 = 44 + (82 + HIGH) / 2; g.translate(w0 + ox, h0 + oy); g.scale(s, s); g.translate(-w0, -h0); g.beginPath(); g.roundRect(LEFT, TOP, WIDE, HIGH, [0, 0, 12, 12]); g.clip(); g.fillStyle = '#fff'; g.fillRect(LEFT, TOP, WIDE, HIGH); g.drawImage(b, LEFT, TOP, WIDE, high); g.restore()
    }
    for (const n in wins) { const w = wins[n], x = spans(n).find(([, a, b]) => t >= a && t < b + 0.35); if (!x) F.put(w, { o: 0 }); else { MAC.raise(w, t, x[1], x[2], iconX(n)); w.draw(t) } }
    const a = m.cursor(t), n = a.kind === 'hand' ? 1 : a.kind === 'text' ? 2 : 0, [ax, ay] = [[1.6, 1.6], [11, 2], [7, 12]][n]
    shapes.forEach((x, i) => css(x, { display: i === n ? 'block' : 'none', transform: `translate(${-ax}px,${-ay}px)` })); css(hand, { transform: `translate(${a.x.toFixed(2)}px,${a.y.toFixed(2)}px) scale(${(1.12 * (a.down ? 0.86 : 1)).toFixed(3)})`, opacity: String(o.pointer ?? a.o * clamp((L - 0.9) * 10)) })
    const p = m.presses.findLast((x) => x[0] <= t), w = p ? (t - p[0]) / 0.45 : 9; F.put(ring, { x: p?.[1] ?? 0, y: p?.[2] ?? 0, s: 0.2 + E.out(clamp(w)) * 0.9, o: w < 1 ? 0.26 * (1 - w) : 0 })
    return true
  }
  /* what is heard: the presses and keys that were filmed, while their clip is on the screen, and the windows */
  m.presses = []; list.forEach((c, i) => { const end = list[i + 1]?.from ?? 1e9, s = WIDE / c.size[0]; c.cur.forEach((x, j) => { const t = c.from + j / 60; if (x[3] && !c.cur[j - 1]?.[3] && t < end && inBrowser(t)) m.presses.push([t, x[0] * s + LEFT, x[1] * s + TOP]) }); c.hear.forEach(([t, n, gain, pan]) => { if (t < end && inBrowser(t)) F.hear(t, n, gain, pan) }) })
  paths.forEach((o) => o.path.forEach((x) => { if (x[4]) { m.presses.push([x[0], x[1], x[2]]); F.hear(x[0], 'click', 0.8) } })); m.presses.sort((a, b) => a[0] - b[0])
  keys.forEach((t, i) => F.hear(t, 'key', 0.42 + 0.12 * F.rnd(i), -0.1)); if (visit) F.hear(first - 0.12, 'key', 0.6, 0.1)
  up.forEach(([n, a, b]) => { if (a > 0.1) F.hear(a, 'zip', 0.32); if (n !== 'browser' && b < 1e6) F.hear(b, 'shrink', 0.25) })
  if (lid !== undefined) { F.hear(lid + 0.05, 'slide', 0.5); F.hear(lid + 0.35, 'whoosh', 0.5); F.hear(lid + 1.08, 'knock', 0.6) }
  return m
}
/** A window comes up from its icon in the dock at a, and goes back at b. */
MAC.raise = (e, t, a, b, from = 720) => { const k = E.outExpo(clamp((t - a) / 0.55)) * (1 - E.in(clamp((t - b) / 0.3))), B = e.box; F.put(e, { x: mix(from, B.x, k), y: mix(850, B.y, k), s: Math.max(0.05, mix(0.08, 1, k)), o: t < a || t >= b + 0.3 ? 0 : clamp(k * 3) }) }

/**
 * A first camera: in to where something is pressed or typed, back out when nothing is. Print it (console.log(mac.auto)), keep what is good, and write
 * the rest by hand: a camera that somebody has thought about is better.
 */
MAC.auto = (m, up) => {
  const acts = [], out = [[0, 0.84, 'all']], far = F.W > F.H ? 1.05 : 0.72
  m.list.forEach((c, i) => { const end = m.list[i + 1]?.from ?? 1e9, s = WIDE / c.size[0], add = (t, j) => { const q = c.cur[clamp(j, 0, c.cur.length - 1)]; if (t < end) acts.push([t, q[0] * s, q[1] * s]) }; c.cur.forEach((q, j) => { if (q[3] && !c.cur[j - 1]?.[3]) add(c.from + j / 60, j) }); c.hear.forEach(([t, n]) => { if (n === 'key' || n === 'space') add(t, Math.round((t - c.from) * 60)) }); Object.values(c.marks).forEach((r) => { if (r.w) acts.push([r.t, (r.x + r.w / 2) * s, (r.y + r.h / 2) * s]) }) })
  const shown = acts.filter(([t]) => up.some(([n, a, b]) => n === 'browser' && t >= a && t < b)).sort((a, b) => a[0] - b[0]), groups = []
  for (const a of shown) { const g = groups.at(-1); g && a[0] - g.at(-1)[0] < 2.2 && Math.hypot(a[1] - g[0][1], a[2] - g[0][2]) < 430 ? g.push(a) : groups.push([a]) }
  let was = 0; const go = (t, z, w, d) => { t = Math.max(t, was + 0.4); was = t; out.push([Math.round(t * 100) / 100, Math.round(z * 100) / 100, w, d]) }
  const rows = [...groups.map((g) => ['g', g[0][0], g]), ...up.filter((u) => u[1] > 0.1).map((u) => ['u', u[1], u])].sort((a, b) => a[1] - b[1])
  rows.forEach(([what, t, g], i) => {
    const next = rows[i + 1]?.[1] ?? 1e9
    if (what === 'u') { go(t - 0.5, far, 'all', 0.9); if (g[0] !== 'browser' && g[2] - t > 3) go(t + 1, far * 1.35, { scr: [600, 330] }, 1.1); return }
    const X = g.map((a) => a[1]), Y = g.map((a) => a[2]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); go(t - 0.75, clamp(Math.min(1060 / (x1 - x0 + 420), 640 / (y1 - y0 + 300)), 1.25, 1.85), [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)], 0.95)
    const end = g.at(-1)[0]; if (next - end > 3) go(end + 1.3, far, 'all', 1.1)
  })
  return (m.auto = out)
}

/** A ring drawn round something that the recorder marked, from a to b: const r = MAC.ring(mac, 'make.line'); r(t, 6, 8). Or round [x, y, w, h] on the page. */
MAC.ring = (m, what, { colour = 'var(--accent)', room = 8, round = 14 } = {}) => {
  const q = Array.isArray(what) ? { x: what[0], y: what[1], w: what[2], h: what[3] } : m.mark(what), w = q.w + room * 2, h = q.h + room * 2, e = F.el(m.windows, '', `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible"><rect width="${w}" height="${h}" rx="${round}" fill="none" stroke="${colour}" stroke-width="3" pathLength="1"/></svg>`, `width:${w}px;height:${h}px`), r = e.querySelector('rect')
  return (t, a, b) => { F.put(e, { x: q.x + q.w / 2 + LEFT, y: q.y + q.h / 2 + TOP, o: t < a ? 0 : 1 - F.p(t, b, b + 0.2, E.lin) }); M.draw(r, t, a, a + 0.55) }
}
/** A notice slides in at the top right of the screen: const n = MAC.notice(mac, 'mail', '#7db9ff,#3a6bff', 'Title', 'One line'); n(t, 4, 7). */
MAC.notice = (m, icon, colours, title, text, when = 'now') => { const e = F.el(m.notes, 'note', `<div class="i" style="background:linear-gradient(180deg,${colours})">${line(G[icon], 23, 1.8, '#fff')}</div><div style="flex:1"><b>${title}<small>${when}</small></b><p>${text}</p></div>`); return (t, a, b) => { const x = E.spring(clamp((t - a) / 0.75)), y = E.in(clamp((t - b) / 0.35)); F.put(e, { x: 1440 - 14 - 186 + (1 - x) * 420 + y * 420, y: 84, o: t < a || y >= 1 ? 0 : 1 }) } }

/**
 * A phone: place it with F.put, add what its screen shows to e.s. If scenes were filmed with phone: true, await e.play(t) shows them, with a
 * dot where the finger is. e.clock is the hour in its top line.
 */
MAC.phone = (root, { clips = window.CLIPS ?? {}, at = {}, colour = '#0a0b10', wall = ['#e9eef8', [['#bcd6fb', 0.8, 0.2, 0.9, 0.1, 1], ['#ffe2d6', 0.2, 0.9, 0.9, 0.1, 1]]] } = {}) => {
  const e = F.el(root, 'phone', `<div class="s"><canvas class="l" width="88" height="184"></canvas><canvas class="v" width="1170" height="2532"></canvas><div class="dot"></div><div class="st"><span></span><span style="display:flex;gap:6px;align-items:center">${line(G.wifi, 17, 2.4)}<svg width="25" height="12" viewBox="0 0 27 13"><rect x=".6" y=".6" width="22.500" height="11.800" rx="3.600" fill="none" stroke="currentColor" stroke-opacity=".5"/><rect x="2.200" y="2.200" width="15" height="8.600" rx="2.200" fill="currentColor"/></svg></span></div><div class="isle"></div></div>`, `background:${colour}`)
  const s = (e.s = e.firstChild), v = s.querySelector('.v'), g = v.getContext('2d'), dot = s.querySelector('.dot'), list = clipsOf(clips, at, true), pic = reel(); e.clock = s.querySelector('.st span'); e.list = list
  e.light = (t) => F.light(s.querySelector('.l'), t, ...wall)
  e.play = async (t) => {
    const c = list.findLast((c) => t >= c.from - 1e-6); css(v, { display: c ? 'block' : 'none' }); if (!c) return css(dot, { opacity: '0' })
    // A page that leaves room for it stands under the line with the hour; the room takes the colour of the page's first row.
    const b = await pic(c, t), high = (v.width * b.height) / b.width, top = Math.max(0, v.height - high); if (top) g.drawImage(b, 0, 0, b.width, 1, 0, 0, v.width, top + 1); g.drawImage(b, 0, top, v.width, high)
    const i = clamp(Math.floor((t - c.from) * 60), 0, c.cur.length - 1), a = c.cur[i], k = 350 / c.size[0]; let j = i; while (j > 0 && !c.cur[j][3] && i - j < 18) j--
    const on = c.cur[j][3] ? 1 - (i - j) / 18 : 0; css(dot, { opacity: on.toFixed(2), transform: `translate(${(a[0] * k - 21).toFixed(1)}px,${(a[1] * k + (top * 350) / v.width - 21).toFixed(1)}px) scale(${(1.25 - 0.25 * on).toFixed(3)})` })
    e.clock.textContent ||= new Intl.DateTimeFormat('en-GB', { timeZone: c.zone, hour: '2-digit', minute: '2-digit' }).format(c.zero + c.from * 1000)
  }
  list.forEach((c, i) => c.hear.forEach(([t, n, gain, pan]) => { if (t < (list[i + 1]?.from ?? 1e9)) F.hear(t, n, gain, pan) })); return e
}

/** A sheet over the whole frame that grows out of a place on the laptop's screen, [x, y, w, h], and goes back into it. True while it is there. */
MAC.grow = (e, m, t, a, [x, y, w, h], back = 1e9) => {
  if (t < a || t >= back + 0.45) { css(e, { display: 'none' }); return false }
  const q = E.ioQuint(clamp((t - a) / 0.55)) * (1 - E.ioQuint(clamp((t - back) / 0.45))), [x0, y0] = m.at(t, x, y), [x1, y1] = m.at(t, x + w, y + h)
  css(e, { display: 'block', clipPath: q >= 1 ? 'none' : `inset(${mix(y0, 0, q).toFixed(1)}px ${mix(F.W - x1, 0, q).toFixed(1)}px ${mix(F.H - y1, 0, q).toFixed(1)}px ${mix(x0, 0, q).toFixed(1)}px round ${mix(18, 0, q).toFixed(1)}px)` }); return true
}
/**
 * A chapter card: a dot of colour swells from the pointer, the card opens inside it with a title, and it leaves again.
 *   const card = MAC.card(root, mac, { title: 'Add one line', from: 14, to: 16, colour: '#ffc53d', draw: (t, box) => {} })       in seek: card(t)
 * to is when the laptop is seen again, 0.4 s after the card begins to leave: 'up', 'side', or 'hole' at [x, y]. It gives true while it covers all.
 */
MAC.card = (root, m, { title, from: a, to: b, colour = '#2f6bff', ground = '#ffffff', blobs = [], ink = '#111318', size = F.W > F.H ? 132 : 104, leave = 'up', hole = [F.W / 2, F.H / 2], draw, y = F.H * (draw ? 0.71 : 0.5) } = {}) => {
  const dot = M.disc(root, colour), card = F.el(root, '', '', `width:${F.W}px;height:${F.H}px;overflow:hidden;background:${ground}`), cv = document.createElement('canvas'); cv.width = F.W > F.H ? 192 : 108; cv.height = F.W > F.H ? 108 : 192; cv.className = 'full'; card.append(cv)
  const box = F.el(card, '', '', `width:${F.W}px;height:${F.H}px`), w = F.el(card, '', '', `font-size:${size}px;font-weight:580;letter-spacing:-.045em;line-height:1.04;white-space:nowrap;color:${ink}`), sp = F.words(w, title ?? ''); let from
  F.hear(a + 0.02, 'suck', 0.35); F.hear(a + 0.12, 'bloom', 0.5); F.hear(b - 0.5, leave === 'hole' ? 'shrink' : 'whoosh', 0.45)
  return (t) => {
    if (t < a || t >= b + 0.12) { css(card, { display: 'none' }); F.put(dot, { o: 0 }); return false }
    from ??= m?.cursor(a) ?? { x: 720, y: 450 }; const [x, y0] = m ? m.at(t, clamp(from.x, 60, 1380), clamp(from.y, 60, 840)) : [F.W / 2, F.H / 2]
    if (t < a + 0.6) M.swell(dot, t, a, { x, y: y0, d: 0.44 }); else F.put(dot, { o: 0 })
    F.light(cv, t, ground, blobs); css(card, { display: 'block', transform: 'none', maskImage: 'none', webkitMaskImage: 'none' }); M.open(card, t, a + 0.13, { x, y: y0, d: 0.46 })
    F.put(w, { y }); F.rise(sp, t, a + 0.4, { from: colour, to: ink, out: b - 0.56, gap: 0.02 }); draw?.(t, box, a + 0.32, b - 0.5)
    const e = E.io(clamp((t - b + 0.42) / 0.5)); if (e > 0) { if (leave === 'up') css(card, { transform: `translateY(${-(F.H + 20) * e}px)` }); else if (leave === 'side') css(card, { transform: `translateX(${-(F.W + 20) * e}px)` }); else { const R = e * Math.hypot(F.W, F.H) * 0.75, k = `radial-gradient(circle at ${hole[0]}px ${hole[1]}px,transparent ${Math.max(0, R - 4)}px,#000 ${R + 2}px)`; css(card, { maskImage: k, webkitMaskImage: k }) } }
    return t > a + 0.62 && t < b - 0.44
  }
}
})()
