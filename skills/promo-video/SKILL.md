---
name: promo-video
description: Plan, script, animate, score and check a promotional video for a product, app or business - an advert, launch film, reel, explainer or presenter video of 15 to 90 seconds, with or without speech. Finds the one idea, writes the script, photographs the real screens, draws every frame from code, puts sound on every movement and checks the result. Holds the rules taken from fourteen films studied frame by frame, a voice tool with the second of every word, a kit for pointing at real screens, a presenter workflow and a finished example. Use when asked for a promo, advert, launch or marketing video, TikTok, Reel, Short or explainer. For motion graphics without a story use motion-design; for a walkthrough of an app use screen-guide.
---

# Promotional films

**One object at a time on a calm ground, and every scene grows out of the last one.** It is choreography, not slides. A stranger with the sound off should be able to say what the film is about, and afterwards remember one thing.

Run `node scripts/film.mjs doctor` once: it names whatever is missing and how to install it. If the project has a `brand.json` (`references/brand.md`), take the name, colours, typeface, words, sound and facts from it, and ask for nothing that it answers.

## Before you start

Read the project first: its site, its words, its prices, its screens, any earlier films and the rules the owner gave for them. Then ask, in **one** round, only what you cannot find and would change the film: where it will be shown (that decides the shape), how long, voice or only sound, a person on camera or not, and what the viewer should do next. Say what you assumed for the rest. "Just make it" is a full answer: choose, and deliver a finished film. Keep the answers, with everything the owner turns down later, in `brand.json` (`never`) or in `video-rules.md` beside the films, so that the next film starts from them.

When the owner has no idea yet, or wants a series, pitch six to nine films in one line each and mark the three you would make first, the ones tied to a date in front (`references/story.md`).

## Order of work

1. **Truth.** List what the product does today, its prices and its limits, each with where it is stated. A claim that is not on the list is not in the film. Photograph the real interface, state by state (`references/screens.md`); never draw your own version of it.
2. **One idea.** Write the film in one sentence that is not a list of features: "your knee counts the stairs, until somebody asks where it hurts". If two films could swap sentences, one of them is not an idea yet.
3. **Script.** 105 to 135 words for 60 seconds, 95 to 115 for 40 seconds of a person on camera. Read it aloud, then cut a tenth. A film without speech has a list of beats instead: what is seen, in which second.
4. **Voice first, if there is one** (`references/voice.md`). The picture is timed to the words, not the other way round. Speech is optional: effects and music alone carry 15 to 35 seconds well, and then the beat grid takes the place of the words.
5. **Storyboard** in a table: time, what is seen, what is said, what is heard, *how it becomes the next scene*. An empty last column means a cut, and a cut needs a reason.
6. **Animate** as a page in which every frame is worked out from the time. Draw a scene, look at a sheet of it, then draw the next.
7. **Score** to the same clock: music, effects on everything that moves, the voice above both.
8. **Check** with the tool and the list at the end, and look at every second of it.

## Story

- **The hook is under 3 seconds and is a situation, not a greeting.** No logo first. Something is already moving at frame one.
- **Shape for 60 s:** hook 0–4; the trouble 4–16; the turn 16–22 (the music drops out, one beat of near silence); the product doing it 22–48; the proof or the feeling 48–54; the name 54–60. At 30 s halve everything but the hook and the name.
- **Show the trouble as one particular person's moment.** "Three lists of the same people" beats "disconnected data silos".
- **Give the trouble a body.** An object from the viewer's own life acts it out: a dot that gets heavier on every stair, a letterbox that bursts. If the viewer could draw the problem, the script works.
- **The product arrives as an answer.** Its first shot is the thing being done, not a tour of a dashboard.
- **One claim a breath.** Say the number on screen, and never two numbers at once.
- **The end pays off the beginning.** The same object, the same place or the same words come back, changed. Then the name, then stillness for at least 3 seconds.
- **Write for the ear**, in the audience's own words. Jokes are welcome; a joke needs a pause after it. End as a person would end a sentence, not with a list of slogans and a web address read aloud.

`references/story.md` has the template, hook patterns, endings, the check on claims, and kinds of film that worked.

## Picture

- **A calm ground:** white, off-white, or one flat colour. One short dark passage is allowed, at the turn. The brand's colour stays on the logo, on real buttons and on one accent; a film flooded with it from end to end looks like a template. Colour arrives as *light*, or as a shape that swells, at one moment.
- **One focal object**, in the middle third. The subject takes 20 to 60 % of the width. The emptiness is what makes it look expensive.
- **Shapes carry over.** A line becomes a ball, the ball a cursor, the cursor a word, the word a card, the card a button. Keep one element alive through each change.
- **Type:** the brand's own typeface, or Inter at weight 480 to 600, tracking -0.035 to -0.045 em, near black. A line is 70 to 110 px on a frame 1080 wide; one word alone may be 150 to 250. Two sizes in a scene at most.
- **Words on screen are not the voice written out.** No captions of the voice unless the owner asks: put the key word, number or object into the picture instead. At most six words at once. Where a platform plays without sound and the film has a voice, the picture must carry the story by itself.
- **Words arrive** from 30 to 60 px below, blurred and pale, and settle sharp and dark in 0.35 to 0.5 s, 60 to 90 ms apart. Or they already stand in grey and turn to ink as they are spoken.
- **Typing** is uneven, 14 to 22 letters a second, and the camera follows the caret. A long line runs off the frame; that is right.
- **The name is a word, not a badge:** in the film's own typeface, 130 to 210 px on a frame 1080 wide, no icon beside it unless the owner wants one, and then as tall as the letters. One line may stand under it; the web address only if asked. It comes when the product is named and at the end, and does not stay at the top of the frame through the film.
- **Depth:** the near things are large, blurred and faster, the far ones small and slow. Three layers are enough.
- **Screens are the real ones,** enlarged until the one thing that matters can be read on a phone at arm's length, and something in them happens: a press, a tick, a value that changes.

## Motion

- Nothing moves at one speed. In: `E.outExpo`, or a spring with one small overshoot (4 to 8 %). Between places: `E.ioQuint`. Out: `E.in`, faster than in.
- 0.35 to 0.7 s for a change of scene, 0.15 to 0.3 s for a press or a pop. Then hold: 0.8 to 2 s of near stillness, with a drift of 1 to 3 % so that nothing is ever frozen.
- Blur in the direction of travel when something crosses more than about 15 px a frame.
- Overlap: the next thing starts 100 to 200 ms before the last has finished.
- **Changes of scene to choose from**, each used at most twice in a film: the camera follows an object out of frame; a dot swells into the new ground; a shape closes into a circle, and the circle becomes the next thing; a band of light passes down a card and leaves its contents; squares dissolve it; push in through an object until it fills the frame; one hard cut on a drum hit, at the turn.

Read the two or three studies in `references/studies.md` that are nearest to the film: fourteen short films, measured and taken apart scene by scene. Every move in them is ready in `kit/moves.js`, with its arguments above it. If `motion-design` is installed too, its `examples/moves` page shows all fifty running.

## Sound

- **100 to 125 beats a minute** for energy, 70 to 90 for feeling. Changes of scene land on a beat.
- **Music is thin:** a low part, one plucked or keyed motif of three to five notes, a pad. The motif is the film's signature and comes back on the name.
- **Take it away.** The strongest moment in every film studied is a gap. Rest the music for 0.5 to 1.4 s before the turn.
- **Everything that moves is heard, quietly:** keys for typing, a click for a press, a short rise for travel, a low thump when something lands, a pop for a bubble. Three to six small sounds a second while things move, each within 60 ms of its movement. They climb or fall on the notes of the music.
- **Levels:** -14 LUFS, peaks under -1 dB. Under a voice, music and effects sit 8 to 14 dB lower, and the music ducks 6 to 9 dB and stays down through pauses shorter than 1.6 s.

`hear(t, 'knock', .6, pan)` beside the movement is all it takes; `python3 scripts/sound/studio.py list` prints the 51 effects and six beds.

## Make it

```bash
node scripts/film.mjs new films/stairs --from fourteen-stairs     # a finished film to change; without --from an empty one
node scripts/shots.mjs shots.json films/stairs/shots              # the real screens, with the place of everything to point at
python3 scripts/voice.py make films/stairs                        # only with a voice: lines.json becomes voice/ and cues.js
node scripts/film.mjs sheet films/stairs --every 0.25 --from 0 --to 6 --cols 8     # look at it
node scripts/film.mjs make films/stairs                           # pictures, sound, film.mp4 and the checks; about 1 min for 30 s
```

Open `film.html` in a browser to watch it while you work: space plays, arrows step. `F` places and eases, `M` holds the moves, `P` (`kit/screens.js`) holds the real screens: `P.shot`, `P.frame` and `P.pose` for the camera over a screen, `P.ring`, `P.light`, `P.beside` to point, `P.phone`, and `P.footage` for a person on camera. Work on a sheet after every scene, not at the end.

The example, `examples/fourteen-stairs` (33 s, tall, no speech): a sore knee is a red dot. It lands on fourteen stairs, gets heavier, becomes the spot that is pressed on a clinic's real page, and at the end runs up the same stairs two at a time and sits down as the full stop of the name. Open its `film.html`. The clinic is invented; learn how each scene becomes the next, and never hand it over as the user's film.

## Kinds of film

| Kind | Good for | Read |
|---|---|---|
| **Drawn**, with real screens, no speech | 15 to 35 s, feeds, launches | `references/studies.md`, `references/screens.md` |
| **Drawn, with a voice** | 30 to 60 s, an argument, a story | `references/voice.md` |
| **A presenter** with things flying round them | Trust, humour, a founder's voice | `references/presenter.md` |
| **Real footage and 3D** mixed with the real app | Everyday life, things and places | `references/footage.md` |
| **The app at work** in a laptop or phone | How it works, step by step | the `screen-guide` skill |

**Several films** must not look like each other. Give each its own idea, object, ground, way of moving, music and voice, and lean each on a different study. Only the typeface and the way the name arrives stay the same. Lay their sheets side by side: if two could be mixed up at thumbnail size, draw one again.

## What looks cheap

Owners sent films back for these. Do not go back to them.

- Made-up people and places from an image maker, where nobody asked for them. A film about software does not need a smiling stranger.
- The brand's colour over everything, a large logo, or a logo that stays in the corner all through a drawn film.
- Two films of a set that could be one.
- The web address stacked under the name, or read aloud at the end.
- Captions of the voice over a picture that already says it.
- A voice that breaks between lines, or whose last sound is cut off.
- A shape that is another company's mark, taken over with the move it made.
- Still pictures with a slow zoom, or screenshots swapped one for another. If a scene is called static, draw it again; do not add a zoom.
- A presenter whose lips were fitted to new words by a makeshift tool.

## Money and rights

- **Nothing is bought without a yes.** Say what a paid step costs before it, take one paid step at a time, never repeat a failed one by itself, and keep `spend.md` beside the film: what, when, expected, actual, total. Check credits first. A plan is never upgraded for the user.
- **Free plans usually forbid adverts.** Read the plan's terms for the voice, the presenter and the pictures before the film is published, and say plainly which parts are only a rehearsal.
- **A maker's mark** on a clip is never cropped, covered or removed.
- **Keep a list** of every outside thing in the film (footage, music, fonts, pictures) with its licence, in `licences.md` beside it.
- Nothing is posted or sent to anyone unless the user asks for that.

## Before it is finished

- [ ] The first 3 seconds make sense with the sound off.
- [ ] Every number, name and feature is on the list from step 1, and the same on screen, in the voice and in the product.
- [ ] The interface is the real one. Names, numbers and addresses in it are plainly samples; no customer's details are in it.
- [ ] You have looked at a frame from every quarter second: nothing cut off, overlapping, misspelt or empty by accident.
- [ ] Every spoken line starts within 0.15 s of its picture, and no line ends in the middle of a sound.
- [ ] Nothing holds still for more than 2.5 s before the end; nothing changes before its words can be read.
- [ ] A ring or a spotlight shows only while the camera stands still.
- [ ] `film.mjs check` finds no fault: -14 LUFS, peaks under -1 dB, no black or frozen stretch.
- [ ] Close to the length asked for. A film that is finished at 55 s is not padded to 60.
- [ ] The film still works as one sentence.
- [ ] You said that you cannot hear it, and asked the user to listen once on a phone.
