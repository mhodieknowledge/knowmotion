/**
 * Lets a film be watched: open film.html in a browser and it plays, fitted to the window. Space stops and starts it, the
 * arrows go a tenth of a second back and forth, the line at the bottom is for scrubbing. Sound comes from film.wav, if it
 * lies beside the page. The renderer opens the page with #still, and a page that holds the film in a frame with #embed:
 * both get no player, and draw with film.seek(t) themselves.
 */
addEventListener('load', async () => {
  if (/#(still|embed)/.test(location.hash) || !window.film) return
  await document.fonts.ready; await film.ready?.()
  const stage = document.querySelector('.stage'), root = document.documentElement, L = film.length
  const css = document.createElement('style'); css.textContent = `html,body{width:100%!important;height:100%!important;background:#1b1c20!important}.stage{transform-origin:0 0}
    .kp{position:fixed;left:0;right:0;bottom:0;padding:26px 24px 18px;display:flex;gap:14px;align-items:center;font:500 14px/1 Inter,sans-serif;color:#fff;background:linear-gradient(transparent,#0009);opacity:0;transition:opacity .25s;z-index:99}
    html:hover .kp,.kp:focus-within{opacity:1}.kp button{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center}.kp button:focus-visible{outline:2px solid #fff;border-radius:50%}.kp input{flex:1;accent-color:#fff;height:44px}`
  document.head.append(css)
  const bar = document.createElement('div'); bar.className = 'kp'; bar.innerHTML = `<button aria-label="Play or pause"><svg width="18" height="18" viewBox="0 0 18 18" fill="#fff"><path/></svg></button><input type="range" min="0" max="${L}" step="0.01" aria-label="Time"><span class="num"></span>`; document.body.append(bar)
  const [btn, line, say] = bar.children, icon = btn.querySelector('path')
  const fit = () => { const s = Math.min(innerWidth / F.W, innerHeight / F.H); stage.style.transform = `translate(${(innerWidth - F.W * s) / 2}px,${(innerHeight - F.H * s) / 2}px) scale(${s})` }
  addEventListener('resize', fit); fit()
  const sound = new Audio('film.wav'); let has = false; sound.addEventListener('canplaythrough', () => (has = true), { once: true })
  let t = +(location.hash.match(/t=([\d.]+)/)?.[1] ?? 0), on = !matchMedia('(prefers-reduced-motion: reduce)').matches, was = performance.now(), busy = false
  const play = (x) => { on = x; icon.setAttribute('d', on ? 'M3 2h4v14H3zM11 2h4v14h-4z' : 'M4 1.500v15L16.500 9z'); if (has) { sound.currentTime = t; on ? sound.play().catch(() => {}) : sound.pause() } }
  const go = (x) => { t = Math.max(0, Math.min(L, x)); if (has) sound.currentTime = t }
  btn.onclick = () => play(!on); line.oninput = () => go(+line.value)
  addEventListener('keydown', (e) => { if (e.key === ' ' && e.target !== btn) { e.preventDefault(); play(!on) } if (e.key === 'ArrowRight') go(t + .1); if (e.key === 'ArrowLeft') go(t - .1) })
  addEventListener('pointerdown', () => { if (on && has && sound.paused) play(true) })
  play(on)
  const tick = async (now) => {
    if (on) { t = has && !sound.paused ? sound.currentTime : t + Math.min(.1, Math.max(0, now - was) / 1000); if (t >= L) { t = 0; if (has) { sound.currentTime = 0; sound.play().catch(() => {}) } } }
    was = now; if (!busy) { busy = true; await film.seek(t); busy = false } if (document.activeElement !== line || on) line.value = t; say.textContent = `${t.toFixed(1)} / ${L.toFixed(1)}`
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
})
