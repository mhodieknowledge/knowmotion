/**
 * The film kit. A film is a page that sets `window.film = { length, seek(t) }`. Every frame is drawn from `t` alone and
 * nothing remembers the frame before, so frames can be drawn in any order, by several browsers at once, and scrubbed.
 * <html data-size="1080x1920"> gives the frame. Sizes are frame pixels; a thing is placed by its middle.
 * window.CUES holds a voice, if there is one: { id: { at, length, words: [{ w, s, e }] } }.
 */
const F = (window.F = {})
;(() => { // nothing but F and E is left behind, so a film may use any name
;[F.W, F.H] = (document.documentElement.dataset.size || '1080x1920').split('x').map(Number)
document.documentElement.style.setProperty('--W', F.W + 'px'); document.documentElement.style.setProperty('--H', F.H + 'px')
const { min, max, abs, sin, cos, exp, PI, pow } = Math
F.clamp = (x, a = 0, b = 1) => min(b, max(a, x))
F.mix = (a, b, x) => a + (b - a) * x
const E = (window.E = {
  lin: (x) => x,
  in: (x) => x * x * x,
  inQuart: (x) => x * x * x * x,
  out: (x) => 1 - pow(1 - x, 3),
  outQuint: (x) => 1 - pow(1 - x, 5),
  outExpo: (x) => (x >= 1 ? 1 : 1 - pow(2, -10 * x)),
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - pow(-2 * x + 2, 3) / 2),
  ioQuint: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - pow(-2 * x + 2, 5) / 2),
  sine: (x) => 0.5 - cos(PI * x) / 2,
  /** One small overshoot, then rest. */
  spring: (x) => (x >= 1 ? 1 : 1 - exp(-6.2 * x) * cos(7.2 * x)),
  bouncy: (x) => (x >= 1 ? 1 : 1 - exp(-5 * x) * cos(11 * x)),
})
/** How far through a..b, eased. */
F.p = (t, a, b, e = E.outExpo) => e(F.clamp((t - a) / (b - a)))
/** A value over time: F.k(t, [0, 10], [1, 20, E.io], [3, 5]). The ease belongs to the arrival. */
F.k = (t, ...k) => {
  if (t <= k[0][0]) return k[0][1]
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return F.mix(k[i - 1][1], k[i][1], (k[i][2] ?? E.ioQuint)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])))
  return k.at(-1)[1]
}
/** In at a, out at b. */
F.io = (t, a, b, din = 0.35, dout = 0.25) => F.p(t, a, a + din, E.out) * (1 - F.p(t, b, b + dout, E.in))
F.rnd = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
/** Slow wandering, from -1 to 1. */
F.drift = (t, n = 0) => (sin(t * 0.7 + n * 2.1) + sin(t * 0.43 + n * 5.3) * 0.6) / 1.6

F.el = (parent, cls = '', html = '', style = '') => {
  const e = document.createElement('div')
  e.className = 'a ' + cls
  e.innerHTML = html
  if (style) e.style.cssText += style
  parent.append(e)
  return e
}
const same = new WeakMap()
F.css = (e, o) => {
  let m = same.get(e)
  if (!m) same.set(e, (m = {}))
  for (const k in o) if (m[k] !== o[k]) k.startsWith('--') ? e.style.setProperty(k, (m[k] = o[k])) : (e.style[k] = m[k] = o[k])
}
const r = (n) => Math.round(n * 100) / 100
F.put = (e, { x = F.W / 2, y = F.H / 2, s = 1, sx = s, sy = s, r: rot = 0, rx = 0, ry = 0, z = 0, o = 1, b = 0, w, h, br, ax = 50, ay = 50, blur = '' }) => {
  if (o <= 0.003) return F.css(e, { visibility: 'hidden', opacity: '0' }) // both: a child may be visible inside a hidden parent
  const c = {
    visibility: 'visible',
    opacity: String(r(o)),
    transform: `translate(${r(x)}px,${r(y)}px) translate(-${ax}%,-${ay}%)` + (rx || ry || z ? ` perspective(2400px) translateZ(${r(z)}px) rotateX(${r(rx)}deg) rotateY(${r(ry)}deg)` : '') + (rot ? ` rotate(${r(rot)}deg)` : '') + ` scale(${Math.round(sx * 1e4) / 1e4},${Math.round(sy * 1e4) / 1e4})`,
    transformOrigin: `${ax}% ${ay}%`,
    filter: blur || (b > 0.25 ? `blur(${r(b)}px)` : 'none'),
  }
  if (w !== undefined) c.width = r(w) + 'px'
  if (h !== undefined) c.height = r(h) + 'px'
  if (br !== undefined) c.borderRadius = r(br) + 'px'
  F.css(e, c)
}
/** As put, from a function of time, with blur along the way it is travelling. */
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
svg.style.cssText = 'position:absolute;width:0;height:0'
let made = 0
const along = new WeakMap()
F.fly = (e, t, fn, much = 0.32) => {
  const a = fn(t), q = fn(t - 1 / 60)
  const vx = abs((a.x ?? F.W / 2) - (q.x ?? F.W / 2)), vy = abs((a.y ?? F.H / 2) - (q.y ?? F.H / 2)), vs = abs((a.s ?? 1) - (q.s ?? 1)) * 260
  const bx = min(26, max(0, vx - 9) * much), by = min(26, max(0, vy - 9) * much), bs = min(10, max(0, vs - 5) * much)
  if (bx + by + bs < 0.6) return F.put(e, a)
  let f = along.get(e)
  if (!f) {
    const id = 'mb' + made++
    svg.insertAdjacentHTML('beforeend', `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur/></filter>`)
    along.set(e, (f = { id, g: svg.lastChild.firstChild }))
  }
  const still = a.b ?? 0
  f.g.setAttribute('stdDeviation', `${r((bx + bs + still) / a.s || bx + bs + still)} ${r((by + bs + still) / a.s || by + bs + still)}`)
  F.put(e, { ...a, blur: `url(#${f.id})` })
}

/** Text as separate words (or letters), to be moved on their own. */
F.words = (e, text, by = ' ') => {
  e.innerHTML = ''
  return text.split(by).map((w, i, all) => {
    const s = document.createElement('span')
    s.style.cssText = 'display:inline-block;white-space:pre;will-change:transform'
    s.textContent = w
    e.append(s)
    if (by === ' ' && i < all.length - 1) e.append(' ')
    return s
  })
}
const hex = (c) => { c = c.replace('#', ''); if (c.length === 3) c = [...c].map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)) }
F.color = (a, b, x) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(F.mix(v, q[i], F.clamp(x)))).join(',')})` }
/** Words rise in the accent and settle in ink, each at its own time. `out` sends them up and away. */
F.rise = (spans, t, at, { from = '#7d8596', to = '#111318', dy = 54, d = 0.5, out = 1e9, gap = 0.03 } = {}) =>
  spans.forEach((s, i) => {
    const a = typeof at === 'function' ? at(i) : Array.isArray(at) ? (at[i] ?? at.at(-1)) : at + i * 0.075
    const x = F.p(t, a, a + d, E.outExpo), q = F.p(t, out + i * gap, out + i * gap + 0.26, E.in)
    F.css(s, { opacity: String(r(min(1, x * 1.15) * (1 - q))), transform: `translateY(${r((1 - x) * dy - q * 50)}px)`, filter: (1 - x) * 9 + q * 8 > 0.4 ? `blur(${r((1 - x) * 9 + q * 8)}px)` : 'none', color: F.color(from, to, F.p(t, a + 0.08, a + d, E.lin)) })
  })
/** Words that wait in grey and turn as they are spoken. */
F.speak = (spans, t, at, { off = 0.22, on = 1 } = {}) => spans.forEach((s, i) => F.css(s, { opacity: String(r(F.mix(off, on, F.p(t, at[i] - 0.05, at[i] + 0.18, E.out)))) }))

/** When each letter is typed: uneven, slower after a space. */
F.keys = (text, start, cps = 17, seed = 1) => { let t = start; return [...text].map((c, i) => (t += (0.55 + F.rnd(i + seed * 31) * 0.9) * (c === ' ' ? 1.25 : 1) / cps)) }
F.typed = (keys, t) => { let n = 0; while (n < keys.length && keys[n] <= t) n++; return n }

/** Large soft light on a small canvas, stretched. blobs: [colour, x, y, radius, how far it wanders], in 0..1. */
F.light = (cv, t, ground, blobs) => {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = ground
  g.fillRect(0, 0, W, H)
  blobs.forEach(([c, x, y, R, d = 0.08, o = 1], i) => {
    const cx = (x + F.drift(t, i * 3.7) * d) * W, cy = (y + F.drift(t, i * 3.7 + 9) * d * 0.7) * H, rad = R * W
    const G = g.createRadialGradient(cx, cy, 0, cx, cy, rad), [a, b, k] = hex(c)
    for (let j = 0; j <= 8; j++) G.addColorStop(j / 8, `rgba(${a},${b},${k},${o * pow(cos((j / 8) * PI / 2), 2)})`)
    g.fillStyle = G
    g.fillRect(0, 0, W, H)
  })
}
/** A band of colour passes down and leaves what is under it. Use on a cover laid over the element. */
F.wipe = (cover, x, colour) => {
  if (x >= 1 || x <= 0) return F.css(cover, { visibility: 'hidden' })
  const y = F.mix(-60, 160, x)
  F.css(cover, { visibility: 'visible', background: `linear-gradient(180deg, transparent ${y - 45}%, ${colour} ${y}%, ${colour} ${y + 60}%)` })
}
/** Things heard: [time, name, gain, pan]. The film fills it once; the mixer reads it. */
F.heard = []
F.hear = (t, name, gain = 1, pan = 0) => F.heard.push([Math.round(F.unclock(t) * 1000) / 1000, name, gain, pan])
/** Only for a film whose voice was read again after it was drawn (window.CLOCK): call t = F.clock(t) first in seek. Sounds follow by themselves. */
F.clock = (t) => { const c = window.CLOCK; if (!c) return t; const x = Math.min(Math.max(t * 50, 0), c.length - 1.001), i = Math.floor(x); return c[i] + (c[i + 1] - c[i]) * (x - i) }
F.unclock = (y) => { const c = window.CLOCK; if (!c) return y; let a = 0, b = c.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (c[m] <= y) a = m; else b = m } return (a + (c[b] > c[a] ? (y - c[a]) / (c[b] - c[a]) : 0)) / 50 }
/** The time a word is spoken: F.say('open', 'three') or F.say('open', 2); no word is the start of the line. */
F.say = (id, word, nth = 0) => {
  const c = window.CUES[id]
  if (word === undefined) return c.at
  if (word === 'end') return c.at + c.length
  const hit = typeof word === 'number' ? c.words[word] : c.words.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === word.toLowerCase())[nth]
  if (!hit) throw new Error(`"${word}" is not said in ${id}`)
  return c.at + hit.s
}
F.sayAll = (id) => window.CUES[id].words.map((w) => window.CUES[id].at + w.s)
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => document.body.append(svg)) : document.body.append(svg)
})()
