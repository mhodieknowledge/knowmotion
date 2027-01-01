# Real screens

The product on screen is the product. It is photographed, never redrawn, never made up by an image maker.

## Photograph it

`scripts/shots.mjs` opens the real page or app in a browser, takes the steps you list, and saves each state four times as sharp as a phone shows it, together with the place of everything you want to point at.

```json
{ "url": "http://localhost:3000/inbox", "width": 390, "height": 844, "scale": 4, "hide": [".cookie-bar"],
  "shots": [
    { "name": "empty", "of": "#compose", "pad": 16, "boxes": { "send": "#send" } },
    { "name": "sent", "do": [["fill", "#to", "Sample person"], ["click", "#send"], ["wait", ".done"]], "of": "#compose", "pad": 16, "boxes": { "tick": ".done" } } ] }
```

- **One shot for each state** that the film shows: before the press, after it, the list with one more row. The change is the picture.
- **Use a place with sample data:** a demo account, a local copy, a test workspace. Names, numbers, addresses and amounts must plainly be samples. Look at every shot; a customer's details must never be in one.
- A page behind a sign-in: let the user sign in once in a browser window and save that state with Playwright, outside the repository (`"state"`). Do not ask for a password.
- A native app: take screenshots on the device or in the simulator, as large as they come, and write `shots/shots.js` by hand in the same form: `window.SHOTS = { home: { src: 'shots/home.webp', w: 390, h: 844, scale: 3, boxes: { total: [24, 180, 200, 44] } } }`.
- If a screen shows something broken, leave that screen out and tell the user. Never mend it in the picture.

## Show it

| Wanted | Use |
|---|---|
| A piece of a screen | `P.shot(root, 'sent', { of: 'tick' })`; a bar, a row or a button says more than a whole page |
| The camera over a screen | `P.frame(shot, 'send', { wide: .8 })` is a pose; `P.pose(t, [0, a], [1, b])` travels from one to the next; `P.put(shot, t, at)` with blur |
| The next state | Two shots in the same pose; the second appears with `P.swap` 0 to 0.1 s after the press |
| A press | `M.pointer` and `M.point`: the finger arrives, rests 0.1 s, presses. Nothing changes by itself without a cause |
| A whole phone | `P.phone(root, 'home')`, and `P.scroll` inside it |
| A phone in space | `F.put(phone, { …, rx: 12, ry: -24 })`, with the screen large in the frame |
| Typing into the real field | `M.typing` in the page's own typeface, over an empty field |
| The app running, filmed at 60 frames a second | `screen-guide` |

**Coming in:** close first, on the one thing that matters, then back to the whole. Or the thing that carries the story lands on its place in the screen: in the example, the sore knee *is* the spot that is pressed.

## Point at it

The boxes were measured on the page, so a ring always lands on the real thing, at any zoom: `P.rect(shot, 'send', pose)`.

| Kind | Use | Time |
|---|---|---|
| Ring | `P.around`: closes round the thing | 0.45 s in |
| Spotlight | `P.light`: everything else goes dark. The dark can become the next ground | 0.5 s in |
| A few words beside it | `P.beside`, on the side with room | with the ring |
| Number runs up | `M.count`, ending on exactly the figure in the screen | 1 to 1.4 s |
| Punch in | a second pose, 1.3 to 1.6 times closer, before the ring | 0.6 s |
| A note that stands all the while | one small line at the foot, when the product asks for it ("sample figures", "an estimate") | as long as the screen |

- A ring or spotlight shows only while the camera stands still.
- One idea for each mark, 0.8 to 4 s, on the word of the voice that names it.
- Five words at most beside a mark, in sentence case, without an exclamation mark.
- At most three marks in a film. If everything is ringed, nothing is.
