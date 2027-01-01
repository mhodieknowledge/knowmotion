# Motion

Movement has three jobs: it answers a press, it shows where something came from, or it shows the product working. Anything else is taken out.

## Two springs and a curve (`base.css`)

| | For | Time |
|---|---|---|
| `--spring` goes past its place by an eighth and comes back | What is pressed, pops up, is switched | .4 to .55 s |
| `--settle` hardly goes past | What is large: drawers, panels, words, cards arriving | .45 to .95 s |
| `--quick` a plain curve | Colour, opacity, an arrow that nudges | .15 to .35 s |

Down is fast (.08 s), back is slow. Going away takes half the time of coming. Quiet and studio use `--settle` and `--quick`; soft uses `--spring` freely; dark moves slowly and largely.

## What moves

- **Press:** scale to .96, at once.
- **Arriving:** up 34 px from 97 % size, each thing once, 70 ms apart, at most six in a row. Never the first screen, which is there when the page opens. Never every paragraph.
- **From a place:** a menu grows out of its button (`transform-origin`), a drawer from its side, a message from the corner it belongs to.
- **Changing words:** the old line leaves upward, the new one comes from below, in a box of fixed height, so nothing under it jumps (Stride's headline). Give screen readers one still sentence.
- **Figures** roll when first seen, 1.3 s, in `.num`.
- **Scroll as a hand:** words light up as they pass (Choto), a picture grows to the full width. Use `animation-timeline: view()` where it can fail quietly. Never take over the scroll itself.

## The demonstration

The strongest movement on a page is the product doing its job, in 8 to 15 seconds, going round. Write it as one function of time: `kit.live(el, t => draw(t % 14))`. Then it can be paused, left and come back to, and with `kit.still` it shows its best moment: `draw(9)`. Tell a small story: all is well, something happens, the product answers, all is well. Hold each state for at least a second and a half.

## Costs

Move only `translate`, `scale`, `rotate` and `opacity`. `filter: blur` and `backdrop-filter` on small things only. A canvas stops when it is off the screen (`kit.live` does this). Nothing may shift the page while it loads: give pictures their width and height.
