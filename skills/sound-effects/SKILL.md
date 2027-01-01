---
name: sound-effects
description: Design, make and mix sound effects and music for videos, motion graphics, app interactions and web pages. 51 effects worked out in code (land, knock, pop, whoosh, tear, stamp, bloom, wheel, alert and more), notes in tune with the music, six ready music beds, a tool that finds the moments in a silent video, a mixer to -14 LUFS and a checker. Use when asked for SFX, sound design, interface sounds, background music or a soundtrack without speech, or to make a silent animation or screen recording feel finished. Everything is made on the spot, so there is no licence to buy.
---

# Sound effects and score

A film needs no speech. Effects and music alone carry 15 to 30 seconds well, if every movement is heard. All of it is made here by one tool, `scripts/studio.py` (Python with numpy, scipy and soundfile, and ffmpeg). Run `python3 scripts/studio.py doctor` once: it names whatever is missing and how to install it.

## The quick way: a silent video gets its sound

```bash
python3 scripts/studio.py find silent.mp4 cues.json                 # where things start, land and change
python3 scripts/studio.py mix cues.json film.wav --video silent.mp4  # film.wav and film.mp4, at -14 LUFS, with a report
```

Between the two, do the real work. `find` knows when something moves, not what it is. Draw a contact sheet of the video, look at the picture at every moment in the list, and give it its own sound from the table below. Add what `find` cannot see (typing, a tick, a small badge), take away what is not worth hearing, and choose a bed.

A cue list is a small file. Times are seconds, `heard` holds `[time, effect, gain, pan]`:

```json
{ "length": 18, "bed": { "name": "marimba", "start": 0, "drop": 8.0, "end": 14.5 },
  "heard": [[0.5, "land", 0.9, 0], [1.2, "mar:E5", 0.5, -0.2], [7.66, "suck", 0.5, 0], [8.0, "bloom", 1, 0]],
  "say": [[2.0, "voice/line1.wav"]], "rest": [[7.5, 8.0]] }
```

`bed`, `say` (spoken lines; music and effects then duck under them) and `rest` (silence) may be left out. `drop` is the biggest moment: the bed stops for a breath before it and comes back with the full band on it. `end` is the second of the last chord, usually the name.

If the project has a `brand.json` (`references/brand.md`), its `sound` line gives the notes and the feel to keep to.

`studio.py board sounds.html` makes one page on which every effect and bed plays at a click, with the line to copy. Give it to the user when they want to choose by ear.

## What good ones do

Measured on 14 well-made product films:

- **3 to 6 small sounds a second** while things move, each within 30 to 60 ms of its movement, and close to the sixteenths of the music.
- **Low, soft and round.** Thumps, knocks and soft rises. Few sharp clicks and almost nothing above 6 kHz.
- **The effects are part of the music:** same key, same grid. A run of small sounds climbs a scale.
- **A gap before the biggest moment**, 0.4 to 1.2 s, and one low hit after it.
- **-13 to -14.2 LUFS**, loudness range 2 to 4.

## How to work

1. **List what moves**, with the second at which it starts, lands or changes. Where the animation is code, put the sound in that code beside the movement, from the same constants, so that both shift together, and write the list out from there.
2. **Give the film one signature**, three to five notes, tied to its main object. They sound together only when the name arrives.
3. **Take the bed that fits** (`studio.py list`), or write a thin one: a low part, one plucked or keyed part, one quiet rhythm. `examples/*/score.py` are written by hand, `scripts/beds.py` shows the same as patterns.
4. **Put the cuts on beats.** The tempo of each bed is in the list; at 120 a beat is 0.5 s, at 112.5 a sixteenth is 8 frames of 60.
5. **Take sounds away.** If two start within 40 ms, keep the lower one, or drop one by 6 dB.
6. **Mix, then read the report.** Fix what it marks, and look at its line of levels: it should have a shape, with the gap visible. You cannot hear it, so say so, and ask the user to listen once on a phone.

## Which sound for which movement

`references/recipes.md` has the full table with levels and layers. The core:

| Movement | Sound |
|---|---|
| Something heavy lands | `land`, or `thump` for the largest |
| Something small lands, a letter, a dot | `knock`, or a tuned note `mar:E5` |
| A bubble, chip or badge appears | `pop`, `floop`, `bub` |
| Fast travel | `whoosh`, `zip`; `slide` for paper and cards |
| A shape is about to swell | `suck`, 0.34 s before, then `bloom` on the change |
| Something closes or gets smaller | `shrink`, `gulp` |
| Typing | `key` for each letter, uneven, 0.35 to 0.45 |
| A press, a switch, a tick | `click`, `toggle`, `check` |
| A line through a word | `strike` |
| Paper, envelope, ticket | `paper`, `tear` |
| A wheel or a counter | `wheel`, `tick` on each step |
| A message arrives, a phone shakes | `alert`, `buzz` |
| A message leaves | `send` |
| No, doubt | `wrong` |
| Approval, a stamp, money | `stamp`, `coin` |
| The name | the signature, `shimmer` under it, `land` once |

## Levels

- Gain is relative: 1 is the main hit of a scene, 0.7 to 0.9 an ordinary one, 0.3 to 0.5 anything that repeats.
- **No voice:** music and effects within 6 LU of each other.
- **With a voice:** both at least 6 LU under it, better 8 to 11. Keep plucked parts sparse between 1 and 4 kHz, where words are understood.
- **Bass and kick:** if more than 45 % of the energy is under 60 Hz, a phone plays almost nothing. Turn the low parts down 3 to 4 dB.
- Pan small things by where they are on screen, up to 0.5. Low sounds stay in the middle.
- Pitch and level vary a little by themselves; do not repeat one file.

`"music": -3` and `"effects": -5` in the cue list turn the two groups up or down.

## Sounds for an app or a page

`studio.py wav sounds click toggle check --as m4a` writes files. How many, how loud, when to stay silent and how to play them without delay: `references/interfaces.md`.

## Making a new effect

A function in `scripts/sfx.py` that takes `v` (-1..1, a small random change) and returns an array, added to `EFFECTS` and `ABOUT`. Build it from three layers with `lay`: a **start** (2 to 20 ms: a knock, a click of noise), a **body** (a falling or rising tone, band-passed noise), and a **tail** (soft, 100 to 400 ms). It starts at its first sample, or its lead goes in `LEAD`. Falling pitch reads as landing or closing, rising as opening or leaving. Round it off with a low-pass at 6,500 Hz.

## Rights

Effects are arithmetic and belong to whoever runs them. The beds are patterns written here; they play through the sound font on the machine (FluidR3 GM, free to use, commercially too), or through plain instruments worked out in code when there is none. A sound from a generator or a library goes in only with its licence noted beside the film. Never lift a sound from someone else's video.
