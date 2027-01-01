// Finds Playwright and a Chromium wherever they already are, and turns a file name into an address.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export async function launch() {
  let pw; for (const at of [process.cwd() + '/x.js', import.meta.url, '/x.js']) { try { pw = createRequire(at)('playwright'); break; } catch { /* next */ } }
  if (!pw) { console.error('This needs Playwright and a Chromium, once:\n  npm install playwright && npx playwright install chromium'); process.exit(2); }
  try { return await pw.chromium.launch(); } catch (e) {
    const own = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && existsSync(p));
    if (own) return pw.chromium.launch({ executablePath: own });
    console.error('Playwright has no browser yet:\n  npx playwright install chromium\n' + e.message.split('\n')[0]); process.exit(2);
  }
}
export const address = s => { if (/^https?:\/\//.test(s)) return s; const f = resolve(s.replace(/[?#].*/, '')); if (!existsSync(f)) { console.error(`There is no ${s}`); process.exit(2); } return pathToFileURL(f).href + (s.match(/[?#].*/)?.[0] ?? ''); };
export const args = (argv = process.argv.slice(2)) => { const opt = {}, rest = []; for (let i = 0; i < argv.length; i++) argv[i].startsWith('--') ? opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true : rest.push(argv[i]); return { opt, rest }; };
/** Scrolls through the whole page, so that everything that waits to be seen has been seen, and goes back to the top. */
export const walk = async p => { await p.evaluate(async () => { const H = document.documentElement.scrollHeight, step = Math.max(300, innerHeight * .6); for (let y = 0, n = 0; y < H && n < 60; y += step, n++) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 50)))); } }); await p.waitForTimeout(1100); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(200); };
