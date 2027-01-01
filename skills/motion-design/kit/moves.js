/**
 * The moves, each a function of time. Load after film.js: it uses F and E. Nothing here remembers the frame before.
 * Sizes are frame pixels; x y is a middle; `r` is always a turn in degrees, `rad` a radius.
 */
const M = (window.M = {})
;(() => {
const { clamp: c01, mix: lerp } = F

/* ------------------------------------------------------------------ a ball with weight */

/**
 * A ball that lands at given moments. stops: [{ t, x, y, h }]; h is how high it flies on the way to that stop. y is where its middle rests.
 * Long and thin in flight, flat for a tenth of a second where it lands. Give the result to M.dot.
 */
M.hop = (t, stops, r = 44) => {
  const speed = (a, b) => (4 * (b.h ?? 0)) / (b.t - a.t)
  let i = stops.findIndex((s) => s.t > t)
  if (i === 0) return { x: stops[0].x, y: stops[0].y, sx: 1, sy: 1 }
  const rest = i < 0, b = rest ? stops.at(-1) : stops[i], a = rest ? b : stops[i - 1], land = rest ? b : a, li = rest ? stops.length - 1 : i - 1
  let x = a.x, y = a.y, sx = 1, sy = 1
  if (!rest) {
    const d = b.t - a.t, u = (t - a.t) / d, h = b.h ?? 0
    x = lerp(a.x, b.x, h ? u : E.io(u))
    y = lerp(a.y, b.y, h ? u : E.io(u)) - 4 * h * u * (1 - u)
    const v = Math.abs((b.y - a.y) / d - (4 * h * (1 - 2 * u)) / d), k = Math.min(0.34, v / 9000)
    sy = 1 + k; sx = 1 / (1 + k * 0.8)
  }
  // The landing before this moment still shows.
  if (li > 0) {
    const w = t - land.t, hard = Math.min(1, speed(stops[li - 1], land) / 2600), q = hard * Math.exp(-w * 15) * Math.cos(w * 26)
    sy *= 1 - 0.42 * q; sx *= 1 + 0.36 * q
    if (rest || w < 0.1) y += r * (1 - sy) * (sy < 1 ? 1 : 0.3)
  }
  return { x, y, sx, sy }
}
/** From one place to another along a bow, pointing the way it goes. lift > 0 bows upward. */
M.arc = (t, a, b, [x0, y0], [x1, y1], lift = 200, e = E.io) => {
  const at = (q) => { const u = e(c01((q - a) / (b - a))); return [lerp(x0, x1, u), lerp(y0, y1, u) - 4 * lift * u * (1 - u)] }
  const [x, y] = at(t), [px, py] = at(t - 1 / 120), vx = (x - px) * 120, vy = (y - py) * 120, k = Math.min(0.5, Math.hypot(vx, vy) / 7000)
  return { x, y, r: k > 0.02 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0, sx: 1 + k, sy: 1 / (1 + k * 0.8) }
}
/** Puts a round element, made `size` wide, at radius r. */
M.dot = (e, o, r, size = 200, op = 1) => F.put(e, { x: o.x, y: o.y, r: o.r ?? 0, sx: ((o.sx ?? 1) * r * 2) / size, sy: ((o.sy ?? 1) * r * 2) / size, o: op, b: o.b ?? 0 })
M.disc = (root, colour, size = 200) => F.el(root, '', '', `width:${size}px;height:${size}px;border-radius:50%;background:${colour}`)
/** Neighbours flow together like drops: put it on the parent of the things that should merge. Their edges must not be soft already. */
M.goo = (parent, amount = 14) => {
  const id = 'goo' + document.querySelectorAll('filter').length, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  s.style.cssText = 'position:absolute;width:0;height:0'
  s.innerHTML = `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${amount}"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter>`
  document.body.append(s)
  return (on) => F.css(parent, { filter: on ? `url(#${id})` : 'none' })
}

/* ------------------------------------------------------------------ grounds */

/** A disc grows until it is the ground. Returns 0..1. Hide the scene before at 1. */
M.swell = (e, t, a, { x = F.W / 2, y = F.H / 2, r0 = 0, d = 0.42, size = 200, W = F.W, H = F.H, ease = E.io } = {}) => {
  const u = c01((t - a) / d), R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 20
  M.dot(e, { x, y }, lerp(r0, R, ease(u)), size, t < a ? 0 : 1)
  return u
}
/** The same for a ground that is not one flat colour: the element, as large as the frame, is let in through a growing circle. Put the scene that belongs to it inside it: the next ground then covers the old scene by itself. */
M.open = (e, t, a, { x = F.W / 2, y = F.H / 2, r0 = 0, d = 0.46, W = F.W, H = F.H, ease = E.io } = {}) => {
  const u = c01((t - a) / d), R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 20
  F.css(e, { display: u > 0 ? 'block' : 'none', clipPath: u >= 1 ? 'none' : `circle(${lerp(r0, R, ease(u)).toFixed(1)}px at ${x}px ${y}px)` })
  return u
}
/** A soft edge passes over an element and shows it. x 0..1; deg 0 = upwards, 90 = to the right. */
M.wipe = (e, x, deg = 0, soft = 26) => {
  if (x <= 0) return F.css(e, { visibility: 'hidden' })
  const q = lerp(0, 100 + soft, x), m = x >= 1 ? 'none' : `linear-gradient(${deg}deg,#000 ${q - soft}%,transparent ${q}%)`
  F.css(e, { visibility: 'visible', maskImage: m, webkitMaskImage: m })
}
/** A second look of the same scene spreads from a point (a toggle, a tap), its edge blurred. */
M.spread = (e, t, a, x, y, d = 0.7, W = F.W, H = F.H) => {
  const u = E.io(c01((t - a) / d)), R = u * Math.hypot(W, H) * 1.05
  if (u <= 0) return F.css(e, { visibility: 'hidden' })
  const m = u >= 1 ? 'none' : `radial-gradient(circle at ${x}px ${y}px,#000 ${Math.max(0, R - 160)}px,transparent ${R}px)`
  F.css(e, { visibility: 'visible', maskImage: m, webkitMaskImage: m })
}
/** The whole frame draws in from its edges until it is a tile. e is the stage of the film so far; behind it is the next ground. */
M.shrink = (e, t, a, { x = F.W / 2, y = F.H / 2, w = 220, h = 220, br = 60, d = 0.6, W = F.W, H = F.H } = {}) => {
  const u = E.ioQuint(c01((t - a) / d))
  const l = lerp(0, x - w / 2, u), r = lerp(0, W - x - w / 2, u), o = lerp(0, y - h / 2, u), b = lerp(0, H - y - h / 2, u)
  F.css(e, { clipPath: u ? `inset(${o}px ${r}px ${b}px ${l}px round ${lerp(0, br, Math.min(1, u * 1.6))}px)` : 'none' })
  return u
}

/* ------------------------------------------------------------------ letters */

/** One line of type whose letters move alone. w.l: [{ el, x, w }] measured from the middle of the word. */
M.word = (root, text, size, { weight = 600, track = -0.045, colour = '#111318' } = {}) => {
  const e = F.el(root, '', '', `font-size:${size}px;font-weight:${weight};letter-spacing:${track}em;line-height:1;white-space:pre;color:${colour}`)
  e.sp = [...text].map((c) => { const s = document.createElement('span'); s.textContent = c; s.style.cssText = 'display:inline-block;white-space:pre;transform-origin:50% 86%'; e.append(s); return s })
  e.text = text; e.size = size; e.weight = weight
  return e
}
/** Read once, when the fonts are in: where each letter stands, and the holes in the letters. */
M.measure = (e) => {
  const W = e.offsetWidth, H = e.offsetHeight, g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), n = Math.ceil(e.size * 1.4)
  g.canvas.width = g.canvas.height = n
  g.font = `${e.weight} ${e.size}px ${getComputedStyle(e).fontFamily}`; g.fontVariationSettings = `"opsz" 32`
  const m = g.measureText('H'), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent, base = (e.size - up - down) / 2 + up
  e.W = W; e.H = H
  e.l = e.sp.map((s) => ({ el: s, x: s.offsetLeft + s.offsetWidth / 2 - W / 2, w: s.offsetWidth }))
  e.holes = []
  e.sp.forEach((s, i) => {
    if (!s.textContent.trim()) return
    g.clearRect(0, 0, n, n); g.fillStyle = '#000'
    const ox = e.size * 0.15, oy = e.size * 1.05
    g.fillText(s.textContent, ox, oy)
    for (const h of holes(g.getImageData(0, 0, n, n).data, n)) e.holes.push({ i, c: s.textContent, x: s.offsetLeft + h.x - ox - W / 2, y: s.offsetTop + base + h.y - oy - H / 2, r: h.r })
  })
  return e
}
/** Closed white areas inside a glyph: middle and the radius of the largest circle that fits. */
const holes = (d, n) => {
  const ink = (i) => d[i * 4 + 3] > 120, seen = new Uint8Array(n * n), out = []
  const fill = (i0) => { const q = [i0], all = []; seen[i0] = 1; while (q.length) { const i = q.pop(); all.push(i); const x = i % n; for (const j of [x ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n]) if (j >= 0 && j < n * n && !seen[j] && !ink(j)) { seen[j] = 1; q.push(j) } } return all }
  fill(0)
  for (let i = 0; i < n * n; i++) if (!seen[i] && !ink(i)) {
    const a = fill(i); if (a.length < 30) continue
    let x0 = n, x1 = 0, y0 = n, y1 = 0
    for (const j of a) { const x = j % n, y = (j / n) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    out.push({ x: (x0 + x1 + 1) / 2, y: (y0 + y1 + 1) / 2, r: Math.min(x1 - x0 + 1, y1 - y0 + 1) / 2 })
  }
  return out
}
/** Where a hole is on the stage, and its radius (`rad`; `r` is always a turn), when the word stands at x y, s times its size. */
M.at = (h, x, y, s = 1) => ({ x: x + h.x * s, y: y + h.y * s, rad: h.r * s })
const T = (s, o) => F.css(s, { transform: `translate(${o.x?.toFixed(2) ?? 0}px,${o.y?.toFixed(2) ?? 0}px) rotate(${o.r?.toFixed(2) ?? 0}deg) scale(${(o.sx ?? 1).toFixed(4)},${(o.sy ?? 1).toFixed(4)})`, opacity: String(Math.round((o.o ?? 1) * 100) / 100), filter: (o.b ?? 0) > 0.3 ? `blur(${o.b.toFixed(1)}px)` : 'none' })
M.letter = T
/** Letters come down stretched tall and squash into place. at(i) is the moment each one lands. */
M.fall = (e, t, at, { from = 900, d = 0.3, out = 1e9 } = {}) => e.sp.forEach((s, i) => {
  const land = typeof at === 'function' ? at(i) : at + i * 0.0625, u = (t - land + d) / d
  if (u <= 0) return T(s, { o: 0 })
  if (t > out) { const q = E.in(c01((t - out - i * 0.02) / 0.3)); return T(s, { y: q * 1300, sy: 1 + q * 1.4, sx: 1 - q * 0.3, r: q * (F.rnd(i) - 0.5) * 14, o: q >= 1 ? 0 : 1 }) }
  if (u < 1) return T(s, { y: -from * (1 - u * u), sy: 1 + 1.9 * u, sx: 1 - 0.28 * u, o: Math.min(1, u * 4) })
  const w = t - land, q = Math.exp(-w * 13) * Math.cos(w * 27)
  T(s, { sy: 1 - 0.38 * q, sx: 1 + 0.16 * q })
})
/** One word becomes another: every letter pulls tall and thin, changes at its thinnest, and settles as the new one. Both words stand at the same x y. */
M.morph = (a, b, t, at, { gap = 0.05, d = 0.44, tall = 1.5 } = {}) => {
  const n = Math.max(a.l.length, b.l.length)
  for (let i = 0; i < n; i++) {
    const u = c01((t - at - i * gap) / d), k = E.io(u), up = Math.sin(Math.PI * u)
    const p = a.l[Math.min(i, a.l.length - 1)], q = b.l[Math.min(i, b.l.length - 1)], x = lerp(p.x, q.x, k), w = lerp(p.w, q.w, k)
    const pose = (o, on) => T(o.el, { x: x - o.x, sx: (w / o.w) * (1 - 0.45 * up), sy: 1 + tall * up, b: up * 5, o: on ? 1 : 0 })
    if (a.l[i]) pose(a.l[i], u < 0.5)
    if (b.l[i]) pose(b.l[i], u >= 0.5)
  }
}
/** Words come one at a time, pale and out of focus, turn `via`, and settle in ink. The gentlest way for a line to arrive. */
M.settle = (spans, t, at, { pale = '#bcd6f8', via = '#3f8cff', ink = '#111318', d = 0.34, gap = 0.11, dy = 14, out = 1e9 } = {}) => spans.forEach((s, i) => {
  const a = typeof at === 'function' ? at(i) : at + i * gap, u = c01((t - a) / d), q = E.in(c01((t - out - i * 0.02) / 0.22))
  F.css(s, { opacity: String(Math.round(Math.min(1, u * 5) * (1 - q) * 100) / 100), color: u < 0.45 ? F.color(pale, via, u / 0.45) : F.color(via, ink, (u - 0.45) / 0.55), transform: `translateY(${((1 - E.out(u)) * dy - q * 30).toFixed(2)}px)`, filter: (1 - u) * 5 + q * 6 > 0.3 ? `blur(${((1 - u) * 5 + q * 6).toFixed(1)}px)` : 'none' })
})
/** Letters run in along a curve and drop on to the line. */
M.curve = (e, t, at, { gap = 0.035, d = 0.5, bow = 220, from = 520 } = {}) => e.sp.forEach((s, i) => {
  const u = c01((t - at - i * gap) / d), k = E.out(u)
  T(s, { x: (1 - k) * from, y: -Math.sin(Math.PI * (1 - k)) * bow, r: (1 - k) * 60 * Math.cos(Math.PI * (1 - k)), sx: 0.4 + 0.6 * k, sy: 0.4 + 0.6 * k, o: Math.min(1, u * 5), b: (1 - k) * 4 })
})

/* ------------------------------------------------------------------ things */

/** A card turns over on its upright axis; at the half its other side is shown. Both elements stand at the same place. */
M.flip = (front, back, t, a, o, d = 0.5) => {
  const u = E.io(c01((t - a) / d)), deg = u * 180
  F.put(front, { ...o, ry: deg, o: deg < 90 ? (o.o ?? 1) : 0, s: (o.s ?? 1) * (1 - 0.06 * Math.sin(Math.PI * u)) })
  F.put(back, { ...o, ry: deg - 180, o: deg >= 90 ? (o.o ?? 1) : 0, s: (o.s ?? 1) * (1 - 0.06 * Math.sin(Math.PI * u)) })
}
/** The stub of a ticket: a tug, a tear, then it turns and falls. Returns the pose to add to the stub's place. */
M.tear = (t, a, way = 1) => {
  const tug = F.p(t, a - 0.18, a, E.io), w = Math.max(0, t - a)
  return { x: way * (tug * 10 + w * 260), y: tug * 6 + w * 120 + 2900 * w * w, r: way * (tug * 3 + w * 150), o: w > 0.9 ? 0 : 1 }
}
/** A line draws itself, a..b seconds. The path needs pathLength="1". `tail` lets go of its start, so that it runs through. */
M.draw = (path, t, a, b, { tail = 1e9, d = 0.4, e = E.io } = {}) => {
  const z = e(c01((t - a) / (b - a))), s = e(c01((t - tail) / d))
  F.css(path, { strokeDasharray: `${Math.max(0, z - s)} 2`, strokeDashoffset: String(-s), visibility: z > s ? 'visible' : 'hidden' })
}
/** A tick or any box pressed: quick down, spring back. */
M.press = (t, a, deep = 0.12) => 1 - deep * F.p(t, a - 0.08, a, E.out) * (1 - F.p(t, a, a + 0.4, E.spring))
/** Up with one small overshoot, away fast. */
M.pop = (t, a, b = 1e9, d = 0.5) => Math.max(0, F.p(t, a, a + d, E.spring) * (1 - F.p(t, b, b + 0.2, E.in)))
/** A wheel (days, digits, prices) spins and stops with a click. rows are the elements inside `e`, each `h` high; stops on row n. */
M.wheel = (e, t, a, d, h, n, from = 0) => { const u = c01((t - a) / d), k = u < 1 ? 1 - Math.pow(1 - u, 3.4) : 1; F.css(e, { transform: `translateY(${(-lerp(from, n, k) * h).toFixed(2)}px)`, filter: u > 0 && u < 0.6 ? `blur(${((1 - u / 0.6) * 5).toFixed(1)}px)` : 'none' }) }
/** The moments a wheel passes a row, for its ticks. */
M.clicks = (a, d, n, from = 0) => Array.from({ length: n - from }, (_, i) => a + d * (1 - Math.pow(1 - (i + 1) / (n - from), 1 / 3.4)))
/** A number that runs up fast and slows. */
M.count = (t, a, d, to, from = 0) => Math.round(lerp(from, to, 1 - Math.pow(1 - c01((t - a) / d), 3)))
/** The camera: give it keys as F.k takes them; put it on the parent of everything. Blurs while it travels in depth. */
M.camera = (e, t, { x, y, s, r = () => 0 }, W = F.W, H = F.H) => {
  const z = s(t), v = Math.abs(z - s(t - 1 / 60)) / z, b = Math.min(9, Math.max(0, v - 0.012) * 240)
  F.css(e, { transformOrigin: '0 0', transform: `translate(${W / 2}px,${H / 2}px) rotate(${r(t).toFixed(3)}deg) scale(${z.toFixed(4)}) translate(${(-x(t)).toFixed(2)}px,${(-y(t)).toFixed(2)}px)`, filter: b > 0.4 ? `blur(${b.toFixed(1)}px)` : 'none' })
}
/** Never quite still: a slow float for anything that is being looked at. */
M.float = (t, n = 0, by = 8) => ({ x: F.drift(t, n) * by, y: F.drift(t, n + 4) * by, r: F.drift(t, n + 8) * by * 0.06 })
/** Hits on the grid: M.beat(bpm)(bar, sixteenth). */
M.beat = (bpm) => (bar, six = 0) => (bar * 16 + six) * (15 / bpm)

/* ------------------------------------------------------------------ more ways for words to arrive */

/** A word that lands huge and out of focus and draws away until it can be read, as loud as it should be said. s0 2.6 to 4 for the first word of a film, 1.4 for one in a row. */
M.land = (e, t, a, b = 1e9, { x = F.W / 2, y = F.H / 2, s0 = 1.5, s1 = 1, s2 = 0.92, d = 0.42 } = {}) => F.fly(e, t, (u) => ({
  x, y, s: F.k(u, [a, s0], [a + d, s1, E.outExpo], [Math.max(a + d + 0.01, b), b > 1e8 ? s1 : s2, E.sine], [Math.max(a + d + 0.02, b + 0.22), 0.12, E.in]),
  o: Math.min(F.p(u, a, a + 0.14, E.out), 1 - F.p(u, b + 0.08, b + 0.22, E.in)), b: (1 - F.p(u, a, a + d, E.out)) * 14,
}))
/** One word at a time in the same place, each for as long as it is said. times[i] is when word i comes; the last entry is when the last one goes. */
M.flash = (els, t, times, o = {}) => els.forEach((e, i) => { const u = F.p(t, times[i], times[i] + 0.16, E.out); F.put(e, { ...o, s: (o.s ?? 1) * (1.12 - 0.12 * u), o: t >= times[i] && t < times[i + 1] ? u : 0, b: (1 - u) * 6 }) })
/** Letters arrive as long bars, lying (way 'x') or standing ('y'), and draw together into themselves. Needs M.word and M.measure. */
M.bars = (e, t, at, { gap = 0.03, d = 0.55, way = 'x', long = 7, far = 260 } = {}) => e.sp.forEach((s, i) => {
  const u = c01((t - at - i * gap) / d), k = E.ioQuint(u), a = way === 'x', side = F.rnd(i + 3) > 0.5 ? 1 : -1
  T(s, { x: a ? (1 - k) * side * far : 0, y: a ? 0 : -(1 - k) * far, sx: a ? lerp(long, 1, k) : lerp(0.5, 1, k), sy: a ? lerp(0.16, 1, k) : lerp(long, 1, k), o: u > 0 ? 1 : 0 })
})
/** A line that is typed, with its caret. Make it with M.line, M.measure it in ready, then M.typing each frame. The line stands at the left until the caret reaches `hold` of the frame, then the page travels under it; at `whole` the camera draws back until all of it can be read. Returns how many letters stand. */
M.line = (root, text, size, o = {}) => { const e = M.word(root, text, size, { weight: 500, track: -0.035, ...o }); e.caret = F.el(e, '', '', `width:${Math.max(3, Math.round(size * 0.055))}px;height:${Math.round(size * 1.05)}px;background:${o.caret ?? o.colour ?? '#111318'};border-radius:2px`); return e }
M.typing = (e, t, start, { cps = 17, hold = 0.62, left = 0.1, y = F.H / 2, whole = 1e9, d = 0.7, room = 0.84, seed = 1 } = {}) => {
  e.keys ??= F.keys(e.text, start, cps, seed)
  const n = F.typed(e.keys, t), edge = (k) => (k ? e.l[k - 1].x + e.l[k - 1].w / 2 : e.l[0].x - e.l[0].w / 2)
  let at = 0; for (let j = 0; j < 8; j++) at += edge(F.typed(e.keys, t - j * 0.03)) / 8 // the camera is a little late, so it never jerks
  e.sp.forEach((s, i) => F.css(s, { opacity: i < n ? '1' : '0' }))
  F.css(e.caret, { transform: `translate(${(edge(n) + e.W / 2 + e.size * 0.05).toFixed(1)}px,${(-e.size * 0.03).toFixed(1)}px)`, opacity: n > 0 && n < e.text.length && t - e.keys[n - 1] < 0.3 ? '1' : String(Math.sin(t * 6.5) > -0.2 ? 1 : 0) })
  const x = Math.min(F.W * left + e.W / 2, F.W * hold - at), u = E.ioQuint(c01((t - whole) / d))
  F.put(e, { x: lerp(x, F.W / 2, u), y, s: lerp(1, Math.min(1, (F.W * room) / e.W), u), o: t >= start - 0.4 ? 1 : 0 })
  return n
}
/** A name that is guessed letter by letter before it stands. */
M.scramble = (e, text, t, a, d = 0.8, set = 'abcdefghijkmnopqrstuvwxyz0123456789#-') => {
  const u = c01((t - a) / d), tick = Math.floor(t * 24); let s = ''
  for (let i = 0; i < text.length; i++) s += text[i] === ' ' || u > (i + 1) / (text.length + 1) ? text[i] : set[Math.floor(F.rnd(i * 13 + tick) * set.length)]
  if (e.textContent !== s) e.textContent = s
  F.css(e, { opacity: t < a ? '0' : '1' })
}
/** A block of colour runs over a word and leaves the word behind it. `bar` is an empty element under or over the word; give the word's middle and size. `stay` keeps the block behind the word, as a marker pen does. */
M.marker = (bar, word, t, a, { x, y, w, h, d = 0.5, pad = 14, stay = false } = {}) => {
  const head = E.io(c01((t - a) / d)), tail = stay ? 0 : E.io(c01((t - a - d * 0.4) / d)), x0 = x - w / 2 - pad, all = w + 2 * pad
  F.put(bar, { x: x0 + (all * (head + tail)) / 2, y, w: Math.max(0.1, all * (head - tail)), h, o: head > tail ? 1 : 0 })
  if (word) F.css(word, { visibility: head > 0 ? 'visible' : 'hidden', clipPath: head >= 1 ? 'none' : `inset(-30% ${(100 * (1 - head)).toFixed(1)}% -30% -10%)` })
}
/** The name in the film's own type: its letters spring up one after another, each in its own colour. Returns a function of (t, when, { x, y, out }). */
M.name = (root, text, size = 132, { colours = ['#111318'], weight = 600, track = -0.05 } = {}) => {
  const e = M.word(root, text, size, { weight, track }); e.sp.forEach((s, i) => (s.style.color = colours[i % colours.length]))
  return (t, a, { x = F.W / 2, y = F.H / 2, out = 1e9 } = {}) => {
    F.put(e, { x, y, o: t < a - 0.02 || t > out + 0.5 ? 0 : 1 })
    e.sp.forEach((s, i) => { const u = F.p(t, a + i * 0.06, a + 0.5 + i * 0.06, E.spring), q = F.p(t, out + i * 0.02, out + 0.24 + i * 0.02, E.in); T(s, { y: (1 - u) * size * 0.53, sx: Math.max(0.01, 0.5 + 0.5 * u), sy: Math.max(0.01, 0.5 + 0.5 * u), o: F.p(t, a + i * 0.06, a + 0.14 + i * 0.06) * (1 - q), b: q * 8 }) })
  }
}
/** Words that ride along a curve. d is an SVG path in frame pixels; band draws the ribbon under them. Then M.ride(r, t, a, b, from, to), in parts of the path. */
M.ribbon = (root, d, text, { size = 64, colour = '#fff', weight = 500, band = 0, bandColour = '#3f8cff' } = {}) => {
  const id = 'rib' + document.querySelectorAll('path').length, e = F.el(root, '', `<svg width="${F.W}" height="${F.H}" style="display:block;overflow:visible"><path id="${id}" d="${d}" fill="none" stroke="${band ? bandColour : 'none'}" stroke-width="${band}" stroke-linecap="round" pathLength="1"/><text font-size="${size}" font-weight="${weight}" letter-spacing="-.02em" fill="${colour}" dominant-baseline="central"><textPath href="#${id}">${text}</textPath></text></svg>`)
  return { e, path: e.querySelector('path'), text: e.querySelector('textPath') }
}
M.ride = (r, t, a, b, from = 1, to = 0.1, e = E.io) => r.text.setAttribute('startOffset', lerp(from, to, e(c01((t - a) / (b - a)))).toFixed(4))

/* ------------------------------------------------------------------ squares, dots and light */

/** Squares close over the frame and open again: change the scene under them at 0.5, when all is covered. cv is a canvas.full; way: right, left, up, down, out, in. Returns 0..1. */
M.pixels = (cv, t, a, { d = 0.9, cell = 60, colours = ['#111318'], way = 'right', seed = 1 } = {}) => {
  const u = c01((t - a) / d), g = cv.getContext('2d'), W = cv.width, H = cv.height, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell)
  g.clearRect(0, 0, W, H)
  if (u > 0 && u < 1) for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) {
    const px = (x + 0.5) / nx, py = (y + 0.5) / ny, far = Math.min(1, Math.hypot(px - 0.5, py - 0.5) / 0.71), n = F.rnd(x * 31.7 + y * 17.3 + seed)
    const q = { right: px, left: 1 - px, down: py, up: 1 - py, out: far, in: 1 - far }[way] * 0.34 + n * 0.16
    if (u >= q && u < 0.5 + q) { g.fillStyle = colours[Math.floor(n * 97) % colours.length]; g.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5) }
  }
  return u
}
/** Something on a flat ground goes out as squares that fall. The canvas lies over it; x y w h is its box, colours are its own. Hide the thing itself at 1. */
M.crumble = (cv, t, a, { x, y, w, h, d = 0.7, cell = 40, ground = '#fff', colours = ['#111318'], seed = 2 } = {}) => {
  const u = c01((t - a) / d), g = cv.getContext('2d'), nx = Math.ceil(w / cell), ny = Math.ceil(h / cell)
  g.clearRect(0, 0, cv.width, cv.height)
  if (u > 0) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const n = F.rnd(i * 13.1 + j * 71.9 + seed), from = (n * 0.45 + (1 - j / ny) * 0.25) * d, X = x - w / 2 + i * cell, Y = y - h / 2 + j * cell, f = t - a - from
    if (f < 0) continue
    g.fillStyle = ground; g.fillRect(X - 1, Y - 1, cell + 2, cell + 2)
  }
  if (u > 0) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const n = F.rnd(i * 13.1 + j * 71.9 + seed), from = (n * 0.45 + (1 - j / ny) * 0.25) * d, f = t - a - from, k = 1 - c01(f / 0.5)
    if (f < 0 || k <= 0) continue
    g.globalAlpha = k; g.fillStyle = colours[Math.floor(n * 89) % colours.length]; g.fillRect(x - w / 2 + i * cell + (n - 0.5) * 90 * f, y - h / 2 + j * cell + 1500 * f * f, cell * k, cell * k); g.globalAlpha = 1
  }
  return u
}
/** A press that is felt: a ring of small dots runs outwards. */
M.ripple = (cv, t, a, { x = F.W / 2, y = F.H / 2, R = 320, colour = '#3f8cff', d = 0.7, cell = 18 } = {}) => {
  const u = c01((t - a) / d), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); if (u <= 0 || u >= 1) return
  const at = R * E.out(u), wide = R * 0.28; g.fillStyle = colour
  for (let i = -Math.ceil(R / cell); i <= R / cell; i++) for (let j = -Math.ceil(R / cell); j <= R / cell; j++) { const z = Math.exp(-(((Math.hypot(i, j) * cell - at) / wide) ** 2)) * (1 - u); if (z > 0.06) { g.beginPath(); g.arc(x + i * cell, y + j * cell, z * cell * 0.5, 0, 7); g.fill() } }
}
/** Liquid rises in a shape. e is a second copy of the shape in the liquid's colour, on top of the first. */
M.fill = (e, t, a, d = 0.9, { waves = 1.4, high = 0.07 } = {}) => {
  const u = E.sine(c01((t - a) / d)), A = high * Math.sin(Math.PI * u), pts = ['100% 101%', '0% 101%']
  for (let i = 0; i <= 24; i++) pts.push(`${((i / 24) * 100).toFixed(1)}% ${((1 - u * 1.02 + A * Math.sin((i / 24) * waves * 6.28 + t * 9)) * 100).toFixed(2)}%`)
  F.css(e, { visibility: u > 0 ? 'visible' : 'hidden', clipPath: u >= 1 ? 'none' : `polygon(${pts.join(',')})` })
}
/** A streak of light passes over a button or a pill. `e` lies over it, same size and corners, and clips. */
M.sheen = (e, t, a, d = 0.9, light = '#ffffffb0') => { const u = E.sine(c01((t - a) / d)); F.css(e, { visibility: u > 0 && u < 1 ? 'visible' : 'hidden', background: `linear-gradient(105deg,transparent ${(u * 160 - 50).toFixed(1)}%,${light} ${(u * 160 - 30).toFixed(1)}%,transparent ${(u * 160 - 10).toFixed(1)}%)` }) }

/* ------------------------------------------------------------------ places in space */

/** Three distances: z 0 far, small, slow; 1 the plane of the words; 2 near, large, out of focus, fast. Returns a pose. */
M.depth = (t, n, z, { x, y, vx = 0, vy = -14 } = {}) => { const s = lerp(0.55, 1, Math.min(1, z)) + Math.max(0, z - 1) * 0.9, v = 0.35 + z * 0.85; return { x: x + vx * v * t + F.drift(t, n) * 10 * v, y: y + vy * v * t + F.drift(t, n + 4) * 10 * v, s, b: z > 1 ? (z - 1) * 8 : z < 1 ? (1 - z) * 2 : 0, o: z < 1 ? 0.55 + 0.45 * z : 1 } }
/** Number i of n on a ring round x y. turn is in rounds a second. */
M.orbit = (t, i, n, { x = F.W / 2, y = F.H / 2, rx = 360, ry = rx, turn = 0.06, start = 0 } = {}) => { const a = (i / n + start + t * turn) * 6.2832 - 1.5708; return { x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry, r: Math.sin(t * 0.8 + i) * 6 } }
/** Tile i of a row that stops on tile `at` (a number that may be between two): the middle one is sharp and largest. */
M.carousel = (i, at, { x = F.W / 2, y = F.H / 2, gap = 420, near = 1, far = 0.84 } = {}) => { const q = Math.min(1, Math.abs(i - at)); return { x: x + (i - at) * gap, y, s: lerp(near, far, q), b: Math.max(0, Math.abs(i - at) - 1) * 5 + q, o: Math.abs(i - at) > 3 ? 0 : 1 } }
/** Notes that pile up, the newest on top. at is a list of the moments they come. */
M.pile = (i, t, at, { x = F.W / 2, y = F.H / 2, gap = 120, d = 0.5 } = {}) => { let below = 0; for (let j = i + 1; j < at.length; j++) below += F.p(t, at[j], at[j] + d, E.spring); const u = F.p(t, at[i], at[i] + d, E.spring); return { x, y: y + below * gap - (1 - u) * gap * 0.9, s: (0.9 + 0.1 * u) * (1 - Math.min(4, below) * 0.012), o: F.p(t, at[i], at[i] + 0.16, E.out) * (1 - 0.1 * Math.min(4, below)) } }
/** One row comes forward and the rest step back, a..b. */
M.lift = (rows, i, t, a, b = 1e9) => { const u = F.p(t, a, a + 0.45, E.spring) * (1 - F.p(t, b, b + 0.3, E.io)); rows.forEach((e, j) => F.css(e, j === i ? { scale: String(1 + 0.07 * u), boxShadow: u > 0.01 ? `0 ${(26 * u).toFixed(1)}px ${(60 * u).toFixed(1)}px rgba(17,19,24,${(0.16 * u).toFixed(3)})` : 'none', zIndex: '2' } : { opacity: String(1 - 0.68 * c01(u)), filter: u > 0.05 ? `blur(${(1.6 * c01(u)).toFixed(1)}px)` : 'none' })) }

/* ------------------------------------------------------------------ lines and pointers */

/** An SVG as large as the frame with one path that M.draw can draw. */
M.path = (root, d, { w = 4, colour = '#111318', cap = 'round' } = {}) => F.el(root, '', `<svg width="${F.W}" height="${F.H}" style="display:block;overflow:visible"><path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round" pathLength="1"/></svg>`).querySelector('path')
/** From one box to the next with two round corners, as in a diagram. */
M.wire = (x0, y0, x1, y1, r = 24) => { const m = (x0 + x1) / 2, s = Math.sign(y1 - y0) || 1, q = Math.min(r, Math.abs(y1 - y0) / 2, Math.abs(x1 - x0) / 2); return Math.abs(y1 - y0) < 1 ? `M${x0} ${y0}H${x1}` : `M${x0} ${y0}H${m - q}Q${m} ${y0} ${m} ${y0 + s * q}V${y1 - s * q}Q${m} ${y1} ${m + q} ${y1}H${x1}` }
/** A ring drawn by hand round something w by h: it overshoots its own start. */
M.scrawl = (x, y, w, h, seed = 1) => { const n = 26, turn = 1.12, p = Array.from({ length: n + 1 }, (_, i) => { const a = -2.3 + (i / n) * turn * 6.2832, k = 1 + 0.05 * (i / n) + (F.rnd(i * 0.37 + seed) - 0.5) * 0.02; return [x + Math.cos(a) * (w / 2) * k, y + Math.sin(a) * (h / 2) * k] }); let d = `M${p[0].map((v) => v.toFixed(1))}`; for (let i = 1; i < n; i++) d += `Q${p[i].map((v) => v.toFixed(1))} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`; return d }
/** Four corners of a viewfinder round a box. */
M.corners = (x, y, w, h, l = 60) => { const [a, b, c, d] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; return `M${a} ${b + l}V${b}H${a + l}M${c - l} ${b}H${c}V${b + l}M${c} ${d - l}V${d}H${c - l}M${a + l} ${d}H${a}V${d - l}` }
const SHAPE = {
  arrow: ['0 0 24 27', [3, 2], '<path d="M3 2l17.6 13.2-8.1 1-4.4 7.4z" fill="#111318" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>'],
  hand: ['0 0 30 34', [12.5, 3], '<path d="M10.2 17.5V5.2a2.3 2.3 0 0 1 4.6 0v8.2-1.1a2.2 2.2 0 0 1 4.4 0v1.6-.6a2.1 2.1 0 0 1 4.2 0v1.7-.3a2 2 0 0 1 4 0v7.4c0 5.4-3 9.4-8.6 9.4-4.6 0-6.8-1.8-8.8-5.2l-4.6-7.4c-1.5-2.5 1.5-4.6 3.4-2.7z" fill="#fff" stroke="#111318" stroke-width="1.7" stroke-linejoin="round"/><path d="M14.8 13.4v5M19.2 13.9v4.6M23.4 14.8v3.8" stroke="#111318" stroke-width="1.5" stroke-linecap="round"/>'],
  grab: ['0 0 30 34', [15, 12], '<path d="M8.8 18.5v-5a2.1 2.1 0 0 1 4.2 0v-1.6a2.2 2.2 0 0 1 4.4 0v.5a2.1 2.1 0 0 1 4.2 0v1.3a2 2 0 0 1 4 0v7.8c0 5.4-3 8.9-8.2 8.9-4.8 0-7.4-2-8.9-5.6l-1.2-3.1c-.9-2.300.2-4.3 1.5-3.2z" fill="#fff" stroke="#111318" stroke-width="1.7" stroke-linejoin="round"/><path d="M13 13.4v2.6M17.4 12.6v3.2M21.6 13.6v2.6" stroke="#111318" stroke-width="1.5" stroke-linecap="round"/>'],
}
/** A pointer: 'arrow', 'hand' or 'grab', h pixels high. Its tip is what M.point puts at x y. */
M.pointer = (root, kind = 'arrow', h = 110) => { const [v, [tx, ty], d] = SHAPE[kind], [, , w, vh] = v.split(' ').map(Number), e = F.el(root, '', `<svg viewBox="${v}" width="${(w * h) / vh}" height="${h}" style="display:block;overflow:visible;filter:drop-shadow(0 ${h * 0.03}px ${h * 0.05}px rgba(17,19,24,.25))">${d}</svg>`); e.tip = { ax: (tx / w) * 100, ay: (ty / vh) * 100 }; return e }
/** at(t) gives { x, y, o, s }; press 0..1 pushes it in. Blurred along its way like everything that travels. */
M.point = (e, t, at, press = 0) => F.fly(e, t, (u) => { const a = at(u); return { x: a.x, y: a.y, o: a.o ?? 1, s: (a.s ?? 1) * (1 - 0.14 * press), ...e.tip } })
/** What a hand carries hangs a little behind and tilts with the way it goes. at is the same function that moves the hand. */
M.held = (t, at, { dx = 0, dy = 0, late = 0.05 } = {}) => { const a = at(t - late), q = at(t - late - 1 / 30); return { x: a.x + dx, y: a.y + dy, r: Math.max(-14, Math.min(14, (a.x - q.x) * 0.28)) } }
})()
