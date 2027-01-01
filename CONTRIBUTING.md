# Contributing

Thank you for wanting to make these better. Fixes, new effects, new moves, new layouts and whole new skills are all welcome.

## Before you start

- **A small fix** (a typo, a fault, a clearer sentence): open a pull request straight away.
- **Something larger** (a new skill, a new way of working): open an issue first and say in two or three sentences what someone would ask their agent for, and what they would get. That saves you work if it does not fit.

## Set up

```bash
git clone https://github.com/mhodieknowledge/knowmotion && cd knowmotion
node scripts/build.mjs --check                                # is everything in step?
python3 skills/sound-effects/scripts/studio.py doctor         # what the sound tools need
node skills/graphic-design/scripts/poster.mjs doctor          # what the poster tools need
node skills/frontend-design/scripts/check.mjs doctor          # what the page checker needs
node skills/motion-design/scripts/film.mjs doctor             # what the film tools need
node skills/screen-guide/scripts/rec.mjs doctor               # what the screen recorder needs
```

To try your copy in Claude Code: `/plugin marketplace add /path/to/knowmotion`, then `/plugin install sound-effects@knowmotion`. For other agents: `npx skills add /path/to/knowmotion`.

## Where things live

| Folder | What is in it |
|---|---|
| `skills/<name>/SKILL.md` | What the agent reads first. Under 500 lines |
| `skills/<name>/references/` | Detail it opens only when needed |
| `skills/<name>/scripts/` | Tools it runs |
| `skills/<name>/examples/` | Finished work to start from |
| `shared/` | The one copy of every file that several skills use |
| `site/` | The website. `node scripts/site.mjs` puts it together in `site/out`, with the skills' own examples, looks and moves in it, so what it shows is what is here. `site/sound.py` makes its sound files |
| `scripts/build.mjs` | Copies `shared/` into the skills and writes `.claude-plugin/marketplace.json` |

If a file in a skill also exists in `shared/`, edit the one in `shared/`, run `node scripts/build.mjs`, and commit both.

## What a skill here must keep to

1. **It works alone.** Someone who installs one skill gets everything it needs; no path leaves its own folder.
2. **It is made from real work.** Rules come from something that was made and looked at, with numbers where there are numbers. No general advice that any agent already knows.
3. **It says what is missing.** Each tool has a `doctor` that names what to install.
4. **Its work is yours to give.** No fonts, pictures, sounds, logos or text of others without a licence that allows it, noted beside the file. Studying how something works is fine; copying it is not.
5. **No private things.** No keys, customers' names, phone numbers, or paths of your own computer. The build refuses what it can recognise.
6. **Plain words.** Short sentences that someone can follow who reads English as a second language.

## Sending a pull request

- One subject in each.
- Run `node scripts/build.mjs --check`; it must pass.
- **Show it.** For anything seen, a picture before and after; for anything heard, a short file.
- Say how you tried it: which agent, what you asked, what came back.

By sending a pull request you agree that your work is published under the [MIT licence](LICENSE).

Be kind, say what you mean, and argue about the work and not the person.
