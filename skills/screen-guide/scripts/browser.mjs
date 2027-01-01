/**
 * A browser on a clock of its own: nothing on the page moves until it is told to, one 60th of a second at a time.
 * Two ways of taking the pictures. The exact one draws every frame on command; it needs Chromium's headless shell on Linux or
 * Windows. On a Mac that command does not exist, so there (or with soft: true) the animations are stepped from inside the page.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

/** The headless shell that Playwright installs, or the one named in SHELL_EXE. */
export function shell() {
  if (process.env.SHELL_EXE) return existsSync(process.env.SHELL_EXE) ? process.env.SHELL_EXE : null
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(homedir(), '.cache/ms-playwright'), join(homedir(), 'Library/Caches/ms-playwright'), process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'ms-playwright'), '/opt/pw-browsers'].filter((d) => d && existsSync(d))
  for (const root of roots) for (const d of readdirSync(root).filter((d) => /^chromium_headless_shell-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1])) for (const sub of readdirSync(join(root, d))) for (const name of ['chrome-headless-shell', 'headless_shell', 'chrome-headless-shell.exe', 'headless_shell.exe']) { const f = join(root, d, sub, name); if (existsSync(f)) return f }
  return null
}

/** Steps the page's own animations and frame callbacks, where the browser cannot draw on command. */
const SOFT = `(()=>{const q=new Map(),mine=new WeakSet();let id=0
 window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>{q.delete(i)}
 window.__tick=dt=>{const all=[...q.values()],now=performance.now();q.clear();for(const f of all)try{f(now)}catch(e){setTimeout(()=>{throw e})}
  for(const a of document.getAnimations()){if(a.timeline!==document.timeline)continue;if(a.playState==='running'){a.pause();mine.add(a)}else if(!mine.has(a)||a.playState!=='paused')continue
   const end=a.effect.getComputedTiming().endTime,t=Math.max(0,(a.currentTime??0)+dt*Math.abs(a.playbackRate||1));if(t>=end){a.finish();mine.delete(a)}else a.currentTime=t}}})();`

export async function open({ width, height, dpr = 2, init = '', soft = process.platform === 'darwin', phone = false, zone, start, ua }) {
  const exe = shell(); if (!exe) throw new Error('The headless shell of Chromium is missing. Run: npx playwright install chromium-headless-shell')
  const dir = mkdtempSync(join(tmpdir(), 'rec-')), touch = phone ? 'primaryPointerType=2,availablePointerTypes=2,primaryHoverType=1,availableHoverTypes=1' : 'primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2'
  const proc = spawn(exe, ['--headless', ...(process.env.NO_SANDBOX || process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--run-all-compositor-stages-before-draw', ...(soft ? [] : ['--enable-begin-frame-control', '--deterministic-mode']), '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-checker-imaging', '--disable-new-content-rendering-timeout', '--force-color-profile=srgb', '--hide-scrollbars', `--touch-events=${phone ? 'enabled' : 'disabled'}`, '--blink-settings=' + touch, '--font-render-hinting=none', `--window-size=${width},${height}`, `--force-device-scale-factor=${dpr}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const ws = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); m && ok(m[0]) }); proc.on('error', no); proc.on('exit', () => no(new Error(/sandbox/i.test(s) ? 'This system does not let the browser use its sandbox. If the pages you film are your own, run again with NO_SANDBOX=1 in front.' : 'The browser ended: ' + s.slice(-400)))) })
  const sock = new WebSocket(ws); await new Promise((ok, no) => { sock.onopen = ok; sock.onerror = () => no(new Error('The browser does not answer')) })
  let id = 0; const wait = new Map(), on = new Map()
  sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w.no(new Error(w.method + ': ' + m.error.message)) : w.ok(m.result) } else (on.get(m.method) ?? []).forEach((f) => f(m.params)) }
  const raw = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, { ok, no, method }); sock.send(JSON.stringify({ id, method, params, sessionId })) })
  const version = (await raw('Browser.getVersion')).product.match(/\d+/)?.[0] ?? '140'
  const { targetId } = await raw('Target.createTarget', { url: 'about:blank', width, height, ...(soft ? {} : { enableBeginFrameControl: true }) })
  const { sessionId } = await raw('Target.attachToTarget', { targetId, flatten: true })
  const send = (m, p) => raw(m, p, sessionId), listen = (m, f) => on.set(m, [...(on.get(m) ?? []), f])
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: phone }); if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await send('Emulation.setUserAgentOverride', { userAgent: ua ?? (phone ? `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version}.0.0.0 Mobile Safari/537.36` : `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version}.0.0.0 Safari/537.36`), platform: phone ? 'Linux armv81' : 'MacIntel' })
  if (zone) await send('Emulation.setTimezoneOverride', { timezoneId: zone })
  await send('Page.addScriptToEvaluateOnNewDocument', { source: (soft ? SOFT : '') + init })
  let done, T = 0; listen('Emulation.virtualTimeBudgetExpired', () => { const d = done; done = null; d?.() })
  // Frames are counted from where the browser's own clock stands, which is how long this computer has been on. From any other number the page's animations stand still.
  const { virtualTimeTicksBase: zero } = await send('Emulation.setVirtualTimePolicy', { policy: 'pause', initialVirtualTime: start })
  return {
    send, listen, soft, get at() { return T },
    close: async () => { sock.close(); proc.kill('SIGKILL'); await new Promise((r) => setTimeout(r, 200)); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }) } catch { /* the system clears it */ } },
    /** The page lives for dt milliseconds. With a quality it gives the picture of that moment; draw: false skips the drawing. */
    async step(dt, { quality = 0, draw = true } = {}) {
      T += dt
      await new Promise((ok) => {
        const go = (policy) => send('Emulation.setVirtualTimePolicy', { policy, budget: dt, maxVirtualTimeTaskStarvationCount: 1e6 }).catch(() => {})
        // A request that only ends once time moves on would stand still for ever, so after a second the clock goes on without it.
        const push = setTimeout(() => { done = ok; go('advance') }, 1200); done = () => { clearTimeout(push); ok() }; go('pauseIfNetworkFetchesPending')
      })
      const screenshot = { format: 'jpeg', quality, optimizeForSpeed: true }
      if (!soft) return (await send('HeadlessExperimental.beginFrame', { frameTimeTicks: zero + T, interval: dt, ...(quality ? { screenshot } : draw ? {} : { noDisplayUpdates: true }) })).screenshotData
      await send('Runtime.evaluate', { expression: `window.__tick&&__tick(${dt})` }); if (!quality) return
      // Now and then the browser waits for a change that does not come. A speck that nobody can see is one.
      for (let i = 0; i < 12; i++) {
        const shot = await Promise.race([send('Page.captureScreenshot', { ...screenshot, captureBeyondViewport: false }), new Promise((r) => setTimeout(r, i ? 1500 : 700))]); if (shot) return shot.data
        if (process.env.REC_LOG) console.log('  waits', i, Math.round(T))
        await send('Runtime.evaluate', { expression: `(()=>{let i=window.__speck;if(!i||!i.isConnected){i=window.__speck=document.createElement('i');i.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;pointer-events:none;z-index:2147483647';document.documentElement.append(i)}i.style.background='rgba(0,0,0,${i % 2 ? 0.012 : 0.024})'})()` })
      }
      throw new Error('The browser gives no picture')
    },
  }
}
