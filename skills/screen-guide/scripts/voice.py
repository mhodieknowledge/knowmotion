#!/usr/bin/env python3
"""The voice of a film: made, recorded or taken from a presenter's clip, with the second at which every word is said.

  voice.py make <film>              ElevenLabs reads <film>/lines.json, line by line, into <film>/voice/
  voice.py make <film> --one-take   the whole script read in one go, then cut in its pauses
  voice.py again <film> b c         reads lines b and c once more, another way
  voice.py soften <film> b          lets the last sound of b die away, where it was cut off
  voice.py own <film>               your own recordings: voice/a.wav (or mp3, m4a) for line a. Word times are estimated
  voice.py words <film> heard.json  exact word times from any speech-to-text tool, in the script's own spelling
  voice.py place <film>             lays the lines in time: cues.js for the picture, "say" in sound.json for the mixer
  voice.py fit <film> <film>/new    a new reading laid on pictures that are already drawn
  voice.py apart clip.mp4 <film>    a presenter's clip becomes pictures (fr/) and a voice (voice/all.wav)
  voice.py sounds sounds.json out/  effects from ElevenLabs: {"name": ["what is heard", seconds or null, how literally 0..1]}
  voice.py balance                  characters left on each key

lines.json: {"voice": "<voice id>", "model": "eleven_multilingual_v2", "settings": {"stability": 0.45}, "gap": 0.35,
             "lines": [{"id": "a", "text": "You have one chance.", "gap": 0.6}, ...]}          gap: the pause after a line
A chapter card between two lines: {"id": "one", "card": 2.1, "gap": 0.2}. Nobody speaks for 2.1 s; window.CARDS.one says from when to when.
times.json (optional): {"a": 0.4, "b": 2.95}: the second at which a line starts. A line that is not in it follows the one before.

Keys: ELEVENLABS_API_KEY, or _1, _2, _3 to go on with the next when one is used up, from the environment or from a file named in
ELEVENLABS_ENV_FILE that is kept outside the repository. They are never printed or written. A line already made with the same
voice, settings and words is not made, or paid for, again.
"""
import base64, difflib, glob, hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request

API = os.environ.get('ELEVENLABS_API_BASE', 'https://api.elevenlabs.io/v1')
LOUD_END = -48.0  # a line whose last 10 ms are louder than this was cut off in the middle of a sound


class Stop(Exception):
    """Something that another key would not solve."""


def keys():
    env = dict(os.environ)
    if env.get('ELEVENLABS_ENV_FILE'):
        for row in open(env['ELEVENLABS_ENV_FILE']):
            if '=' in row and not row.lstrip().startswith('#'):
                k, v = row.strip().split('=', 1)
                env.setdefault(k.removeprefix('export ').strip(), v.strip().strip('"\''))
    return [(n, env[n]) for n in ['ELEVENLABS_API_KEY'] + [f'ELEVENLABS_API_KEY_{i}' for i in range(1, 10)] if env.get(n)]


def clean(text): return re.sub(r'sk_[A-Za-z0-9]+', 'sk_…', str(text))[:300]


class Client:
    def __init__(self):
        self.keys, self.at = keys(), 0
        if not self.keys: raise Stop('No ElevenLabs key is set. Set ELEVENLABS_API_KEY, or record the lines yourself and run: voice.py own <film>')

    def ask(self, method, path, body=None):
        waits = 0
        while self.at < len(self.keys):
            name, key = self.keys[self.at]
            req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body else None, headers={'xi-api-key': key, 'content-type': 'application/json'})
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    return json.load(r) if 'json' in r.headers.get('content-type', '') else r.read()
            except urllib.error.HTTPError as e:
                raw = e.read().decode('utf8', 'replace')
                try: d = json.loads(raw).get('detail') or {}
                except ValueError: d = {}
                why, what = ((d.get('status') or d.get('code') or ''), d.get('message') or raw) if isinstance(d, dict) else ('', str(d))
                if why == 'quota_exceeded': self.next(name, 'has no credits left')
                elif why in ('invalid_api_key', 'missing_api_key'): self.next(name, 'was refused')
                elif e.code == 429 or e.code >= 500:  # busy, or too fast: the same key, later
                    waits += 1
                    if waits > 6: raise Stop(f'ElevenLabs is still busy after {waits - 1} tries ({e.code} {why}).')
                    time.sleep(float(e.headers.get('retry-after') or min(2 ** waits, 30)))
                else: raise Stop(f'{name}: {e.code} {why}: {clean(what)}')  # a paid feature, a blocked account, a bad request
            except (urllib.error.URLError, TimeoutError) as e:
                waits += 1
                if waits > 6: raise Stop(f'ElevenLabs cannot be reached: {clean(e)}')
                time.sleep(min(2 ** waits, 30))
        raise Stop('Every ElevenLabs key is used up or refused.')

    def next(self, name, why):
        self.at += 1
        print(f'{name} {why}.' + (f' Going on with {self.keys[self.at][0]}.' if self.at < len(self.keys) else ''), file=sys.stderr)


def load(path, other=None): return json.load(open(path)) if os.path.exists(path) else other
def save(path, d): json.dump(d, open(path, 'w'), indent=1, ensure_ascii=False)
def job(film): return load(f'{film}/lines.json') or sys.exit(f'{film}/lines.json is missing. Its form is at the top of voice.py.')
def spoken(j): return [l for l in j['lines'] if 'text' in l]  # without the chapter cards


def heard(path, sr=44100):
    import numpy as np
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4')


def ends(path, x=None):
    """The level of the last 10 ms in dB."""
    import numpy as np
    x = heard(path) if x is None else x
    return 20 * np.log10(np.sqrt(np.mean(x[-441:] ** 2)) + 1e-9)


def ending(film, id, file):
    d = ends(file)
    if d > LOUD_END: print(f'  ! {id} is cut off in its last sound ({d:.0f} dB). Read it again (voice.py again {film} {id}), or: voice.py soften {film} {id}')


def words(a):
    out, cur = [], None
    for c, s, e in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if c.isspace(): cur = None
        elif cur is None:
            cur = {'w': c, 's': s, 'e': e}; out.append(cur)
        else: cur['w'] += c; cur['e'] = e
    return out


def make(film):
    c, j, out = None, job(film), f'{film}/voice'
    os.makedirs(out, exist_ok=True); note = f'{out}/manifest.json'
    old, made, texts = load(note, {}), {}, [l['text'] for l in spoken(j)]
    for i, l in enumerate(spoken(j)):
        body = {'text': l['text'], 'model_id': j.get('model', 'eleven_multilingual_v2'), 'voice_settings': {**j.get('settings', {}), **l.get('settings', {})}}
        if j.get('context', True): body |= {'previous_text': ' '.join(texts[max(0, i - 2):i]), 'next_text': ' '.join(texts[i + 1:i + 2])}  # keeps the tone from line to line
        if 'seed' in l: body['seed'] = l['seed']
        mark = hashlib.sha1(json.dumps([j['voice'], body['text'], body['model_id'], body['voice_settings'], body.get('seed')], sort_keys=True).encode()).hexdigest()
        mp3 = f'{out}/{l["id"]}.mp3'
        if old.get(l['id'], {}).get('mark') == mark and os.path.exists(mp3): made[l['id']] = old[l['id']]; continue
        c = c or Client(); r = c.ask('POST', f"/text-to-speech/{j['voice']}/with-timestamps?output_format=mp3_44100_128", body)
        open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
        made[l['id']] = {'text': l['text'], 'file': l['id'] + '.mp3', 'length': round(len(heard(mp3)) / 44100, 3), 'words': words(r['alignment']), 'mark': mark}
        save(note, {**old, **made}); ending(film, l['id'], mp3)
    save(note, made)
    print(f"{len(made)} lines, {sum(m['length'] for m in made.values()):.1f} s of voice, {sum(map(len, texts))} characters, {sum(len(t.split()) for t in texts)} words")
    place(film)


def again(film, *ids):
    j = job(film)
    for l in j['lines']:
        if l['id'] in ids: l['seed'] = l.get('seed', 0) + 1
    save(f'{film}/lines.json', j); make(film)


def one_take(film):
    """One reading with real pauses. Every line is then cut in the silence round it, never in a word."""
    import numpy as np
    c, j, out = Client(), job(film), f'{film}/voice'; os.makedirs(out, exist_ok=True); text = ''
    lines = spoken(j)
    for l in lines: text += l['text'] + f' <break time="{max(.6, l.get("gap", j.get("gap", .8)))}s" /> '
    r = c.ask('POST', f"/text-to-speech/{j['voice']}/with-timestamps?output_format=mp3_44100_128", {'text': text, 'model_id': j.get('model', 'eleven_multilingual_v2'), 'voice_settings': j.get('settings', {}), **({'seed': j['seed']} if 'seed' in j else {})})
    open(f'{out}/take.mp3', 'wb').write(base64.b64decode(r['audio_base64'])); save(f'{out}/take.json', r['alignment'])
    x, al, sr = heard(f'{out}/take.mp3'), r['alignment'], 44100; hop = sr // 100; L = len(x) / sr
    e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)]); loud = e > np.percentile(e, 95) * .03
    txt, at, said, made = ''.join(al['characters']), 0, [], {}
    for l in lines:
        a = txt.index(l['text'], at); at = a + len(l['text']); said.append(words({k: v[a:at] for k, v in al.items()}))
    for i, (l, w) in enumerate(zip(lines, said)):
        lo = (said[i - 1][-1]['e'] + w[0]['s']) / 2 if i else 0; hi = (w[-1]['e'] + said[i + 1][0]['s']) / 2 if i + 1 < len(said) else L
        n = np.flatnonzero(loud[int(lo * 100):int(hi * 100)]) + int(lo * 100); a, z = max(lo, n[0] / 100 - .03), min(hi, n[-1] / 100 + .12); f = f'{l["id"]}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{z - a:.3f}', '-i', f'{out}/take.mp3', '-af', f'afade=t=in:d=0.01,afade=t=out:st={z - a - .05:.3f}:d=0.05', f'{out}/{f}'], check=True)
        made[l['id']] = {'text': l['text'], 'file': f, 'length': round(z - a, 3), 'words': [{'w': q['w'], 's': round(max(0, q['s'] - a), 3), 'e': round(q['e'] - a, 3)} for q in w]}; ending(film, l['id'], f'{out}/{f}')
    save(f'{out}/manifest.json', made); place(film)


def soften(film, *ids):
    m = load(f'{film}/voice/manifest.json')
    for id in ids:
        f = f"{film}/voice/{m[id]['file']}"; x = heard(f); z = len(x) / 44100; new = f'{film}/voice/{id}.soft.wav'
        # the last 60 ms once more underneath, falling away, so that the sound ends by itself
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', f'[0]aformat=sample_fmts=fltp:channel_layouts=mono,asplit[a][b];[b]atrim=start={z - .1:.3f},asetpts=PTS-STARTPTS,areverse,afade=t=out:d=0.1:curve=qsin[t];[a][t]concat=n=2:v=0:a=1', '-ar', '44100', new], check=True)
        m[id] |= {'file': f'{id}.soft.wav', 'length': round(z + .1, 3)}; print(f'{id}: ended at {ends(f):.0f} dB, now {ends(new):.0f} dB')
    save(f'{film}/voice/manifest.json', m); place(film)


def own(film):
    """Recorded lines. Where the words are is estimated from their letters and the pauses after commas."""
    import numpy as np
    made, out = {}, f'{film}/voice'
    for l in spoken(job(film)):
        f = next((p for e in ('wav', 'mp3', 'm4a', 'flac', 'ogg') for p in glob.glob(f'{out}/{l["id"]}.{e}')), None)
        if not f: raise Stop(f'There is no recording for line {l["id"]}: {out}/{l["id"]}.wav')
        x = heard(f); e = np.array([np.sqrt(np.mean(x[i:i + 441] ** 2)) for i in range(0, len(x) - 441, 441)]); n = np.flatnonzero(e > np.percentile(e, 95) * .05); a, z = n[0] / 100, n[-1] / 100 + .01
        ws = l['text'].split(); size = [len(re.sub(r'\W', '', w)) + 1.2 + (4 if re.search(r'[,;:]$', w) else 7 if re.search(r'[.?!]$', w) else 0) for w in ws]; size[-1] = len(ws[-1]) + 1; k, at, q = (z - a) / sum(size), a, []
        for w, s in zip(ws, size): q.append({'w': w, 's': round(at, 3), 'e': round(at + k * len(w), 3)}); at += k * s
        made[l['id']] = {'text': l['text'], 'file': os.path.basename(f), 'length': round(len(x) / 44100, 3), 'words': q, 'estimated': True}
        if a > .25: print(f'  {l["id"]} starts with {a:.2f} s of quiet. Trim it, or start the line earlier in times.json.')
        ending(film, l['id'], f)
    save(f'{out}/manifest.json', made); print(f'{len(made)} recordings. Word times are estimated: for a picture that must hit a word, run voice.py words.'); place(film)


def exact(film, path, id=None):
    """heard.json: [{"w"|"word", "s"|"start", "e"|"end"}], or Whisper's own JSON. One file for the whole voice, or for line id."""
    d = json.load(open(path)); rows = d if isinstance(d, list) else d.get('words') or [w for s in d['segments'] for w in s['words']]
    got = [dict(w=r.get('w', r.get('word', '')).strip(), s=float(r.get('s', r.get('start', 0))), e=float(r.get('e', r.get('end', 0)))) for r in rows]
    note = f'{film}/voice/manifest.json'; m = load(note); id = id or ('all' if 'all' in m else next(iter(m)) if len(m) == 1 else None)
    if not id: raise Stop('Say which line these words belong to: voice.py words <film> heard.json <id>')
    low = lambda w: re.sub(r'[^a-z0-9]', '', w.lower()); mine = m[id]['text'].split(); out = [None] * len(mine)
    for a, i, n in difflib.SequenceMatcher(None, [low(w) for w in mine], [low(g['w']) for g in got], autojunk=False).get_matching_blocks():
        for q in range(n): out[a + q] = (got[i + q]['s'], got[i + q]['e'])
    missed = [mine[i] for i, o in enumerate(out) if not o]; i = 0
    while i < len(out):  # words that were heard as something else share the time between their neighbours
        if out[i]: i += 1; continue
        n = i
        while n < len(out) and not out[n]: n += 1
        a = out[i - 1][1] if i else 0.0; z = out[n][0] if n < len(out) else m[id]['length']; step = (z - a) / (n - i)
        for q in range(i, n): out[q] = (a + (q - i) * step, a + (q - i + .9) * step)
        i = n
    m[id]['words'] = [{'w': w, 's': round(s, 3), 'e': round(e, 3)} for w, (s, e) in zip(mine, out)]; m[id].pop('estimated', None); save(note, m)
    print(f'{len(mine)} words in time' + (f'. Heard as something else, so placed between their neighbours: {", ".join(missed)}' if missed else '')); place(film)


def write(film, **d): open(f'{film}/cues.js', 'w').write(''.join(f'window.{k} = {json.dumps(v, ensure_ascii=False)}\n' for k, v in d.items() if v))
def written(film): return {k: json.loads(v) for k, v in re.findall(r'^window\.(\w+) = (.*)$', open(f'{film}/cues.js').read(), re.M)}


def place(film):
    m, t, at, j = load(f'{film}/voice/manifest.json'), load(f'{film}/times.json', {}), .4, load(f'{film}/lines.json', {})
    rows = j.get('lines', []) if 'all' not in m else []; gap = {l['id']: l.get('gap', j.get('gap', .35)) for l in rows}; cues, cards, end = {}, {}, 0
    for id in [l['id'] for l in rows if 'card' in l or l['id'] in m] + [k for k in m if k not in gap]:
        s = t.get(id, at if id != 'all' else 0); v = m.get(id)
        if not v: z = s + next(l['card'] for l in rows if l['id'] == id); cards[id] = [round(s, 3), round(z, 3)]; at = z + gap[id]; continue
        if cues and s < end + .05: print(f'  ! {id} starts at {s:.2f}, before the line before it has ended ({end:.2f})')
        cues[id] = {**{k: v[k] for k in ('text', 'length', 'words')}, 'at': round(s, 3)}; end = s + v['length']; at = end + gap.get(id, .35)
    write(film, CUES=cues, CARDS=cards)
    s = load(f'{film}/sound.json', {}); s['say'] = [[cues[k]['at'], f"voice/{m[k]['file']}"] for k in cues]; save(f'{film}/sound.json', s)
    n = sum(len(c['words']) for c in cues.values())
    print(f'{film}/cues.js: {len(cues)} {"line" if len(cues) == 1 else "lines"}, the last word at {end:.1f} s, {n / max(end, 1) * 60:.0f} words a minute. The mixer has them too (sound.json).')


def fit(film, new):
    """The film keeps its own clock. Every new line starts as near as possible to where the picture has it; a smooth curve then says
    which moment of the film belongs to each moment of the new voice. film.html must call t = F.clock(t) first in seek."""
    import numpy as np
    from scipy.interpolate import make_smoothing_spline
    from scipy.optimize import minimize
    was = written(film); old = was['CUES']; m = load(f'{new}/manifest.json'); ks = sorted(old, key=lambda k: old[k]['at'])
    L = load(f'{film}/cues.json', {}).get('length') or sys.exit('Run film.mjs sound first, so that the length of the film is known.')
    o = np.array([old[k]['at'] for k in ks]); l = np.array([m[k]['length'] for k in ks]); og = o[1:] - (o[:-1] + np.array([old[k]['words'][-1]['e'] for k in ks[:-1]]))
    cost = lambda s: np.sum((s - o) ** 2) * 2 + np.sum(np.maximum(0, (s[1:] - s[:-1] - l[:-1]) - np.minimum(og, 1.25)) ** 2) * .5 + 40 * (s[-1] - o[-1]) ** 2
    s = minimize(cost, o, constraints=[{'type': 'ineq', 'fun': lambda s: s[1:] - s[:-1] - l[:-1] - .3}, {'type': 'ineq', 'fun': lambda s: s - .1}, {'type': 'ineq', 'fun': lambda s: L - .5 - s[-1] - l[-1]}], method='SLSQP', options={'maxiter': 500}).x
    X, Y, W = [0.], [0.], [50.]
    for k, a in zip(ks, s):
        if len(old[k]['words']) != len(m[k]['words']): raise Stop(f'Line {k} does not have the same words as before.')
        for i, (p, q) in enumerate(zip(old[k]['words'], m[k]['words'])):
            if a + q['s'] - X[-1] > .06: X.append(a + q['s']); Y.append(old[k]['at'] + p['s']); W.append(4. if i == 0 else 1.)
    Y.append(Y[-1] + L + .5 - X[-1]); X.append(L + .5); W.append(1.); X, Y, W = map(np.array, (X, Y, W)); t = np.arange(0, L + .05, .02)
    for lam in (1e-4, 1e-3, 3e-3, 1e-2, 2e-2, 4e-2):
        sp = make_smoothing_spline(X, Y - X, w=W, lam=lam); w = t + sp(t); v = np.diff(w) / .02
        if v.min() > .38 and v.max() < 2: break
    w = np.maximum.accumulate(np.clip(w, 0, None)); off = np.abs(X + sp(X) - Y)
    write(film, CUES=old, CARDS=was.get('CARDS'), CLOCK=[round(float(q), 4) for q in w])
    c = load(f'{film}/sound.json', {}); rel = os.path.relpath(new, film); c['say'] = [[round(float(a), 3), f"{rel}/{m[k]['file']}"] for k, a in zip(ks, s)]; save(f'{film}/sound.json', c)
    print(f'The picture runs at {v.min():.2f} to {v.max():.2f} of its speed; a word is off by {np.median(off):.3f} s, at worst {off.max():.2f} s. Lines moved: ' + ', '.join(f'{k} {b - a:+.2f}' for k, a, b in zip(ks, o, s)))


def apart(clip, film):
    """The presenter's pictures, one file each, and the voice."""
    i = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=avg_frame_rate,width,height', '-of', 'json', clip]))['streams'][0]; a, b = map(int, i['avg_frame_rate'].split('/')); fps = round(a / b, 3)
    tall = i['height'] >= i['width']; size = '1080:-2' if tall else '-2:1080'; os.makedirs(f'{film}/fr', exist_ok=True); os.makedirs(f'{film}/voice', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', clip, '-vf', f'scale={size}:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601:out_range=full,unsharp=5:5:0.35,format=yuvj420p', '-q:v', '4', f'{film}/fr/%04d.jpg'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', clip, '-vn', '-ar', '48000', f'{film}/voice/all.wav'], check=True); n = len(glob.glob(f'{film}/fr/*.jpg'))
    open(f'{film}/footage.js', 'w').write('window.FOOTAGE = ' + json.dumps({'folder': 'fr', 'fps': fps, 'frames': n}) + '\n'); L = len(heard(f'{film}/voice/all.wav')) / 44100
    text = ' '.join(l['text'] for l in load(f'{film}/lines.json', {}).get('lines', []) if 'text' in l); save(f'{film}/voice/manifest.json', {'all': {'text': text, 'file': 'all.wav', 'length': round(L, 3), 'words': []}})
    print(f'{n} pictures at {fps} a second, {L:.1f} s of voice. Render the film with --fps {round(fps * 2)}. Next: voice.py words {film} heard.json')


def sounds(path, out):
    c = Client(); os.makedirs(out, exist_ok=True); note = f'{out}/manifest.json'; old = load(note, {})
    for name, (text, seconds, literal) in json.load(open(path)).items():
        mp3, mark = f'{out}/{name}.mp3', [text, seconds, literal]
        if old.get(name) == mark and os.path.exists(mp3): continue
        open(mp3, 'wb').write(c.ask('POST', '/sound-generation', {'text': text, 'prompt_influence': literal, **({'duration_seconds': seconds} if seconds else {})})); old[name] = mark; save(note, old)
    print(len(old), 'sounds')


def balance():
    c = Client()
    for i, (name, _) in enumerate(c.keys): c.at = i; s = c.ask('GET', '/user/subscription'); print(name, s['tier'], s['character_limit'] - s['character_count'], 'characters left')


if __name__ == '__main__':
    a = [x.rstrip('/') for x in sys.argv[1:] if not x.startswith('--')]
    run = {'make': one_take if '--one-take' in sys.argv else make, 'again': again, 'soften': soften, 'own': own, 'words': exact, 'place': place, 'fit': fit, 'apart': apart, 'sounds': sounds, 'balance': balance}
    if not a or a[0] not in run: sys.exit(__doc__)
    try: run[a[0]](*a[1:])
    except Stop as e: sys.exit(str(e))
    except TypeError as e:
        if 'positional argument' in str(e): sys.exit(__doc__)
        raise
