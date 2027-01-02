---
name: frontend-design
description: Design and build websites, landing pages, dashboards and app screens that look like an agency made them, on phone, tablet and desktop, light and dark. Use when asked to make, restyle or improve any page, site or interface, in plain HTML, React, Vue, Astro or anything else. Picks one of four complete looks (quiet minimal, soft and round, dark and cinematic, clean studio) and keeps to it, gives each page one idea of its own, writes prompts for photographs that fit, and checks the result in a real browser for overlaps, contrast, sideways scroll, thumb sizes and the habits that make pages look generated. Holds styles, springs, 5 open fonts, four finished pages and a tool that measures any live site.
---

# Frontend design

Most generated pages fail in the same way: they have no look, they have bits of six. This skill works the other way round. **Choose one look, give the page one idea, and prove both in a browser.**

## Four looks

| Look | For | What carries it | Finished page |
|---|---|---|---|
| **Quiet** | Developer tools, finance, software that wants trust | Almost white, hairlines, one ink. The product is the only thing with colour | `examples/cronbird/index.html` |
| **Soft** | Consumer apps, families, payments, messaging, health | Pale ground, full corners, glad colours, springs, real objects | `examples/tuck/index.html` |
| **Dark** | Food, music, film, events, sport, places | One photograph with its own light, huge words on it, one hot colour | `examples/choto/index.html` |
| **Studio** | Clinics, agencies, consultants, schools, services | White paper, one calm colour, cut-out people who step over the edge, rows | `examples/stride/index.html` |

Open the finished page of a look before using it. It shows how far the look goes. `references/looks.md` has the values and what ruins each.

If the project already has a look, keep it: read its tokens, take only the method from here.

## How to work

1. **Read what is there.** The project's styles, components, words, logo, `brand.json` (`references/brand.md`). Ask once, in one message, only for what is missing and cannot be guessed: who it is for, what they should do, what is true (prices, places, numbers), pictures. With nothing to go on, choose, and say what was chosen.
2. **Pick the look** and say why in one line. One look for the whole site. Never mix two.
3. **Find the page's one idea**: the thing that only this business could have on its page. See below. Write it down in one sentence before any code.
4. **Plan the sections** with `references/sections.md`: 5 to 8, each with one job, no two neighbours built alike.
5. **Start:** `node scripts/new.mjs site soft --name "Tuck"`, or `--like tuck` to take a finished page apart. In a framework, copy `looks/` into the project and import it (`references/parts.md`).
6. **Get the pictures.** A person, food, a place or an object is a photograph: the user's own, or made by an image model from a prompt you write (`references/pictures.md`). Never draw them in code. No picture is better than a drawn one; then the product or the type carries the page.
7. **Build it**, the first screen first, and look at it before going on.
8. **Check:** `node scripts/check.mjs site/index.html --pictures out`. Fix every `x`, decide every `?`. Then open the pictures, phone first, and say what is wrong with them before saying what is right.
9. Two or three rounds are normal. Hand over with one line on what is a sample (names, prices, pictures) and must be replaced.

## The page's one idea

The product does its job in front of the reader, or the reader does it. Not an illustration of it, the thing itself, in the page:

- A monitor for night jobs plays one bad night in fourteen seconds, and a weaver bird on its edge speaks up when the job is late (Cronbird).
- A school lunch card opens the tuck shop itself: buy from the counter, then change the rules as a parent and watch the shelf obey (Tuck).
- A wood-fire restaurant lets you pull its fire through the day, and prints its menu in order of heat (Choto).
- A physiotherapist asks where it hurts, and the picture of a man stretching is the control; then a knee bends further, week by week (Stride).

Test it: could a competitor put this on their page by changing the logo? Then it is not the idea yet. Ask what the business counts, measures, sorts, hands over or hates, and let the page do that.

## Rules that hold in every look

- **One thing leads on each screen**: biggest words, picture or product. The rest steps back.
- **Words are large, or they are plain.** Headline 42 px on a phone, 76 to 124 on a desktop, tight (tracking −.035 to −.055 em, line 0.9 to 1.05). Body 16 to 19. Weight 400 to 700. Six to twelve sizes in all.
- **One colour asks to be pressed.** It is on the main button and almost nowhere else. One main button on a screen.
- **Space says what belongs together:** 8 to 24 px inside a group, 88 to 152 between sections.
- **Not everything is a card.** Lists are rows between hairlines, or one card with rows in it. Never a stack of little cards, never a card in a card.
- **Navigation is at the top, and on a phone in a drawer at the side.** Never a bar at the bottom of a website: that belongs to apps.
- **A phone is designed, not shrunk:** another order, fewer things, the picture cropped again. 44 px under every thumb, no sideways scroll at 360.
- **Movement explains or answers.** It starts where the finger is, arrives with a small spring, and stops. With less motion asked for, nothing moves (`references/motion.md`).
- **Say true things.** No invented customers, quotes, ratings, logos or numbers, and no promise the business hasn't made. Example companies are marked as examples.
- **Write like a person** (`references/words.md`): the heading says the thing itself, a button says what happens.

What gives a page away as generated, and what to do instead: `references/faults.md`. Read it before building and again before handing over.

## Apps and dashboards

Same looks, other rules: density, lists, settings, sheets, empty and loading states, charts, dark mode. Read `references/apps.md` first.

## Learning from another site

`node scripts/measure.mjs https://example.com out` prints its type, colours by area, corners, buttons, spacing and motion, and takes pictures. Take proportions and ideas. Never its code, words, pictures, logo or paid fonts, and never rebuild its page.

## Files

- `looks/`: `base.css` (reset, springs, arriving), one file for each look, `kit.js` (drawer, dialogs, tabs, figures, theme, arriving), fonts. In use: `references/parts.md`.
- `scripts/`: `new.mjs`, `check.mjs`, `measure.mjs`. The last two need Playwright with Chromium; `node scripts/check.mjs doctor` says whether it is there and how to get it.

## Before it is finished

- [ ] The idea can be said in one sentence, and the page does it.
- [ ] `check` has no `x`. Every `?` was decided.
- [ ] Every picture in `out/` was looked at: 360 and 390 first, then tablet, then wide.
- [ ] Everything that looks pressable was pressed, also with the keyboard. Drawer, tabs, forms and their mistakes, empty states.
- [ ] No two sections next to each other have the same build. Nothing from `references/faults.md` is left.
- [ ] Words: no filler, no invented facts, curly quotes, names and prices right.
- [ ] It opens fast on a phone network: pictures sized, WebP or AVIF, under 1.5 MB in all.
