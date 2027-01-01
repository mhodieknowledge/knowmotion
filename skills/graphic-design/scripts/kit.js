// The laying-out half of the poster kit: type to width, a flat thing on a leaning one, stepped panels, QR codes. Everything works in units: 1 is 1 % of the poster's width.
// Load it at the end of <body>; window.K has the helpers, and [data-fit] is done by itself.
(() => {
const NS = 'http://www.w3.org/2000/svg';
const css = getComputedStyle(document.documentElement);
const W = +css.getPropertyValue('--w') || 1080, H = +css.getPropertyValue('--h') || 1350, U = W / 100;
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
};
const n = v => +v.toFixed(3);

const K = {
  W, H, U, h: H / U, el,

  // Any polygon with round corners, inner corners too. r is one radius or one for each point.
  round(pts, r = 3) {
    const L = pts.length; let d = '';
    for (let i = 0; i < L; i++) {
      const p = pts[i], a = pts[(i + L - 1) % L], b = pts[(i + 1) % L];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
      const half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2;
      let R = Array.isArray(r) ? r[i] : r, cut = R / Math.tan(half);
      const max = Math.min(la, lb) / 2; if (cut > max) { cut = max; R = cut * Math.tan(half); }
      const cross = ua[0] * ub[1] - ua[1] * ub[0];
      d += `${i ? 'L' : 'M'}${n(p[0] + ua[0] * cut)} ${n(p[1] + ua[1] * cut)}`;
      if (R > .001) d += `A${n(R)} ${n(R)} 0 0 ${cross < 0 ? 1 : 0} ${n(p[0] + ub[0] * cut)} ${n(p[1] + ub[1] * cut)}`;
    }
    return d + 'Z';
  },

  // Stepped panel: boxes [x, y, w, h] that touch or overlap become one shape with round outer and inner corners.
  panel(boxes, r = 4) {
    const xs = [...new Set(boxes.flatMap(b => [b[0], b[0] + b[2]]))].sort((a, b) => a - b);
    const ys = [...new Set(boxes.flatMap(b => [b[1], b[1] + b[3]]))].sort((a, b) => a - b);
    const full = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1 && boxes.some(b => b[0] <= xs[i] && b[0] + b[2] >= xs[i + 1] && b[1] <= ys[j] && b[1] + b[3] >= ys[j + 1]);
    const next = new Map(), key = (i, j) => i + ',' + j, add = (a, b) => next.set(key(...a), [...(next.get(key(...a)) || []), b]);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) if (full(i, j)) {
      if (!full(i, j - 1)) add([i, j], [i + 1, j]);
      if (!full(i + 1, j)) add([i + 1, j], [i + 1, j + 1]);
      if (!full(i, j + 1)) add([i + 1, j + 1], [i, j + 1]);
      if (!full(i - 1, j)) add([i, j + 1], [i, j]);
    }
    let out = '';
    while (next.size) {
      const start = next.keys().next().value; let at = start; const loop = [];
      do { const [i, j] = at.split(',').map(Number); loop.push([xs[i], ys[j]]); const to = next.get(at); const q = to.pop(); if (!to.length) next.delete(at); at = key(...q); } while (at !== start);
      const c = loop.filter((p, i) => { const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length]; return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1])); });
      out += K.round(c, r);
    }
    return out;
  },

  // Set a line so that it is exactly `width` units wide.
  fit(node, width) {
    const s = document.createElement('span'); s.style.cssText = 'display:inline-block;white-space:nowrap'; s.append(...node.childNodes); node.append(s);
    const now = s.offsetWidth / U, size = parseFloat(getComputedStyle(node).fontSize) / U;
    node.style.setProperty('--s', n(size * width / now)); node.style.whiteSpace = 'nowrap';
  },

  // QR code as one path in a box of `size` units, quiet zone not included. Level M, up to 213 characters.
  qr(text, size = 14) {
    const data = [...new TextEncoder().encode(text)], ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const raw = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; };
    let v = 1; for (; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + data.length * 8 <= (Math.floor(raw(v) / 8) - ECC[v] * BL[v]) * 8) break;
    if (v > 10) throw new Error('Too long for this QR code: shorten the address.');
    const cap = (Math.floor(raw(v) / 8) - ECC[v] * BL[v]) * 8, bits = [], put = (x, l) => { for (let i = l - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(b => put(b, 8)); put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
    const bytes = []; for (let i = 0; i < bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
    const gen = d => { const r = Array(d).fill(0); r[d - 1] = 1; let root = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
    const G = gen(ECC[v]), rem = b => { const r = G.map(() => 0); for (const x of b) { const f = x ^ r.shift(); r.push(0); G.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
    const all = Math.floor(raw(v) / 8), nb = BL[v], short = nb - all % nb, len = Math.floor(all / nb), blocks = []; let k = 0;
    for (let i = 0; i < nb; i++) { const d = bytes.slice(k, k + len - ECC[v] + (i < short ? 0 : 1)); k += d.length; const e = rem(d); if (i < short) d.push(null); blocks.push([...d, ...e]); }
    const words = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach(b => { if (b[i] !== null) words.push(b[i]); });
    const N = v * 4 + 17, M = [...Array(N)].map(() => Array(N).fill(0)), fix = [...Array(N)].map(() => Array(N).fill(0)), set = (x, y, b) => { M[y][x] = b ? 1 : 0; fix[y][x] = 1; };
    for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && y >= 0 && x < N && y < N) set(x, y, d !== 2 && d !== 4); }
    if (v > 1) { const c = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (c * 2 - 2)) * 2, pos = [6]; for (let p = N - 7; pos.length < c; p -= st) pos.splice(1, 0, p); pos.forEach((a, i) => pos.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === c - 1) || (i === c - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
    const format = mask => { let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = (mask << 10 | r) ^ 0x5412, g = i => (b >>> i) & 1; for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i)); set(8, N - 8, 1); };
    format(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, (b >>> i) & 1); set(c, a, (b >>> i) & 1); } }
    let i = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < N; vert++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - vert : vert; if (!fix[y][x] && i < words.length * 8) { M[y][x] = (words[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
    const rule = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const flip = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fix[y][x] && rule[m](x, y) === 0) M[y][x] ^= 1; };
    const score = () => { let s = 0; for (const T of [M, M[0].map((_, c) => M.map(r => r[c]))]) for (const row of T) { let run = 1; for (let c = 1; c <= N; c++) { if (c < N && row[c] === row[c - 1]) run++; else { if (run >= 5) s += run - 2; run = 1; } } const t = row.join(''); for (const p of ['10111010000', '00001011101']) for (let q = t.indexOf(p); q >= 0; q = t.indexOf(p, q + 1)) s += 40; } for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) if (M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) s += 3; const dark = M.flat().reduce((a, b) => a + b, 0); return s + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10; };
    let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); format(m); const s = score(); if (s < low) { low = s; best = m; } flip(m); }
    flip(best); format(best);
    const c = size / N; let d = ''; M.forEach((row, y) => { for (let x = 0; x < N; x++) if (row[x]) { let e = x; while (row[e + 1]) e++; d += `M${n(x * c)} ${n(y * c)}h${n((e - x + 1) * c)}v${n(c)}h${n(-(e - x + 1) * c)}z`; x = e; } });
    return d;
  },
};
window.K = K;
// A flat thing laid on a leaning one: data-quad="x,y x,y x,y x,y" (top left, top right, bottom right, bottom left, in % of
// the parent). Made for a real screen in the blank phone of a picture; `poster.mjs screen` prints the corners and the mask.
K.quad = el => {
  const P = el.offsetParent || el.parentNode, W = P.clientWidth, H = P.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
  const [a, b, c, d] = el.dataset.quad.trim().split(/\s+/).map(p => p.split(',').map(Number)).map(([x, y]) => [x / 100 * W, y / 100 * H]);
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1], n = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / n, k = (dx1 * sy - sx * dy1) / n;
  const A = b[0] - a[0] + g * b[0], B = d[0] - a[0] + k * d[0], D = b[1] - a[1] + g * b[1], E = d[1] - a[1] + k * d[1];
  Object.assign(el.style, { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `matrix3d(${[A / w, D / w, 0, g / w, B / h, E / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0, 1].join()})` });
};
// Lines of one width: data-fit="84" sets the text 84 units wide, once its font is in.
K.ready = document.fonts.ready.then(async () => {
  await Promise.all([...document.querySelectorAll('[data-fit]')].map(async e => { const s = getComputedStyle(e); await document.fonts.load(`${s.fontStyle} ${s.fontWeight} 40px ${s.fontFamily}`, e.textContent); K.fit(e, +e.dataset.fit); }));
  await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); document.querySelectorAll('[data-quad]').forEach(K.quad);
});
})();
