---
name: motion-design
description: Design and make motion graphics as web pages in which every frame is worked out from the time alone, then turn them into an exact 60 frames a second MP4 with sound. Kinetic type, dots that become words, cards, cursors, wheels, camera moves, scene changes without cuts, name reveals. Holds 50 ready moves that can be watched and copied, 14 films taken apart scene by scene, two finished example films and one tool that draws, scores, joins and checks. Use when asked for motion design, motion graphics, an animation, kinetic typography, a logo reveal, an intro, an outro, a transition or an animated post. For an advert with a story, a voice or a presenter use promo-video; to film a real app use screen-guide.
---

# Motion design

A film here is one web page that sets `window.film = { length, ready, seek(t) }`. `seek` places everything for second `t` from nothing, without remembering the frame before. So any moment can be drawn alone, looked at, changed and drawn again, and the finished film has no dropped frames.

Run `node scripts/film.mjs doctor` once: it names whatever is missing and how to install it.

## The six rules

They come from fourteen films (`references/studies.md`; read the two or three nearest to what you are making before you draw).

1. **Nothing is thrown away.** The last object of a scene becomes the first of the next: a dot swells into the ground, a full stop drops and becomes a button, a button becomes a pill inside a phone. A plain cut needs a reason, and one a film is plenty.
2. **One flat or softly lit ground, one thing to look at.** The subject takes 20 to 60 % of the width. The empty space is what makes it look expensive.
3. **Fast in, long settle.** 0.25 to 0.5 s of travel, blurred on the way, one small overshoot, then 0.8 to 2 s of near stillness with a slow drift. Nothing is ever frozen, nothing moves at one speed.
4. **Weight.** Round things squash as they land and stretch as they fly. Letters pull tall as they fall.
5. **Words come one at a time**, 0.25 to 0.35 s apart, from pale and blurred to ink. Six on screen at most.
6. **It ends where it began, changed.** The object of the first second comes back done, answered or counted. Then the small name, one line, and stillness for 2.5 s or more.

## Work in this order

1. **One sentence** that is an idea, not a list of features: "every night a dot lands; one night it doesn't". If two films could swap sentences, one of them is not an idea yet.
2. **One object that can carry it**, from the product's own world: a dot, a coin, a ticket, a checkbox, a caret. Write down what it is in every scene. One object with five roles beats five objects.
3. **The grid.** `const b = M.beat(120)`; `b(bar, sixteenth)` is a time. Scenes, landings and cuts sit on it. At 120 a beat is 0.5 s. Pick the music bed now, so that the tempo is the bed's.
4. **A table:** time, what is seen, what is heard, *how it becomes the next scene*. An empty last column is a cut.
5. **Draw one scene, look at it, then the next.** A sheet after every scene, not at the end.
6. **Sound** beside each movement in the same code: `hear(t, 'land', 0.8, pan)`. Then mix, and read the report.

If the project has a `brand.json` (`references/brand.md`), use its name, colours, typeface and sound, and claim only what it says may be claimed. Where the brand has no colours yet, white, near black and one accent are enough.

## Make a film

```bash
node scripts/film.mjs new films/opening                         # an empty film, 1080 by 1920; --size 1920x1080 for wide
node scripts/film.mjs new films/opening --from one-missing      # or start from a finished one: one-missing, lunch-money
node scripts/film.mjs sheet films/opening --every 0.25 --from 0 --to 6 --cols 8     # frames side by side: look at it
node scripts/film.mjs still films/opening 3.5                   # one frame, full size
node scripts/film.mjs make films/opening                        # silent.mp4, film.wav, film.mp4, and the checks
```

`new` copies the kit into the folder, so that the film keeps working wherever it goes. Open `film.html` in a browser to watch it while you work: space plays, arrows step. `make` takes about a minute for 20 seconds of film on four cores. `sound.json` beside the film names the bed (`sound-effects` has the whole list; `python3 scripts/sound/studio.py list` prints it).

In the page: `F` places and eases (`F.el` makes a thing, `F.put` puts its middle at x y, `F.fly` does the same with blur along its way, `F.p` and `F.k` turn time into numbers, `F.words` splits a line), `M` holds the moves, `E` the eases. Every function in `kit/film.js` and `kit/moves.js` has its arguments written above it.

## Pick a move

**Open `examples/moves/index.html`**: all fifty are running there, each with its line to copy. Show it to the user when they want to choose by eye. The letters are the films in `references/studies.md` that use the move.

| Wanted | Use | Time | Seen in |
|---|---|---|---|
| A ball bounces from place to place | `M.hop` with `M.dot` | 0.3–0.5 s a hop | A, H, K |
| From here to there, pointing the way | `M.arc` | 0.4–0.7 s | H, D |
| Drops run together and part | `M.goo` on their parent | 0.3 s | H |
| Liquid rises in a shape | `M.fill` | 0.9 s | H |
| A bubble, badge or chip | `M.pop` | 0.5 s | E, N |
| A press; a press that sends out a ring | `M.press`; `M.ripple` | 0.08 s down, 0.4 s back | all; E |
| **Words** arrive softly | `F.words` with `M.settle` | 0.34 s each | C, D |
| One word, as loud as it is said | `M.land` (s0 3 for a hook) | 0.42 s | C, L |
| Letters fall and squash; arrive as bars; run in along a curve | `M.fall`; `M.bars`; `M.curve` | 0.3–0.55 s | K; K; D |
| A word becomes another | `M.morph` | 0.44 s a letter | K, J |
| One word at a time in one place | `M.flash` | as spoken | L, M |
| A typed line, the camera on its caret | `M.line`, `M.typing` | 14–22 letters a second | A, B, C |
| A block of colour runs over a word | `M.marker` | 0.5 s | M |
| Words on a ribbon | `M.ribbon`, `M.ride` | 1–2 s | I |
| Dots land in the holes of letters | `M.measure`, `M.at` | | H, K |
| A name guessed letter by letter; the name | `M.scramble`; `M.name` | 0.8 s; 0.06 s a letter | L; all |
| Dates, prices, a word in a slot machine | `M.wheel`, `M.clicks` for its ticks | 0.8–2 s, slowing | E, A |
| A number runs up | `M.count` | 1–1.4 s | L, N |
| **A dot becomes the ground** | `M.swell` (one colour), `M.open` (a whole scene) | 0.42–0.46 s | C, H, D, M |
| A soft edge shows the next thing; a band of light lays down a list | `M.wipe`; `F.wipe` | 0.4 s; 0.6 s | D; C |
| A switch changes the whole look | `M.spread` | 0.7 s | G |
| The film draws in to a tile | `M.shrink` | 0.6 s | D, I |
| Squares run over the frame; a thing falls apart | `M.pixels`; `M.crumble` | 0.9 s; 0.7 s | N, E; B, J |
| A card turns; a ticket is torn | `M.flip`; `M.tear` | 0.5 s; 0.25 s, then it falls | D |
| **Start close, draw back** | `M.camera` | 0.6–0.7 s | D, G |
| Three distances | `M.depth` | always moving | B, E, M |
| Icons round a middle; tiles in a row; notes that pile up | `M.orbit`; `M.carousel`; `M.pile` | 1 round in 15 s; 0.5 s a step | I; I, N; N |
| One row comes forward, the rest dims | `M.lift` | 0.45 s | G |
| A screen as a panel in space | `F.put` with `rx`, `ry` 20–30 | drifting | M |
| **A line, tick or ring draws itself** | `M.draw` on an `M.path` | 0.2–0.5 s | G, L |
| A diagram; light that runs along a line | `M.wire`; `M.draw` with `tail` | 0.45 s | G; M |
| A ring by hand; corners of a viewfinder | `M.scrawl`; `M.corners` | 0.65 s | L |
| A hand picks up, carries, lets go | `M.pointer`, `M.point`, `M.held` | 0.6–0.9 s | C, N |
| Slow coloured light; a sheen on a button | `F.light`; `M.sheen` | always; 0.9 s | B, D, M; I |
| Nothing is ever frozen | `M.float` | always | all |

At most two kinds of scene change and three kinds of word arrival in one film. More looks like a showreel.

## Three tempers

Choose one before drawing and stay in it.

| | Soft light and cards (A to D, G, M) | Round things and type (H, K, L) | Playful (E, I, J, N) |
|---|---|---|---|
| Ground | Off-white with slow light; one dark passage | One flat colour, or white | White, then a colour a scene |
| Subject | Cards, pills, rows, a toggle | Dots, discs, words | Stickers, bubbles, hands, counters |
| Changes | Swell, stretch, band of light | Drop, merge, fill, stretch letters | Flood, squares, carousel |
| Tempo | 88–120 | 98–120, many small sounds | 101–129 |
| Good for | Software, money, work | A studio, a name, one claim | Consumer things, launches |

## Several films

Give each its own object, ground and way of moving, and lean each on a different study. Lay their sheets side by side: if two could be mixed up at thumbnail size, draw one again.

## The two examples

| | Object | What it shows |
|---|---|---|
| `examples/one-missing` (wide, 18.5 s) | Seven dots, one for each night | Dots on the beat, a ring that opens into a whole scene, a scene that shrinks back into the ring, a dot that ends as the hole of an o |
| `examples/lunch-money` (tall, 25 s) | A coin | A letter that falls out of its word, a wheel of days, a hole that swallows, real pictures on a flat ground, the coin as the last full stop |

The companies in them are invented. Learn from how each scene becomes the next, and do not hand them over as the user's film.

## Traps that cost time

- `r` is always a turn in degrees. The size of a hole or a dot is `rad`.
- A child can show inside a hidden parent. Hide a scene with `display`, or put it inside its own ground and let the next ground cover it (`M.open`).
- `M.measure` runs in `ready`, after the fonts are in, never in `seek`.
- A highlight goes before its words in the page, or it covers them.
- White words over a changing ground turn white after the ground has reached them, not together with it.
- A line of JavaScript that starts with `[` or `(` needs a `;` before it.
- Long names overlap. Test with the longest one.
- Blur grows with size: something scaled up six times needs a sixth of the blur.
- Two sounds within 40 ms of each other smear. Keep the lower one.

## Measure a film you like

`python3 scripts/study.py film.mp4 out/` prints length, tempo, loudness, the balance of low and high, sounds a second, how far they sit from the movement and from the grid, the gaps, and a contact sheet. Write it up as in `references/studies.md`. Take how it moves. Leave the other company's shapes, mascot, wording and logo.

## Before handing over

- [ ] You have looked at a sheet of every quarter second: nothing cut off, overlapping, misspelt or empty by accident.
- [ ] With the sound off, someone new could say what it is about.
- [ ] Every scene change can be named as "X becomes Y".
- [ ] The first second already moves, and the last object is the first one, changed.
- [ ] The name is small (about an eighth of the frame's width in height, or less, unless it is itself the last picture), in the film's own typeface, with no web address stacked under it unless the user asks.
- [ ] `film.mjs check` finds no fault: -14 LUFS, peaks under -1 dB, no black or frozen stretch.
- [ ] Everything the film claims is true today, and names and numbers in it are plainly samples.
- [ ] You said that you cannot hear it, and asked the user to listen once on a phone.
