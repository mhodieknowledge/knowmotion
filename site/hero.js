// The film of the page. One red ball and one burger bar go through all six skills. The scroll is the clock: every picture below is a
// function of t, drawn with the same kit that motion-design gives an agent (kit/film.js, kit/moves.js). c is a second clock that never
// stops, only for what floats and dances while the reader rests.
const HERO = (() => {
const $ = (q, r = document) => r.querySelector(q), stage = $('#stage'), root = $('#frame'), sec = $('.film'), hud = $('.hud'), { p, k, put, el, css, clamp, mix } = F;
const INK = '#0f1013', RED = '#ff4326', BURG = 'radial-gradient(70% 60% at 50% 55%,#f2332a,#cf150f 62%,#a80a07)', CREAM = '#fff6e4', YEL = '#ffc928', SKY = '#a9d4ff', MINT = '#a9ebcf', PINK = '#ffc4e3';
const T = { type: .95, send: 2.55, site: 2.75, poster: 5.9, fall: 9.2, ad: 12.3, lap: 14.1, order: 15.75, shut: 17.3, name: 20, end: 22.4 };
const PARTS = [[0, 'You ask'], [T.site, 'frontend-design'], [T.poster, 'graphic-design'], [T.fall, 'motion-design'], [T.ad, 'promo-video'], [T.lap, 'screen-guide'], [T.shut, 'sound-effects'], [T.name, 'Knowmotion']];
const ASK = 'Make a website, a poster and an advert for Flame & Bun';
const LAYERS = { base: [228, 901, 759, 1109], onion: [242, 783, 750, 978], patty: [196, 563, 809, 857], tomato: [212, 469, 808, 665], leaf: [130, 335, 837, 575], top: [93, 110, 820, 430] }, ORDER = Object.keys(LAYERS), TIGHT = [980, 905, 800, 690, 640, 515];
const LAND = ORDER.map((_, i) => T.fall + .62 + i * .36), WORDS = ['Bun', 'Onion', 'Beef', 'Tomato', 'Leaf', 'Stacked'], BARS = { wide: 46, tall: 27 };
const heard = []; const hear = (t, n, g = 1, pan = 0) => heard.push([t, n, g, pan]);
let draw, W, H;

function build() {
  root.innerHTML = ''; const box = { w: stage.clientWidth, h: stage.clientHeight }, wide = box.w > box.h * 1.02, S = wide ? box.h / 1000 : box.w / 820; W = box.w / S; H = box.h / S; [F.W, F.H] = [W, H];
  css(root, { width: W + 'px', height: H + 'px', transform: `scale(${S})` }); root.style.fontFamily = 'Mona, sans-serif'; root.style.fontStretch = '118%'; root.style.color = INK;
  const here = stage.getBoundingClientRect(), rect = e => { const r = e.getBoundingClientRect(); return { x: (r.left + r.width / 2 - here.left) / S, y: (r.top + r.height / 2 - here.top) / S, w: r.width / S, h: r.height / S, b: (r.bottom - here.top) / S }; };
  const hero = $('.hero'), cmdEl = $('.hero .cmd'); hero.style.transform = ''; const big = $('.h1 .big'), fs = parseFloat(getComputedStyle(big).fontSize) / S, cmd = rect($('.hero .cmd')), dot = rect($('.h1 .i')), R0 = fs * .094, tittle = { x: dot.x, y: rect($('.h1 .i b')).b - fs * .535 - R0 * 1.3 };
  const mid = W / 2, R = 19;

  /* ---- what there is, from the back to the front */
  const ground = el(root, 'scene', '', 'background:var(--lime)'), discs = [SKY, PINK, 'var(--ground)'].map(x => M.disc(root, x)), flat = el(root, 'scene', '', `background:${MINT}`);
  const cw = wide ? Math.min(W * .8, 1080) : W * .9, ch = wide ? 330 : 470, cs = wide ? 62 : 56, cy = H * (wide ? .48 : .45);
  const card = el(root, '', '', 'background:#fff;overflow:hidden'), ask = el(card, '', '', `position:absolute;left:${wide ? 52 : 40}px;top:${wide ? 46 : 42}px;width:${cw - (wide ? 104 : 80)}px;font-size:${cs}px;line-height:1.14;letter-spacing:-.045em;font-weight:600;text-align:left;font-stretch:108%`), plus = el(card, '', '+', `position:absolute;left:${wide ? 46 : 36}px;bottom:${wide ? 38 : 36}px;top:auto;width:66px;height:66px;border-radius:50%;background:#f0f1f4;font-size:38px;line-height:62px;text-align:center;font-weight:400;color:#6b7080`), send = el(card, '', '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#9aa0ab" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', `position:absolute;left:auto;top:auto;right:${wide ? 38 : 34}px;bottom:${wide ? 34 : 32}px;width:76px;height:76px;border-radius:50%;background:#f0f1f4;display:grid;place-items:center`);
  card.style.width = cw + 'px'; card.style.height = ch + 'px'; const chars = [...ASK].map(x => { const s = document.createElement('span'); s.textContent = x; return s; }); ask.append(...chars); const spots = chars.map(s => [s.offsetLeft + s.offsetWidth, s.offsetTop + s.offsetHeight * .56]), sendAt = { x: mid + cw / 2 - (wide ? 76 : 72), y: cy + ch / 2 - (wide ? 72 : 70) };
  const caret = n => { const q = spots[Math.max(0, n - 1)]; return { x: mid - cw / 2 + (wide ? 52 : 40) + (n ? q[0] : 0) + 30, y: cy - ch / 2 + (wide ? 46 : 42) + (n ? q[1] : cs * .6) }; }, keys = F.keys(ASK, T.type, 47, 2);
  /* the browser, the laptop, and the red sheet that is page, poster, film and screen in turn */
  const SW = wide ? Math.min(1240, W * .82) : W * .84, SH = wide ? 684 : Math.min(H * .66, 1060), sy = wide ? 518 : H * .47, browser = el(root, '', '<div style="position:absolute;left:28px;top:0;height:58px;display:flex;gap:9px;align-items:center"><i></i><i></i><i></i></div><div class="u">flameandbun.example</div>', 'background:#fff;box-shadow:0 40px 90px -40px #0a2a5066');
  browser.querySelectorAll('i').forEach(i => i.style.cssText = 'width:13px;height:13px;border-radius:50%;background:#d3d7de'); browser.querySelector('.u').style.cssText = 'position:absolute;left:50%;top:12px;translate:-50% 0;width:min(46%,440px);height:35px;border-radius:20px;background:#f0f1f4;font:500 17px/35px Geist;text-align:center;color:#4a4f5b';
  const LW = wide ? Math.min(900, W * .64) : Math.min(W * .6, H * .3), LH = LW * (wide ? .625 : 2.02), ly = wide ? 506 : H * .5, foot = ly + LH / 2 + 16, lid = el(root, '', '', 'background:#08080a;box-shadow:0 0 0 4px #c3c7cf,0 60px 90px -40px #06302066'), deck = el(root, '', '', 'background:linear-gradient(#e9ebef,#c9cdd4 18%,#b3b7c0 70%,#8f939d)'), notch = el(root, '', '', 'background:#08080a;border-radius:0 0 9px 9px');
  const sheet = el(root, '', '', `overflow:hidden;background:${BURG}`), tint = el(sheet, '', '', `position:absolute;inset:0;background:${RED}`), inn = el(sheet, '', '', 'left:50%;top:50%;width:0;height:0');
  const t3 = (text, size, style = '') => el(inn, '', text, `font:800 ${size}px/1.1 Jakarta;letter-spacing:-.04em;white-space:nowrap;color:${CREAM};font-stretch:100%;${style}`);
  const n1 = t3('Flame &amp; Bun', 30), n2 = t3('Menu', 23, 'font-weight:600'), n3 = t3('Find us', 23, 'font-weight:600'), lines = (wide ? ['Double beef', 'until', 'midnight'] : ['Double beef', 'until midnight']).map(x => t3(x, wide ? 132 : 104, 'font-family:Anton;font-weight:400;text-transform:uppercase;letter-spacing:-.01em;line-height:1'));
  const PH = wide ? 750 : Math.min(H * .66, W * .88 * 1.25), PW = PH * .8, u = PW / 100, py = wide ? 512 : H * .47, flash = WORDS.map(x => t3(x, 400, 'font-family:Anton;font-weight:400;text-transform:uppercase;letter-spacing:-.01em;line-height:1')), stacked = M.word(inn, 'STACKED', 29 * u, { weight: 400, track: -.01, colour: CREAM }); stacked.style.fontFamily = 'Anton'; stacked.style.fontStretch = '100%';
  const title = M.word(inn, 'Flame & Bun', wide ? 190 : 122, { weight: 800, track: -.06, colour: CREAM }); title.style.fontFamily = 'Jakarta'; title.style.fontStretch = '100%';
  const burger = el(inn, '', '', 'width:0;height:0'), bits = new Image(), pics = Object.entries(LAYERS).map(([n, b]) => { const e = new Image(); e.alt = ''; e.src = `img/${n}.webp`; e.className = 'a'; e.style.cssText = `width:${b[2] - b[0]}px;max-width:none`; burger.append(e); return e; }); bits.alt = ''; bits.src = 'img/bits.webp'; bits.className = 'a'; bits.style.cssText = 'width:1000px;max-width:none'; burger.append(bits);
  const order = el(inn, '', '<span>Order now, $6</span><span><small>Double beef</small>$6</span><span>On the grill</span>', `background:${YEL};color:#5a0502;font:800 26px/1 Jakarta;letter-spacing:-.04em;font-stretch:100%;overflow:hidden`), [o1, o2, o3] = order.children; for (const e of order.children) e.style.cssText = 'position:absolute;inset:0;display:grid;place-content:center;text-align:center;white-space:nowrap'; o2.style.cssText += `;font-size:${10 * u}px;letter-spacing:-.07em`; o2.firstChild.style.cssText = `display:block;font-size:${2.5 * u}px;letter-spacing:-.02em;margin-bottom:${1.2 * u}px`;
  const s1 = t3('Flame &amp; Bun', 3.6 * u), s2 = t3('Open until midnight', 2.7 * u, 'font-weight:650'), s3 = t3('Order: flameandbun.example', 3.1 * u, 'font-weight:750'), tag = t3('', wide ? 50 : 40, 'font-weight:600'), tagW = F.words(tag, 'Open until midnight'), hand = M.pointer(root, 'hand', wide ? 84 : 92), rec = el(root, '', 'REC <span class="num"></span>', `font:600 ${wide ? 26 : 27}px/1 Geist;letter-spacing:-.02em;white-space:nowrap`), recT = rec.querySelector('span');
  /* the sound, and the name */
  const N = wide ? BARS.wide : BARS.tall, BW = W * (wide ? .78 : .88), gap = BW / N, by = H * (wide ? .52 : .48), bars = Array.from({ length: N }, () => el(root, '', '', `background:${INK}`)), bx = i => mid - BW / 2 + (i + .5) * gap;
  const name = M.word(root, 'Knowmotion', 200, { weight: 760, track: -.055, colour: 'var(--ink)' }), ns = W * (wide ? .8 : .9) / name.offsetWidth, ny = H * (wide ? .46 : .44), os = [2, 5, 8].map(i => { const s = name.sp[i]; return { x: mid + (s.offsetLeft + s.offsetWidth / 2 + 5.5 - name.offsetWidth / 2) * ns, y: ny + 200 * ns * .083 }; }), RN = 200 * ns * .088, last = el(root, '', '', `font-size:${wide ? 46 : 38}px;font-weight:560;letter-spacing:-.04em;white-space:nowrap;color:var(--ink);font-stretch:108%`), lastW = F.words(last, 'Now try each one'), ball = M.disc(root, RED);

  /* ---- the sheet's place, second by second */
  const pose = t => {
    const key = [[T.site, sendAt.x, sendAt.y, 76, 76, 38, 0], [T.site + .55, mid, sy, SW, SH, 20, 0], [T.poster, mid, sy, SW, SH, 20, 0], [T.poster + .62, mid, py, PW, PH, 10, wide ? -3 : -2], [T.fall - .1, mid, py, PW, PH, 10, wide ? -3 : -2], [T.fall + .5, mid, H / 2, W, H, 0, 0], [T.lap, mid, H / 2, W, H, 0, 0], [T.lap + .7, mid, ly, LW, LH, wide ? 10 : 46, 0]];
    const q = i => k(t, ...key.map(x => [x[0], x[i], E.ioQuint])); return { x: q(1), y: q(2), w: q(3), h: q(4), br: q(5), r: q(6) };
  }, shut = t => E.in(clamp((t - T.shut) / .3)), zoom = t => mix(1, LW / W, E.ioQuint(clamp((t - T.lap) / .7)));
  const full = wide ? .98 : Math.min(1.04, H * .64 / 1010), ground0 = H * (wide ? .4 : .24);                                                    // where the burger stands in the full frame: the underside of the bun
  const group = t => {                                                                                              // the burger as one thing: x, y of the middle of its picture, and its size
    const sA = (wide ? SH / 1130 : Math.min(SW / 940, (SH - 320) / 1010)), A = { x: wide ? SW * .262 : 0, y: wide ? 0 : SH * .185, s: sA }, B = { x: 0, y: 10.3 * u, s: 86 * u / 1000 }, C = { x: 0, y: ground0 - 584 * full, s: full };
    const j = t - T.ad - .12, up = clamp(j / .55), s2 = full * (wide ? .7 : .8), nameTop = H * (wide ? .225 : .13) - title.size * .47, D = { x: 0, y: nameTop - 584 * s2, s: s2 }, hop = j > 0 ? -Math.sin(Math.PI * up) * H * .12 : 0;
    const m = (a, b, x) => ({ x: mix(a.x, b.x, x), y: mix(a.y, b.y, x), s: mix(a.s, b.s, x) }), o = t < T.fall + .5 ? m(A, B, p(t, T.poster, T.poster + .65, E.ioQuint)) : m(C, D, E.sine(up)); o.y += t > T.ad ? hop : 0; return o;
  };
  const sq = (t, a, amp = .2) => t < a ? 0 : amp * Math.exp(-(t - a) * 11) * Math.cos((t - a) * 25);

  draw = (t, c, intro) => {
    [F.W, F.H] = [W, H];
    /* the first screen leaves upwards */
    const go = E.in(clamp(t / .7)); css(hero, { transform: `translateY(${(-go * box.h * .8).toFixed(1)}px)`, opacity: String(1 - clamp((t - .15) / .4)), visibility: t > .75 ? 'hidden' : 'visible', pointerEvents: t > .2 ? 'none' : 'auto' });
    /* grounds */
    M.swell(discs[0], t, T.poster + .2, { x: mid, y: py, d: .55 }); css(flat, { display: t > T.fall + .55 && t < T.shut + .9 ? 'block' : 'none' }); M.swell(discs[1], t, T.shut + .32, { x: mid, y: foot, d: .5 }); M.swell(discs[2], t, T.name + .1, { x: mid, y: by, d: .6 }); css(ground, { visibility: t < T.fall + 1 ? 'visible' : 'hidden' });
    css(discs[0], { display: t < T.fall + 1 ? 'block' : 'none' }); css(discs[1], { display: t < T.name + .9 && t > T.shut + .3 ? 'block' : 'none', zIndex: 0 });
    /* the question */
    const in1 = p(t, .12, .85, E.ioQuint), away = p(t, T.site + .05, T.site + .5, E.in); put(card, { x: mid, y: mix(cmd.y, cy, in1) + away * 160, w: mix(cmd.w, cw, in1), h: mix(cmd.h, ch, in1), br: mix(cmd.h / 2, 52, in1), s: 1 - away * .1, o: t > .02 && t < T.site + .5 ? 1 - away : 0 }); css(card, { background: F.color(INK, '#ffffff', clamp((t - .12) / .16)) }); css(cmdEl, { opacity: String(1 - clamp(t / .12)) });
    const n = F.typed(keys, t); chars.forEach((s, i) => css(s, { opacity: i < n ? '1' : '0' })); const ci = clamp((t - .6) / .3); css(plus, { opacity: ci.toFixed(2) }); css(send, { opacity: ci.toFixed(2) });

    /* the sheet */
    const q = pose(t), sh = shut(t), z = zoom(t), isOn = t >= T.site && t < T.shut + .3; put(sheet, sh > 0 ? { ...q, y: q.y + q.h / 2, sx: 1, sy: Math.max(.001, 1 - sh), ay: 100, o: isOn ? 1 : 0 } : { ...q, o: isOn ? 1 : 0 }); css(sheet, { boxShadow: t > T.poster && t < T.fall + .3 ? '0 60px 90px -40px #0a2a5099' : 'none' }); css(tint, { opacity: (1 - clamp((t - T.site - .1) / .4)).toFixed(2), display: t < T.site + .6 ? 'block' : 'none' }); css(inn, { transform: `scale(${z.toFixed(4)})` });
    const br = p(t, T.site + .4, T.site + .85, E.outQuint) * (1 - p(t, T.poster - .05, T.poster + .2, E.in)); put(browser, { x: mid, y: sy - 24, w: SW + 22, h: SH + 70, br: 30, s: mix(.93, 1, br), o: br });
    const lap = t > T.lap && t < T.shut + .3; put(lid, { x: q.x, y: q.y + q.h / 2 + 16, w: q.w + 32, h: q.h + 32, br: wide ? 26 : 62, ay: 100, sy: Math.max(.001, 1 - sh), o: lap ? 1 : 0 }); put(notch, { x: q.x, y: q.y - q.h / 2 + 7, w: LW * .13, h: 20, o: wide && t > T.lap + .55 && t < T.shut ? 1 : 0 });
    const line = p(t, T.shut + .3, T.shut + .62, E.ioQuint), dk = p(t, T.lap + .25, T.lap + .8, E.outQuint); put(deck, { x: mid, y: mix(mix(foot + 300, foot + 11, dk), by, line), w: mix(LW * (wide ? 1.18 : 1), BW, line), h: mix(22, 12, line), br: 12, o: dk > 0 && t < T.shut + .66 && (wide || sh >= 1) ? 1 : 0 }); css(deck, { background: line > .1 ? INK : 'linear-gradient(#e9ebef,#c9cdd4 18%,#b3b7c0 70%,#8f939d)' });
    if (!isOn) { put(hand, { o: 0 }); put(rec, { o: 0 }); }

    if (isOn) {
      /* 1. the website */
      const A = T.site + .5, out = p(t, T.poster - .15, T.poster + .2, E.in), w0 = -SW / 2 + (wide ? 56 : 36), top = -SH / 2 + (wide ? 50 : 46), a = i => p(t, A + i * .07, A + i * .07 + .45, E.outExpo) * (1 - out);
      put(n1, { x: w0, y: top, ax: 0, o: a(0) }); put(n2, { x: w0 + 230, y: top, ax: 0, o: wide ? a(1) : 0 }); put(n3, { x: wide ? w0 + 330 : SW / 2 - 36, y: top, ax: wide ? 0 : 100, o: a(2) });
      lines.forEach((e, i) => { const v = p(t, A + .12 + i * .1, A + .7 + i * .1, E.outQuint); put(e, { x: wide ? w0 - out * 500 : 0, ax: wide ? 0 : 50, y: wide ? -142 + i * 134 + (1 - v) * 130 : top + 130 + i * 106 + (1 - v) * 90 - out * 200, o: t > A ? Math.min(1, v * 1.4) * (1 - out) : 0 }); });
      /* the button turns into the price on the poster, and comes back at the end as the button on the screen */
      const pop = E.spring(clamp((t - A - .55) / .6)), b1 = { x: wide ? w0 + 145 : 0, y: wide ? 276 : SH / 2 - 84, w: 290, h: 82, r: 0 }, b2 = { x: PW / 2 - 17.5 * u, y: PH / 2 - 33.5 * u, w: 23 * u, h: 23 * u, r: 10 }, q2 = p(t, T.poster + .12, T.poster + .7, E.ioQuint), back = t > T.order - .6, stamp = sq(t, T.poster + .72, -.16);
      const press = p(t, T.order - .09, T.order, E.out) * (1 - p(t, T.order + .03, T.order + .3)), done = t > T.order + .02, pb = E.spring(clamp((t - T.lap - .85) / .55)), b3 = { x: 0, y: H * (wide ? .427 : .285), w: wide ? 350 : 330, h: wide ? 96 : 94 };
      put(order, back || t > T.lap ? { x: b3.x, y: b3.y, w: b3.w, h: b3.h, br: 60, s: pb * (1 - press * .09), o: t > T.lap + .85 ? 1 : 0 } : { x: mix(b1.x, b2.x, q2), y: mix(b1.y, b2.y, q2), w: mix(b1.w, b2.w, q2), h: mix(b1.h, b2.h, q2), br: 200, r: q2 * 10, s: pop * (1 + stamp) * (1 - p(t, T.fall - .15, T.fall + .1, E.in)), o: t > A + .5 && t < T.fall + .1 ? 1 : 0 });
      css(order, { background: back && done ? '#1f9d55' : YEL, color: back && done ? '#fff' : '#5a0502', fontSize: t > T.lap ? '34px' : '26px' }); const o = back ? [done ? 0 : 1, 0, done ? 1 : 0] : [1 - clamp(q2 * 3), clamp(q2 * 3 - 1.6), 0]; [o1, o2, o3].forEach((e, i) => css(e, { opacity: o[i].toFixed(2) }));

      /* 2. the poster */
      const PA = T.poster + .5, off = p(t, T.fall - .15, T.fall + .15, E.in); put(stacked, { x: 0, y: -PH / 2 + 33 * u, o: t > PA - .4 && t < T.fall + .2 ? 1 - off : 0 }); if (t > PA - .4 && t < T.fall + .3) M.fall(stacked, t, PA, { from: 700, d: .3 });
      [[s1, -PW / 2 + 8 * u, -PH / 2 + 9 * u, 0], [s2, PW / 2 - 8 * u, -PH / 2 + 9 * u, 100], [s3, -PW / 2 + 8 * u, PH / 2 - 7.5 * u, 0]].forEach(([e, x, y, ax], i) => { const v = p(t, PA + .6 + i * .1, PA + 1 + i * .1, E.out); put(e, { x, y: y + (1 - v) * 14, ax, o: v * (1 - off) }); });

      /* 3. the burger falls together, a word behind each part */
      flash.forEach((e, i) => { const a = LAND[i], b = LAND[i + 1] ?? T.ad + .1, w = e.w ||= e.offsetWidth, s = Math.min(W * .93 / w, H * (wide ? .74 : .4) / 400); put(e, { x: 0, y: wide ? 10 : -H * .03, s: s * (1 + .07 * Math.exp(-(t - a) * 14)), o: t >= a - .02 && t < b - .02 ? 1 : 0 }); });
      const g = group(t), falls = t > T.fall + .45, arrive = T.site + .55, landed = T.ad + .67, whole = falls ? LAND.reduce((s, a, i) => s + (i ? sq(t, a, .1) : 0), 0) + sq(t, landed, .2) : 0; put(burger, { x: g.x, y: g.y + 100 * g.s, s: g.s, r: falls ? 0 : F.drift(c, 1) * 1.6 }); const B0 = 500;      // the underside of the bun, in the burger's own measure
      pics.forEach((e, i) => {
        const b = LAYERS[ORDER[i]], cx = (b[0] + b[2]) / 2 - 500, cy0 = (b[1] + b[3]) / 2 - 710, ty = TIGHT[i] - 600; let x = cx, y = cy0, r = 0, o = 1, sx = 1, sy1 = 1;
        if (!falls) { const v = E.spring(clamp((t - arrive - (5 - i) * .05) / .85)), up = E.in(clamp((t - T.fall - (5 - i) * .035) / .36)); y = cy0 + (1 - v) * 1100 + F.drift(c * 1.3, i * 2) * (5 + i) - up * 2100; r = F.drift(c, i * 3 + 1) * 1.4 + (1 - v) * (i % 2 ? 24 : -24); o = t > arrive + (5 - i) * .05 ? 1 : 0; }
        else { const a = LAND[i], f = clamp((t - a + .32) / .32); o = f > 0 ? 1 : 0; x = cx * .9 + (i === 4 ? 8 : 0); const rest = B0 - (B0 - ty) * (1 - whole); y = mix(-1500, rest, f * f); sx = 1 + whole * .55 + (f < 1 ? -.06 : 0); sy1 = 1 - whole * .7 + (f < 1 ? .1 : 0); r = (1 - f) * (i % 2 ? 16 : -16); }
        put(e, { x, y, r, sx, sy: sy1, o });
      });
      const bo = falls ? 0 : p(t, arrive + .3, arrive + .8) * (1 - p(t, T.fall, T.fall + .25)); put(bits, { x: 0, y: -85 + F.drift(c, 5) * 9 - p(t, T.fall, T.fall + .4, E.in) * 900, s: mix(.7, 1.06, p(t, arrive + .3, arrive + 1.1, E.outQuint)), o: bo });
      /* 4. the advert: it jumps on to the name */
      const ty2 = H * (wide ? .225 : .13); put(title, { x: 0, y: ty2, o: t > T.ad ? 1 : 0, sy: 1 - sq(t, landed, .34), sx: 1 + sq(t, landed, .06), ay: 84 }); if (t > T.ad) M.fall(title, t, i => T.ad + .16 + i * .028, { from: -520, d: .3 }); put(tag, { y: ty2 + title.size * (wide ? .5 : .62), x: 0, o: t > T.ad + .7 ? 1 : 0 }); M.settle(tagW, t, T.ad + .85, { gap: .1, pale: '#e8837c', via: '#ffd9a8', ink: CREAM });

      /* 5. on the screen of a laptop, where a hand orders it */
      const bp = { x: q.x + b3.x * z + 40, y: q.y + b3.y * z + 16 }, hx = k(t, [T.lap + .75, W + 90], [T.order - .1, bp.x, E.io], [T.order + .45, bp.x], [T.shut, W + 120, E.in]), hy = k(t, [T.lap + .75, H * .95], [T.order - .1, bp.y, E.io], [T.order + .45, bp.y], [T.shut, H * .8, E.in]); M.point(hand, t, () => ({ x: hx, y: hy, o: t > T.lap + .7 ? 1 : 0 }), press);
      const rv = p(t, T.lap + .7, T.lap + 1) * (1 - p(t, T.shut, T.shut + .2)); put(rec, { x: mid + 20, y: ly - LH / 2 - (wide ? 62 : 74), o: rv }); recT.textContent = `00:${String(Math.max(0, (t - T.lap - .7)).toFixed(2)).padStart(5, '0')}`;
    }

    /* 6. the line becomes the sound */
    const live = p(t, T.shut + .6, T.shut + 1.1) * (1 - p(t, T.name - .25, T.name + .1, E.in)), beat = ((c * 2) % 1), amp = H * (wide ? .5 : .3), tall = i => { const wob = .5 + .5 * Math.sin(i * .62 + c * 3.1) * Math.sin(i * .23 - c * 1.7); return (.08 + .7 * Math.abs(Math.sin(i * .47 + Math.sin(c * 1.3) * 2)) * wob * (.65 + .35 * Math.exp(-beat * 4))) * live; };
    const stops = Array.from({ length: 9 }, (_, i) => ({ i: Math.round(mix(wide ? 3 : 2, N - 4, i / 8)), t: T.shut + .72 + i * .25 })), hit = i => stops.reduce((s, o) => s + Math.exp(-Math.abs(i - o.i) * .55) * (t > o.t ? Math.exp(-(t - o.t) * 5) : 0), 0);
    bars.forEach((e, i) => { const v = tall(i), gone = E.in(clamp((t - T.name - i * .008 + .05) / .3)); put(e, { x: bx(i), y: by, w: gap * mix(1.06, .58, live), h: 12 + amp * v + hit(i) * amp * .28 * live, br: 30 * live, sy: 1 - gone, o: t > T.shut + .6 && gone < 1 ? 1 : 0 }); css(e, { background: F.color(INK, RED, Math.min(1, hit(i) * 1.3) * live) }); });

    /* 7. the name */
    const nm = t > T.name + .1; put(name, { x: mid, y: ny, s: ns, o: nm ? 1 : 0 }); if (nm) M.fall(name, t, T.name + .45, { from: 700 }); put(last, { x: mid, y: ny + 200 * ns * (wide ? .92 : 1.3), o: nm ? 1 : 0 }); M.settle(lastW, t, T.name + 1.65, { gap: .1, pale: '#c8ccd4', via: '#8b909c', ink: 'var(--ink)' });

    /* the ball: dot of the i, caret, button, REC light, the one who plays the bars, and at home in the name */
    let o = { ...tittle }, rr = R0, show = 1;
    if (intro < 1) o = { ...M.hop(intro * 1.15, [{ t: .02, x: tittle.x, y: -R0 * 3 }, { t: .5, x: tittle.x, y: tittle.y, h: 0 }, { t: .82, x: tittle.x, y: tittle.y, h: R0 * 5 }, { t: 1.02, x: tittle.x, y: tittle.y, h: R0 * 1.4 }], R0) };
    else if (t < T.type) { const a = caret(0), v = E.sine(clamp((t - .1) / (T.type - .15))); o = { x: mix(tittle.x, a.x, v), y: mix(tittle.y, a.y, v) - Math.sin(Math.PI * v) * H * .16 }; rr = mix(R0, R, v); if (t < .1) o = { x: tittle.x, y: tittle.y }; }
    else if (t < T.send - .45) { const a = caret(n); o = { ...a, sx: .9, sy: 1.1 }; rr = R; }
    else if (t < T.site) { const a = caret(chars.length), h = M.hop(t, [{ t: T.send - .4, x: a.x, y: a.y }, { t: T.send, x: sendAt.x, y: sendAt.y, h: 130 }], R), pr = p(t, T.send + .08, T.send + .14, E.out) * (1 - p(t, T.send + .15, T.site)); o = h; rr = mix(R, 38, p(t, T.send - .2, T.send, E.out)) * (1 - pr * .2); }
    else if (t < T.lap + .7) show = 0;
    else if (t < T.shut + .35) { const v = p(t, T.lap + .7, T.lap + 1, E.spring), y0 = ly - LH / 2 - (wide ? 62 : 74); o = { x: mid - (wide ? 104 : 108), y: y0 }; rr = 13 * v * (Math.sin(c * 6) > -.5 || t > T.shut ? 1 : .45); }
    else if (t < T.name + .05) { const tops = i => by - (12 + amp * (tall(i) + .28 * hit(i) * live)) / 2 - 24, from = { t: T.shut + .35, x: mid - (wide ? 104 : 108), y: ly - LH / 2 - (wide ? 62 : 74) }; o = M.hop(t, [from, ...stops.map((s, i) => ({ t: s.t, x: bx(s.i), y: tops(s.i), h: i ? 110 : 190 })), { t: T.name + .9, x: os[0].x, y: os[0].y, h: H * .2 }], 24); rr = mix(13, 24, p(t, T.shut + .35, T.shut + .7)); }
    else { const s = stops.at(-1), from = { t: s.t, x: bx(s.i), y: by - amp * .2 - 24 }; o = M.hop(t, [from, { t: T.name + .9, x: os[0].x, y: os[0].y, h: H * .22 }, { t: T.name + 1.3, x: os[1].x, y: os[1].y, h: RN * 7 }, { t: T.name + 1.7, x: os[2].x, y: os[2].y, h: RN * 7 }], RN); rr = mix(24, RN, p(t, T.name, T.name + .8)); }
    M.dot(ball, o, rr, 200, show);
  };
}
/* ---- heard, when the reader has asked for sound */
const at = [T.type, T.send]; F.keys(ASK, T.type, 47, 2).forEach((t, i) => i % 2 || hear(t, ASK[i] === ' ' ? 'space' : 'key', .35, -.3 + i / 110)); hear(.75, 'knock', .5); hear(T.send, 'knock', .7, .3); hear(T.send + .1, 'click', .9, .3); hear(T.site, 'bloom', .8); ORDER.forEach((_, i) => hear(T.site + .62 + i * .06, 'mar:' + ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][i], .4, .2)); hear(T.site + 1.05, 'pop', .6, -.3);
hear(T.poster, 'slide', .6); hear(T.poster + .2, 'long', .3); [...'STACKED'].forEach((_, i) => hear(T.poster + .5 + i * .0625, 'knock', .5, -.4 + i * .13)); hear(T.poster + .72, 'stamp', .8, .3); hear(T.fall, 'whoosh', .5);
LAND.forEach((t, i) => { hear(t, i === 5 ? 'thump' : 'land', .7 + i * .05); hear(t, 'mar:' + ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'][i], .6); }); hear(T.ad + .05, 'creak', .5); [...'FlameBun'].forEach((_, i) => hear(T.ad + .16 + i * .035, 'tick', .4, -.3 + i * .08)); hear(T.ad + .67, 'land', 1); ['C5', 'E5', 'G5'].forEach((n, i) => hear(T.ad + .85 + i * .1, 'mar:' + n, .45));
hear(T.lap, 'shrink', .6); hear(T.lap + .85, 'pop', .6); hear(T.order, 'click', 1); hear(T.order + .08, 'ding', .5); hear(T.shut, 'suck', .5); hear(T.shut + .32, 'bloom', .7); ['C5', 'E5', 'G5', 'A5', 'C6', 'A5', 'G5', 'E5', 'G5'].forEach((n, i) => { hear(T.shut + .72 + i * .25, 'mar:' + n, .75, -.5 + i * .12); hear(T.shut + .72 + i * .25, 'knock', .35, -.5 + i * .12); });
hear(T.name - .1, 'dropout', .4); [...'Knowmotion'].forEach((_, i) => hear(T.name + .45 + i * .0625, 'knock', .4, -.4 + i * .09)); ['C5', 'E5', 'G5'].forEach((n, i) => hear(T.name + .9 + i * .4, 'mar:' + n, .8, -.3 + i * .3)); hear(T.name + 1.75, 'shimmer', .3); heard.sort((a, b) => a[0] - b[0]);

/* ---- the scroll is the clock */
const segs = $('#segs'), now = $('#now'), run = $('#run'), snd = $('#snd'), L = T.end, SPEED = () => Math.max(190, innerHeight * .3); let want = 0, t = 0, was = 0, born = 0, near = true, playing = false, label = '', ready = false, room = 0;
const size = () => { room = L * SPEED(); sec.style.height = innerHeight + room + 'px'; }, top = () => sec.offsetTop, to = x => scrollTo({ top: top() + x / L * room, behavior: 'instant' });
PARTS.forEach(([a, n], i) => { const b = document.createElement('button'), z = PARTS[i + 1]?.[0] ?? L; b.style.setProperty('--w', z - a); b.setAttribute('aria-label', n); b.onclick = () => to(a + .9); segs.append(b); });
const play = x => { playing = x; run.setAttribute('aria-label', x ? 'Stop the film' : 'Play the film'); run.querySelector('use').setAttribute('href', x ? '#pause' : '#play'); if (x && t > L - .3) to(0); };
run.onclick = () => { play(!playing); if (playing && !SOUND.on) SOUND.turn(true); }; snd.onclick = () => SOUND.turn(); SOUND.heard(on => { snd.setAttribute('aria-pressed', on); snd.querySelector('use').setAttribute('href', on ? '#loud' : '#quiet'); });
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, x => playing && !x.target.closest?.('.ctl') && play(false), { passive: true });
const tick = ms => {
  requestAnimationFrame(tick); const dt = Math.min(.05, (ms - was) / 1000); was = ms; if (!near || !draw) return;
  if (playing) { const y = scrollY + dt / L * room; if (y > top() + room) play(false); else scrollTo({ top: y, behavior: 'instant' }); want = clamp((y - top()) / room) * L; t = want - dt < t ? want : t + Math.min(dt * 1.5, want - t); } else { want = clamp((scrollY - top()) / room) * L; }
  const before = tick.t ?? 0; t += (want - t) * (1 - Math.exp(-dt * 11)); if (Math.abs(want - t) < .002) t = want; const go = clamp((ms - born) / 1150); draw(t, ms / 1000, go);
  if (SOUND.on && t > before && t - before < .5) for (const [a, n, g, pan] of heard) if (a > before && a <= t) SOUND.play(n, g * .8, pan); tick.t = t;
  const i = PARTS.findLastIndex(x => t >= x[0]), name = t < .25 ? 'Scroll to run the film' : PARTS[i][1]; if (name !== label) { label = name; now.textContent = name; if (now.animate) now.animate([{ translate: '0 14px', opacity: 0 }, { translate: 0, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }
  [...segs.children].forEach((b, j) => b.style.setProperty('--x', clamp((t - PARTS[j][0]) / ((PARTS[j + 1]?.[0] ?? L) - PARTS[j][0])).toFixed(3))); hud.classList.toggle('pale', t > T.fall + .45 && t < T.lap + .2);
};
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!still && location.hash !== '#still') size(); // the room is there before anything is drawn, so that an address like /#moves ends up in the right place
const fonts = ['760 40px Mona', '400 40px Anton', '800 40px Jakarta', '500 20px Geist'];
Promise.all(fonts.map(f => document.fonts.load(f))).then(() => {
  if (still) { document.documentElement.classList.add('still'); stage.classList.add('ready'); build(); root.style.visibility = 'visible'; draw(0, 0, 1); return; }
  if (location.hash === '#still') { build(); root.style.visibility = 'visible'; stage.classList.add('ready'); return; }
  size(); build(); ready = true; root.style.visibility = 'visible'; stage.classList.add('ready'); born = performance.now(); new IntersectionObserver(([e]) => near = e.isIntersecting, { rootMargin: '100px' }).observe(sec); want = t = tick.t = clamp((scrollY - top()) / room) * L; if (t > .1) born = -1e5; requestAnimationFrame(tick);
  let w = innerWidth, h = innerHeight, id; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 130) return; w = innerWidth; h = innerHeight; clearTimeout(id); id = setTimeout(() => { const x = t; size(); build(); if (x > 0 && x < L) to(x); }, 120); });
});
return { build: () => ready && build(), T, heard, still, get t() { return t; }, seek: (x, c = x, i = 1) => draw(x, c, i) };
})();
