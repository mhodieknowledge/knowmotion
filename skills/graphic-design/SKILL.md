---
name: graphic-design
description: Design posters, flyers, social media posts, carousels, adverts, event and job announcements and covers that look like an agency made them - one idea, a photoreal picture from an image maker such as ChatGPT (or the user's own photo), and live typography, message cards, real screens and logo set on top. Use when asked for a poster, flyer, post, banner, advert, invitation or announcement, or to improve one. Writes the picture prompt, uses an image tool when one is connected or hands the prompt to the user when not, and then builds the finished poster round the picture. Holds idea patterns, layouts, type and colour measured on 140 posters, 13 open fonts and a checker.
---

# Graphic design

A poster here is made of two halves that never mix:

- **The skeleton** is the picture: people, hands, food, objects, rooms, the coloured ground and its light, and every blank card, screen or board in it. An image maker makes it (ChatGPT's is the best one tried), or it is the user's own photo. It holds **no words**.
- **The live layer** is everything that is read: headline, facts, logo, message cards, the real app screen, the address. It is a web page laid over the skeleton, so it is sharp, spelled right and easy to change.

**Never draw the picture in code.** People, hands, objects and scenes made of shapes look like cartoons, however careful they are. If there is no image maker, write the prompt and ask the user to run it; do not draw a stand-in.

The numbers in this skill come from 140 posters that were studied one by one (`references/library.md`).

## The five rules that carry most of it

1. **One idea.** The picture acts out the headline's verb or noun. "Your CV works nights": a man asleep on a phone that glows. "Your shop, open all night": a shutter goes up inside a laptop. If the picture could stand beside any other headline, there is no idea yet.
2. **One big thing, seen like a product shot.** One subject, 60 to 90 % of the width, close, lit from one side, on one seamless colour.
3. **One strong colour floods the page** and comes back on the clothes or the object; one light tone speaks on it, one accent marks the word that counts.
4. **Half of it is calm.** The room for the headline is planned in the prompt, not found afterwards.
5. **Few words.** 10 to 35. The headline is at least 1.8 times the next size. One contact, once.

## How to work

1. **Look for `brand.json`** in the project (`references/brand.md`): name, logo, colours, fonts and what may be claimed. Then ask once, in one message, only what is still missing: what must happen after someone reads it, for whom, the facts (date, place, price, contact), where it will be seen, brand colours, fonts and logo, photos or posters they like. With nothing to go on, choose and say what was chosen. Never invent a price, a date, an offer or a customer's words.
2. **Write the message in one sentence, then three ideas** from three groups of `references/ideas.md`, one line each: headline, what is seen, why it belongs to this business. Drop the first that came; most people have seen it. Keep the one that still works with the logo covered.
3. **Choose the layout** (`references/layouts.md`): where the subject stands, and which part stays empty for the headline.
4. **Start:** `node scripts/poster.mjs new my-poster --size 4:5`, or `--from <example>`; `new` alone lists the examples. It makes `poster.html` and `picture/prompt.txt`.
5. **Write the prompt** in `picture/prompt.txt`, by `references/pictures.md`. Each example carries the prompt that made it. Read two before writing one.
6. **Get the skeleton:**
   - *An image maker is connected* (built in, a connector, an API key the user gave): use it, at the poster's shape and 2K. Say so first if it costs something.
   - *None is connected:* give the user the prompt in a code block and say: **"Paste this into ChatGPT and send me the picture it makes. If you have a poster whose look you like, attach it too. I will put on the words, the logo and the screens."** Then wait for it.
   - *They have their own photo:* truer than either. Use it as the skeleton, or attach it to the prompt.
7. **Look at what came back** at full size before building on it: five fingers, blank surfaces, no near-letters, the empty part really empty. If one thing is wrong, ask for the same picture with that one change.
8. **Prepare it**, if the layout needs it:
   - Words behind the subject: `poster.mjs front picture.png picture/front.webp` cuts the subject off its plain ground.
   - Words or an app on a blank phone, board or card: `poster.mjs screen picture.png picture/mask.webp --at 45,60` finds its corners and keeps fingers in front.
9. **Set the live layer** (`references/type-and-colour.md`, `references/kit.md`). Take the colours out of the picture.
10. **Look at it:** `poster.mjs png my-poster/poster.html`, open the picture, and say what is wrong with it before anything else. Then `poster.mjs check`, which measures size, contrast, overlap, margins, hues and calm, and writes the phone-size view. Fix, look again. Two or three rounds are normal.
11. **Hand over** the PNG, and `poster.mjs pdf --paper A3 --bleed 3` for a printer. Say which facts are placeholders, and that the people were made by an image maker: some networks ask for a label.

## Rules that are not about taste

- Learn from a poster, never rebuild it: another object, another sentence, another composition. A user's reference goes to the image maker for its light, colour and finish, with the words "use new people; copy no logos, faces or words".
- No real person's face without their leave, no known actor or politician, no other company's logo.
- No invented testimonials, ratings, awards or prices. A sample is marked as a sample.
- An app on a screen is a real screenshot with sample data, never an imagined interface, and never a customer's data.
- Fonts in `fonts/` are open (SIL OFL). `poster.mjs font <family>` brings another with its licence.

## Before it is finished

- [ ] The idea can be said in one sentence, and the picture would be wrong beside another headline.
- [ ] Beside two posters from an agency it does not look home-made. Nothing pictorial is drawn in code.
- [ ] At the size of a thumbnail the headline can be read and the subject recognised.
- [ ] `check` has nothing marked `x`, and every `?` was looked at and decided.
- [ ] Nothing touches by accident: letters, cards, hands, faces, the edge. What overlaps, overlaps clearly.
- [ ] Every fact was given by the user, spelled as they spell it. Dates fall on the right weekday.
- [ ] At full size: five fingers, no halo round cut-outs, no invented letters, live text lies flat on its surface.
- [ ] Contact stands once. The logo has air round it.

## What is here

| | |
|---|---|
| `references/pictures.md` | The prompt, part by part; what to check; cutting out; screens and boards |
| `references/ideas.md` | Eleven groups of ideas |
| `references/layouts.md` | Fifteen layouts with their measurements |
| `references/type-and-colour.md` | Sizes, tracking, font pairs, colour plans, light |
| `references/faults.md` | What spoils otherwise good posters, and the repair |
| `references/library.md` | The studies, one line for each poster: a place to browse for the next idea |
| `references/kit.md` | The page: units, classes, cards, screens, QR |
| `references/brand.md` | `brand.json`, the one file that all skills take the brand from |
| `examples/` | Eight finished posters with their prompts, to start from |

Needs Node 20 and Playwright with Chromium. `node scripts/poster.mjs doctor` says what is missing.
