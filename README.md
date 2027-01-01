# Knowmotion

Design skills for coding agents. Install one, or all of them, and ask for a poster or a soundtrack in plain words.

| Skill | What it makes |
|---|---|
| [`graphic-design`](skills/graphic-design/SKILL.md) | Posters, flyers, social posts and adverts: a photoreal picture from an image maker, with live type, message cards, real screens and your logo set on top |
| [`sound-effects`](skills/sound-effects/SKILL.md) | 49 sound effects, six music beds and a mixer, all worked out in code; gives a silent video its sound |

On the way: `motion-design`, `promo-video`, `screen-guide` and `frontend-design`.

## Install

Any agent that reads skills (Claude Code, Codex, Cursor and others):

```bash
npx skills add mhodieknowledge/knowmotion                          # choose from the list
npx skills add mhodieknowledge/knowmotion --skill graphic-design   # only one
```

As a Claude Code plugin:

```
/plugin marketplace add mhodieknowledge/knowmotion
/plugin install graphic-design@knowmotion
/plugin install everything@knowmotion
```

Then ask: "Make a poster for our opening night, 12 March, free entry", or "Give this screen recording music and sound effects".

## What the skills need

| Skill | Needs | Check |
|---|---|---|
| `graphic-design` | Node 20 with Playwright and its Chromium; an image maker such as ChatGPT, connected or opened by you | `node scripts/poster.mjs doctor` |
| `sound-effects` | Python 3.9 with numpy, scipy and soundfile; ffmpeg; a sound font for fuller instruments (optional) | `python3 scripts/studio.py doctor` |

Your agent runs the check itself and tells you what is missing.

## Working on the skills

Every skill is complete by itself. Files that several skills use live once in `shared/`, and `node scripts/build.mjs` copies them into each skill and writes the plugin list. Edit them in `shared/`, build, and commit both. `node scripts/build.mjs --check` says whether everything is in step.

## Licence

MIT. The fonts in `skills/graphic-design/fonts` are under the SIL Open Font License (`OFL.txt` beside them).

Made by the makers of [Palsa](https://palsa.co.zw).
