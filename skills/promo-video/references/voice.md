# The voice

Speech is optional. When there is one, it is made first and the picture is drawn to it.

**How it should sound:** close, unhurried, one person to one person. 130 to 150 words a minute with real pauses. No announcer. An accent that the audience has at home. A different voice for each film of a set.

## Where it comes from

| Source | How | Mind |
|---|---|---|
| **The owner, on a phone** | One file for each line, `voice/a.wav`, in a room with curtains, the phone a hand's width away. Then `voice.py own <film>` | The most believable, and free to use. Word times are estimated until `voice.py words` |
| **ElevenLabs** | `lines.json`, then `voice.py make <film>` | The free plan does not allow adverts. Say so before the film is published; on a paid plan the same command makes the lines again |
| **A presenter service** | The person is filmed there, `voice.py apart` cuts the voice out of the clip | The voice belongs to that clip |
| **Any other reader** | Save the lines as `voice/<id>.mp3` and use `own` | Check its terms |

```json
{ "voice": "<voice id>", "model": "eleven_multilingual_v2", "settings": { "stability": 0.45, "similarity_boost": 0.8 }, "gap": 0.35,
  "lines": [ { "id": "a", "text": "Fourteen stairs.", "gap": 0.8 }, { "id": "b", "text": "Your knee counts every one." } ] }
```

The key is `ELEVENLABS_API_KEY` in the environment, or in a file outside the repository named in `ELEVENLABS_ENV_FILE`. The tool never prints it. Never ask for a key in the chat, and never write one into the project. With `_1`, `_2`, `_3` it goes on with the next key only when one is used up; a paid feature or a blocked account stops it, because another key does not solve that. Lines already made are kept and not paid for twice.

## Line by line, or in one go

Line by line (`make`) gives each line its own delivery, and one line can be read again without touching the rest. That is the better default: owners preferred its pace to one long reading. `make --one-take` keeps the tone and the room the same from first to last, and cuts in the pauses.

**Look at the end of every line.** A reader often cuts the last sound off, and that is heard as a break. The tool measures the last 10 ms: louder than -48 dB, and it tells you. Then `voice.py again <film> b` reads the line another way, until it ends quietly, or `voice.py soften <film> b` lets its last sound die away.

Names and prices go wrong most often. Write them as they are said ("five dollars", "Mu-kan-do"), and ask the owner to listen to those lines.

## In the film

`voice.py place <film>` lays the lines one after the other with their gaps, or at the seconds in `times.json` (`{ "a": 0.4, "b": 2.95 }`), and writes:

- `cues.js`, to load in `film.html` before your own script. Then `F.say('b')` is the second line b starts, `F.say('b', 'knee')` the second a word is said, `F.say('b', 'end')` the end, and `F.sayAll('b')` the start of every word. Draw with these and never with typed numbers: when a line is read again, the picture follows by itself.
- the lines into `sound.json`, for the mixer.

**A card between two chapters** stands among the lines: `{ "id": "one", "card": 2.1, "gap": 0.2 }`. Nobody speaks for 2.1 seconds, and `window.CARDS.one` is `[from, to]` for the picture.

**When the picture is finished and the voice must change,** put the new reading in `<film>/new/` (its own `manifest.json`, the same words), and run `voice.py fit <film> <film>/new`. It starts every line as near as it can to where the picture has it, and bends the film's clock a little so that each word still meets its picture. Call `t = F.clock(t)` first in `seek`.

## In the mix

- The voice at -14 LUFS; music and effects 8 to 14 dB under it. Keep plucked parts sparse between 1 and 4 kHz, where the words are understood.
- The music ducks 6 to 9 dB, 80 ms in and 350 ms out, and stays down through any pause shorter than 1.6 s. Music that swells between two lines makes the pause sound like a fault.
- Stop the music for a joke, and before the turn.
- Every join below -60 dB on both sides. Fill a lengthened pause with a loop of the voice's own quiet, not with silence.
- `film.mjs make` mixes all of it and prints the levels.
