# Filming a page

`scripts/rec.mjs` reads `scenes.mjs` in the folder of the film and films each scene in a browser of its own, on a clock that only moves when it is told to.

```js
export default {
  url: 'http://localhost:3000',          // an app that is running on this computer, or   app: 'app'   a folder of plain pages beside this file
  address: 'app.example.com',            // what the address bar shows in place of localhost. Or a function: (url) => 'example.com' + url.pathname
  zone: 'Africa/Harare',                 // the time zone of the page and of the laptop's clock
  clock: '2027-03-09 08:12',             // the local time at the start of every scene that does not say its own
  size: [1400, 768],                     // the page, in its own pixels; this is the size that fits the laptop
  sharp: 2,                              // pictures of twice that size
  setup: '…',                            // JavaScript that runs before the page's own: a sample sign-in, a fixed random
  scenes: {
    topup: {
      from: (say) => say('d1') - 0.4,    // the second of the film at which it begins: a number, or taken from the voice
      open: '/billing', after: 'signup', // the page, and the scene whose sign-in and saved data it goes on from
      at: [700, 400], warm: 3,           // where the pointer is, and how long the page lives before the camera is on
      do: async (d, say) => {
        await d.until(say('d1', 'top') - 0.3)
        await d.click('btn:Top up'); await d.see('label:Amount')
        await d.type('label:Amount', '25'); await d.click('btn:Pay')
        await d.see('text:Payment received', 10); await d.mark('paid', '.balance')
        await d.wait(1.5)
      },
    },
  },
}
```

Anything a scene says itself (`clock`, `zone`, `size`, `phone`, `setup`, `url`, `address`) wins over the line for all.

**A scene on a phone:** `phone: true`. The page is then 390 by 790, which leaves the top line of the phone free, touch takes the place of the pointer, and `MAC.phone` plays it. An app that fills the whole screen by itself wants `size: [390, 844]`.

## Saying which thing

| Written as | Finds |
|---|---|
| `btn:Create check` | A button, link, tab, switch or menu item with this name, seen or spoken |
| `label:Amount` | The field that belongs to this label |
| `text:Payment received` | The smallest thing with this text |
| `.balance`, `#amount` | Any CSS selector |
| `[640, 320]` | A place on the page |

Only things that can be seen count. When nothing matches, the scene stops, prints what the page says at that moment and saves a picture of it in `try/`.

## What can be done

| | |
|---|---|
| `d.wait(1.2)` `d.until(14.5)` | Film on: for some seconds, or until a second of the film. It says so when you are already late |
| `d.see(sel, 6)` `d.has(sel)` | Film on until something is there, at most so long; ask whether it is |
| `d.move(sel, { dur, dx, dy, fx, fy, nth })` | Move there: to the middle, or `fx: 0.2` across it, or some points beside it |
| `d.click(sel, { dur, rest, count })` | Move, rest 0.12 s, press. `count: 2` for a double click |
| `d.press()` | Press where the pointer is |
| `d.type('label:Name', 'Nightly backup', { cps: 14 })` | Click the field and type. Without the first part it types where the caret is |
| `d.key('Enter')` `d.key('a', { ctrl: true })` | One key |
| `d.scroll(620, 1.2)` `d.scroll(300, 1, 'sheet')` | A push that runs out; of the page, of the open dialog, or of a selector |
| `d.pick('label:Country', 'Zimbabwe')` | Choose in a select, or set a date |
| `d.file('input[type=file]', 'regulars.csv', text, 'text/csv')` | Put a file into a file field |
| `d.mark('paid', '.balance')` | Remember this second and this place, for the camera and for rings |
| `d.hear('coin', 0.6)` | A sound of your own at this moment |
| `d.go('/team')` | Another page, as if from a bookmark |
| `d.skip(async () => { … })` or `d.skip(4)` | Steps, or seconds, that are not filmed |
| `d.ev('…')` | Run JavaScript in the page: fill in what a service outside would have sent |

`say('d1')`, `say('d1', 'word')` and `say('d1', 'end')` are seconds of the voice; `say.card('two')` is `[from, to]` of a chapter card.

## Good to know

- **`try` first.** It goes through all the steps and makes `try/<scene>.png`, a sheet with the second and the pointer on every picture. A film page already plays these small pictures, so camera and cards can be made before the real recording.
- **The page's clock is the scene's clock.** `Date` in the page starts at `clock` and runs with the film, so greetings, "two minutes ago" and the menu bar agree.
- **Pictures that are equal are stored once.** A page at rest costs nothing; one with a moving ground costs about 100 KB a frame.
- **`after` takes over the sign-in,** cookies and what the page saved. Data in a server of your own stays there by itself: film in the order of the story, or put the server back to its start first.
- **On a Mac** the browser cannot draw frames on command. The page's animations are then stepped from inside it (the same as `--soft`): CSS animations, transitions and `requestAnimationFrame` are exact; smooth scrolling that the page does itself, and video, are not.
- **A video or a map inside the page** comes from the network in real time and does not follow the clock. Put a still picture in its place for the recording.
