# The brand file

`brand.json` holds who the company is, once. Every Knowmotion skill reads it, so the poster, the page, the film and its sound belong together, and nobody is asked for the logo twice. It lies at the top of the project, and its pictures in `brand/` beside it.

**Before starting, look for it** in the project's folder and those above. If it is there, use it and ask nothing that it answers. If it isn't, do the work, and at the end write one from what was learned, show it, and say that the next piece will start from it. Fill in only what is known: leave a line out rather than guess.

```json
{
  "name": "Tuck",
  "says": "A card for the school tuck shop, loaded by the parent",
  "for": "Parents and tuck shops in Zimbabwe",
  "contact": "tuck.example",
  "logo": { "mark": "brand/mark.svg", "onDark": "brand/mark-light.svg", "word": "brand/word.svg" },
  "colours": { "main": "#17143a", "spot": "#ffdb5e", "ink": "#17143a", "ground": "#f4f4fb" },
  "fonts": { "head": "Plus Jakarta Sans", "body": "Plus Jakarta Sans" },
  "look": "soft",
  "words": { "like": ["short", "warm", "a little funny"], "never": ["seamless", "empower"], "spelling": "British" },
  "sound": { "signature": ["C5", "E5", "G5"], "feel": "wooden, light, never glassy" },
  "pictures": "Black Zimbabwean families, daylight, real school uniforms without badges",
  "facts": [{ "say": "A lost card is frozen from the app", "from": "the app, Cards screen, 12 March" }],
  "never": ["No navigation at the bottom of a website", "No purple"]
}
```

| Line | Read by |
|---|---|
| `colours` | Pages take `main` for the button, posters for the flood, films for the one accent. `spot` is the small bright one |
| `fonts` | If a font is not open, use the nearest open one and say so |
| `look` | `quiet`, `soft`, `dark` or `studio`, from `frontend-design`. Posters and films take its corners and calm from it too |
| `words`, `spelling` | Every headline, button and script |
| `sound` | The notes that are heard when the name arrives |
| `pictures` | Goes into every picture prompt |
| `facts` | The only claims that may be made, each with where it was seen. A claim that isn't here is checked first |
| `never` | The owner's own rules. They win over any rule in a skill |

When the owner turns something down for good ("never a bar at the bottom"), add it to `never`, in their words, and say so. No keys, passwords or customers' details: the file is committed with the project.
