# The laptop, its windows and the camera

`kit/mac.js` draws it, `kit/code.js` the editor, terminal and assistant. Both want `kit/film.js` and `kit/moves.js` before them, and `clips.js`, which `rec.mjs` writes.

```html
<link rel="stylesheet" href="kit/base.css"><link rel="stylesheet" href="kit/mac.css"><link rel="stylesheet" href="kit/code.css">
<script src="kit/film.js"></script><script src="kit/moves.js"></script><script src="kit/mac.js"></script><script src="kit/code.js"></script>
<script src="cues.js"></script><script src="clips.js"></script>
```

```js
const mac = MAC.make(document.getElementById('lap'), {
  lid: 4.7,                                       // it opens at this second; leave it out and it is open from the start
  visit: [6.2, 'app.example.com'],                // typed into the address bar. The page comes with the first scene
  up: [['browser', 5.9, 17.6], ['editor', 18.8, 23.5], ['terminal', 23.5, 27], ['browser', 27, 60]],
  cam: [[0, 0.84, 'all'], [8.8, 1.7, [700, 330], 0.8], [15.2, 1.75, { mark: 'topup.paid' }], [18, 1.1, 'all']],
  accent: '#0f766e', black: true,
})
window.film = { length: 60, ready: () => document.fonts.ready, seek: async (t) => { await mac.draw(t) } }
```

The laptop's screen is 1440 by 900 points, the page lies in it at [20, 126], 1400 wide. All places below are in these points, so a camera and a ring stay right at any size of frame, also a tall one.

## Which window is in front: `up`

`[name, from, to]`. Before each change the pointer goes to the icon in the dock and presses, the window rises, and its sounds come by themselves. `{ quiet: true }` as a fourth value changes it without the pointer, for a change that a card covers. Names: `browser`, `editor`, `terminal`, `assistant`, and for windows of your own `mail`, `table`, `notes`, `files`, `calendar` (each comes from its own icon), or any of them with a number, `editor-2`. A window of your own is an element with `box = { x, y, w, h }` and `draw(t)`, handed to `mac.add('table', e)`.

## The camera: `cam`

`[second, zoom, where, how long]`. Where: `'all'`, `'cur'` (calmly with the pointer), `[x, y]` on the page, `{ scr: [x, y] }` on the laptop's screen, `{ mark: 'scene.name' }` for something the recorder marked. 0.84 shows the whole laptop on its desk, 1.05 the screen, 1.3 to 2.2 a part of it.

Leave `cam` out and `MAC.auto` makes a first one from what is pressed, typed and marked. It is in `mac.auto`: print it, keep what is good, write the rest by hand. Three habits: start to move 0.5 to 0.8 s before the thing happens; stay until it has been read; go out before the subject changes.

## Time

The clock in the menu bar is the one the page had. `clocks: [[film second, date in ms], …]` says it yourself, and a function in place of the date lets a day fly by. `night: (t) => 0..1` darkens the wallpaper. `at: { topup: 12.4 }` plays a scene at another second than it was filmed for.

## On top of it

| | |
|---|---|
| `MAC.ring(mac, 'topup.paid')` → `ring(t, from, to)` | A line drawn round something that was marked, or round `[x, y, w, h]` on the page |
| `MAC.notice(mac, 'mail', '#7db9ff,#3a6bff', 'Title', 'One line')` → `note(t, from, to)` | A notice from the right. Give it a sound: `hear(from, 'alert', .5)` |
| `MAC.phone(root, { wall })` | A phone to place with `F.put`; add what it shows to `phone.s`, 350 by 757. `phone.light(t)` moves its wallpaper. With scenes filmed on a phone, `await phone.play(t)` shows them, with a dot where the finger is |
| `MAC.card(root, mac, { title, from, to, colour, leave })` → `card(t)` | A chapter card: a dot swells from the pointer, the card opens inside it, and goes `'up'`, to the `'side'` or opens in a `'hole'`. `draw: (t, box, in, out)` puts a picture over the title. Call it after `mac.draw` |
| `MAC.grow(sheet, mac, t, from, [x, y, w, h], back)` | A sheet over the whole frame that grows out of a place on the screen, and goes back into it |
| `MAC.icons`, `MAC.line(MAC.icons.mail, 24)` | The line icons, for windows of your own |

## Code

```js
CODE.editor(mac, { files: ['.env', 'send.js'], title: 'shop', show: [
  [18, '.env', CODE.doc('env', [{ t: 0, set: '# Shop\nAPI_KEY=' }, { t: 19.2, ins: 'sample_7Hq2', paste: 1 }]), { mark: [[19.2, 1]] }],
  [21, 'send.js', CODE.doc('js', [{ t: 0, set: "const key = 'sample_7Hq2'\n" }, { t: 22.4, del: "'sample_7Hq2'", ins: 'process.env.API_KEY', cps: 30 }]), { wrong: [[21.4, 22.4, "'sample_7Hq2'"]] }],
] })
CODE.terminal(mac, { log: [{ t: 24, cmd: 'node send.js', cps: 15 }, { t: 25.6, out: '{\n  "status": "sent"\n}', mark: [{ t: 26, row: 1 }] }] })
CODE.assistant(mac, { ask: { t: 30, text: 'Tell Rudo the order is ready.' }, steps: [{ t: 32.4, done: 33.5, title: 'Find Rudo', right: '1 person' }], answer: { t: 34, text: 'Done. Rudo has it.' } })
```

- Languages: `sh`, `js`, `json`, `env`, `py`, `http`; anything else stays plain.
- Nobody reads code that is typed for eight seconds. Type the one line that matters, paste the rest, and light the row that is spoken about.
- 20 to 23 points for the letters, and no more than 12 lines in view at once. Break long commands with `\`.
- `editor.row(4, 10)` is where a letter stands on the laptop's screen: `{ scr: editor.row(4, 10) }` for the camera.
- The editor, terminal and assistant carry no maker's name. Keep it so, unless the guide is about that very tool.
