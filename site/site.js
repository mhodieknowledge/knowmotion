// Everything after the film: the four looks, the poster in layers, fifty moves, a film on the desk, a page that runs itself, the sound board
// and the commands. Each part starts when it is near the screen and rests when it is away.
(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.documentElement, { still, seen, live } = kit, { clamp, mix, p } = F, wait = ms => new Promise(r => setTimeout(r, ms));
const near = (el, fn) => seen(el, fn, '500px 0px 500px 0px'), make = (html, at) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; at?.append(e); return e; };
/** Keeps the room of what is fetched later, so that nothing below it moves when it comes. */
const hold = (box, n, html = '<button tabindex="-1" aria-hidden="true"></button>') => Array.from({ length: n }, () => make(html, box)), fill = (old, html) => { const e = make(html); old.replaceWith(e); return e; };
const icon = id => `<svg class="ic"><use href="#${id}"/></svg>`;

/* ---- the ball in the name: it goes to the next o as the page goes on, and at the end it plays there */
const holes = e => $$('i', e).map(i => [i.offsetLeft + i.offsetWidth / 2, i.offsetTop + i.offsetHeight / 2]), brand = $('.brand'), end = $('#name');
const mid = (e, k) => { const s = parseFloat(getComputedStyle(e).fontSize), lk = root.dataset.look; return holes(e).map(([x, y]) => [x + s * (lk === 'ours' ? .0265 : .02), y + s * (k ?? { ours: .083, quiet: .085, soft: .085, dark: .098, studio: -.008 }[lk])]); };
let at = -1; const settle = () => { const q = mid(brand)[Math.max(0, at)]; if (q) $('b', brand).style.cssText = `left:${q[0]}px;top:${q[1]}px`; };
const hop = i => { if (i === at) return; const a = mid(brand), from = a[Math.max(0, at)], to = a[i], b = $('b', brand), n = at; at = i; settle(); if (n < 0 || still) return; const dx = from[0] - to[0]; b.animate([{ translate: `${dx}px 0` }, { translate: `${dx / 2}px -17px`, easing: 'cubic-bezier(.3,0,.8,.5)' }, { translate: '0 0', scale: '1.25 .7', offset: .7 }, { translate: '0 0', scale: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.6,.5,1)' }); };
const where = () => hop(Math.min(2, Math.floor(clamp((scrollY - $('.film').offsetHeight + innerHeight) / (document.body.scrollHeight - $('.film').offsetHeight)) * 3))); addEventListener('scroll', where, { passive: true }); document.fonts.ready.then(where);
live(end, t => { const q = mid(end), R = parseFloat(getComputedStyle(end).fontSize) * .085, n = Math.floor(t / .9), k = (t % .9) / .9, way = [0, 1, 2, 1], a = q[way[n % 4]], b = q[way[(n + 1) % 4]], u = clamp((k - .32) / .6), o = { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u) - Math.sin(Math.PI * u) * R * 11 }, land = k < .32 ? Math.exp(-k * 9) * Math.cos(k * 32) * .3 * (n ? 1 : 0) : 0; $('b', end).style.transform = `translate(${o.x}px,${o.y + land * R}px) scale(${1 + land},${1 - land})`; });

/* ---- four looks: the whole page is written in values, and these are other values */
const chip = $('.look-now'), names = { quiet: 'Quiet', soft: 'Soft', dark: 'Dark', studio: 'Studio' };
const look = async (name, e) => {
  const tile = e?.currentTarget, y = tile && tile !== chip ? tile.getBoundingClientRect().top : undefined;
  const change = () => { root.dataset.look = name; for (const b of $$('[data-look][aria-pressed]')) b.setAttribute('aria-pressed', b.dataset.look === name); chip.hidden = name === 'ours'; $('span', chip).textContent = names[name] ?? ''; $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--ground').trim(); settle(); beds(); };
  root.style.setProperty('--vx', (e?.clientX || innerWidth / 2) + 'px'); root.style.setProperty('--vy', (e?.clientY || innerHeight / 2) + 'px'); SOUND.play('bloom', .6);
  const f = { quiet: 'Geist', soft: 'Jakarta', dark: 'Bricolage', studio: 'Overpass' }[name]; if (f) await Promise.race([document.fonts.load(`600 20px ${f}`), wait(500)]);
  const keep = () => { change(); if (y !== undefined) { const d = tile.getBoundingClientRect().top - y; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); } HERO.build(); };
  if (document.startViewTransition && !still) document.startViewTransition(keep); else keep();
};
for (const b of $$('.lk button')) b.addEventListener('click', e => look(b.getAttribute('aria-pressed') === 'true' ? 'ours' : b.dataset.look, e)); chip.addEventListener('click', e => look('ours', e));

/* ---- the poster in layers */
const apart = $('#apart'), pull = $('#pull'); let x = 0, goal = 0, byHand = false, mx = 0, my = 0;
const spread = v => { goal = v; pull.textContent = v ? 'Put it together' : 'Pull it apart'; }; spread(still ? 1 : 0); if (still) apart.style.setProperty('--x', 1);
pull.onclick = () => { byHand = true; spread(goal ? 0 : 1); SOUND.play(goal ? 'stretch' : 'shrink', .6); if (still) apart.style.setProperty('--x', goal); };
live(apart, () => { const r = apart.getBoundingClientRect(); if (!byHand) { const v = (innerHeight - r.top) / (innerHeight + r.height); if (v > .46 && !goal) spread(1); if (v < .3 && goal) spread(0); } x += (goal - x) * .09; if (Math.abs(goal - x) < .001) x = goal; apart.style.setProperty('--x', x.toFixed(4)); apart.style.setProperty('--mx', (mx * 9).toFixed(2)); apart.style.setProperty('--my', (my * -6).toFixed(2)); });
apart.addEventListener('pointermove', e => { const r = apart.getBoundingClientRect(); mx += ((e.clientX - r.left) / r.width * 2 - 1 - mx) * .12; my += ((e.clientY - r.top) / r.height * 2 - 1 - my) * .12; });
$$('#parts li').forEach((li, i) => { const on = v => { apart.classList.toggle('one', v); $$('.l', apart).forEach((l, j) => l.classList.toggle('on', i === j)); }; li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false)); });
const eight = hold($('#wall8'), 8), fifty = hold($('#grid50'), 50), board = hold($('#pads'), 51), loops = hold($('#beds'), 6, '<button tabindex="-1" aria-hidden="true">tiptoe 000</button>');
near($('#wall8'), async box => {
  const list = await (await fetch('posters/posters.json')).json(), sheet = $('#sheet');
  for (const [i, q] of list.entries()) fill(eight[i], `<button class="press" aria-label="${q.title}: see how it was made"><img src="posters/${q.id}.webp" width="1080" height="1350" alt="The poster ${q.title}" loading="lazy"></button>`).onclick = () => {
    const cut = q.picture.endsWith('.webp'); sheet.innerHTML = `<div class="made"><figure style="--cut:55%${cut ? ';background:#e6e8ec' : ''}"><img src="${q.picture}" alt="The picture from the image maker"><img class="over" src="posters/${q.id}.webp" alt="The finished poster"><input type="range" min="0" max="100" value="55" aria-label="Picture or poster"></figure><div class="txt"><button class="shut press" data-close aria-label="Close">${icon('x')}</button><h3 class="h3">${q.title}</h3><p>Pull the line. On one side is the picture from the image maker, on the other the poster with its words set. This is what the picture was asked for with:</p><p class="long" tabindex="0"></p></div></div>`;
    $('.long', sheet).textContent = q.prompt; $('input', sheet).oninput = e => $('figure', sheet).style.setProperty('--cut', e.target.value + '%'); sheet.showModal(); SOUND.play('paper', .6);
  };
});

/* ---- fifty moves, drawn by the file that motion-design gives an agent */
near($('#grid50'), async box => {
  const keep = [F.W, F.H]; await new Promise(r => { const s = document.createElement('script'); s.src = 'kit/fifty.js'; s.onload = r; document.head.append(s); }); await Promise.all([document.fonts.load('600 40px Inter'), document.fonts.load("500 40px 'Geist Mono'")]);
  const say = $('#said'), in480 = f => { const k = [F.W, F.H]; [F.W, F.H] = [480, 480]; try { return f(); } finally { [F.W, F.H] = k; } };
  const all = MOVES.map((m, i) => { const b = fill(fifty[i], `<button aria-label="${m.name}: ${m.code.replace(/"/g, '&quot;')}"><span class="room" aria-hidden="true"></span></button>`), o = { m, b, i, hot: -1 }; o.seek = in480(() => m.make($('.room', b))); return o; }); [F.W, F.H] = keep;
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
  const fit = () => { const w = set.clientWidth, s = innerWidth > 860 ? Math.min(w * .665, 1120) / 1440 : w * .86 / 1440; lap.style.transform = innerWidth > 860 ? `translate(${(w * .07).toFixed(0)}px,30px) scale(${s}) translateX(-50%)` : `translate(0,24px) scale(${s}) translateX(-50%)`; if (innerWidth <= 860) lap.style.marginBottom = -(900 - 980 * s) + 'px'; else lap.style.marginBottom = ''; }; fit(); addEventListener('resize', fit);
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

/* ---- the sound board */
near($('#pads'), async box => {
  const j = await (await fetch('sound/sounds.json')).json(), say = $('#heard'), bedsBox = $('#beds'); let on = null;
  for (const [i, [n, [group, what]]] of Object.entries(j.about).entries()) { const b = fill(board[i], `<button aria-label="${n}, ${what}">${n}</button>`); b.addEventListener('pointerdown', async e => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 130); $('b', say).textContent = n; $('span', say).textContent = what; if (!SOUND.on) await SOUND.turn(true); const r = b.getBoundingClientRect(); SOUND.play(n, .95, ((r.left + r.width / 2) / innerWidth * 2 - 1) * .6); }); b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); b.dispatchEvent(new PointerEvent('pointerdown')); } }); }
  for (const [i, [n, [, , bpm]]] of Object.entries(j.beds).entries()) fill(loops[i], `<button class="press" aria-pressed="false">${{ thumbpiano: 'thumb piano' }[n] ?? n}<small class="num">${bpm}</small></button>`).onclick = e => { const b = e.currentTarget; on = on === n ? null : n; $$('button', bedsBox).forEach(x => x.setAttribute('aria-pressed', x === b && !!on)); SOUND.bed(on); };
  SOUND.heard(x => { if (!x) { on = null; $$('button', bedsBox).forEach(b => b.setAttribute('aria-pressed', false)); } });
});

/* ---- which ones, and how */
const SKILLS = [['frontend-design', 'Websites, landing pages, dashboards, app screens'], ['graphic-design', 'Posters, flyers, social posts, adverts'], ['motion-design', 'Motion graphics, intros, moving type'], ['promo-video', 'Adverts and launch films, with or without a voice'], ['screen-guide', 'Guides and tours of your real app'], ['sound-effects', 'Sounds, music and the mix']], REPO = 'mhodieknowledge/knowmotion', pick = $('#pick');
SKILLS.forEach(([n, w]) => make(`<label><b>${n}</b><span>${w}</span><input type="checkbox" role="switch" checked value="${n}"></label>`, pick)); const code = [$('#c1'), $('#c2'), $('#c3')], take = $('#take');
const write = () => { const on = $$('input:checked', pick).map(i => i.value), all = on.length === 6, none = !on.length;
  code[0].textContent = none ? 'Choose a skill' : `npx skills add ${REPO}` + (all ? '' : on.map(n => ` --skill ${n}`).join('')); code[1].textContent = none ? 'Choose a skill' : `/plugin marketplace add ${REPO}\n` + (all ? '/plugin install everything@knowmotion' : on.map(n => `/plugin install ${n}@knowmotion`).join('\n')); code[2].textContent = none ? 'Choose a skill' : `git clone https://github.com/${REPO}\n` + (all ? 'cp -r knowmotion/skills/* .claude/skills/' : on.map(n => `cp -r knowmotion/skills/${n} .claude/skills/`).join('\n')); take.disabled = none; take.style.opacity = none ? .4 : ''; };
pick.addEventListener('change', e => { write(); SOUND.play('toggle', .6); }); write();
take.onclick = async () => { const c = code.find(c => !c.parentNode.hidden); await navigator.clipboard.writeText(c.textContent); $('span', take).textContent = 'Copied'; $('use', take).setAttribute('href', '#tick'); SOUND.play('check', .6); setTimeout(() => { $('span', take).textContent = 'Copy'; $('use', take).setAttribute('href', '#copy'); }, 1600); };
const ASKS = ['Make a landing page for my barber shop in Mutare', 'Make a poster for our opening night, 12 March, free entry', 'Make a 30 second advert for my clinic, no voice', 'Film how to create an invoice in our app', 'Give this screen recording music and sound effects', 'Restyle this dashboard in the quiet look'], ask = $('#ask'); let na = 0;
if (!still) live(ask, t => { const n = Math.floor(t / 3.4) % ASKS.length; if (n === na) return; na = n; ask.animate([{ translate: '0 -14px', opacity: 0 }], { duration: 180, easing: 'ease-in' }).finished.then(() => { ask.textContent = `“${ASKS[n]}”`; ask.animate([{ translate: '0 18px', opacity: 0 }, { translate: 0, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); }); });
})();
