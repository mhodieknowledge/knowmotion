// Everything after the film: four pages in a browser, the poster in layers, fifty moves, a film on the desk, a page that runs itself, the
// sound board, the commands, the star and the theme. Each part starts when it is near the screen and rests when it is away.
(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.documentElement, { still, seen, live } = kit, { clamp, mix, p } = F, wait = ms => new Promise(r => setTimeout(r, ms));
/** Asks again when a weak connection drops a file. */
const again = async (fn, n = 1) => { try { return await fn(); } catch (e) { if (n > 5) throw e; await wait(n * 800); return again(fn, n + 1); } }, json = url => again(async () => { const r = await fetch(url); if (!r.ok) throw Error(r.status); return r.json(); });
const script = src => again(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }));
const near = (el, fn) => seen(el, fn, '500px 0px 500px 0px'), make = (html, at) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; at?.append(e); return e; };
/** Keeps the room of what is fetched later, so that nothing below it moves when it comes. */
const hold = (box, n, html = '<button tabindex="-1" aria-hidden="true"></button>') => Array.from({ length: n }, () => make(html, box)), fill = (old, html) => { const e = make(html); old.replaceWith(e); return e; };
const icon = id => `<svg class="ic"><use href="#${id}"/></svg>`;

if (still) root.classList.add('is-still');

/* ---- the ball in the name: it goes to the next o as the page goes on, and at the end it plays there */
const holes = e => $$('i', e).map(i => [i.offsetLeft + i.offsetWidth / 2, i.offsetTop + i.offsetHeight / 2]), brand = $('.brand'), end = $('#name');
const mid = e => { const s = parseFloat(getComputedStyle(e).fontSize); return holes(e).map(([x, y]) => [x - s * .03, y + s * .0855]); };
let at = -1; const settle = () => { const q = mid(brand)[Math.max(0, at)]; if (q) $('b', brand).style.cssText = `left:${q[0]}px;top:${q[1]}px`; };
const hop = i => { if (i === at) return; const a = mid(brand), from = a[Math.max(0, at)], to = a[i], b = $('b', brand), n = at; at = i; settle(); if (n < 0 || still) return; const dx = from[0] - to[0]; b.animate([{ translate: `${dx}px 0` }, { translate: `${dx / 2}px -14px`, easing: 'cubic-bezier(.3,0,.8,.5)' }, { translate: '0 0', scale: '1.25 .7', offset: .7 }, { translate: '0 0', scale: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.6,.5,1)' }); };
const where = () => hop(Math.min(2, Math.floor(clamp(scrollY / (document.body.scrollHeight - innerHeight)) * 3))); addEventListener('scroll', where, { passive: true }); document.fonts.ready.then(where);
live(end, t => { const q = mid(end), R = parseFloat(getComputedStyle(end).fontSize) * .085, n = Math.floor(t / .9), k = (t % .9) / .9, way = [0, 1, 2, 1], a = q[way[n % 4]], b = q[way[(n + 1) % 4]], u = clamp((k - .32) / .6), o = { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u) - Math.sin(Math.PI * u) * R * 5 }, land = k < .32 ? Math.exp(-k * 9) * Math.cos(k * 32) * .3 * (n ? 1 : 0) : 0; $('b', end).style.transform = `translate(${o.x}px,${o.y + land * R}px) scale(${1 + land},${1 - land})`; });

/* ---- sound: one switch in the bar and one under the film say the same */
SOUND.heard((on, state) => { for (const b of $$('[data-sound]')) { b.setAttribute('aria-pressed', on); $('use', b).setAttribute('href', on ? '#loud' : '#quiet'); b.title = on ? 'Sound is on' : 'Sound is off'; } const m = $('#mute'); m.toggleAttribute('data-warn', state === 'blocked'); });
$('.bar [data-sound]').onclick = async () => { await SOUND.turn(); SOUND.play('pop', .8); };

/* ---- light and dark */
const picks = $$('[data-pick]:not(html)'), paintPicks = () => picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === root.dataset.pick)); paintPicks();
for (const b of picks) b.onclick = () => { try { b.dataset.pick === 'system' ? localStorage.removeItem('km-theme') : localStorage.setItem('km-theme', b.dataset.pick); } catch {} paint(); paintPicks(); beds(); }; matchMedia('(prefers-color-scheme: dark)').addEventListener('change', beds);

/* ---- the star. The number is GitHub's own, and is shown only when there is one */
(async () => { let n = 0; try { const k = sessionStorage.stars; n = k ? +k : (await (await fetch('https://api.github.com/repos/mhodieknowledge/knowmotion')).json()).stargazers_count || 0; sessionStorage.stars = n; } catch {} if (n > 0) for (const e of $$('[data-stars]')) { e.textContent = n.toLocaleString('en'); e.hidden = false; } })();
const float = $('#float'), big = $('#bigstar'), starred = $('#star-it'); let y0 = scrollY;
addEventListener('scroll', () => { const d = scrollY - y0; if (Math.abs(d) > 24 || scrollY < 200) { float.classList.toggle('short', d > 0 && scrollY > 200); y0 = scrollY; } float.classList.toggle('away', starred.getBoundingClientRect().top < innerHeight - 120); }, { passive: true });
const burst = () => { if (still) return; for (let i = 0; i < 14; i++) { const u = document.createElement('u'), a = i / 14 * Math.PI * 2 + .2, r = 110 + F.rnd(i * 3) * 70; big.append(u); u.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(${.3 + F.rnd(i) * .5})`, opacity: 0 }], { duration: 900 + F.rnd(i * 7) * 500, easing: 'cubic-bezier(.1,.8,.3,1)' }).finished.then(() => u.remove()); } };
seen(big, () => { big.classList.add('on'); setTimeout(() => { burst(); SOUND.play('shimmer', .8); SOUND.play('pop', .6); }, still ? 0 : 760); }, '0px 0px -20% 0px');
$('.gold-btn').addEventListener('pointerenter', burst);

/* ---- four pages in a browser: the real ones, moving on by themselves from part to part */
near($('#looks'), box => {
  const tabs = $$('#pages [role=tab]'), addr = $('#addr'), open = $('#openit'), win = $('#window'); let cur, W, s, n = 0;
  const size = () => { const phone = box.clientWidth < 760; W = phone ? 430 : 1440; s = box.clientWidth / W; for (const f of $$('iframe', box)) Object.assign(f.style, { width: W + 'px', height: box.clientHeight / s + 'px', transform: `scale(${s})` }); };
  const show = tab => { const id = tab.dataset.page, mine = ++n, old = cur, f = make(`<iframe src="skills/frontend-design/examples/${id}/" title="${tab.dataset.say}" tabindex="-1" aria-hidden="true"></iframe>`); addr.textContent = id + '.example'; open.href = `skills/frontend-design/examples/${id}/`; win.setAttribute('aria-labelledby', tab.id); win.hidden = false; /* one window for all four tabs */ SOUND.play('slide', .6);
    f.onload = () => { if (mine !== n) return f.remove(); const d = f.contentDocument; d.documentElement.style.scrollbarWidth = 'none'; f.classList.add('on'); setTimeout(() => old?.remove(), 380); }; cur = f; box.append(f); size(); };
  new ResizeObserver(size).observe(box); for (const t of tabs) t.addEventListener('pick', () => show(t)); show(tabs.find(t => t.ariaSelected === 'true' || t.getAttribute('aria-selected') === 'true') ?? tabs[0]);
  /* 2.6 s of rest, then on by most of a screen; from the end back to the top */
  let a = 0, from = 0, to = 0, t0 = 0, mineOf; live(box, t => { const w = cur?.contentWindow, d = cur?.classList.contains('on') && cur.contentDocument?.documentElement; if (!d) return; if (mineOf !== cur) { mineOf = cur; a = from = to = 0; t0 = t; } const u = clamp((t - t0 - 2.4) / 1.3); if (u > 0 && from === to) { const max = d.scrollHeight - w.innerHeight; from = w.scrollY; to = from > max - 8 ? 0 : Math.min(max, from + w.innerHeight * .82); } if (u > 0) { w.scrollTo({ top: mix(from, to, E.ioQuint(u)), behavior: 'instant' }); if (u >= 1) { from = to = 0; t0 = t; } } });
});

/* ---- the poster in layers */
const apart = $('#apart'), pull = $('#pull'); let x = 0, goal = 0, byHand = false, mx = 0, my = 0;
const spread = v => { goal = v; pull.textContent = v ? 'Put it together' : 'Pull it apart'; }; spread(still ? 1 : 0); if (still) apart.style.setProperty('--x', 1);
pull.onclick = () => { byHand = true; spread(goal ? 0 : 1); SOUND.play(goal ? 'stretch' : 'shrink', .6); if (still) apart.style.setProperty('--x', goal); };
live(apart, () => { const r = apart.getBoundingClientRect(); if (!byHand) { const v = (innerHeight - r.top) / (innerHeight + r.height); if (v > .46 && !goal) spread(1); if (v < .3 && goal) spread(0); } x += (goal - x) * .09; if (Math.abs(goal - x) < .001) x = goal; apart.style.setProperty('--x', x.toFixed(4)); apart.style.setProperty('--mx', (mx * 9).toFixed(2)); apart.style.setProperty('--my', (my * -6).toFixed(2)); });
apart.addEventListener('pointermove', e => { const r = apart.getBoundingClientRect(); mx += ((e.clientX - r.left) / r.width * 2 - 1 - mx) * .12; my += ((e.clientY - r.top) / r.height * 2 - 1 - my) * .12; });
$$('#parts li').forEach((li, i) => { const on = v => { apart.classList.toggle('one', v); $$('.l', apart).forEach((l, j) => l.classList.toggle('on', i === j)); }; li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false)); });
const eight = hold($('#wall8'), 8), fifty = hold($('#grid50'), 50), board = hold($('#pads'), 51), loops = ['marimba 120', 'thumb piano 112.5', 'snaps 107', 'tiptoe 100', 'pulse 124', 'calm 76'].map(n => make(`<button tabindex="-1" aria-hidden="true">${n.replace(/ ([\d.]+)$/, '<small class="num">$1</small>')}</button>`, $('#beds')));
near($('#wall8'), async box => {
  const list = await json('posters/posters.json'), sheet = $('#sheet');
  for (const [i, q] of list.entries()) fill(eight[i], `<button aria-label="${q.title}: see how it was made"><img src="posters/${q.id}.webp" width="1080" height="1350" alt="The poster ${q.title}" loading="lazy"></button>`).onclick = () => {
    const cut = q.picture.endsWith('.webp'); sheet.innerHTML = `<div class="made"><figure style="--cut:55%${cut ? ';background:#e6e8ec' : ''}"><img src="${q.picture}" alt="The picture from the image model"><img class="over" src="posters/${q.id}.webp" alt="The finished poster"><input type="range" min="0" max="100" value="55" aria-label="Picture or poster"></figure><div class="txt"><button class="shut ib" data-close aria-label="Close">${icon('x')}</button><h3 >${q.title}</h3><p>Pull the line. On one side is the picture from the image model, on the other the poster with its words set. This is what the picture was asked for with:</p><p class="long" tabindex="0"></p></div></div>`;
    $('.long', sheet).textContent = q.prompt; $('input', sheet).oninput = e => $('figure', sheet).style.setProperty('--cut', e.target.value + '%'); sheet.showModal(); SOUND.play('paper', .6);
  };
});

/* ---- fifty moves, drawn by the file that motion-design gives an agent */
near($('#grid50'), async box => {
  const keep = [F.W, F.H]; await script('kit/fifty.js'); await Promise.all([document.fonts.load('600 40px Inter'), document.fonts.load("500 40px 'Geist Mono'")]);
  const say = $('#said'), in480 = f => { const k = [F.W, F.H]; [F.W, F.H] = [480, 480]; try { return f(); } finally { [F.W, F.H] = k; } };
  const all = MOVES.map((m, i) => { const b = fill(fifty[i], `<button aria-label="${m.name}: ${m.code.replace(/"/g, '&quot;')}"><span class="room" aria-hidden="true"></span></button>`), o = { m, b, i, hot: -1 }; if (/^(Ribbon|Open|Wipe|Spread|Tear|Pile|Panel|Runner)$/.test(m.name)) b.dataset.own = ''; /* these bring their own ground; the others turn dark with the page */ o.seek = in480(() => m.make($('.room', b))); return o; }); [F.W, F.H] = keep;
  const fit = () => all.forEach(o => $('.room', o.b).style.transform = `scale(${o.b.clientWidth / 480})`), draw = (o, t) => in480(() => o.seek(t)); fit(); new ResizeObserver(fit).observe(box);
  const pick = o => { $('b', say).textContent = o.m.name; $('code', say).textContent = o.m.code; }; all.forEach(o => draw(o, o.m.len * .55)); let now = 0;
  for (const o of all) { const on = () => { if (o.hot < 0) { o.hot = now; SOUND.play('tick', .5); } pick(o); }; o.b.addEventListener('pointerenter', on); o.b.addEventListener('focus', on); o.b.addEventListener('click', on); o.b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && (o.out = true)); o.b.addEventListener('blur', () => o.out = true); }
  /* A wave goes over the wall and wakes each scene as it passes; one that is touched plays for as long as it is held, then to its end */
  live(box, t => { now = t; const cols = getComputedStyle(box).gridTemplateColumns.split(' ').length; for (const o of all) {
    if (o.hot >= 0) { const u = t - o.hot; draw(o, u % (o.m.len + .3)); if (u > o.m.len && o.out) { o.hot = -1; o.out = false; } continue; }
    const c = o.i % cols, r = Math.floor(o.i / cols), u = (t * .9 - (c + r * .8) * .42) % 9.5, run = u >= 0 && u < o.m.len; if (run || o.ran) draw(o, run ? u : o.m.len * .55); o.ran = run; } });
});

/* ---- a film on the desk: the film page itself, in a frame, with its own list of what is heard */
const STORY = [[0, 'Stairs', 'Your knee counts them', 'It starts with a moment, not a greeting. A sore knee goes down fourteen stairs, and every landing is heard.'], [5.5, 'Upstairs', 'So things stay upstairs', 'The trouble as one person has it: the charger, the book, the good scissors.'], [8.6, 'The page', 'The dot finds the page', 'The sore spot becomes the point that is pressed on the clinic’s real page. One thing stays alive through every change.'], [13.1, 'It answers', 'Real screens, not drawings', 'The clinic’s own page, photographed by a script at three times its size.'], [18, 'One hour', 'One hour, four parts', 'Each row of the page comes up on its beat, and a note climbs with it.'], [21.6, 'Book', 'The price, then the booking', 'What it costs, what you would like to get back to, and one press.'], [26.5, 'Going up', 'Two at a time', 'The same stairs, the other way. It ends where it began, changed, and then says the name.']], LEN = 33.4, BEAT = .6;
near($('#tv'), box => {
  const frame = make('<iframe src="skills/promo-video/examples/fourteen-stairs/film.html#embed" title="The film Fourteen stairs" tabindex="-1" aria-hidden="true"></iframe>'), lanes = $('#lanes'), story = $('.story'), fx = $('.fx'), range = $('#at'), line = $('.head-line'), what = $('#what'), play = $('#tvplay'), clock = $('#clock'), fit = () => frame.style.transform = `scale(${box.parentNode.clientWidth / 1080})`;
  let film, t = 5, to = 5, on = false, audio, part = -1, dots = [], busy = false, last = -1; box.append(frame); new ResizeObserver(fit).observe(box.parentNode); fit();
  const parts = STORY.map((q, i) => make(`<i style="--w:${((STORY[i + 1]?.[0] ?? LEN) - q[0])}">${q[1]}</i>`, story)); lanes.style.setProperty('--n', 1);
  const show = () => { const w = lanes.clientWidth; line.style.transform = `translateX(${(t / LEN * w).toFixed(1)}px)`; if (document.activeElement !== range || on) range.value = t; clock.textContent = `0:${t.toFixed(1).padStart(4, '0')}`; const i = STORY.findLastIndex(q => t >= q[0]); if (i !== part) { part = i; parts.forEach((e, j) => e.classList.toggle('on', j === i)); $('b', what).textContent = STORY[i][2]; $('span', what).textContent = STORY[i][3]; if (!still) what.animate([{ translate: '0 16px', opacity: 0 }, { translate: 0, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); } for (const d of dots) { const hit = t >= d.t && t < d.t + .14; if (hit !== d.hit) d.e.classList.toggle('hit', d.hit = hit); } };
  const draw = async () => { if (!film || busy || Math.abs(t - last) < .001) return; busy = true; last = t; await film.seek(t); busy = false; };
  frame.addEventListener('load', async () => { const w = frame.contentWindow; await w.document.fonts.ready; await w.film.ready?.(); film = w.film;
    const freq = { land: 1, thump: 1, knock: .8, mar: .25, vib: .2, piz: .3, tick: .1, click: .4, pop: .35, whoosh: .65, slide: .6, bloom: .9 }; for (const [a, n, g] of w.F.heard) { const y = freq[n.split(':')[0]] ?? .5, e = make(`<i title="${n}" style="left:${(a / LEN * 100).toFixed(2)}%;top:${(12 + y * 70 + F.rnd(a * 7) * 12).toFixed(1)}%"></i>`, fx); dots.push({ t: a, e }); } draw(); });
  const stop = () => { on = false; audio?.stop(); audio = null; $('use', play).setAttribute('href', '#play'); $('span', play).textContent = 'Play with sound'; };
  const begin = async () => { audio?.stop(); audio = null; const mine = begin.n = (begin.n || 0) + 1, a = await SOUND.from('sound/fourteen-stairs.m4a', to, stop); if (on && mine === begin.n) { audio = a; } else a.stop(); };
  play.onclick = () => { if (on) return stop(); if (t > LEN - .3) t = to = 0; on = true; $('use', play).setAttribute('href', '#pause'); $('span', play).textContent = 'Stop'; begin(); };
  range.addEventListener('input', () => { to = +range.value; if (on) { t = to; clearTimeout(begin.id); audio?.stop(); audio = null; begin.id = setTimeout(() => on && begin(), 90); } }); show();
  live($('.desk'), () => { if (on && audio) t = to = Math.max(0, Math.min(LEN, audio.time())); else t += (to - t) * .22; if (Math.abs(to - t) < .004) t = to; show(); draw(); }); SOUND.heard(x => !x && on && stop()); new IntersectionObserver(([e]) => !e.isIntersecting && on && stop()).observe($('.desk')); if (still) { range.addEventListener('input', () => { t = to; show(); draw(); }); }
});
/* the music lane: thin under the page, full from the drop, silent where the film takes its breath */
function beds() { const c = $('.bed canvas'), w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2, g = c.getContext('2d'); if (!w) return; g.fillStyle = getComputedStyle(root).getPropertyValue('--muted'); const n = Math.floor(w / 9); for (let i = 0; i < n; i++) { const t = i / n * LEN, b = (t / BEAT) % 1; let a = (t < 12 ? .28 : .62) * (.45 + .55 * Math.exp(-b * 2.6)) * (.75 + .25 * F.rnd(i)); if (t > 8.55 && t < 10.75) a = 0; if (t > 30.6) a *= Math.max(0, 1 - (t - 30.6) / 2.2); const y = Math.max(a ? 4 : 0, a * h * .8); g.beginPath(); g.roundRect(i * 9 + 2, (h - y) / 2, 5, y, 3); g.fill(); } }
near($('#film'), beds); addEventListener('resize', beds);

/* ---- the laptop: a real page that is pressed and typed in by the lines beside it */
near($('#lap'), box => {
  const lap = box, set = $('.set'), script = $('#script'), view = $('#view'), ptr = $('#ptr'), frame = make('<iframe src="skills/screen-guide/examples/first-check/app/index.html" title="A sample page" inert tabindex="-1" aria-hidden="true"></iframe>'); localStorage.removeItem('checks'); view.append(frame);
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 2.5l14 11-6.3.700 3.6 7-2.7 1.3-3.5-7L5.5 20z" fill="#0f1013" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'; ptr.innerHTML = ARROW; let P = { x: 980, y: 700 }; const place = () => ptr.style.transform = `translate(${P.x - 9}px,${P.y - 4}px)`; place();
  const fit = () => { const w = set.clientWidth, s = innerWidth > 860 ? w * .62 / 1440 : w * .86 / 1440; lap.style.transform = innerWidth > 860 ? `translate(${(w * .112).toFixed(0)}px,56px) scale(${s}) translateX(-50%)` : `translate(0,24px) scale(${s}) translateX(-50%)`; if (innerWidth <= 860) lap.style.marginBottom = -(900 - 980 * s) + 'px'; else lap.style.marginBottom = ''; }; fit(); addEventListener('resize', fit);
  const LINES = ["click('btn:New check')", "type('What is the job called?', 'Nightly backup')", "click('btn:Every day')", "type('At what time?', '02:00')", "click('btn:Create check')", "ping('9kq2')"].map(s => make(`<p>${s}</p>`, script));
  let doc, seenNow = false, resume; new IntersectionObserver(([e]) => { seenNow = e.isIntersecting; if (seenNow) resume?.(); }, { threshold: .25 }).observe(set); const awake = async () => { while (!seenNow || document.hidden) await new Promise(r => { resume = r; setTimeout(r, 1500); }); }, pause = async ms => { await wait(ms); await awake(); };
  const mark = i => LINES.forEach((l, j) => l.classList.toggle('on', i === j)), press = (n, g = .7) => SOUND.play(n, seenNow ? g : 0, .15);
  const go = (e, dx = 0) => new Promise(done => { const r = e.getBoundingClientRect(), a = { ...P }, b = { x: r.left + r.width * (.5 + dx), y: r.top + r.height * .55 + 84 }, d = 380 + Math.hypot(b.x - a.x, b.y - a.y) * .5, t0 = performance.now(), bow = (b.x - a.x) * .08; const f = n => { const u = clamp((n - t0) / d), v = E.ioQuint(u); P = { x: mix(a.x, b.x, v), y: mix(a.y, b.y, v) - Math.sin(Math.PI * v) * bow }; place(); u < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  const click = async (e, dx) => { await go(e, dx); await pause(120); e.style.transition = 'scale .12s'; e.style.scale = '.96'; ptr.firstChild.style.scale = '.86'; press('click', .9); await wait(110); e.style.scale = ''; ptr.firstChild.style.scale = ''; e.click(); }, type = async (e, text) => { await click(e, -.25); $$('.lit', doc).forEach(n => n.classList.remove('lit')); e.classList.add('lit'); await pause(200); e.value = ''; for (const c of text) { e.value += c; press(c === ' ' ? 'space' : 'key', .5); await wait(45 + Math.random() * 75); } await pause(260); };
  frame.addEventListener('load', async () => {
    const w = frame.contentWindow; doc = w.document; w.history.pushState = w.history.replaceState.bind(w.history); doc.head.append(Object.assign(doc.createElement('style'), { textContent: '.lit{background:#fff!important;box-shadow:0 0 0 2px #0c0d10!important}.btn,.row{pointer-events:none}html{scrollbar-width:none}' }));
    const by = (q, text) => $$(q, doc).find(e => !text || e.textContent.trim() === text); if (still) return; await pause(500);
    for (;;) {
      await awake(); mark(0); await click(by('.btn', 'New check')); await pause(700); mark(1); await type($('#name', doc), 'Nightly backup'); mark(2); await click(by('.seg button', 'Every day')); await pause(350); mark(3); await type($('#at', doc), '02:00'); $('#at', doc).classList.remove('lit'); mark(4); await click($('#yes', doc)); await pause(1500); mark(5); press('ding', .5); w.ping('9kq2'); await pause(2800); mark(-1);
      await click($('#back', doc)); await pause(1900); w.localStorage.removeItem('checks'); w.eval("checks = checks.filter(c => c.id !== '9kq2'); document.querySelector('#name').value = ''; seg[0].click(); draw()"); await pause(700);
    }
  }, { once: true });
  const lid = $('.lid', lap); if (!still) live(set, () => { const r = set.getBoundingClientRect(), v = clamp((innerHeight * 1.02 - r.top) / (innerHeight * .62)); lid.style.setProperty('--lid', `${(-88 * (1 - E.out(v))).toFixed(2)}deg`); ptr.style.opacity = clamp(v * 4 - 3); script.style.transform = `translateY(${((1 - E.out(clamp(v * 1.6 - .6))) * 90).toFixed(1)}px)`; script.style.opacity = clamp(v * 2.4 - 1); });
});

/* ---- the sound board. A finger counts as a tap only when it is lifted, and only then may a page make its first sound; a mouse at once. */
near($('#pads'), async box => {
  SOUND.warm(); const j = await json('sound/sounds.json'), say = $('#heard'), bedsBox = $('#beds'), mute = $('#mute'); let on = null;
  const tell = ok => { mute.toggleAttribute('data-warn', !ok); mute.textContent = ok ? 'Nothing heard? Turn the volume up, and check that the phone or the tab is not muted.' : 'This browser is holding the sound back. Tap once more, or allow sound for this site.'; };
  const hit = async (b, n, what) => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 130); $('b', say).textContent = n; $('span', say).textContent = what; const r = b.getBoundingClientRect(); try { tell(await SOUND.say(n, ((r.left + r.width / 2) / innerWidth * 2 - 1) * .5)); } catch { tell(true); $('span', say).textContent = 'The sounds did not come down. Press again'; } };
  for (const [i, [n, [group, what]]] of Object.entries(j.about).entries()) { const b = fill(board[i], `<button aria-label="${n}, ${what}">${n}</button>`); let mouse = false; b.addEventListener('pointerdown', e => { if (mouse = e.pointerType === 'mouse' && e.button === 0) hit(b, n, what); }); b.addEventListener('click', () => { if (!mouse) hit(b, n, what); mouse = false; }); }
  for (const [i, [n, [, , bpm]]] of Object.entries(j.beds).entries()) fill(loops[i], `<button aria-pressed="false">${{ thumbpiano: 'thumb piano' }[n] ?? n}<small class="num">${bpm}</small></button>`).onclick = async e => { const b = e.currentTarget; on = on === n ? null : n; $$('button', bedsBox).forEach(x => x.setAttribute('aria-pressed', x === b && !!on)); if (on) { $('b', say).textContent = 'Music: ' + b.firstChild.textContent; $('span', say).textContent = `${bpm} beats a minute, and it goes round for ever`; } try { tell(await SOUND.bed(on)); } catch { tell(true); } };
  SOUND.heard(x => { if (!x) { on = null; $$('button', bedsBox).forEach(b => b.setAttribute('aria-pressed', false)); } });
});
/* The line is what is really being played, so it also shows that the page makes sound when the phone does not */
near($('.scope'), box => { const c = $('#scope'), g = c.getContext('2d'), d = new Float32Array(1024); let calm = 0;
  live(box, () => { const w = c.clientWidth * devicePixelRatio | 0, h = c.clientHeight * devicePixelRatio | 0; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; calm = 0; } const s = SOUND.scope; if (s) s.getFloatTimeDomainData(d); let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); if (top < .0005) { if (calm++ > 2) return; } else calm = 0;
    g.clearRect(0, 0, w, h); g.beginPath(); const mid = h * .72, k = Math.min(h * .25, h * .3 / Math.max(.25, top)); for (let i = 0; i <= 512; i++) { const u = i / 512, y = mid + d[i] * k * Math.min(1, Math.min(u, 1 - u) * 9); i ? g.lineTo(u * w, y) : g.moveTo(0, y); } g.lineWidth = 1.5 * devicePixelRatio; g.lineJoin = 'round'; g.strokeStyle = top < .0005 ? getComputedStyle(root).getPropertyValue('--line-2') : '#ff4326'; g.stroke(); }); });

/* ---- which ones, and how */
const SKILLS = [['frontend-design', 'Websites, landing pages, dashboards, app screens'], ['graphic-design', 'Posters, flyers, social posts, adverts'], ['motion-design', 'Motion graphics, intros, moving type'], ['promo-video', 'Adverts and launch films, with or without a voice'], ['screen-guide', 'Guides and tours of your real app'], ['sound-effects', 'Sounds, music and the mix']], REPO = 'mhodieknowledge/knowmotion', pick = $('#pick');
SKILLS.forEach(([n, w]) => make(`<label><b>${n}</b><span>${w}</span><input type="checkbox" role="switch" checked value="${n}"></label>`, pick)); const code = [$('#c1'), $('#c2'), $('#c3')], take = $('#take');
const write = () => { const on = $$('input:checked', pick).map(i => i.value), all = on.length === 6, none = !on.length;
  code[0].textContent = none ? 'Choose a skill' : `npx skills add ${REPO}` + (all ? '' : on.map(n => ` --skill ${n}`).join('')); code[1].textContent = none ? 'Choose a skill' : `/plugin marketplace add ${REPO}\n` + (all ? '/plugin install everything@knowmotion' : on.map(n => `/plugin install ${n}@knowmotion`).join('\n')); code[2].textContent = none ? 'Choose a skill' : `git clone https://github.com/${REPO}\n` + (all ? 'cp -r knowmotion/skills/* .claude/skills/' : on.map(n => `cp -r knowmotion/skills/${n} .claude/skills/`).join('\n')); take.disabled = none; take.style.opacity = none ? .4 : ''; };
pick.addEventListener('change', e => { write(); SOUND.play('toggle', .6); }); write();
take.onclick = async () => { const c = code.find(c => !c.parentNode.hidden); await navigator.clipboard.writeText(c.textContent); $('span', take).textContent = 'Copied'; $('use', take).setAttribute('href', '#tick'); SOUND.play('check', .6); setTimeout(() => { $('span', take).textContent = 'Copy the command'; $('use', take).setAttribute('href', '#copy'); }, 1600); };
const ASKS = ['Make a landing page for my barber shop in Mutare', 'Make a poster for our opening night, 12 March, free entry', 'Make a 30 second advert for my clinic, no voice', 'Film how to create an invoice in our app', 'Give this screen recording music and sound effects', 'Restyle this dashboard in the quiet look'], ask = $('#ask'); let na = 0;
if (!still) live(ask, t => { const n = Math.floor(t / 3.4) % ASKS.length; if (n === na) return; na = n; ask.animate([{ translate: '0 -14px', opacity: 0 }], { duration: 180, easing: 'ease-in' }).finished.then(() => { ask.textContent = `“${ASKS[n]}”`; ask.animate([{ translate: '0 18px', opacity: 0 }, { translate: 0, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); }); });
})();
