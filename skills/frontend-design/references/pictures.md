# Pictures

Photographs make half of the soft, dark and studio looks. Order of preference: the business's own photos, then an image model, then a licensed library. People, food, places and objects are never drawn in code or as flat illustrations.

**With an image tool connected** (ChatGPT's model gives the best light and skin of those tried), use it, and say first if it costs something. **Without one**, give the user the prompt in a code block: "Paste this into ChatGPT and send me the picture it makes." Meanwhile build with the right shape left empty.

## The prompt

1. What it is for and its shape: "Photoreal photograph for a restaurant website, 16:9".
2. One subject: who, age, clothes without a logo, what the hands do, where they look.
3. Where it stands, and **which half stays empty for the words**, and how dark or plain that half is.
4. The light: where from, how hard, which colour.
5. The camera: close or whole, height, depth.
6. What may not be there: text, logos, signs, extra hands.

People look like the people the business serves. Say so in the prompt.

**Cut-outs** (soft, studio): ask for a transparent background, the whole head and both elbows inside the frame, "a little room around", even light, no shadow. Several small objects can be one picture, far apart, and be cut up after.

**A dark first screen:** ask for the subject in one third, the rest "almost black, empty and quiet", one warm or cold light as the only strong colour. Take the hot colour of the page out of it.

**Blank surfaces** (a card, a phone, a sign): ask for it blank, and set the words on it in HTML, turned with `rotate` to the same angle. Then they stay sharp and can be changed.

The prompts behind the finished pages are in `examples/prompts.md`.

## Before it goes in

- Look at it at full size: hands, teeth, edges of hair, letters that aren't letters.
- WebP or AVIF, twice the size it is shown at, quality about 78. The first screen's picture is preloaded and not lazy; all others are lazy.
- `width` and `height` on every `<img>`, and alt text that says what is seen.
- Crop for the phone with `object-position`; check that the face and the product are still in.
- Say on the site that pictures were made, if they show people or food that could be taken for the real ones. A real restaurant shows its real food.
- Never a real person's face without their leave, and never an invented person beside an invented quote.
