# Type and colour

## Sizes (% of the poster's width)

| Part | Size | Step between lines | Tracking | Weight |
|---|---|---|---|---|
| One or two words | 12–26, as picture 30–80 | .82–.95 | −.04 to −.07 | 700–900 |
| Sentence headline | 5–9, short ones to 14 | .9–1.05 | −.03 to −.06 | 600–800, or 400 when 9 and larger |
| Second line | 2.7–4.2, at most half of the head | 1.2–1.35 | −.02 | 450–600 |
| Facts | 2.4–3.4, as pairs: **bold** fact, light label | 1.25 | −.01 | 700 / 450 |
| Label, page number | 1.8–2.2, mono or tracked capitals +.08 | 1.3 | +.02 to +.1 | 500 |

Under 1.7 nothing is read on a phone. Large text is set tight, small text is left alone. Lines of a headline break by sense, with the longest line not last. A line that ends a thought may end with a full stop; it is a voice.

**Ways to weigh a sentence:** light, bold, light. One word in the accent. One word in italic serif between sans. The key word on a bar as wide as itself. Small, BIG, small, BIG. Number and word set to one width (`data-fit`). Not two of these at once.

## Fonts in the kit
All open, all in `fonts/`. Write the family name exactly.

| Family | Character | Use |
|---|---|---|
| `Jakarta` (Plus Jakarta Sans) | friendly, geometric, modern | the safe start for business |
| `Inter` | neutral, close to phone interfaces | software, interfaces, notices |
| `DM Sans` | round and quiet | calm brands, culture |
| `Bricolage` (Bricolage Grotesque) | lively, a little odd | food, shops, young brands |
| `Poppins` | round, familiar | wide use; set it tight, or it looks like a template |
| `Montserrat` | wide capitals | announcements in capitals |
| `Archivo` | `font-stretch: 62%` to `125%` | very wide or very narrow heavy words |
| `Anton` | tall, narrow, loud | sales, sport; capitals only |
| `Overpass` | road signs | shops, services, directions |
| `Fraunces`, `Instrument` | serifs, soft and sharp | the one quiet or festive word; food, weddings |
| `Mono` (JetBrains Mono) | technical | labels, dates, numbers of things |
| `Caveat` | handwriting | one note of a few words, never information |

One family in two weights is enough for most posters; two families are the normal limit. **Pairs that work:** heavy `Archivo` wide + its own normal width. `Anton` + `Jakarta`. `Instrument` italic + `Inter`. `Bricolage` alone. `DM Sans` + `Mono`. Another family: `poster.mjs font space-grotesk`.

Optical care: the kit trims each text box to its capitals, so `--y` is the top of the letters. Hang a round letter or an opening quote a little outside the edge. Look at pairs such as "T o", "11", "AV" at large sizes and move them by hand.

## Colour
Measured on the 140: white or nearly white ground in 98, a full colour in 27, dark in 13. Hues over 2 % of the area besides skin and wood: none in 30, one in 73, two in 28, more in 9. Blue leads in 60, so **any other hue already stands out**.

Plans that work:
1. **White, ink, one hue.** The hue sits on one word and on the object. 2 to 15 % of the area is enough.
2. **One hue floods, white and a darker step of it speak.** Ground `#1d37f2`, white type, details `#0c1a8f`.
3. **All of one hue in five steps**, from pale ground to nearly black text, and one thing in its opposite.
4. **The object's colour at 20 to 30 % as the ground.** Brick on pale brick.
5. **Dark, with one source of light.** The light has the brand's colour, sits behind the thing and touches its edges.
6. **Two complements**, one large, one small: violet glasses on yellow.

Text in a very dark step of the main hue is better than black. Brown on yellow, deep green on mint. Small yellow or light-grey text on white always fails. Contrast: 4.5 for small text, 3 for text over 4 % of the width; `check` measures it where the text really stands.

## Light, shadow, surface
- One light, usually top left. Every shadow goes the same way with the same softness.
- Two shadows make a thing stand: a small dark one where it touches, a large soft one further off. Tint them with the ground's dark step, never plain black.
- `.grain` at .1 to .2 takes the plastic look off flat colour and ties cut-outs to the ground. 
- Relief, white on white: light edge top left, shadow bottom right, and one single colour.
- A gradient is light on something. It starts and ends in neighbouring tones.
