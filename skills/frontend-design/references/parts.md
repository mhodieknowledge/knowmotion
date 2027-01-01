# Parts

`base.css` and the looks live in cascade layers, so anything you write without a layer wins without `!important`. Order: `base.css`, one look, `brand.css`, then the page's own.

## In every look

| Class | What it is |
|---|---|
| `.wrap` | The page's width, 1200 with a gutter |
| `.sect` | A section's space above and below (half a `--step` each, so neighbours add up) |
| `.h1 .h2 .h3 .lede .small .num` | Type. `.num` gives figures of one width |
| `.btn` with `.soft`, `.sm` | Buttons. Add `.press` for the give under a finger |
| `.bar`, `.brand`, `.burger`, `.ends`, `.drawer` | The top of the page, and the menu on a phone |
| `.rail` | A row that is swiped, snapping, out to the screen's edge |
| `.ic` | A 24-unit line icon: `<svg class="ic"><use href="#name"/></svg>`. Draw simple ones yourself or take them from one open set; never mix two |
| `--out` | From the container to the screen's edge: a picture may cross it, words may not |

Quiet adds `.say` (ink, then grey), `.held` and `.grid` (hairlines), `.window`, `.state`, `.ask`, `.field`, `.flood`. Soft adds `.stage`, `.card`, `.in-butter` and the other colours, `.in-night`, `.bento` with `.half .most .all`, `.chip`, `.switch`, `.slide`, `.lies`, `.ask`, `.field`. Dark adds `.say`, `.stage` with `--shade`, `.notch`, `.pale`, `.pick`, `.lines`, `.card`. Studio adds `.stand` with `--rise`, `.shape`, `.in-pale`, `.in-dark`, `.note`, `.rows`, `.pick`.

## What `kit.js` does, by attribute

| Attribute | |
|---|---|
| `data-arrive`, `data-arrive-each` | Comes up when first seen; the children of `-each` one after another. Without JavaScript everything is simply there |
| `data-open="id"` | Opens `<dialog id>`. It closes with `data-close`, Escape, a press beside it or a link inside |
| `role="tablist"` | Tabs with arrow keys. Each tab names its panel in `aria-controls` |
| `data-roll="1240"` | A figure that runs up (`data-pre`, `data-post`, `data-dp`) |
| `data-theme-switch` | Light and dark, remembered; the system's choice until then |
| `data-copy="text"` | Copies. Put an empty `<span role="status">` inside to say so |

For your own code: `kit.seen(el, fn)` once when seen, `kit.live(el, fn)` every frame while on the screen with the seconds so far, `kit.still` true when less motion is asked for.

## In a framework

- Copy `looks/` into the project (fonts too) and import `base.css`, the look and `brand.css` in the root layout.
- Keep the class names, or move the values into the project's own system. With Tailwind, put the look's variables in `@theme`, and keep `--spring`, `--settle` and the type sizes: they are what people notice.
- React and Vue: load `kit.js` once and call `kit.start(element)` after a part is on the page, or write the behaviour as components with the same springs. Dialogs stay `<dialog>`, questions stay `<details>`.
- Server rendering works: nothing is hidden before the code runs.

## Marking what is meant

`check.mjs` takes `data-meant="reason"` on an element or around it, for print inside a picture or a disabled sample. It is not a way to silence a real fault.
