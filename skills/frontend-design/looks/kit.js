// What a page does by itself, in plain JavaScript. Every part is found by its attribute, and a page without that part is left alone.
//   data-arrive            comes up when it is first seen; children of data-arrive-each do so one after another
//   data-open="id"         opens the <dialog id>, which closes with data-close, Escape or a press beside it
//   role="tablist"         tabs with arrow keys; each tab names its panel in aria-controls
//   data-roll="12480"      a figure that runs up to its value when seen (data-dp, data-pre, data-post)
//   data-theme-switch      light and dark, kept for next time; the system's choice until then
//   data-copy="text"       copies, and says so for a moment
// Loaded with <script defer>, so a page also works when it is opened straight from the folder. kit.seen, kit.live and kit.still are there for the page's own code.
const kit = (() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let here = document; const all = (q, at = here) => [...at.querySelectorAll(q)];

/** Calls fn once, when the element is first seen. */
const seen = (el, fn, margin = '0px 0px -12% 0px') => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(el); } }, { rootMargin: margin }); io.observe(el); return io; };
/** Runs fn(seconds) on every frame while the element is on the screen; a resting page costs nothing. */
const live = (el, fn) => { let id = 0, was = 0, t = 0; const go = now => { t += Math.min(.1, Math.max(0, now - was) / 1000); was = now; fn(t); id = requestAnimationFrame(go); };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(id); if (e.isIntersecting && !still) { was = performance.now(); id = requestAnimationFrame(go); } }).observe(el); fn(0); };

function arrive() {
  for (const box of all('[data-arrive-each]')) [...box.children].forEach((c, i) => { c.dataset.arrive ||= ''; c.style.setProperty('--i', i % 6); });
  if (still) return;
  for (const el of all('[data-arrive]')) if (el.getBoundingClientRect().top > innerHeight * .9) { el.dataset.arrive = 'wait'; seen(el, () => { el.dataset.arrive = 'in'; }); }
}
function dialogs() {
  for (const b of all('[data-open]')) b.addEventListener('click', () => document.getElementById(b.dataset.open)?.showModal());
  for (const d of all('dialog')) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close], a[href^="#"]')) d.close(); });
}
function tabs() {
  for (const list of all('[role=tablist]')) { const t = all('[role=tab]', list);
    const pick = (x, focus) => { for (const y of t) { const on = y === x; y.setAttribute('aria-selected', on); y.tabIndex = on ? 0 : -1; const p = document.getElementById(y.getAttribute('aria-controls')); if (p) p.hidden = !on; } if (focus) { x.focus(); } x.dispatchEvent(new CustomEvent('pick', { bubbles: true })); };
    t.forEach((x, i) => { x.addEventListener('click', () => pick(x)); x.addEventListener('keydown', e => { const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: t.length - 1 }[e.key]; if (n !== undefined) { e.preventDefault(); pick(t.at(n % t.length), true); } }); });
  }
}
function rolls() {
  for (const el of all('[data-roll]')) { const to = +el.dataset.roll, dp = +(el.dataset.dp || 0), say = v => { el.textContent = (el.dataset.pre || '') + v.toLocaleString('en', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + (el.dataset.post || ''); };
    say(to); if (still || el.getBoundingClientRect().top < innerHeight * .9) continue;
    seen(el, () => { const a = performance.now(), go = n => { const k = Math.min(1, (n - a) / 1300); say(to * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }); }
}
function theme() {
  const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)'), b = all('[data-theme-switch]'); if (!b.length) return;
  const set = () => { const t = localStorage.theme || (dark.matches ? 'dark' : 'light'); root.dataset.theme = t; root.style.colorScheme = t; for (const x of b) { x.setAttribute('aria-pressed', t === 'dark'); } };
  for (const x of b) x.addEventListener('click', () => { localStorage.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; set(); }); dark.addEventListener('change', set); set();
}
function copies() { for (const b of all('[data-copy]')) b.addEventListener('click', async () => { await navigator.clipboard.writeText(b.dataset.copy); b.dataset.done = ''; b.querySelector('[role=status]')?.append('Copied'); setTimeout(() => { delete b.dataset.done; b.querySelector('[role=status]')?.replaceChildren(); }, 1600); }); }
/** In React, Vue and the like: kit.start(element) once for each part that has just been put on the page. */
const start = (at = document) => { here = at; arrive(); dialogs(); tabs(); rolls(); theme(); copies(); here = document; };
start();
return { still, seen, live, start };
})();
