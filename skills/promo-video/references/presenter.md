# A person on camera

Only when the owner wants one. Two ways: film a real person on a phone, or render one with a presenter service such as HeyGen. A rendered person is invented, adult, and never made to look like somebody real. Advertising platforms may ask for a label on people made with AI; tell the owner.

**A real person is worth more than any avatar.** Phone on a stand at eye height, window light from the front, a plain wall two metres behind, the phone a metre away, 25 or 30 frames a second, the whole script twice. Everything below works the same.

## Before spending a render

1. **Script:** 95 to 115 words for 40 seconds, in the first person of the business, one idea a sentence, nothing that is not on the list of facts. Attitude and a joke are better than a smile.
2. **Show a still** with the graphics on it: this person, this desk, these cards. Get a yes. Nothing is rendered for a look that is turned down.
3. **Check the plan:** how many clips, how long, which size, a maker's mark or not, adverts allowed or not. On a free plan the clip is a rehearsal: it cannot be published as an advert, and the mark stays, uncropped and uncovered.

## The render

- **One take, one picture, under a minute.** Never send the voice in small pieces: faces jump at the joins. For a longer film cut the voice where a full-screen drawing covers the join, and send only the parts in which the person is seen.
- **9:16, no captions, a plain or lightly furnished room.** Leave space above the head for cards.
- **Say how they act,** part by part, in the motion prompt: "a raised eyebrow and a puzzled look at the start, a knowing pause, then amused".
- **Ask for hands** by the words they belong to: counts on her fingers, points at the camera on "you", opens both palms, waves an idea away. At chest height, below the chin, back to the desk between points. Hands make the difference between a person and a talking photograph.
- A voice from the audience's own country. Play two or three to the owner; they will know at once.
- **Lips come from the presenter service or not at all.** Fitting a finished face to new words with another tool was tried, and turned down on sight.

## Draw over them

```bash
node scripts/film.mjs new films/host
python3 scripts/voice.py apart clip.mp4 films/host      # fr/ pictures, voice/all.wav, footage.js
python3 scripts/voice.py words films/host heard.json    # word times from any speech-to-text tool, in the script's spelling
node scripts/film.mjs make films/host --fps 50          # twice the clip's 25, so that each picture lasts the same time
```

Put the script in `films/host/lines.json` first. In the page load `footage.js` and `cues.js`, then `const her = P.footage(S)`, and in an `async` `seek`: `await P.roll(her, t)`. Everything starts on its word: `F.say('all', 'business')`.

Look at a sheet of the bare clip every half second before drawing. Give the camera to the person where a gesture carries the line, and to the drawings where a screen does.

**Room in a frame of 1080 by 1920:**

| Where | What |
|---|---|
| y 100 to 380 | Cards, one large word |
| The face, with a hand's width round it | Nothing. Things that fly past fade inside an ellipse round it |
| y 1200 to 1400 | Small things at the chest |
| One lower corner, level with the maker's mark but opposite | The owner's name on a small white pill, 80 px high, if they want a mark of their own |
| The maker's mark | Never touched, also at the closest zoom. If the room goes dark, its corner stays lit |

- **Something new every 2 to 4 seconds**, and a full cutaway about every 8, so that a talking head never just sits there.
- **Let things come from an object in the room**, the laptop on the desk or the hand, not from nowhere.
- **No captions of the voice.** Put each key word into the picture: on a card, as a sticker, on the real screen.
- **A joke:** lengthen the pause after it (0.2 to 0.5 s, filled with a loop of the voice's own quiet), stop the music, answer with one large word or a punch in of 4 to 5 %.
- **Carry one thing across** the whole film, as in a drawn one: the text message that first comes from a number, and at last from a name.
- **Sound:** voice at -14 LUFS, music and effects 8 to 11 dB under it. A presenter film needs effects and quiet music too.
- A little denoising (`hqdn3d=1.5:1.2:3:3`) before `apart` keeps the file small.
