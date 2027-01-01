/**
 * An editor, a terminal and an assistant for the laptop's screen (mac.js). What they hold is a function of time, like all the rest.
 * The text is mono with one fixed line height, so the place of a line is known without measuring. Give the windows the names that stand in `up`.
 */
const CODE = (window.CODE = {})
;(() => {
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const RULES = {
  sh: /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'[^']*')|(\s-{1,2}[A-Za-z][\w-]*)|\b(curl|npm|npx|node|python3?|pip|docker|export|cat|git|echo|cd|sudo|pg_dump|gzip|bash|sh|ls|crontab|ssh)\b|(\$[A-Z_]+)|(https?:\/\/[^\s\\]+)|(\\$)/gm,
  json: /()("(?:[^"\\]|\\.)*"(?=\s*:))|("(?:[^"\\]|\\.)*")|\b(true|false|null)\b|()(\b\d[\d.]*\b)|([{}[\],:])/g,
  js: /(\/\/[^\n]*)|('(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*")|\b([A-Za-z]+)(?=:)|\b(import|from|const|let|await|async|new|return|if|try|catch|switch|case|throw|val|fun|class|override|export|default)\b|(\b[A-Z]\w+)|(\b\d[\d.]*\b)|([{}()[\],;])/g,
  env: /(#[^\n]*)|(=.*$)|(^[A-Z_]+)/gm,
  py: /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(\w+)(?==[^=])|\b(import|from|def|return|if|elif|else|for|in|while|try|except|with|as|class|async|await|lambda|not|and|or|None|True|False|raise)\b|(\b[A-Z]\w+)|(\b\d[\d.]*\b)|([{}()[\],:])/g,
  http: /()("(?:[^"\\]|\\.)*")|(^[A-Z][\w-]+(?=:))|(^(?:GET|POST)\b)|((?:pk|sk|key)_\w+)|()()/gm,
}
const CLS = { sh: ['c', 's', 'f', 'k', 'v', 'u', 'p'], json: ['', 'n', 's', 'k', '', 'd', 'p'], js: ['c', 's', 'n', 'k', 't', 'd', 'p'], env: ['c', 's', 'n'], py: ['c', 's', 'n', 'k', 't', 'd', 'p'], http: ['', 's', 'n', 'k', 'v', '', ''] }
/** [[class, text]] for a whole text. */
CODE.parts = (text, lang) => { const re = RULES[lang]; if (!re) return [['', text]]; re.lastIndex = 0; const out = []; let i = 0, m; while ((m = re.exec(text))) { if (!m[0]) { re.lastIndex++; continue } if (m.index > i) out.push(['', text.slice(i, m.index)]); const g = m.slice(1).findIndex((x) => x !== undefined && x !== ''); out.push([CLS[lang][g] ?? '', m[0]]); i = m.index + m[0].length } if (i < text.length) out.push(['', text.slice(i)]); return out }
const memo = new Map(), partsOf = (t, l) => { const k = l + '\0' + t; let v = memo.get(k); if (!v) { memo.set(k, (v = CODE.parts(t, l))); if (memo.size > 400) memo.delete(memo.keys().next().value) } return v }
/** The first n letters of a text in colour, with the caret after them. */
CODE.html = (text, lang, n = 1e9, caret = '') => { let o = '', k = 0; for (const [c, s] of partsOf(text, lang)) { if (k >= n) break; const q = s.slice(0, n - k); o += c ? `<i class="${c}">${esc(q)}</i>` : esc(q); k += s.length } return o + caret }
const CARET = '<u class="crt"></u>', CARET0 = '<u class="crt off"></u>'
/** When each letter of a typed text falls, in a given time or at a speed. */
CODE.keys = (text, a, { cps = 26, seed = 1, by } = {}) => { const k = F.keys(text, 0, cps, seed), end = k.at(-1), z = by ? (by - a) / end : 1; return k.map((x) => a + x * z) }
CODE.sound = (keys, text, gain = 0.34, pan = 0) => { let last = -1; keys.forEach((t, i) => { if (t - last < 0.045) return; last = t; F.hear(t, text[i] === '\n' ? 'click' : 'key', gain * (0.8 + 0.4 * F.rnd(i)), pan) }) }

/**
 * An editor window.
 *   files   the names of the tabs
 *   show    [[second, file, text, { mark, wrong }]]: from that second this file is in front; text is a CODE.doc. Changing the file is heard as a click.
 *           mark: [[second, first row, last row]] lights rows (counted from 0) from that second on; false as the row ends it.
 *           wrong: [[from, to, 'piece of the text']] draws the red line of a mistake under it
 * e.row(i, letter) is the place of a row on the laptop's screen, for the camera: { scr: e.row(3, 12) }.
 */
CODE.editor = (m, { name = 'editor', x = 90, y = 66, w = 1260, h = 756, size = 21, title = '', files, show, least = 14 }) => {
  const lh = Math.round(size * 1.62), e = F.el(m.windows, 'win ed', `<div class="ed-top">${MAC.lights}<div class="ed-t">${title}</div></div><div class="ed-tabs">${files.map((f) => `<span>${f}</span>`).join('')}</div><div class="ed-b"><pre class="ed-n"></pre><div class="ed-h a"></div><pre class="ed-c"></pre><div class="ed-w a"></div></div>`, `width:${w}px;height:${h}px;--fs:${size}px;--lh:${lh}px`)
  const c = e.querySelector('.ed-c'), n = e.querySelector('.ed-n'), tabs = [...e.querySelector('.ed-tabs').children], hl = e.querySelector('.ed-h'), wv = e.querySelector('.ed-w'); let was, wasT, wasN
  show.forEach(([t, f, , o], i) => { if (i && show[i - 1][1] !== f) F.hear(t, 'click', 0.45); o?.wrong?.forEach(([a]) => F.hear(a, 'wrong', 0.42)) })
  e.draw = (t) => {
    const [, file, doc, o = {}] = show.findLast((s) => t >= s[0]) ?? show[0], d = doc(t), lines = Math.max(least, d.lines)
    if (d.html !== was) c.innerHTML = was = d.html
    if (file !== wasT) { wasT = file; tabs.forEach((q) => q.classList.toggle('on', q.textContent === file)) }
    if (lines !== wasN) { wasN = lines; n.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n') }
    const k = (o.mark ?? []).findLast((q) => t >= q[0]), on = k ? (k[1] === false ? null : [k[1], k[2] ?? k[1], F.clamp((t - k[0]) / 0.25)]) : d.idle ? null : [d.row, d.row, 0.5], room = Math.floor((h - 86 - 18) / lh), sc = Math.max(0, d.row - room + 3) * lh
    F.css(c, { transform: `translateY(${-sc}px)` }); F.css(n, { transform: `translateY(${-sc}px)` }); F.css(hl, on ? { visibility: 'visible', transform: `translateY(${on[0] * lh - sc}px)`, height: (on[1] - on[0] + 1) * lh + 'px', opacity: String(on[2]) } : { visibility: 'hidden' })
    const bad = (o.wrong ?? []).find(([a, b]) => t >= a && t < b), at = bad ? d.text.indexOf(bad[2]) : -1; if (at < 0) F.css(wv, { visibility: 'hidden' }); else { const up = d.text.slice(0, at).split('\n'); F.css(wv, { visibility: 'visible', width: bad[2].length * size * 0.6 + 'px', transform: `translate(${74 + up.at(-1).length * size * 0.6}px,${18 + up.length * lh - 5 - sc}px)`, opacity: String(F.clamp((t - bad[0]) / 0.15)) }) }
  }
  e.box = { x: x + w / 2, y: y + h / 2, w, h }; e.row = (i, col = 0) => [x + 74 + col * size * 0.6, y + 86 + 18 + (i + 0.5) * lh]
  return m.add(name, e)
}
/**
 * A text that is changed over time. steps:
 *   { t, set }                      a new text at once
 *   { t, ins, cps or by }           typed at the end, at a speed or so that it is done by a second
 *   { t, at: 'text', ins }          typed after a piece of the text;  { t, del: 'text', ins } in the place of a piece, which is selected first
 *   paste: 1, quiet: 1              all at once; without sounds
 * Gives a function of t for the editor's show.
 */
CODE.doc = (lang, steps, { gain = 0.34, pan = 0 } = {}) => {
  let text = ''; const S = steps.map((s) => {
    if (s.set !== undefined) { text = s.set; return { ...s, full: text } }
    const i = s.del ? text.indexOf(s.del) : s.at ? text.indexOf(s.at) + s.at.length : text.length; if (i < 0) throw new Error('not in the text: ' + (s.del ?? s.at))
    const a = text.slice(0, i), b = text.slice(i + (s.del?.length ?? 0)), keys = s.ins ? CODE.keys(s.ins, s.t + (s.del ? 0.16 : 0), s) : []; if (s.ins && !s.quiet) CODE.sound(keys, s.ins, gain, pan)
    const before = text; text = a + s.ins + b; return { ...s, a, b, before, keys, i }
  })
  S.forEach((s) => { if (s.paste) F.hear(s.t, 'pop', 0.4) })
  return (t) => {
    const k = S.findLastIndex((s) => t >= s.t); if (k < 0) return { html: '', lines: 1, row: 0, idle: true, text: '' }
    const s = S[k]; let full, at
    if (s.full !== undefined) { full = s.full; at = full.length } else if (s.del && t < s.t + 0.14) { const j = s.i; full = s.before; return { html: CODE.html(full, lang, j) + `<b class="sel">${CODE.html(full.slice(j, j + s.del.length), lang)}</b>` + CODE.html(full.slice(j + s.del.length), lang), lines: full.split('\n').length, row: full.slice(0, j).split('\n').length - 1, idle: false, text: full } } else { const n = s.paste ? s.ins.length : F.typed(s.keys, t); full = s.a + s.ins.slice(0, n) + s.b; at = s.a.length + n }
    const last = s.keys?.at(-1) ?? s.t, blink = t < last + 0.4 || Math.floor((t - last) * 1.9) % 2 === 0, ca = blink ? CARET : CARET0
    // Colours of the whole, the caret in the middle.
    let o = '', q = 0, put = false; for (const [c, w] of partsOf(full, lang)) { const cut = !put && at <= q + w.length ? at - q : -1, wrap = (z) => (z ? (c ? `<i class="${c}">${esc(z)}</i>` : esc(z)) : ''); if (cut >= 0) { o += wrap(w.slice(0, cut)) + ca + wrap(w.slice(cut)); put = true } else o += wrap(w); q += w.length } if (!put) o += ca
    return { html: o, lines: full.split('\n').length, row: full.slice(0, at).split('\n').length - 1, idle: t > last, text: full }
  }
}
/**
 * A terminal. log, in order of time:
 *   { t, cmd, cps or by, run }      a command typed from t and entered at run;  { t, run, steps } one that is put together in steps, as in CODE.doc
 *   { t, out, lang, step, mark }    lines that appear one after the other; mark: [{ t, to, row, end }] lights some of them
 *   { t, clear: 1 }
 */
CODE.terminal = (m, { name = 'terminal', x = 130, y = 84, w = 1180, h = 730, size = 20, title = 'Terminal', log, pan = 0 }) => {
  const lh = Math.round(size * 1.55), rows = Math.floor((h - 44 - 34) / lh), e = F.el(m.windows, 'win tm', `<div class="ed-top">${MAC.lights}<div class="ed-t">${title}</div></div><div class="tm-b"><div class="ed-h a"></div><pre></pre></div>`, `width:${w}px;height:${h}px;--fs:${size}px;--lh:${lh}px`), pre = e.querySelector('pre'), hl = e.querySelector('.ed-h'); let was = ''
  const PS = '<i class="ps">$</i> '
  const L = log.map((l) => { if (l.clear) return l; if (l.steps) { F.hear(l.run, 'click', 0.5, pan); return { ...l, doc: CODE.doc('sh', l.steps, { pan }) } } if (l.cmd === undefined) return { ...l, n: l.out.split('\n').length }; const keys = CODE.keys(l.cmd, l.t, l), run = l.run ?? keys.at(-1) + 0.25; if (!l.quiet) CODE.sound(keys, l.cmd, 0.34, pan); F.hear(run, 'click', 0.5, pan); return { ...l, keys, run } })
  e.draw = (t) => {
    let o = '', lines = 0, start = L.findLastIndex((l) => l.clear && t >= l.t), open = false; const mark = []
    for (const l of L.slice(start + 1)) { if (t < l.t) break; if (l.doc) { const d = l.doc(t), done = t >= l.run; o += PS + (done ? CODE.html(d.text, 'sh') : d.html) + '\n'; lines += d.lines } else if (l.cmd !== undefined) { const n = F.typed(l.keys, t), done = t >= l.run, blink = t < l.keys.at(-1) + 0.4 || Math.floor((t - l.t) * 1.9) % 2 === 0; o += PS + CODE.html(l.cmd, 'sh', n, done ? '' : blink ? CARET : CARET0) + '\n'; lines += l.cmd.slice(0, n).split('\n').length; open = !done } else { const n = Math.min(l.n, 1 + Math.floor((t - l.t) / (l.step ?? 0.035))), txt = l.out.split('\n').slice(0, n).join('\n'); for (const k of l.mark ?? []) if (t >= k.t && (!k.to || t < k.to) && k.row < n) mark.push([lines + k.row, lines + (k.end ?? k.row), Math.min(1, (t - k.t) / 0.2)]); o += CODE.html(txt, l.lang ?? 'json') + '\n'; lines += n } }
    const last = L.slice(start + 1).findLast((l) => t >= l.t); if (!last || (last.cmd === undefined && !last.doc ? t > last.t + last.n * (last.step ?? 0.035) + 0.1 : false)) { o += PS + (Math.floor(t * 1.9) % 2 ? CARET0 : CARET); lines++ }
    if (o !== was) pre.innerHTML = was = o
    const sc = Math.max(0, lines - rows) * lh; F.css(pre, { transform: `translateY(${-sc}px)` }); const k = mark.at(-1); F.css(hl, k ? { visibility: 'visible', transform: `translateY(${k[0] * lh - sc}px)`, height: (k[1] - k[0] + 1) * lh + 'px', opacity: String(k[2]) } : { visibility: 'hidden' }); e.lines = lines
  }
  e.box = { x: x + w / 2, y: y + h / 2, w, h }; e.row = (i, col = 0) => [x + 24 + col * size * 0.6, y + 44 + 16 + (i + 0.5) * lh]
  return m.add(name, e)
}
/**
 * A window with an assistant in it, nobody's in particular: somebody asks, it does things one after the other, it answers.
 *   ask     { t, text, cps }        typed from t and sent
 *   steps   [{ t, done, title, text, right, colour }]   a step turns from t and is ticked at done; right is what then stands at its end
 *   answer  { t, text }
 */
CODE.assistant = (m, { name = 'assistant', x = 270, y = 96, w = 900, h = 660, title = 'Assistant', badge = '', hint = 'Ask for anything', ask, steps = [], answer, colour = '#111318' }) => {
  const e = F.el(m.windows, 'win ai', `<div class="ai-top">${MAC.lights}<div>${title}</div>${badge ? `<span><i></i>${badge}</span>` : ''}</div><div class="ai-in"><span class="in"></span><u class="crt"></u><div class="go" style="background:${colour}">${MAC.line('<path d="M12 19V5M6 11l6-6 6 6"/>', 22, 2.4, '#fff')}</div></div>`, `width:${w}px;height:${h}px`)
  const keys = F.keys(ask.text, ask.t, ask.cps ?? 17, 5), sent = ask.send ?? keys.at(-1) + 0.35, put = e.querySelector('.in'), caret = e.querySelector('.crt'), go = e.querySelector('.go'), pop = (t, a, d = 0.55) => E.spring(F.clamp((t - a) / d))
  const said = F.el(e, '', `<div class="ai-said">${esc(ask.text)}</div>`), rows = steps.map((s) => F.el(e, '', `<div class="ai-step" style="width:${w - 80}px"><div class="ic" style="background:${s.colour ?? '#3f8cff'}"><svg class="sp" width="22" height="22" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 1-8.5 6"/></svg><svg class="ok" width="23" height="23" viewBox="0 0 24 24"><path d="M4.5 12.5l5 5L19.5 7"/></svg></div><div style="flex:1"><b>${s.title}</b><p>${s.text ?? ''}</p></div><div class="rt">${s.right ?? ''}</div></div>`)), out = answer && F.el(e, '', `<div class="ai-out" style="width:${w - 80}px"></div>`), words = answer && F.words(out.firstChild, answer.text)
  CODE.sound(keys, ask.text, 0.36); F.hear(sent, 'send', 0.55); steps.forEach((s, i) => { F.hear(s.t, 'pop', 0.45); F.hear(s.done, i === steps.length - 1 ? 'check' : 'mar:' + ['E5', 'G5', 'A5', 'C6'][i % 4], 0.45) })
  const html = (e.out = out); e.sent = sent
  e.draw = (t) => {
    const typed = t < sent ? ask.text.slice(0, F.typed(keys, t)) : '', now = typed || hint; if (put.textContent !== now) put.textContent = now
    F.css(put, { color: typed ? '#12162c' : '#a3a9bd', order: '1' }); F.css(go, { order: '3', transform: `scale(${M.press(t, sent, 0.16).toFixed(3)})` }); F.css(caret, { order: typed ? '2' : '0', marginRight: typed ? '0' : '2px', opacity: t > keys.at(-1) + 0.3 && Math.floor(t * 1.9) % 2 ? '0' : '1' })
    F.put(said, { x: w - 40, y: F.mix(h - 80, 96, E.outExpo(F.clamp((t - sent) / 0.5))), ax: 100, s: 0.9 + 0.1 * pop(t, sent), o: t < sent ? 0 : 1 })
    rows.forEach((r, i) => { const s = steps[i], v = pop(t, s.t), done = t >= s.done; F.put(r, { x: w / 2, y: 190 + i * 100 + (1 - v) * 50, s: 0.94 + 0.06 * v, o: F.p(t, s.t, s.t + 0.15) }); F.css(r.querySelector('.sp'), { transform: `rotate(${((t * 420) % 360).toFixed(1)}deg)`, opacity: done ? '0' : '1' }); F.css(r.querySelector('.ok'), { transform: `scale(${done ? pop(t, s.done, 0.4).toFixed(3) : 0})` }); F.css(r.querySelector('.rt'), { opacity: String(F.p(t, s.done, s.done + 0.2, E.lin)) }) })
    if (out) { F.put(html, { x: w / 2, y: 190 + steps.length * 100 + 4, o: t < answer.t ? 0 : 1 }); M.settle(words, t, answer.t, { gap: 0.05, dy: 8 }) }
  }
  e.box = { x: x + w / 2, y: y + h / 2, w, h }; return m.add(name, e)
}
})()
