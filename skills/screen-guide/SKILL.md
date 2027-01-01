---
name: screen-guide
description: Make a guide, tutorial or product tour that films the real app or website inside a drawn laptop or phone - exact 60 frames a second screen recordings with a pointer, typing, scrolling and the page's own animations, a camera that goes in to what matters, a drawn code editor, terminal and assistant window, chapter cards, voice, sound effects and music. Nothing is clicked by hand - the steps are written down once and filmed again whenever the app changes. Use when asked for a screen recording, walkthrough, how-to, user guide, developer guide, onboarding video, feature demo or product tour. For an advert use promo-video; for motion graphics without an app use motion-design.
---

# Screen guides

The rules here come from two guides of about five minutes each, one for users of an app and one for its developers, and from everything that had to be filmed twice. The aim: a recording that feels as if a calm person sat at the machine, at a quality that no screen recorder gives.

Run `node scripts/film.mjs doctor` and `node scripts/rec.mjs doctor` once: they name whatever is missing. If the project has a `brand.json` (`references/brand.md`), take the name, colours, typeface, words and sound from it.

## How it works

1. **The steps are a script.** `scenes.mjs` says what is done on the page: move here, press this, type that, wait for this word. `scripts/rec.mjs` drives a headless browser on a clock of its own, one 60th of a second at a time, at twice the size. No frame is lost, however slow the computer is, and every click, key and scroll writes down its own sound.
2. **The film is a page.** `film.html` puts the recording on a drawn laptop with a menu bar, clock, dock, tabs and address, and moves a camera over it. Every frame is worked out from the time, so any second can be drawn alone, changed and drawn again.
3. **Code is drawn, not filmed.** An editor, a terminal and an assistant window hold text that is a function of time: typing, pasting, replacing, lines that light up.
4. **The same tool as the other film skills** draws, scores and checks it: `scripts/film.mjs`.

## Before you start

Read the project, its words, prices and screens, and any rules the owner gave for earlier films. Ask in **one** round only what you cannot find: who it is for, what they must be able to do afterwards, how long, voice or only sound, where it will be shown. Then agree on the list of chapters before you film anything.

**Only your own app, or one you may film.** Only sample data: invented names, `example` addresses, numbers that belong to nobody, keys that are plainly samples. Never a real customer, a price you pay to a supplier, or a real key. Film a copy that runs on this computer with sample data, changed only so far as a step needs something from outside (a payment that goes through, a code that arrives).

## Order of work

1. **Truth.** Do every step by hand or with a quick `try` first. Write down each address, price, limit and error text from the code of today. Answers in a terminal are real ones, caught from the service running locally; shorten them, never invent them.
2. **One small story.** One person and one task carry the whole film: a bakery tells its regulars about Saturday's bread; one order is ready. It decides every name, number and date on the screen.
3. **Script.** Chapters of 20 to 45 seconds, each ending with something that works. Say what to do and why it matters, never what can be seen anyway ("now I click on the blue button").
4. **Voice first, if there is one** (`references/voice.md`). `voice.py place` lays the lines on a clock, with room for chapter cards, and every word gets its second. Without a voice, write the seconds into `scenes.mjs` yourself.
5. **Film the app on that clock** (`references/recording.md`):
   ```bash
   node scripts/film.mjs new guide --from first-check     
   node scripts/rec.mjs try  guide              # seconds: one small picture in 45, on a sheet. Look at it
   node scripts/rec.mjs film guide              # the real thing, about 3 s of work for each second of a scene
   node scripts/rec.mjs again guide             # a second pass, and every place where the recording stood still
   ```
6. **Put it on the laptop** (`references/laptop.md`): which window is in front and when, the camera, rings, notices, the phone, code. Look at a sheet after each chapter.
7. **Cards and white scenes** between the chapters, 1.6 to 2.4 s each. They grow out of a place on the screen: the pointer, a button, a row.
8. **Sound and the whole film:** `node scripts/film.mjs make guide`. One bed for each chapter keeps five minutes from sounding the same: `"bed": [{…}, {…}]` in `sound.json`.
9. **Check** with the list at the end.

`examples/first-check` is a finished film of 49 seconds: words, a laptop that opens, a small app that is really filmed, an editor, a terminal, a night that goes by, a phone. Film its pages once (`rec.mjs film examples/first-check`), then open its `film.html`. Start yours from it.

## What makes it feel real

- **The pointer arrives a moment before the word,** rests 0.12 s, then presses. It never jumps. It travels in a slight arc, quick in the middle and slowing onto the thing, and stays still when nobody needs it.
- **Typing is uneven,** 10 to 16 letters a second, and has the sound of each key. Codes arrive as a notice or on a phone, and are then typed.
- **The camera goes in to what is spoken about,** 1.3 to 2.2 times, takes 0.8 to 1.1 s for it, and comes back out between subjects. It is calm: it does not follow every move of the pointer. What matters must be readable on a phone held at arm's length; if it is not, go closer.
- **The clock, the greeting, the balances and the dates agree** with each other through the whole film. A dollar that was spent is gone from the next balance. An alert that comes at 02:30 comes when the clock says so.
- **Time and money pass honestly.** Waiting for an approval is shown as days going by, not skipped.
- **The page lives.** Its own animations, loading states and notices are in the recording, at their real speed. Do not cut them away; write the step so that the eye can follow.
- **Windows come from somewhere.** The pointer goes to the dock, presses, the window rises out of its icon.
- **Something changes every 2 to 4 s:** a press, a word, a camera move, a light on a line. A page that stands still for longer needs a ring, a closer look or a cut.

## Picture and sound

- **A calm ground,** white or a soft light, and a wallpaper in the brand's pale tones. The brand's colour stays on real buttons and on one accent. The laptop has no maker's name.
- **No captions of the voice** unless the owner asks. Big words belong on the cards, six at most.
- **The name is a word** in the film's own typeface, at the end and where the product is first named, not in a corner all through. The film ends the way a person would end a sentence, then 2.5 s or more of stillness.
- **Everything that moves is heard, quietly:** keys, clicks, the soft run of a scroll, a window that rises, a notice. They are there by themselves; add one clear sound for what worked and one for what failed.
- **The music stays under it:** thin, 90 to 112 beats a minute for a guide, out of the way while somebody types, silent for a moment before something important.
- **With a voice:** it stands at -14 LUFS, music and effects 8 to 14 dB under it.

## Traps

- **See a control before pressing it.** `d.see` waits for it, `d.click` waits until it has stopped moving.
- **A page's code can need two or three seconds to arrive.** Give `warm: 4`, or the scene opens on an empty window.
- **A scene with blur or a moving ground takes minutes,** not seconds. Scenes run beside each other, three at a time; do not start one again while it is still being filmed, and do not rebuild the app meanwhile.
- **A recording can stand still while the page moves on,** and a sheet does not show it. That is what `rec.mjs again` is for: every place it names is explained, or filmed again. If it is near the start of a scene, `rec.mjs start guide billing --until 12` films only that part and puts it in front of the rest.
- **One wrong second does not mean drawing it all again.** `film.mjs video guide --from 126 --to 129 --patch` draws that range inside the film, then `film.mjs join guide`.
- **The system's own windows are in no picture:** the list of a select, the calendar of a date field, the file chooser. `d.pick` and `d.file` set the value. If the list must be seen, use one that the page draws itself.
- **Look at the sheet of a `try` before every `film`.** Most faults (a wrong page, a field that lost its focus, a button out of view) are visible there, and it costs seconds.
- **What is saved stays here.** `state/` holds the sign-ins of the scenes, `clips/` the pictures. Each folder keeps itself out of git.

## Before handing over

- [ ] Somebody who has never seen the app could do the task after watching once.
- [ ] Every address, price, limit, button and error text is the one of today, checked against the code.
- [ ] A sheet of every half second has been looked at: nothing cut off, empty, overlapping or covered by the pointer.
- [ ] `rec.mjs again` names no place that is not explained.
- [ ] Clock, dates, names and balances agree from scene to scene.
- [ ] Only sample people, numbers and keys, in the pages, the terminal, the address bar and the tab.
- [ ] What matters can be read on a phone.
- [ ] `film.mjs check` is clean: -14 LUFS, no frozen or silent stretches that were not meant.
- [ ] Say what you could not check yourself. You cannot hear the film: ask the owner to listen once from start to end.
