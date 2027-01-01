# Sounds in an app or on a page

An interface is heard hundreds of times, a film once. So fewer, shorter and quieter.

## Which actions may sound

| Action | Sound | Gain |
|---|---|---|
| A switch the user turns | `toggle` | 0.35 |
| Something finished: saved, paid, sent | `check`, `send`, or `coin` for money | 0.4 |
| A message arrives while the page is open | `alert` | 0.5 |
| Something was refused | `wrong` | 0.3 |
| A wheel or slider steps | `wheel`, `tick` | 0.15 to 0.25 |
| A drag lets go and snaps into place | `knock` | 0.3 |

Nothing on hover, on scroll, on opening a page, or on every button. Three to six sounds are enough for a whole product, and they should come from one family (all wood, or all air).

## Rules

- **Off until the user acts.** Browsers refuse sound before the first press anyway. On a marketing page add a visible switch and start silent.
- **A setting to turn them off**, remembered. Follow the phone's silent switch: short sounds through Web Audio do so on iOS.
- **Under 0.3 s** for anything that answers a press, and it starts within 50 ms of it.
- **Never the only sign.** What is heard is also seen, and a screen reader gets the words.
- The same sound twice within 60 ms is played once.
- Shift the speed by up to 4 % at random, so that repeats do not rattle.

## Files and code

`python3 scripts/studio.py wav public/sounds toggle check send alert wrong --as m4a` gives files of 2 to 12 KB that play everywhere (`ogg` is smaller but not for older iPhones).

```js
const ctx = new AudioContext(), buffers = {};
const load = async name => buffers[name] ??= await ctx.decodeAudioData(await (await fetch(`/sounds/${name}.m4a`)).arrayBuffer());
let last = {};
export async function play(name, gain = 0.35) {
  if (localStorage.sounds === 'off') return;
  if (performance.now() - (last[name] ?? -1e3) < 60) return;
  last[name] = performance.now();
  await ctx.resume();
  const src = ctx.createBufferSource(), vol = ctx.createGain();
  src.buffer = await load(name); src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.08; vol.gain.value = gain;
  src.connect(vol).connect(ctx.destination); src.start();
}
addEventListener('pointerdown', () => ['toggle', 'check', 'send'].forEach(load), { once: true });   // ready before they are needed
```
