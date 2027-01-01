# Pictures: from prompt to skeleton

## The prompt, part by part
In this order, 150 to 250 words, in whole sentences. The eight prompts in `examples/*/picture/prompt.txt` are all built like this.

1. **What it is.** "Photorealistic premium advertising photograph, portrait 4:5. **This is only the picture; I add all words later, so no writing anywhere.**" Never ask for "a poster" or "a flyer": that brings invented lettering.
2. **Subject or idea.** Who, age, work, clothes with the brand's colour and its code, what they do, **where each hand is**, the face, where they look. Impossible things are said plainly: "a gigantic laptop is a shop", "a huge phone lies flat like a bed". For a local business, local people, described the way a friend would be.
3. **What stays blank.** Phone screen, board, card, sign, coins: "completely blank, one even very pale lilac". Say which way it faces: "almost flat to the camera" makes it easy to set text on.
4. **Ground.** "Seamless saturated violet (#5b2be0) studio backdrop, one big soft glow of lighter violet behind her, deeper towards the corners." One colour for floor and wall is what gives the agency look, and it can be continued in code.
5. **Light.** "Crisp key light from the upper left, thin rim light along hair, shoulder and fingers."
6. **Finish.** "Rich skin texture, real fabric folds, high local contrast, commercial retouching, like an app launch campaign." Name a kind of campaign, never a living photographer.
7. **Place, in percent.** "The man fills the middle 62 percent of the height. The upper 38 percent is only the backdrop, empty and even." State the size of a phone or board as a share of the width, its centre and its tilt.
8. **Leave out.** "Letters, numbers, icons, logos, watermarks, extra people, extra fingers."

Ask for 2K or larger in the poster's own shape. Anything that is a fact (icon row, price bubble, message) stays out of the prompt, unless the layout itself comes from the image maker: then it is asked for as **blank** cards, pills and bars with even gaps (example `lights`).

### With a poster the user likes
Attach one or two and say what to take from each: "From picture 1 the low camera and the hard light. From picture 2 the way the card overlaps the arm. Use new people, another object and our colours; copy no logos, faces or words." It brings the finish closer than any adjective.

### Patterns to fill in
- *Screen to the lens:* arm stretched out, wide lens very close, phone and hand huge and sharp, laughing face smaller behind (`fresh`).
- *Leap:* whole body in the air, one thing in the hand close to the lens, plain ground on all sides (`everyone`).
- *Wrong size:* a phone as a bed, a laptop as a shop front, seen from a high three-quarter angle (`nights`, `open`).
- *Bursting product:* layers float apart, drops and crumbs fly, some close and blurred (`stacked`).
- *Blank board:* somebody strides past with a large blank board, face out of the frame (`makers`).
- *From behind a panel:* white panel over 60 % of the width, a person leans out, one hand on its edge, the other points at blank cards (`lights`).
- *Hand and object:* a hand comes in from the edge and does one thing to one object that stands for the business (`grow`).
- *From above:* "straight down from the ceiling", everything on one floor of one colour, the upper third empty.
- *Two halves:* **one** picture with a hard line in the middle, so that the arm that crosses stays whole.

## When it comes back
Look at it at full size:

- Count fingers. Look at joints, teeth, ears, straps, the far hand, how a tool is held.
- Any letters or near-letters? Ask again, or cover them with a live card.
- Is the empty part empty? If the subject came out too large, lay the picture at 85 to 95 % of the width, fade its edge with a mask, and continue the ground with a gradient whose colours are measured at the picture's edge (`open`, `grow`).
- Is it somebody? A face like a known person's is not used.

**Small faults, small repairs:** the same picture with one change, and name what must stay. After three rounds change the idea, not the prompt.

## Making it ready

**Words behind the subject.** `poster.mjs front in.png picture/front.webp` removes a plain coloured ground and its shadow, and cleans the ground's colour off the edges. The page then has: ground (gradient in the picture's colours), word, subject. `--bits` keeps small flying parts (crumbs, drops), `--fill 0.5` closes holes up to that share of the picture, `--box x,y,w,h` keeps only what lies in that part. It needs a ground that differs from the clothes: violet clothes on lime, not on violet. Look at the result on a loud colour before use.

**An app on a blank phone, type on a blank board.** `poster.mjs screen in.png picture/mask.webp --at x,y` takes a point on the blank surface, in percent of the picture, and prints four corners. Then:

```html
<img class="fill" src="picture/skeleton.jpg" alt="…">
<div class="on" style="mask:url(picture/mask.webp) 0 0/100% 100%">
  <div class="ui" data-quad="19.33,35.9 54.18,32.16 66.68,97.32 30.9,101.29"><img src="picture/screen.jpg" alt=""></div>
</div>
```

`.on{position:absolute;inset:0}`. The inner box has its own fixed size in px, in the proportions of the real surface: 390 by 844 for a phone. The mask leaves fingers in front. On paper add `mix-blend-mode:multiply` to `.on`, so that the paper's own shade stays on the letters (`makers`). Photograph the app with a browser at three times its size.

## Setting it in
- A card or pill that overlaps the subject ties both halves together. It covers clothes, floor or ground, never a face, and never ends by accident on a finger.
- The live layer follows the picture's light: shadows fall the same way, tinted with the ground's dark step.
- Darken the foot with a gradient in the ground's own dark tone if text stands there.
- Save the skeleton as JPG at quality 90, cut-outs as WebP. Keep `picture/prompt.txt` with the poster: the next one of the series starts there.
