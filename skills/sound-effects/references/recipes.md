# Movement to sound

Times are from the moment of the hit. Levels are the gain in the cue list. Layers are played together.

## Weight and travel

| What moves | Recipe | Notes |
|---|---|---|
| Ball bounces | `land` 0.9, 0.6, 0.4, each hop quieter | Add a tuned note from the second hop on |
| Ball splits | `split` 0.8 + the new balls' notes 80 ms apart | |
| Drops merge | `gulp` 0.6 | |
| Card drops in from above | `whoosh` 0.35 at the start, `land` 0.5 or `alert` 0.8 when it stops | |
| Card slides | `slide` 0.6–1 | |
| Card turns over | `paper` 0.9–1.1 at the start of the turn | |
| Thrown away | `send` 0.8, panned the way it goes | |
| Letters fall | `fallin` once, `knock` 0.3 for each landing, panned across | |
| Word stretches into another | `stretch` 0.6, `paper` 0.6, `knock` 0.3 a letter | |
| Close-up to whole | `zip` 0.7 | |
| Pushed along | `shove` 0.7 | |

## Changes of scene

| Change | Recipe |
|---|---|
| Dot or checkbox swells into the ground | `suck` 0.5 at -0.34 s, `bloom` 0.8–1.1 on the first frame |
| Ground closes to a tile or pill | `shrink` 0.6–0.7 at the start |
| Soft wipe | `long` 0.4 |
| Night to day | `riser` 0.35 at -1.6 s, `bloom` 0.9, `shimmer` 0.6 |
| Hard cut on the turn | 0.5–1 s of nothing, then `impact` 0.7 |

## Interface

| What happens | Recipe |
|---|---|
| Cursor arrives and presses | `slide` 0.5, `click` 1 |
| Tick | `check` 0.8 + one note of the film's scale, climbing with each tick |
| Switch | `toggle` 0.8 |
| Typing | `key` 0.35–0.45 a letter, panned a little left and right |
| Typing dots | `blink` 0.4 each, in turn |
| Wheel of digits | `wheel` 0.2–0.5 on each second step, `knock` 0.8 + a note when it stops |
| Counter runs up | 12 to 16 `tick` 0.3 on the same curve as the number |
| Row crossed out | `strike` 0.9–1.2 |
| Stamp | `stamp` 1, on the frame it touches |
| Notification | `alert` 0.8; from an unknown number, `buzz` 0.9 |
| Many things at once | 14 to 16 `pop` 0.22 at random places, 35 ms apart, never one for each of 40 |
| Fails, doubt | `wrong` 0.9 |
| Bell | `bell` 0.6, `creak` 0.3 as it swings |

## The name

`suck` 0.4, a beat of silence, `land` 0.8 with the music's last chord, the letters as five climbing notes 50 ms apart at 0.5–0.6, `shimmer` 0.45 under them. Then nothing new for the last 2 s.

## The ready beds

`studio.py mix` plays them from the cue list: `"bed": {"name": "snaps", "start": 0, "drop": 9.2, "end": 20.1, "key": 2}`.

| Bed | Tempo | What plays | Fits |
|---|---|---|---|
| `marimba` | 120 | Marimba, finger snaps, round bass, plucked strings; electric piano after the drop | Flat colour, shapes, a launch |
| `thumbpiano` | 112.5 | Thumb piano, electric piano, a rattle, a wooden rim | Lists, everyday work, people |
| `snaps` | 107 | Electric piano sevenths, snaps a hair late, muted guitar | Talking, humour, food |
| `tiptoe` | 100 | Plucked strings on tiptoe, then soft vibes, round bass, a brush | A question, a mystery, a wink |
| `pulse` | 124 | Muted guitar pulse, a pad that opens, offbeat bass | Software, speed, numbers |
| `calm` | 76 | Piano and air, hardly any drums | Care, health, a slow story |

A film in chapters can have a bed for each: `"bed": [{ "name": "calm", "start": 0, "end": 41 }, { "name": "pulse", "start": 41, "end": 96 }]`. Only the last one closes; the others stop where the next begins, which wants a card or a cut. Say `"close": true` to let one come to its end anyway.

`intro` is the number of thin bars before the groove starts (1 or 2 unless given), `gap` the silence before the drop (0.45 s), `key` moves it up or down by half tones.

A tempo of 112.5 makes a sixteenth 0.1333 s and a bar 2.1333 s: 8 and 128 frames at 60 a second, so sounds and pictures share the same frames. 120 (7.5 frames) and 100 (9 frames) are the other easy ones.

## Writing a bed by hand

What worked in finished films, when the ready ones do not fit:

- **Start with next to nothing:** a heartbeat on the kick and one snap, or two held notes that ask a question. The groove arrives with the product or the answer.
- **A dark or quiet passage:** everything stops except one held chord and two or three far notes.
- **Jokes need silence.** Stop the music for the line that is meant to be funny, and bring one chord back on the answer.
- **The end:** the last chord on the name, its notes rolled a little, two or three high notes after it, and nothing new for the last 2 s.
- Gather the notes of an instrument and play them in one call: each call runs the synthesiser once.
