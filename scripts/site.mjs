// Puts the website together in site/out: the page in site/, and beside it the parts of the skills that it runs, at the same paths as in the
// repo. So what the page shows is what the skills contain.   node scripts/site.mjs          then   npx serve site/out   or any other server
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'site/out'), S = 'skills/'
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
const put = (from, to = from, skip = () => false) => cpSync(join(root, from), join(out, to), { recursive: true, filter: (p) => !skip(p) && !/\.DS_Store|__pycache__/.test(p) })
for (const f of readdirSync(join(root, 'site'))) if (!/^(out|sound\.py|wrangler\.jsonc|README\.md|(sounds|hero|site)\.js)$/.test(f)) put('site/' + f, f)
put('shared/fonts', 'kit/fonts')
put(S + 'motion-design/examples/moves/moves.js', 'kit/fifty.js')
put(S + 'frontend-design/looks'); put(S + 'frontend-design/examples'); put(S + 'screen-guide/examples/first-check/app')
put(S + 'promo-video/examples/fourteen-stairs', undefined, (p) => /\.(mp4|wav)$/.test(p)); put(S + 'promo-video/kit')
/* the eight posters: the finished one, the picture as it came from the image maker, and the words it was asked for with */
const names = { everyone: 'Tell everyone', stacked: 'Stacked', open: 'Open all night', lights: 'Lights out?', nights: 'Your CV works nights', grow: 'Water it weekly', makers: 'Bring what you made', fresh: 'Fresh at 7' }, list = []
for (const [id, title] of Object.entries(names)) {
  const d = S + `graphic-design/examples/${id}/`; put(d + 'poster.webp', `posters/${id}.webp`)
  const pic = ['skeleton.jpg', 'front.webp'].find((f) => existsSync(join(root, d, 'picture', f))); put(d + 'picture/' + pic, `posters/${id}-picture${pic.slice(pic.lastIndexOf('.'))}`)
  list.push({ id, title, picture: `posters/${id}-picture${pic.slice(pic.lastIndexOf('.'))}`, prompt: readFileSync(join(root, d, 'picture/prompt.txt'), 'utf8').trim() })
}
writeFileSync(join(out, 'posters/posters.json'), JSON.stringify(list))
/* the page's scripts as one file: they arrive together or not at all */
const six = ['shared/film/film.js', 'shared/film/moves.js', S + 'frontend-design/looks/kit.js', 'site/sounds.js', 'site/hero.js', 'site/site.js']
writeFileSync(join(out, 'app.js'), six.map((f) => `/* ${f} */\n` + readFileSync(join(root, f), 'utf8')).join('\n;\n'))
const size = (d) => readdirSync(d).reduce((s, f) => { const p = join(d, f), q = statSync(p); return s + (q.isDirectory() ? size(p) : q.size) }, 0)
console.log(`site/out: ${(size(out) / 1e6).toFixed(1)} MB`)
