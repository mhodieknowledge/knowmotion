// The page's sound. Nothing is fetched or heard until somebody asks for it.
const SOUND = (() => {
  let ctx, out, all, info, on = false, bed; const films = {}, said = new Set(), tell = () => said.forEach(f => f(on));
  /** Every decoder puts a little silence in front. The files begin with a click at .1 s, and its place says how much. */
  const load = async url => { const b = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()), d = b.getChannelData(0); let i = 0; while (i < 20000 && Math.abs(d[i]) < .3) i++; return { b, off: i / b.sampleRate - .1 }; };
  const start = async () => {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = .9; const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; out.connect(c).connect(ctx.destination); }
    ctx.resume(); all ||= Promise.all([load('sound/effects.m4a'), fetch('sound/sounds.json').then(r => r.json())]).then(([a, j]) => { info = j; return a; }); all = await all; return all;
  };
  const play = (name, gain = 1, pan = 0, when = 0) => {
    if (!on || !info || !(name in info.at) || ctx.state !== 'running') return; const [at, len] = info.at[name], s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.();
    s.buffer = all.b; g.gain.value = gain; s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(out); } else g.connect(out); s.start(ctx.currentTime + when, at + all.off, len);
  };
  return {
    play, get on() { return on; }, heard: f => said.add(f),
    async turn(x = !on) { on = x; tell(); if (on) await start(); else this.bed(null); },
    /** Plays a whole file from a given second. time() says where it is; stop() ends it. */
    async from(url, at, ended) {
      if (!on) { on = true; tell(); } await start(); const b = films[url] ||= await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()), s = ctx.createBufferSource(), t0 = ctx.currentTime; s.buffer = b; s.connect(out); s.start(0, at); s.onended = ended;
      return { time: () => at + ctx.currentTime - t0 - (ctx.outputLatency || 0), stop() { s.onended = null; s.stop(); } };
    },
    /** A bed goes round for ever. Another takes over from it; null lets it end. */
    async bed(name) {
      if (bed) { const o = bed; bed = null; o.g.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => o.s.stop(), 700); } if (!name) return; if (!on) { on = true; tell(); } await start();
      const { b, off } = await load(`sound/${name}.m4a`), [at, len] = info.beds[name], s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = at + off; s.loopEnd = at + off + len; g.gain.value = .55; s.connect(g).connect(out); s.start(0, at + off); bed = { s, g };
    },
  };
})();
addEventListener('pagehide', () => SOUND.on && SOUND.turn(false));
