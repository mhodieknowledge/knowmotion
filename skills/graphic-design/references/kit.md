# The page

`kit/kit.css` and `kit/kit.js` stand beside each poster. **One unit is 1 % of the poster's width** everywhere: in `--x`, in `--s`, in every calc with `var(--u)`. A size from these references can be written down as it is.

```html
<main class="poster">
  <img class="fill" src="picture/skeleton.jpg" alt="what is seen">
  <h1 class="at t" style="--x:7.6;--y:15;--s:12;--lh:.97;--tr:-.058;--wt:800"><span class="l">First line</span><span class="l" style="color:var(--accent)">second.</span></h1>
  <div class="at msg" style="--x:55;--y:78;--r:-5"><i><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></i><div>
    <p class="t" style="--s:3.2;--wt:800;--tr:-.04">What happened</p><p class="t" style="--s:2.3;--wt:600;--tr:-.015">when, or to whom</p></div></div>
  <p class="at low t" style="--x:8;--y:7;--s:3.1;--lh:1.3;--wt:650;--tr:-.03">One line that says what it is.</p>
  <div class="at low right pill t" style="--x:8;--y:6;--s:3;--wt:750;--tr:-.025">example.com</div>
</main>
<script src="kit/kit.js"></script>
```

## Classes
| | |
|---|---|
| `.at` | placed by `--x --y` from the top left, `--bw --bh` size, `--r` turn. `.right` counts from the right, `.low` from the bottom, `.mid` is centred across, `.fill` covers the page |
| `.t` | text: `--s` size, `--lh` line step, `--tr` tracking, `--wt` weight. The box ends at the capitals' top and the baseline, so distances are true. Word gaps grow as tracking gets tighter |
| `.l` | one line of a headline |
| `.msg` | a message that floats over the picture: icon square in `<i>`, two lines. `--z` scales it. Colours from `:root`: `--tint` square, `--dark` first line, `--note` second line, `--shade` shadow |
| `.pill` | address or button, in `--accent` |
| `.card` `.raised` `.sunk` | white card with a soft shadow (`--rad`), relief out of and into the ground |
| `.grain` | grain over everything: `--grain` strength, `--grain-mode` blend (`soft-light` on dark). Ties a cut-out to a ground made in code |
| `.far` `.contact` | blurred near or far thing; shadow on the floor under a cut-out |
| `.duo` | a photo in two tones |
| `.mono` | a photo in grey |

Icons in cards are line icons on a 24 grid, one weight, from one open set. They label; they are never the picture.

## Helpers
| | |
|---|---|
| `data-quad="x,y x,y x,y x,y"` | lays the box on a leaning surface: top left, top right, bottom right, bottom left, in % of the parent. `poster.mjs screen` prints it |
| `data-fit="84"` or `K.fit(node, width)` | a line of exactly that width |
| `K.qr(text, size)` | a QR code as one SVG path; leave 3 units of ground round it, at least 14 wide in print on A4 |
| `K.panel(boxes, r)` | boxes `[x, y, w, h]` that overlap become one stepped shape, for a photo's `clip-path` or a ground |
| `K.round(points, r)` | path of a polygon with round corners |
| `K.el(tag, attributes, parent)` | an SVG element |

If the page draws after the fonts have loaded, set `window.ready` to a promise; the tool waits for it.

## Marks that the checker understands
`data-behind` a word partly covered on purpose. `data-overlap` may touch another text. `data-bleed` may leave the page. `data-ghost` text that is only texture. `data-art` letters that are the picture. `data-fine` a tiny legal or page line. `data-face` on a box round a face that no word may cover. `data-calm` a place that must stay calm though no text is there yet. Use them for what is meant, not to silence a true fault.

## Recipes
- **Continue the picture's ground:** put the picture at 85 to 95 % width, fade its free edges with `mask:linear-gradient(transparent,#000 9%)`, and lay a gradient behind it with colours measured down its edge.
- **Word behind, drops in front:** ground, word with `data-behind`, `front.webp` with a `drop-shadow` in the ground's dark tone.
- **Price bubble:** a disc 20 to 25 wide, turned 8 to 12°, over the subject's edge; one number at 10, two words at 2.5.
- **Text on a board:** the whole text in one box with `data-quad`, in `multiply`. One colour taken from the clothes.
- **Foot that reads:** a gradient in the ground's darkest tone over the last 15 to 20 % of the height.
- **For the printer:** `backdrop-filter`, and a gradient clipped to letters, can leave hairlines in a PDF. Give them a plain colour in `@media print`.
