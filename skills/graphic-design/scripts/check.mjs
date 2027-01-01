// Looks at a finished poster as pixels, not as code. Every text is drawn three times (in place, taken away, alone),
// so contrast, covered letters and collisions are measured on what is really seen, also over pictures, gradients and turns.
//
// Marks that the page may carry, each a statement that something is meant:
//   data-ghost   decoration, not for reading          data-art      letters that are the picture (broken, fading, cut, drawn);
//                                                              data-art="60" gives the size of drawn ones
//   data-bleed   may run over the edge                data-behind   something may stand in front of part of it
//   data-overlap may touch other text                 data-fine     legal line, may be small
//   data-face    (on any element) a face: no text on it
import path from 'node:path';
import { promises as fs } from 'node:fs';

export const LIMIT = { small: 1.7, smallish: 2.1, fine: 1.35, head: 5, ratio: 1.8, contrast: 4.5, contrastBig: 3, big: 4, margin: 4, families: 3, sizes: 7, words: 55, quiet: .36, hues: 2 };

export async function check({ file, browser, open, shot, opt }) {
  const b = await browser(), bad = [], warn = [], ok = [];
  try {
    const p = await open(b, file), [W, H] = p.size, lab = await b.newPage(); p.faults.forEach(f => bad.push(f));
    await p.page.addStyleTag({ content: `.__off,.__off *{-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important;text-decoration-color:transparent!important}
      .__off.__clip,.__off .__clip{background:none!important} svg .__off,svg .__off *{fill:transparent!important;stroke:transparent!important}
      .__solo *{visibility:hidden!important} .__solo .__me,.__solo .__me *{visibility:visible!important;opacity:1!important;-webkit-text-fill-color:#000!important;background:none!important;border-color:transparent!important;box-shadow:none!important;text-shadow:none!important;fill:#000!important;filter:none!important;mix-blend-mode:normal!important}
      .__solo,.__solo body,.__solo .poster{background:#fff!important} .__solo .poster{visibility:hidden} .__solo *::before,.__solo *::after{display:none!important} .__solo :has(.__me){opacity:1!important;mix-blend-mode:normal!important;filter:none!important;mask-image:none!important}` });
    const texts = await p.page.evaluate(W => {
      const out = [], poster = document.querySelector('.poster'); let id = 0;
      const direct = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      const has = (e, a) => !!e.closest(`[data-${a}]`);
      const visit = e => {
        if (e.closest('[aria-hidden="true"]') && !(e instanceof SVGElement && e.tagName === 'text')) { if (!e.querySelector?.('text')) return; }
        const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || ['SCRIPT', 'STYLE', 'defs', 'DEFS'].includes(e.tagName)) return;
        if (!direct(e) && ![...e.children].some(c => getComputedStyle(c).display.startsWith('inline') && c.textContent.trim() && !(e instanceof SVGElement))) { [...e.children].forEach(visit); return; }
        const inner = [e, ...e.querySelectorAll('*')].filter(direct), sizes = inner.map(x => { const s = parseFloat(getComputedStyle(x).fontSize); return x instanceof SVGElement ? s * Math.hypot(x.getScreenCTM().a, x.getScreenCTM().b) : s; });
        [e, ...e.querySelectorAll('*')].forEach(x => { if (getComputedStyle(x).webkitBackgroundClip === 'text') x.classList.add('__clip'); });
        e.dataset.tid = ++id; const r = e.getBoundingClientRect();
        out.push({ id, text: (e.getAttribute('aria-label') || e.innerText || e.textContent).replace(/\s+/g, ' ').trim(), min: Math.min(...sizes) / W * 100, max: +e.dataset.art || Math.max(...sizes) / W * 100, fonts: [...new Set(inner.map(x => getComputedStyle(x).fontFamily.split(',')[0].replace(/["']/g, '')))], r: [r.x, r.y, r.width, r.height], ghost: has(e, 'ghost'), art: has(e, 'art'), bleed: has(e, 'bleed'), behind: has(e, 'behind'), overlap: has(e, 'overlap'), fine: has(e, 'fine') });
      };
      visit(poster); return out;
    }, W);
    const faces = await p.page.evaluate(() => [...document.querySelectorAll('[data-face]')].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    const loaded = await p.page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')));
    await lab.evaluate(() => {
      const data = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); };
      const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = (d, i) => .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]);
      window.masks = {};
      window.text = async (id, all, off, solo, x0, y0, tile) => {
        const T = new Map();
        const A = await data(all), B = await data(off), S = await data(solo), w = A.width, h = A.height, c = [], m = []; let core = 0, seen = 0, x1 = 1e9, y1 = 1e9, x2 = -1, y2 = -1;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (S.data[i] > 150) continue; m.push((y + y0) * 10000 + x + x0); x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); if (S.data[i] > 70) continue; core++; const a = lum(A.data, i), b = lum(B.data, i), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); c.push(k); const q = (y / tile | 0) * 1000 + (x / tile | 0); if (!T.has(q)) T.set(q, []); T.get(q).push(k); if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) > 14) seen++; }
        masks[id] = new Set(m); c.sort((a, b) => a - b); let worst = 99; for (const v of T.values()) if (v.length > tile) { v.sort((a, b) => a - b); worst = Math.min(worst, v[v.length >> 1]); }
        return { core, worst, contrast: c[Math.floor(c.length * .12)] || 0, seen: core ? seen / core : 0, box: x2 < 0 ? null : [x1 + x0, y1 + y0, x2 + x0, y2 + y0] };
      };
      window.hit = (a, b) => { let n = 0; const A = masks[a], B = masks[b]; for (const v of A.size < B.size ? A : B) { const o = A.size < B.size ? B : A; if (o.has(v) || o.has(v + 3) || o.has(v - 3) || o.has(v + 30000) || o.has(v - 30000)) n++; } return n; };
      window.whole = async s => {
        const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const w = 150, h = Math.round(150 * i.height / i.width), c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, L = [], bins = Array(24).fill(0);
        for (let k = 0; k < d.length; k += 4) { const r = d[k] / 255, gg = d[k + 1] / 255, b = d[k + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), q = mx - mn; L.push(.2126 * r + .7152 * gg + .0722 * b); if (q > .18 && mx > .2) { let u = mx === r ? ((gg - b) / q + 6) % 6 : mx === gg ? (b - r) / q + 2 : (r - gg) / q + 4; bins[Math.floor(u * 4) % 24]++; } }
        const B = 6; let calm = 0, all = 0; for (let y = 0; y + B < h; y += B) for (let x = 0; x + B < w; x += B) { let s2 = 0; for (let yy = y; yy < y + B; yy++) for (let xx = x; xx < x + B; xx++) s2 += Math.abs(L[yy * w + xx] - L[(yy + 1) * w + xx]) + Math.abs(L[yy * w + xx] - L[yy * w + xx + 1]); all++; if (s2 / 36 < .02) calm++; }
        // neighbouring bins are one hue: start at the emptiest bin and read round
        const t = bins.map(v => v / (w * h)), s0 = t.indexOf(Math.min(...t)), hues = []; let cur = null; for (let k = 1; k <= 24; k++) { const j = (s0 + k) % 24; if (t[j] > .004) { if (cur && cur.n < 4) { cur.v += t[j]; cur.n++; if (t[j] > cur.top) { cur.top = t[j]; cur.at = j; } } else hues.push(cur = { v: t[j], top: t[j], at: j, n: 1 }); } else cur = null; }
        return { quiet: calm / all, hues: hues.filter(x => x.v > .02).map(x => [Math.round(x.at * 15 + 7), x.v]) };
      };
    });

    const read = texts.filter(t => !t.ghost && !t.art), name = t => `"${t.text.length > 34 ? t.text.slice(0, 32) + '…' : t.text}"`;
    for (const t of read) {
      const x = Math.max(0, Math.floor(t.r[0] - 6)), y = Math.max(0, Math.floor(t.r[1] - 24)), clip = { x, y, width: Math.max(1, Math.min(W, Math.ceil(t.r[0] + t.r[2] + 6)) - x), height: Math.max(1, Math.min(H, Math.ceil(t.r[1] + t.r[3] + 24)) - y) };
      if (x >= W || y >= H || t.r[0] + t.r[2] <= 0 || t.r[1] + t.r[3] <= 0) { bad.push(`${name(t)} lies outside the poster.`); continue; }
      const grab = async (on, cls) => { await p.page.evaluate(([id, on, cls]) => { const e = document.querySelector(`[data-tid="${id}"]`); document.documentElement.classList.toggle('__solo', on && cls === '__me'); e.classList.toggle(cls, on); }, [t.id, on, cls]); };
      const all = await p.page.screenshot({ clip }); await grab(true, '__off'); const off = await p.page.screenshot({ clip }); await grab(false, '__off'); await grab(true, '__me'); const solo = await p.page.screenshot({ clip }); await grab(false, '__me');
      Object.assign(t, await lab.evaluate(([id, a, b, c, x, y, q]) => text(id, a, b, c, x, y, q), [t.id, all.toString('base64'), off.toString('base64'), solo.toString('base64'), x, y, Math.max(12, t.min / 100 * W * .9)]));
      if (!t.core) continue;
      const lim = t.fine ? LIMIT.fine : LIMIT.small;
      if (t.min < lim) bad.push(`${name(t)} is ${t.min.toFixed(1)} % of the width: too small for a phone (at least ${lim}).`); else if (!t.fine && t.min < LIMIT.smallish) warn.push(`${name(t)} is ${t.min.toFixed(1)} %: small, fine only if nobody needs it.`);
      const c = t.min >= LIMIT.big ? LIMIT.contrastBig : LIMIT.contrast;
      if (t.seen < .9 && !t.behind) bad.push(`${name(t)}: ${Math.round((1 - t.seen) * 100)} % of its letters are covered or the same colour as the ground.`);
      else if (t.contrast < c && !t.behind) (t.contrast < c * .8 ? bad : warn).push(`${name(t)} has contrast ${t.contrast.toFixed(1)}, wanted ${c}.`);
      else if (t.worst < c * .55 && !t.behind && !t.art) warn.push(`One part of ${name(t)} has a contrast of only ${t.worst.toFixed(1)}: it runs onto something else there.`);
      const [x1, y1, x2, y2] = t.box, m = Math.min(x1, y1, W - 1 - x2, H - 1 - y2) / W * 100;
      if (!t.bleed) { if (m < .3) bad.push(`${name(t)} is cut off by the edge.`); else if (m < LIMIT.margin) warn.push(`${name(t)} is ${m.toFixed(1)} % from the edge: 6 to 9 looks meant, under ${LIMIT.margin} looks like a mistake.`); }
      for (const f of faces) { const ox = Math.min(x2, f[0] + f[2]) - Math.max(x1, f[0]), oy = Math.min(y2, f[1] + f[3]) - Math.max(y1, f[1]); if (ox > 4 && oy > 4) bad.push(`${name(t)} runs over a face.`); }
    }
    for (let i = 0; i < read.length; i++) for (let j = i + 1; j < read.length; j++) { const a = read[i], b2 = read[j]; if (!a.box || !b2.box || a.overlap || b2.overlap) continue; if (a.box[0] > b2.box[2] + 4 || b2.box[0] > a.box[2] + 4 || a.box[1] > b2.box[3] + 4 || b2.box[1] > a.box[3] + 4) continue; if (await lab.evaluate(([x, y]) => hit(x, y), [a.id, b2.id]) > 12) bad.push(`${name(a)} and ${name(b2)} touch.`); }

    const real = texts.filter(t => !t.ghost), sizes = [...new Set(read.flatMap(t => [t.max, t.min]).map(s => Math.round(s * 4) / 4))].sort((a, b) => b - a), head = Math.max(0, ...real.map(t => t.max)), second = sizes.find(s => s < head * .8), fams = [...new Set(real.flatMap(t => t.fonts))];
    if (head < LIMIT.head) warn.push(`The largest type is ${head.toFixed(1)} %. Headlines in the references start at ${LIMIT.head}; one or two words go to 12 to 26.`); else ok.push(`Headline ${head.toFixed(1)} %`);
    if (second && head / second < LIMIT.ratio) warn.push(`Headline and next size are ${head.toFixed(1)} and ${second.toFixed(1)}: too alike, make one clearly larger (times ${LIMIT.ratio} or more).`);
    if (fams.length > LIMIT.families) bad.push(`${fams.length} typefaces (${fams.join(', ')}): two are enough, a third only for data or one written word.`); else ok.push(`${fams.join(' + ')}`);
    for (const f of fams) if (!loaded.includes(f)) bad.push(`The font "${f}" is not loaded; a stand-in is shown.`);
    if (sizes.length > LIMIT.sizes) warn.push(`${sizes.length} type sizes (${sizes.map(s => s.toFixed(1)).join(', ')}): four to six read as one system.`);
    const words = real.map(t => t.text).join(' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length; if (words > LIMIT.words) warn.push(`${words} words. The strongest references have 8 to 30.`); else ok.push(`${words} words`);
    const say = real.map(t => t.text).join(' \n '), seen = {}; for (const k of say.match(/\+?\d[\d ()-]{7,}\d|\b[\w-]+(?:\.[\w-]+)*\.(?:com|co|org|net|io|app|africa|[a-z]{2})(?:\.[a-z]{2})?\b/gi) || []) { const q = k.replace(/\s/g, '').toLowerCase(); seen[q] = (seen[q] || 0) + 1; } for (const k in seen) if (seen[k] > 1) warn.push(`${k} stands there ${seen[k]} times.`);
    if (/lorem|headline goes|your (text|logo) here/i.test(say)) bad.push('There is still placeholder text.');
    const g = await lab.evaluate(s => whole(s), (await shot(p)).toString('base64')), photo = await p.page.evaluate(() => !!document.querySelector('img,image')), HN = h => ['red', 'orange', 'yellow', 'lime', 'green', 'mint', 'cyan', 'sky', 'blue', 'violet', 'magenta', 'pink'][Math.floor(((h + 15) % 360) / 30)];
    const hues = g.hues.filter(([h]) => !photo || h > 48 && h < 340);
    (hues.length > LIMIT.hues ? warn : ok).push(`${hues.length} hue${hues.length === 1 ? '' : 's'}${photo ? ' besides skin and wood' : ''}${hues.length ? ` (${hues.map(([h, v]) => `${HN(h)} ${Math.round(v * 100)} %`).join(', ')})` : ''}${hues.length > LIMIT.hues ? '. In 103 of 140 references it is one or none.' : ''}`);
    (g.quiet < LIMIT.quiet ? warn : ok).push(`${Math.round(g.quiet * 100)} % calm area${g.quiet < LIMIT.quiet ? ': nine of ten references have more than 37 %, half have 49 % or more' : ''}`);
    const phone = file.replace(/\.html$/, '-phone.png'), q = await open(b, file, 390 / W); await shot(q, { path: phone }); await q.close();

    if (opt.json) console.log(JSON.stringify({ bad, warn, ok }, null, 1));
    else { bad.forEach(x => console.log('  x ', x)); warn.forEach(x => console.log('  ? ', x)); console.log('  ok', ok.join(' · ')); console.log(`     ${bad.length ? `${bad.length} to fix` : 'Nothing to fix'}${warn.length ? `, ${warn.length} to look at` : ''}. As seen on a phone: ${path.relative(process.cwd(), phone) || phone}`); }
    if (bad.length) process.exitCode = 1; await p.close();
  } finally { await b.close(); }
}
