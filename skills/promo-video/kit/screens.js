/**
 * Real screens in a film. Load shots/shots.js (made by scripts/shots.mjs), film.js and moves.js first. Boxes are measured on the
 * page itself, so a ring always lands on the thing it is about. Point at something only while the camera stands still.
 * A pose is { x, y, s }: where the middle of the shot is on the stage, and how much larger than on the device it is.
 */
const P = (window.P = {})
;(() => {
const box = (e, b) => (b === undefined ? [0, 0, e.shot.w, e.shot.h] : Array.isArray(b) ? b : e.shot.boxes[b] ?? (() => { throw new Error(`${e.name} has no box "${b}". It has: ${Object.keys(e.shot.boxes).join(', ')}`) })())
/** The picture of one state, as large as on the device. br rounds its corners; of cuts a piece out of it. */
P.shot = (root, name, { br = 0, of, shadow = false } = {}) => {
  const q = window.SHOTS?.[name]; if (!q) throw new Error(`There is no shot "${name}"`)
  const [x, y, w, h] = Array.isArray(of) ? of : of ? q.boxes[of] : [0, 0, q.w, q.h]
  const e = F.el(root, '', `<img src="${q.src}" alt="" style="position:absolute;left:${-x}px;top:${-y}px;width:${q.w}px;height:${q.h}px;max-width:none">`, `width:${w}px;height:${h}px;overflow:hidden;border-radius:${br}px;${shadow ? 'box-shadow:0 24px 70px rgba(17,19,24,.16);' : ''}`)
  e.name = name; e.cut = [x, y, w, h]; e.shot = q
  return e
}
/** The pose that brings a box (a name or [x, y, w, h]) to x y, as wide as `wide` of the frame, and no taller than `tall` of it. */
P.frame = (e, b, { x = F.W / 2, y = F.H / 2, wide = 0.84, tall = 0.7 } = {}) => { const [bx, by, w, h] = box(e, b), [cx, cy, cw, ch] = e.cut, s = Math.min((wide * F.W) / w, (tall * F.H) / h); return { x: x - (bx + w / 2 - cx - cw / 2) * s, y: y - (by + h / 2 - cy - ch / 2) * s, s } }
/** From pose to pose: P.pose(t, [0, a], [1.2, b], [3, b], [3.6, c, E.io]). Zoom goes by proportion, so that it feels even. */
P.pose = (t, ...k) => {
  if (t <= k[0][0]) return k[0][1]
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const [a, b] = [k[i - 1][1], k[i][1]], u = (k[i][2] ?? E.ioQuint)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])), s = a.s * Math.pow(b.s / a.s, u), v = Math.abs(b.s / a.s - 1) < 0.02 ? u : (s - a.s) / (b.s - a.s); return { x: F.mix(a.x, b.x, v), y: F.mix(a.y, b.y, v), s } }
  return k.at(-1)[1]
}
/** Puts a shot in its pose, blurred while it travels. o fades it. */
P.put = (e, t, at, { o = 1, r = 0 } = {}) => F.fly(e, t, (u) => ({ ...at(u), o: typeof o === 'function' ? o(u) : o, r }))
/** Where a box of the shot is on the stage in a pose: { x, y, w, h }, x y its middle. */
P.rect = (e, b, pose) => { const [bx, by, w, h] = box(e, b), [cx, cy, cw, ch] = e.cut; return { x: pose.x + (bx + w / 2 - cx - cw / 2) * pose.s, y: pose.y + (by + h / 2 - cy - ch / 2) * pose.s, w: w * pose.s, h: h * pose.s } }
/** The next state of the same screen over this one: quick, and only after the press that causes it. Both shots get the same pose. */
P.swap = (next, t, at, d = 0.16) => F.p(t, at, at + d, E.out)

/** A ring that closes round a rect, a..b. */
P.ring = (root, colour = '#ff5a36', w = 7) => F.el(root, '', '', `border:${w}px solid ${colour}`)
P.around = (e, t, a, b, q, { pad = 16, br = 26 } = {}) => { const u = F.p(t, a, a + 0.45, E.spring), v = F.p(t, b, b + 0.22, E.in), g = (1 - u) * 90 + v * 24; F.put(e, { x: q.x, y: q.y, w: q.w + 2 * pad + g, h: q.h + 2 * pad + g, br: br + g / 2, o: t < a ? 0 : Math.min(1, u * 1.6) * (1 - v) }) }
/** Everything but the rect goes dark. */
P.dark = (root, colour = 'rgba(13,15,20,.62)') => F.el(root, '', '', `box-shadow:0 0 0 4000px ${colour}`)
P.light = (e, t, a, b, q, { pad = 18, br = 28 } = {}) => { const u = F.p(t, a, a + 0.5, E.out) * (1 - F.p(t, b, b + 0.3, E.io)), g = (1 - F.p(t, a, a + 0.5, E.outExpo)) * 220; F.put(e, { x: q.x, y: q.y, w: q.w + 2 * pad + g, h: q.h + 2 * pad + g, br: br + g / 2, o: u }) }
/** A few words that stand beside a rect: side 'top', 'bottom', 'left' or 'right'. e is any element made with F.el. */
P.beside = (e, t, a, b, q, { side = 'bottom', gap = 46 } = {}) => { const u = F.p(t, a, a + 0.5, E.spring), v = F.p(t, b, b + 0.2, E.in), d = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }[side], w = e.offsetWidth / 2, h = e.offsetHeight / 2; F.put(e, { x: q.x + d[0] * (q.w / 2 + gap + w - (1 - u) * 40), y: q.y + d[1] * (q.h / 2 + gap + h - (1 - u) * 40), s: 0.8 + 0.2 * u, o: t < a ? 0 : Math.min(1, u * 1.5) * (1 - v) }) }
/** A plain phone with a shot in it, which P.scroll moves. top leaves room for the phone's own bar, in the colour ground. */
P.phone = (root, name, { wide = 390, high = 844, bezel = 14, colour = '#0e1014', top = 0, ground = '#fff' } = {}) => {
  const e = F.el(root, '', '', `width:${wide + bezel * 2}px;height:${high + bezel * 2}px;border-radius:${62 + bezel}px;background:${colour};box-shadow:0 40px 90px rgba(17,19,24,.24),inset 0 0 0 2px rgba(255,255,255,.14)`), s = F.el(e, '', '', `left:${bezel}px;top:${bezel}px;width:${wide}px;height:${high}px;border-radius:62px;overflow:hidden;background:${ground}`)
  e.shotEl = P.shot(s, name); e.top = top; P.scroll(e, 0); F.el(s, '', '', `left:${wide / 2 - 58}px;top:12px;width:116px;height:34px;border-radius:20px;background:${colour}`); return e
}
P.scroll = (e, y) => F.css(e.shotEl, { transform: `translateY(${(e.top - y).toFixed(2)}px)` })

/** A presenter's pictures (made by voice.py apart; load footage.js). Put the result like anything else, and in seek: await P.roll(e, t). */
P.footage = (root, { w = F.W, h = F.H, ...q } = window.FOOTAGE) => { const e = F.el(root, '', `<img alt="" style="width:100%;height:100%;object-fit:cover;display:block">`, `width:${w}px;height:${h}px;overflow:hidden`); e.q = q; e.pic = e.firstChild; e.pic.src = `${q.folder}/0001.jpg`; e.kept = new Map(); return e }
/** Shows the picture of second t of the clip. Seek must be async and wait for it. */
P.roll = async (e, t) => {
  const { folder, fps, frames } = e.q, n = F.clamp(Math.floor(t * fps + 1e-4) + 1, 1, frames), src = `${folder}/${String(n).padStart(4, '0')}.jpg`
  if (!e.kept.has(n)) { const i = new Image(); i.src = src; e.kept.set(n, i.decode()); if (e.kept.size > 14) e.kept.delete(e.kept.keys().next().value) }
  await e.kept.get(n); if (e.pic.getAttribute('src') !== src) { e.pic.src = src; await e.pic.decode() }
}
})()
