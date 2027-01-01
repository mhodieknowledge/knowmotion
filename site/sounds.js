// The page's sound. Nothing is heard until somebody asks for it. What a phone needs is done here: iPhones only let a page make sound from a
// finished tap, go quiet with the ring switch unless the page says that it plays media, and stop it after a call.
const SOUND = (() => {
  let ctx, out, scope, all, info, on = false, bed, hush; const films = {}, raw = {}, said = new Set(), state = () => !on ? 'off' : ctx?.state !== 'running' ? 'blocked' : 'on', tell = () => said.forEach(f => f(on, state()));
  /** The bytes may come before anybody asks, so that the first tap is heard at once. A file that failed is asked for again next time. */
  /* what a weak connection drops is asked for again */
  const ask = (url, read, n = 1) => fetch(url).then(r => { if (!r.ok) throw Error(r.status); return read(r); }).catch(e => { if (n > 4) throw e; return new Promise(r => setTimeout(r, n * 700)).then(() => ask(url, read, n + 1)); });
  const bytes = url => raw[url] ||= ask(url, r => r.arrayBuffer()).catch(e => { delete raw[url]; throw e; }), decode = async url => { const b = (await bytes(url)).slice(0); return new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)); };
  /** Every decoder puts a little silence in front. The files begin with a click at .1 s, and its place says how much. */
  const load = async url => { const b = await decode(url), d = b.getChannelData(0), end = b.sampleRate * .4; let i = 0; while (i < end && Math.abs(d[i]) < .3) i++; return { b, off: i < end ? i / b.sampleRate - .1 : 0 }; };
  const list = () => raw.list ||= ask('sound/sounds.json', r => r.json()).then(j => info = j).catch(e => { delete raw.list; throw e; });
  /** Older iPhones have no audioSession: there, a silent <audio> that goes round has the same effect. */
  const media = () => { try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; } } catch {} if (hush || !/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
    const n = 4000, w = new DataView(new ArrayBuffer(44 + n)), s = (i, x) => [...x].forEach((c, k) => w.setUint8(i + k, c.charCodeAt())); s(0, 'RIFF'); w.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 8000, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); s(36, 'data'); w.setUint32(40, n, true); for (let i = 0; i < n; i++) w.setUint8(44 + i, 128);
    hush = new Audio(URL.createObjectURL(new Blob([w], { type: 'audio/wav' }))); hush.loop = true; hush.setAttribute('playsinline', ''); };
  /** Must run inside the tap itself, before anything is waited for. */
  const wake = () => { media(); hush?.play().catch(() => {}); if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ctx.createGain(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; scope = ctx.createAnalyser(); scope.fftSize = 1024; scope.smoothingTimeConstant = .5; out.connect(c).connect(scope).connect(ctx.destination); ctx.onstatechange = tell; } if (ctx.state !== 'running') ctx.resume().catch(() => {}); };
  const running = () => ctx.state === 'running' ? true : new Promise(r => { const a = performance.now(), look = () => ctx.state === 'running' ? r(true) : performance.now() - a > 1200 ? r(false) : setTimeout(look, 20); look(); });
  const start = async () => { wake(); all ||= Promise.all([load('sound/effects.m4a'), list()]).then(([a]) => a).catch(e => { all = null; throw e; }); all = await all; const ok = await running(); tell(); return ok; };
  const hit = (name, gain, pan, when) => { const [at, len] = info.at[name], s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.(); s.buffer = all.b; g.gain.value = gain; s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(out); } else g.connect(out); s.start(ctx.currentTime + when, Math.max(0, at + all.off), len); };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => on && ctx && ctx.state !== 'running' && wake(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; if (document.hidden) { ctx.suspend(); hush?.pause(); } else wake(); });
  return {
    get on() { return on; }, get state() { return state(); }, get scope() { return scope; }, heard: f => said.add(f), warm() { bytes('sound/effects.m4a').catch(() => {}); list().catch(() => {}); },
    /** Part of the page: heard only when sound is on. */
    play(name, gain = 1, pan = 0, when = 0) { if (on && info && all?.b && name in info.at && ctx.state === 'running') hit(name, gain, pan, when); },
    /** Asked for by hand: turns sound on if it must. Says whether it can be heard. */
    async say(name, pan = 0) { on = true; wake(); tell(); if (!await start()) return false; hit(name, info.pads[name] ?? 1, pan, 0); return true; },
    async turn(x = !on) { on = x; if (on) { wake(); tell(); return start(); } this.bed(null); hush?.pause(); tell(); },
    /** Plays a whole file from a given second. time() says where it is; stop() ends it. */
    async from(url, at, ended) {
      on = true; wake(); tell(); await start(); const b = films[url] ||= await decode(url), s = ctx.createBufferSource(), t0 = ctx.currentTime; s.buffer = b; s.connect(out); s.start(0, at); s.onended = ended;
      return { time: () => at + ctx.currentTime - t0 - (ctx.outputLatency || 0), stop() { s.onended = null; s.stop(); } };
    },
    /** A bed goes round for ever. Another takes over from it; null lets it end. */
    async bed(name) {
      if (bed) { const o = bed; bed = null; o.g.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => o.s.stop(), 700); } if (!name) return true; on = true; wake(); tell(); const ok = await start();
      const { b, off } = await load(`sound/${name}.m4a`), [at, len] = info.beds[name], s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = at + off; s.loopEnd = at + off + len; g.gain.value = .6; s.connect(g).connect(out); s.start(0, at + off); bed = { s, g }; return ok;
    },
  };
})();
addEventListener('pagehide', () => SOUND.on && SOUND.turn(false));
