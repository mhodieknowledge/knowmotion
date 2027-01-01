// Two jobs on a picture that came back from an image maker, so that live words and a real screen can go inside it.
//   front   the subject cut off its plain backdrop, whatever colour that has: words go between the two
//   screen  the blank phone, card, board or sign at a point: its four corners for data-quad, and a mask that keeps fingers in front
import { promises as fs } from 'node:fs';

const work = async ({ src, job, box, at, bits, fill: most, type }) => {
  const im = new Image(); im.src = src; await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight, N = W * H, cv = new OffscreenCanvas(W, H), cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(im, 0, 0); const id = cx.getImageData(0, 0, W, H), d = id.data;
  const out = async q => { const b = await cv.convertToBlob({ type, quality: q }); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const blur = (a, r) => { // box blur, twice, for one plane
    const t = new Float32Array(N);
    for (let k = 0; k < 2; k++) {
      for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let x = -r; x < W; x++) { if (x + r < W) s += a[o + x + r]; if (x - r - 1 >= 0) s -= a[o + x - r - 1]; if (x >= 0) t[o + x] = s / (2 * r + 1); } }
      for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { if (y + r < H) s += t[(y + r) * W + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * W + x]; if (y >= 0) a[y * W + x] = s / (2 * r + 1); } }
    }
    return a;
  };
  const parts = (m, keep) => { // connected parts of a mask; keep(list) says which stay
    const l = new Int32Array(N), st = new Int32Array(N), list = []; let n = 0;
    for (let i = 0; i < N; i++) if (m[i] && !l[i]) { let p = 0, a = 0; st[p++] = i; l[i] = ++n; while (p) { const j = st[--p], x = j % W; a++; for (const k of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (k >= 0 && k < N && m[k] && !l[k]) { l[k] = n; st[p++] = k; } } list.push({ id: n, a }); }
    const ok = new Set(keep(list, l)); for (let i = 0; i < N; i++) m[i] = ok.has(l[i]) ? 1 : 0; return m;
  };

  if (job === 'screen') {
    const sx = Math.round(at[0] / 100 * W), sy = Math.round(at[1] / 100 * H), c = [0, 0, 0]; let n = 0;
    for (let y = -9; y < 10; y++) for (let x = -9; x < 10; x++) { const i = ((sy + y) * W + sx + x) * 4; for (let k = 0; k < 3; k++) c[k] += d[i + k]; n++; }
    c.forEach((v, k) => c[k] = v / n);
    const m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = Math.abs(d[i * 4] - c[0]) + Math.abs(d[i * 4 + 1] - c[1]) + Math.abs(d[i * 4 + 2] - c[2]) < 90 ? 1 : 0;
    parts(m, (_, l) => [l[sy * W + sx]]);
    // its four sides are the longest straight runs of its outline, two and two on opposite sides of the point;
    // so a white shirt that touches a white board does no harm, and round corners do not count
    const edge = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (m[i] && !(m[i - 1] && m[i + 1] && m[i - W] && m[i + W])) edge.push([x, y]); }
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, off = (L, p) => (p[0] - L[0]) * L[3] - (p[1] - L[1]) * L[2];
    const fit = P => { const n = P.length, mx = P.reduce((a, v) => a + v[0], 0) / n, my = P.reduce((a, v) => a + v[1], 0) / n; let xx = 0, xy = 0, yy = 0; for (const v of P) { xx += (v[0] - mx) ** 2; xy += (v[0] - mx) * (v[1] - my); yy += (v[1] - my) ** 2; } const a = .5 * Math.atan2(2 * xy, xx - yy); return [mx, my, Math.cos(a), Math.sin(a)]; };
    const lines = []; let left = edge;
    for (let k = 0; k < 8 && left.length > 60; k++) { let best = null, n = 0; const probe = left.length > 2500 ? left.filter((_, i) => i % Math.ceil(left.length / 2500) === 0) : left;
      for (let t = 0; t < 900; t++) { const a = probe[rnd() * probe.length | 0], b = probe[rnd() * probe.length | 0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < W * .05) continue; const L = [a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l]; let c = 0; for (const p of probe) if (Math.abs(off(L, p)) < 1.8) c++; if (c > n) { n = c; best = L; } }
      if (!best) break; let on = left.filter(p => Math.abs(off(best, p)) < 2.5); best = fit(on); on = left.filter(p => Math.abs(off(best, p)) < 2); best = fit(on); lines.push({ L: best, n: on.length, side: Math.sign(off(best, [sx, sy])) }); left = left.filter(p => Math.abs(off(best, p)) >= 5); }
    const ang = (a, b) => Math.acos(Math.min(1, Math.abs(a[2] * b[2] + a[3] * b[3]))), one = lines[0], along = lines.filter(l => ang(l.L, one.L) < .6), across = lines.filter(l => ang(l.L, one.L) >= .6);
    const pair = g => { const a = g[0], flip = l => l.L[2] * a.L[2] + l.L[3] * a.L[3] < 0 ? -l.side : l.side, b = g.find(l => flip(l) === -a.side); return b && [a.L, b.L]; }, A = pair(along), C = across.length && pair(across);
    if (!A || !C) return { fail: 'No surface with four straight sides at that point.' };
    const X = (a, b) => { const k = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / k; return [a[0] + a[2] * t, a[1] + a[3] * t]; };
    const q = [X(A[0], C[0]), X(A[0], C[1]), X(A[1], C[1]), X(A[1], C[0])], mid = [0, 1].map(k => q.reduce((a, v) => a + v[k], 0) / 4), round = q.map(p => [p, Math.atan2(p[1] - mid[1], p[0] - mid[0])]).sort((a, b) => a[1] - b[1]).map(v => v[0]);
    const tl = round.reduce((b, p, i) => p[0] + p[1] < round[b][0] + round[b][1] ? i : b, 0), Q = [0, 1, 2, 3].map(i => round[(tl + i) % 4]), quad = Q.map(p => [+(p[0] / W * 100).toFixed(2), +(p[1] / H * 100).toFixed(2)]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!m[i]) continue; for (let k = 0; k < 4; k++) { const a = Q[k], b = Q[(k + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / l < -1.5) { m[i] = 0; break; } } }
    // holes (a reflection, a camera dot) are filled; the edge is one pixel wider and soft
    const inv = new Uint8Array(N); for (let i = 0; i < N; i++) inv[i] = 1 - m[i]; parts(inv, (list) => list.filter(p => p.a > 6000).map(p => p.id));
    const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = 1 - inv[i]; blur(a, 1);
    for (let i = 0; i < N; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; d[i * 4 + 3] = Math.min(1, Math.max(0, a[i] * 3)) * 255; }
    cx.putImageData(id, 0, 0); return { quad, size: [W, H], colour: '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), data: await out() };
  }

  // front: the backdrop is a smooth colour field. Fit it, and what differs from it is the subject.
  const inBox = box ? i => { const x = i % W / W * 100, y = ((i / W) | 0) / H * 100; return x >= box[0] && x <= box[0] + box[2] && y >= box[1] && y <= box[1] + box[3]; } : () => true;
  const B = [0, 1, 2].map(() => new Float32Array(N)), G = [], st = Math.max(8, W >> 7), basis = (x, y) => { const r = []; for (let i = 0; i <= 4; i++) for (let j = 0; i + j <= 4; j++) r.push(x ** i * y ** j); return r; };
  for (let y = st >> 1; y < H; y += st) for (let x = st >> 1; x < W; x += st) { const i = (y * W + x) * 4; G.push({ b: basis(x / W * 2 - 1, y / H * 2 - 1), c: [d[i], d[i + 1], d[i + 2]], edge: x < W * .06 || x > W * .94 || y < H * .05 }); }
  const solve = (P) => { const n = 15, A = Array.from({ length: n }, () => new Float64Array(n + 3)); for (const p of P) for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += p.b[i] * p.b[j]; for (let k = 0; k < 3; k++) A[i][n + k] += p.b[i] * p.c[k]; } for (let i = 0; i < n; i++) A[i][i] += .05;
    for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;[A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < n + 3; c++) A[r][c] -= f * A[i][c]; } } return [0, 1, 2].map(k => A.map((r, i) => r[n + k] / r[i])); };
  const val = (C, b) => C.map(c => c.reduce((a, v, i) => a + v * b[i], 0)), gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  // start from the median colour of the rim, grow outwards
  const rim = G.filter(g => g.edge), med = [0, 1, 2].map(k => rim.map(g => g.c[k]).sort((a, b) => a - b)[rim.length >> 1]);
  let C, lim = 90, use = rim.filter(g => gap(g.c, med) < lim);
  for (let k = 0; k < 7; k++) { C = solve(use); lim = Math.max(20, lim * .8); use = G.filter(g => gap(g.c, val(C, g.b)) < lim); }
  // under the subject the field is only a guess: keep it inside the colours that were really seen
  const lo = [0, 1, 2].map(k => Math.min(...use.map(g => g.c[k])) - 6), hi = [0, 1, 2].map(k => Math.max(...use.map(g => g.c[k])) + 6);
  const D = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, b = val(C, basis(x / W * 2 - 1, y / H * 2 - 1)).map((v, k) => Math.min(hi[k], Math.max(lo[k], v))); for (let k = 0; k < 3; k++) B[k][i] = b[k];
    // a shadow is the backdrop made darker: compare after taking the brightness out, and count brightness for a third
    const p = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], f = Math.min(1.25, Math.max(.45, (p[0] * b[0] + p[1] * b[1] + p[2] * b[2]) / (b[0] ** 2 + b[1] ** 2 + b[2] ** 2 + 1))); D[i] = gap(p, b.map(v => v * f)) + gap(p, b) * .34; }
  const core = new Uint8Array(N); for (let i = 0; i < N; i++) core[i] = D[i] > 46 && inBox(i) ? 1 : 0;
  parts(core, l => { const m = Math.max(...l.map(p => p.a)); return l.filter(p => p.a > (bits ? N * .000012 : m * .02)).map(p => p.id); });
  const inv = new Uint8Array(N); for (let i = 0; i < N; i++) inv[i] = 1 - core[i]; parts(inv, l => l.filter(p => p.a > N * most / 100).map(p => p.id)); for (let i = 0; i < N; i++) core[i] = 1 - inv[i];
  const r = Math.max(2, Math.round(W / 700)), fill = Float32Array.from(core); blur(fill, r);
  const F = [0, 1, 2, 3].map(() => new Float32Array(N)); for (let i = 0; i < N; i++) if (fill[i] > .985) { F[3][i] = 1; for (let k = 0; k < 3; k++) F[k][i] = d[i * 4 + k]; } F.forEach(p => blur(p, r * 3));
  for (let i = 0; i < N; i++) { const e = fill[i]; let a = e > .985 ? 1 : 0; if (e > .004 && e <= .985) { if (F[3][i] > .0005) { let n = 0, q = 0; for (let k = 0; k < 3; k++) { const f = F[k][i] / F[3][i] - B[k][i]; n += (d[i * 4 + k] - B[k][i]) * f; q += f * f; } a = Math.min(1, Math.max(0, (n / (q + 1) - .06) / .88)); } else a = e > .5 ? 1 : e; if (e > .8) a = Math.max(a, (e - .8) * 5.4); }
    if (a > 0 && a < 1) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, Math.max(0, B[k][i] + (d[i * 4 + k] - B[k][i]) / Math.max(a, .12))); d[i * 4 + 3] = a * 255; }
  cx.putImageData(id, 0, 0); let s = 0; for (let i = 0; i < N; i++) s += d[i * 4 + 3]; return { covers: +(s / N / 2.55).toFixed(1), size: [W, H], data: await out(.93) };
};

const KIND = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg' }, ext = f => f.split('.').pop().toLowerCase();
export async function skeleton({ job, src, dst, at, box, bits, fill = .04, browser }) {
  if (!KIND[ext(src)] || !['png', 'webp'].includes(ext(dst))) throw new Error('The picture is a png, jpg or webp; the result is a png or webp.');
  const b = await browser();
  try {
    const p = await b.newPage(), r = await p.evaluate(work, { src: `data:${KIND[ext(src)]};base64,` + (await fs.readFile(src)).toString('base64'), job, at, box, bits, fill, type: KIND[ext(dst)] });
    if (r.fail) throw new Error(r.fail);
    await fs.writeFile(dst, Buffer.from(r.data, 'base64')); delete r.data; return r;
  } finally { await b.close(); }
}
