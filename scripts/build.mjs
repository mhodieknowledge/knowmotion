// Copies the shared files into each skill that uses them, and writes the plugin list, so that every skill works when it is installed alone.
//   node scripts/build.mjs            build
//   node scripts/build.mjs --check    say what is out of date, change nothing
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), check = process.argv.includes('--check');
const at = (...p) => join(root, ...p), faults = [];
let n = 0;
const put = (file, data) => {
  n++;
  if (existsSync(at(file)) && readFileSync(at(file)).equals(Buffer.from(data))) return;
  if (check) return faults.push(`${file} is out of date: run node scripts/build.mjs`);
  mkdirSync(dirname(at(file)), { recursive: true }); writeFileSync(at(file), data); console.log('  wrote', file);
};

// shared files: edit them in shared/, never in a skill
for (const [from, to] of Object.entries(JSON.parse(readFileSync(at('shared/manifest.json'), 'utf8'))))
  for (const dir of to) put(join('skills', dir, basename(from)), readFileSync(at('shared', from)));

// the plugin list: one for each skill, and one with all of them
const head = text => { const m = text.match(/^---\n([\s\S]*?)\n---/); return m ? Object.fromEntries(m[1].split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()])) : {}; };
const names = readdirSync(at('skills')).filter(d => existsSync(at('skills', d, 'SKILL.md'))).sort();
const plugin = (name, description, of) => ({ name, description, source: './', strict: false, skills: of.map(s => `./skills/${s}`) });
const short = s => s.match(/^.*?[.](?=\s|$)/)?.[0] ?? s;
const info = Object.fromEntries(names.map(d => [d, head(readFileSync(at('skills', d, 'SKILL.md'), 'utf8'))]));
put('.claude-plugin/marketplace.json', JSON.stringify({
  name: 'knowmotion', owner: { name: 'Knowledge Mhodi' },
  metadata: { description: 'Creative skills for coding agents: what they make looks made by an agency.' },
  plugins: [...names.map(d => plugin(d, short(info[d].description), [d])), plugin('everything', 'All the Knowmotion skills at once.', names)],
}, null, 2) + '\n');

// what every skill must keep to
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.name === '__pycache__' ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);
for (const d of names) {
  const { name, description = '' } = info[d], text = readFileSync(at('skills', d, 'SKILL.md'), 'utf8');
  if (name !== d) faults.push(`skills/${d}: its name is "${name}"`);
  if (!description || description.length > 1024) faults.push(`skills/${d}: description has ${description.length} characters (1 to 1024)`);
  if (text.split('\n').length > 500) faults.push(`skills/${d}: SKILL.md is longer than 500 lines`);
  for (const [, file] of text.matchAll(/`((?:references|scripts|examples|fonts|looks)\/[\w./-]+\.\w+)`/g)) if (!existsSync(at('skills', d, file))) faults.push(`skills/${d}: SKILL.md names ${file}, which is not there`);
  for (const f of files(at('skills', d))) if (/\.(md|py|m?js|json|html|css|sh)$/.test(f)) {
    const t = readFileSync(f, 'utf8'), rel = f.slice(root.length + 1);
    if (/\/home\/|\/tmp\/claude|\/Users\//.test(t)) faults.push(`${rel}: a path of one computer`);
    if (/(sk|hg|sb)[-_][A-Za-z0-9]{24,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(t)) faults.push(`${rel}: something like a key`);
    if (/\.\.\/\.\.\/\.\.\/|\.claude\/skills\//.test(t)) faults.push(`${rel}: reaches outside its own skill`);
  }
}
if (faults.length) { console.log(faults.map(f => '  x ' + f).join('\n')); process.exit(1); }
console.log(`${names.length} skills, ${n} files in step`);
