# Knowmotion

Free, open source design skills for coding agents such as Claude Code, Codex and Cursor. Install one, or all of them, and ask for a website, a poster or a soundtrack in plain words.

See them at work on [skills.knowledgemhodi.co.zw](https://skills.knowledgemhodi.co.zw).

![Eight posters made with the graphic design skill](assets/posters.webp)

*Made with `graphic-design`: an image maker makes the picture, and everything you read is real type set on top. Flame & Bun, Daybreak Solar, Makers' Night and Mukando Circle are invented. Each poster, with its prompt, is in [`examples`](skills/graphic-design/examples).*

![Four pages made with the frontend design skill](assets/pages.webp)

*Made with `frontend-design`, one page in each of its four looks: [Cronbird](skills/frontend-design/examples/cronbird), [Tuck](skills/frontend-design/examples/tuck), [Choto](skills/frontend-design/examples/choto) and [Stride](skills/frontend-design/examples/stride), all invented. Download the repo and open their `index.html`: the boards, tills and menus work.*

![Three films drawn from code: coins, seven nights and a staircase](assets/films.webp)

*Made with `motion-design` and `promo-video`: no video editor, every frame is worked out from code, and so is the sound. [Lunch money](skills/motion-design/examples/lunch-money), [One missing](skills/motion-design/examples/one-missing) and [Fourteen stairs](skills/promo-video/examples/fourteen-stairs), for invented companies. Open a `film.html` in a browser to watch one.*

![A guide: a button pressed on a laptop, a line of code, a phone at half past two at night](assets/guide.webp)

*Made with `screen-guide`: [The first check](skills/screen-guide/examples/first-check). The app is a real page. A script moves the pointer, types and waits, and nobody had to record a screen.*

| Skill | What it makes |
|---|---|
| [`frontend-design`](skills/frontend-design/SKILL.md) | Websites, landing pages, dashboards and app screens in one of four complete looks, checked in a real browser for overlaps, contrast, thumb sizes and the habits that make pages look generated |
| [`graphic-design`](skills/graphic-design/SKILL.md) | Posters, flyers, social posts and adverts: a photoreal picture from an image maker, with live type, message cards, real screens and your logo set on top |
| [`motion-design`](skills/motion-design/SKILL.md) | Motion graphics as exact 60 frames a second video: fifty ready moves, fourteen films taken apart scene by scene, and one tool that draws, scores and checks |
| [`promo-video`](skills/promo-video/SKILL.md) | Adverts, launch films and presenter videos: the one idea, the script, your real screens, a voice if you want one, and the checks before it goes out |
| [`screen-guide`](skills/screen-guide/SKILL.md) | Guides, tutorials and product tours: your real app, filmed by a script at exactly 60 frames a second and shown on a drawn laptop or phone, with a moving camera, code, chapter cards and sound |
| [`sound-effects`](skills/sound-effects/SKILL.md) | 51 sound effects, six music beds and a mixer, all worked out in code; gives a silent video its sound |

**One brand file for all of them.** The skills read and write [`brand.json`](shared/brand/brand.md) in your project: name, logo, colours, fonts, words, sound and what may be claimed. Say it once, and the page, the poster and the film belong together.

## Install

Any agent that reads skills (Claude Code, Codex, Cursor and others):

```bash
npx skills add mhodieknowledge/knowmotion                          # choose from the list
npx skills add mhodieknowledge/knowmotion --skill frontend-design   # only one
```

As a Claude Code plugin:

```
/plugin marketplace add mhodieknowledge/knowmotion
/plugin install frontend-design@knowmotion
/plugin install everything@knowmotion
```

Then ask: "Make a landing page for my barber shop in Mutare", "Make a poster for our opening night, 12 March, free entry", "Make a 30 second advert for my clinic, no voice", "Film how to create an invoice in our app", or "Give this screen recording music and sound effects".

## What the skills need

| Skill | Needs | Check |
|---|---|---|
| `frontend-design` | Node 20 with Playwright and its Chromium, for the checker; an image maker for photographs (optional) | `node scripts/check.mjs doctor` |
| `graphic-design` | Node 20 with Playwright and its Chromium; an image maker such as ChatGPT, connected or opened by you | `node scripts/poster.mjs doctor` |
| `motion-design` | Node 20 with Playwright and its Chromium; ffmpeg; for sound the same as `sound-effects` | `node scripts/film.mjs doctor` |
| `promo-video` | The same as `motion-design`; an ElevenLabs key or your own recordings for a voice (optional) | `node scripts/film.mjs doctor` |
| `screen-guide` | The same as `motion-design`, with Node 22 and Chromium's headless shell, which Playwright installs | `node scripts/rec.mjs doctor` |
| `sound-effects` | Python 3.9 with numpy, scipy and soundfile; ffmpeg; a sound font for fuller instruments (optional) | `python3 scripts/studio.py doctor` |

Your agent runs the check itself and tells you what is missing.

## Contributing

New effects, layouts, moves and whole new skills are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how to set up, where things live and what a skill here must keep to. Every skill is complete by itself; files that several skills use live once in `shared/`, and `node scripts/build.mjs` copies them into place.

To report something unsafe, see [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE), © Kuzikode Intelligent Technologies. Use it for your own work and for clients, paid or not. The fonts are under the SIL Open Font License, with its text beside them (`OFL.txt`). The pictures in the examples were made with an image model for this repo.

Made by the makers of [Palsa](https://palsa.co.zw).
