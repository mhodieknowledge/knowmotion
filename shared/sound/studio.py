#!/usr/bin/env python3
"""The sound studio. Needs Python 3.9 with numpy, scipy and soundfile, and ffmpeg.
  studio.py list                                       every effect, what it is for and how long it is; the beds
  studio.py wav <folder> [names] [--as wav|mp3|m4a|ogg]   effects as files: land pop mar:E5 ...; no names: all
  studio.py board <page.html>                          a page to hear every effect and bed: one click each, works offline
  studio.py find <silent.mp4> [cues.json]              where things start, land and change in a silent video: a first cue list
  studio.py mix <cues.json> <out.wav> [--video silent.mp4] [--stems]   effects, bed and voice together at -14 LUFS
  studio.py check <out.wav>                            how the mix sits, and what to change
  studio.py doctor                                     is everything here that is needed?"""
import base64, json, os, shutil, signal, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
args, opt = [], {}
it = iter(sys.argv[1:])
for a in it:
    if a in ('--as', '--video', '--bed', '--title'): opt[a[2:]] = next(it, None)
    elif a.startswith('--'): opt[a[2:]] = True
    else: args.append(a)
cmd = args.pop(0) if args else None
CODEC = dict(wav=['-c:a', 'pcm_s16le'], mp3=['-c:a', 'libmp3lame', '-q:a', '3'], m4a=['-c:a', 'aac', '-b:a', '160k'], ogg=['-c:a', 'libvorbis', '-q:a', '5'])


def die(m): sys.exit(m)
def need(i, what, there=False):
    if len(args) <= i: die(f'Name the {what}. Run without arguments for help.')
    if there and not os.path.exists(args[i]): die(f'There is no {what} at {args[i]}')
    return args[i]


def doctor():
    ok = True
    print('Python ', sys.version.split()[0], 'ok' if sys.version_info >= (3, 9) else '- needs 3.9 or newer')
    for k in ('numpy', 'scipy', 'soundfile'):
        try: print(f'{k:10}', __import__(k).__version__, 'ok')
        except ImportError: ok = False; print(f'{k:10} missing: pip install {k}')
    if shutil.which('ffmpeg'): print('ffmpeg     ok')
    else: ok = False; print('ffmpeg     missing: apt install ffmpeg, or brew install ffmpeg')
    if ok:
        import sound
        print('instruments', 'sound font ' + sound.FONT if not sound.PLAIN else 'plain ones made here. For fuller ones: apt install fluidsynth fluid-soundfont-gm, or set SOUNDFONT to a General MIDI .sf2 file with fluidsynth installed')
    return ok


def encode(x, kind, path=None):
    """Samples to a file, or to bytes."""
    import numpy as np, soundfile as sf
    from sound import SR
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', np.clip(x, -1, 1), SR)
        out = path or f'{d}/b.{kind}'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', *CODEC[kind], out], check=True)
        return None if path else open(out, 'rb').read()


def find(video, out=None):
    """Movement, measured on small grey pictures 30 times a second."""
    import numpy as np
    W, H, F = 96, 96, 30
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'fps={F},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], check=True, capture_output=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(float)
    if len(v) < 4: die('That video is too short to read.')
    d = np.abs(np.diff(v, axis=0)); move = d.mean((1, 2)); hit = (d > 24).mean((1, 2))
    smooth = np.convolve(move, [.25, .5, .25], 'same'); still = max(.12, np.percentile(smooth, 25) * 1.6); big = max(still * 2.5, np.percentile(smooth, 80) * .5)
    at = lambda i: round((i + 1) / F, 3)
    def pan(i):
        w = d[max(0, i - 1):i + 2].sum(0); return round(float(((w.sum(0) * np.linspace(-1, 1, W)).sum() / (w.sum() + 1e-9)) * .5), 2)
    cues, cut = [], [i for i in range(1, len(move) - 1) if hit[i] > .3 and move[i] > 3.5 * max(move[i - 1], move[i + 1], .5)]
    for i in cut: cues.append([at(i), 'impact' if hit[i] > .7 else 'bloom', .7, 0, 'the whole picture changes'])
    i, far = 0, lambda t: all(abs(t - c[0]) > .07 for c in cues)
    while i < len(smooth):
        if smooth[i] <= still: i += 1; continue
        a = i
        while i < len(smooth) and smooth[i] > still: i += 1
        top = a + int(np.argmax(smooth[a:i]))
        if smooth[top] < big: continue
        after = top + int(np.argmax(smooth[top:i] < smooth[top] * .35)) if (smooth[top:i] < smooth[top] * .35).any() else i - 1
        size = float(np.clip(smooth[top] / (smooth.max() + 1e-9), .25, 1))
        if (i - a) / F > .3 and far(at(a)): cues.append([at(a), 'whoosh' if size > .5 else 'slide', round(.3 + .3 * size, 2), pan(top), 'something starts to move'])
        if far(at(after)): cues.append([at(after), 'land' if size > .5 else 'knock', round(.4 + .5 * size, 2), pan(after), 'it comes to rest'])
    cues.sort()
    got = dict(length=round(len(v) / F, 2), heard=cues)
    txt = '{"length": %s,\n "heard": [\n  %s]}\n' % (got['length'], ',\n  '.join(json.dumps(c) for c in cues))
    if out: open(out, 'w').write(txt); print(f'{len(cues)} moments in {got["length"]} s, written to {out}. Look at the picture at each one and give it its own sound.')
    else: print(txt)


def mix(cues, out):
    import numpy as np
    from beds import Score, bed, BEDS, EFFECTS
    c = json.load(open(cues)); base = os.path.dirname(os.path.abspath(cues)); b = c.get('bed') or []
    b = [dict(name=x) if isinstance(x, str) else dict(x) for x in (b if isinstance(b, list) else [b])]  # a long film may have one for each chapter
    for x in b:
        if x['name'] not in BEDS: die(f'No bed "{x["name"]}". There are: {", ".join(BEDS)}')
    heard = [[float(t), n, float(r[0]) if r else .8, float(r[1]) if len(r) > 1 else 0.0] for t, n, *r in c.get('heard', [])]
    for t, n, *_ in heard:
        if ':' not in n and n not in EFFECTS: die(f'No effect "{n}" (at {t} s). `studio.py list` shows them.')
    m = Score(c['length'], c.get('bpm') or (BEDS[b[0]['name']]['bpm'] if b else 120))
    for i, x in enumerate(b):
        if len(b) > 1: m.beat = 60 / BEDS[x['name']]['bpm']; x.setdefault('close', i == len(b) - 1)
        bed(m, x['name'], **{k: x[k] for k in ('start', 'drop', 'end', 'gap', 'key', 'intro', 'close') if k in x})
    for r in c.get('rest', []): m.rest(*r)
    with tempfile.TemporaryDirectory() as d:
        say = {}
        for i, (t, f) in enumerate(c.get('say', [])):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(base, f), f'{d}/s{i}.wav'], check=True)
            import soundfile as sf
            say[f's{i}'] = dict(at=t, lead=0, length=sf.info(f'{d}/s{i}.wav').duration)
        m.finish(out, heard=heard, cues=say, voice=d, music=c.get('music', -2.0 if say else -3.0), effects=c.get('effects', -6.0 if say else -5.0), loud=c.get('loud', -14.0), stems=True)
    from balance import report
    report(out)
    if opt.get('video'):
        film = os.path.splitext(out)[0] + '.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', opt['video'], '-i', out, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', film], check=True); print(film)
    if not opt.get('stems'):
        for k in ('music', 'effects', 'voice'): os.remove(f'{out[:-4]}-{k}.wav')
    print(out)


def board(path):
    import numpy as np
    from concurrent.futures import ProcessPoolExecutor
    from sfx import ABOUT, LEAD
    from beds import BEDS
    with ProcessPoolExecutor() as ex:
        fx, beds_ = list(ex.map(_effect, ABOUT)), list(ex.map(_bed, BEDS))
    groups = {}
    for (k, (g, what)), (snd, wave, sec) in zip(ABOUT.items(), fx): groups.setdefault(g, []).append(dict(n=k, w=what, s=snd, p=wave, t=sec, lead=LEAD.get(k, 0)))
    data = dict(groups=groups, beds=[dict(n=k, w=v['feel'], bpm=v['bpm'], s=s, p=p, t=t) for (k, v), (s, p, t) in zip(BEDS.items(), beds_)])
    open(path, 'w').write(open(os.path.join(HERE, 'board.html')).read().replace('/*DATA*/', 'const DATA=' + json.dumps(data, separators=(',', ':')))); print(path, f'{os.path.getsize(path) / 1e6:.1f} MB')


def _peaks(x, n=56):
    import numpy as np
    y = np.abs(x).max(1); k = max(1, len(y) // n); p = np.array([y[i * k:(i + 1) * k].max() for i in range(min(n, len(y) // k))])
    return [round(float(v), 2) for v in p / (p.max() + 1e-9)]


def _effect(name):
    from sfx import EFFECTS, wide
    x = EFFECTS[name](0.0); x = wide(x) if x.ndim == 1 else x
    return 'data:audio/mpeg;base64,' + base64.b64encode(encode(x, 'mp3')).decode(), _peaks(x, 28), round(len(x) / 44100, 2)


def _bed(name):
    import soundfile as sf
    from beds import Score, bed, BEDS
    B = 240 / BEDS[name]['bpm']; n = 2 if B > 2.6 else 3; L = B * n * 2 + 4.2
    with tempfile.TemporaryDirectory() as d:
        m = Score(L, bpm=BEDS[name]['bpm']); bed(m, name, drop=B * n, end=B * n * 2); m.finish(d + '/a.wav', music=0)
        x = sf.read(d + '/a.wav')[0]
    return 'data:audio/mpeg;base64,' + base64.b64encode(encode(x, 'mp3')).decode(), _peaks(x, 120), round(L, 1)


if __name__ == '__main__':
    if hasattr(signal, 'SIGPIPE'): signal.signal(signal.SIGPIPE, signal.SIG_DFL)
    if cmd == 'doctor': sys.exit(0 if doctor() else 1)
    elif cmd == 'find': find(need(0, 'video', True), args[1] if len(args) > 1 else None)
    elif cmd == 'mix': mix(need(0, 'cue list', True), need(1, 'WAV to write'))
    elif cmd == 'check':
        from balance import report
        sys.exit(1 if report(need(0, 'mix', True)) else 0)
    elif cmd == 'board': board(need(0, 'page to write'))
    elif cmd == 'list':
        from sfx import ABOUT, EFFECTS, LEAD, SR
        from beds import BEDS
        was = None
        for k, (g, what) in ABOUT.items():
            if g != was: print(f'\n{g}'); was = g
            print(f'  {k:9}{len(EFFECTS[k](0.0)) / SR:5.2f} s  {what}' + (f'  (place it {LEAD[k]} s early)' if k in LEAD else ''))
        print('\nNotes, in tune with the music\n  mar: kal: piz: vib: pno: glo: cel: harp: and a note name, as in mar:E5\n\nBeds')
        for k, v in BEDS.items(): print(f'  {k:11}{v["bpm"]:6} bpm  {v["feel"]}')
    elif cmd == 'wav':
        from sfx import ABOUT, EFFECTS, wide
        d, kind = need(0, 'folder'), opt.get('as') or 'wav'; os.makedirs(d, exist_ok=True)
        if kind not in CODEC: die(f'Kinds: {", ".join(CODEC)}')
        for k in args[1:] or ABOUT:
            if ':' not in k and k not in EFFECTS: die(f'No effect "{k}".')
            x = EFFECTS[k](0.0); encode(wide(x) if x.ndim == 1 else x, kind, os.path.join(d, k.replace(':', '-') + '.' + kind))
        n = len(args[1:] or ABOUT); print(f'{n} file{"s" * (n != 1)} in {d}')
    else: print(__doc__); sys.exit(1 if cmd else 0)
