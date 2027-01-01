# Faults

What gives a page away as generated, or was turned down by people who paid for it. `check.mjs` finds the ones marked ●.

## The look

- A purple to blue gradient, glowing blobs, glass over nothing. → One flat ground, one colour.
- Three equal cards, each with an icon in a tinted square, a heading and a line. → See *What it does* in `sections.md`.
- ● A small capital label over every heading ("FEATURES", "HOW IT WORKS"). → The heading is enough.
- A pill over the headline with a dot or a sparkle in it. → Nothing.
- ● Gradient letters, ● emoji as icons.
- ● Shadows on everything. → A hairline or a change of ground. Shadows for what floats.
- ● A card inside a card, and lists made of many little cards. → Rows in one card, or rows on the page.
- Everything centred, every section the same height, the same space and the same build.
- A drawn person, hand or plate of food. → A photograph, or none.
- A picture of the product too small to read. → One part of it, large and working.
- Hover effects that lift everything.
- Fake things: customer logos, quotes, star ratings, "10,000+ users", a map with glowing dots.

## The build

- ● Navigation at the bottom of the screen on a website. → A drawer at the side.
- ● Words over words, words under a picture, words cut by an edge.
- ● Sideways scroll on a phone. Usually a fixed width, a long word, or a grid column without `minmax(0, 1fr)`.
- ● Grey on grey under 4.5 to 1, white words on a light part of a photo.
- ● Targets under 44 px on a phone, fields under 16 px (the iPhone zooms in).
- ● Parts that never appear because the page waited for a scroll that didn't happen.
- A header that covers the heading a link jumps to. → `scroll-padding-top`.
- Words touching a hairline. → Lines stand 32 px outside the words.
- Tight tracking on a font with narrow spaces, so that words run together. → `word-spacing: .07em`.
- A headline whose lines change their number as its words change, so the page jumps.
- One word alone on the last line of a heading. → `text-wrap: balance`, or a shorter heading.
- A class of the page that has the same name as one of the look's. → Look at the bar after every new section.
- Long descriptions under page titles in an app. People read them once and then see them for ever.

## The manner

- Handing over without having looked. The checker measures; it has no taste. Open the pictures.
- Two looks in one page, because a second idea seemed nice.
- Defending a page when the user says it looks like every other one. They are right. Change the idea, not the padding.
