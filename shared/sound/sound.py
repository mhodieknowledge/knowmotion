"""The score, the effects and the mix of a film. Everything here is made from nothing (or from the free FluidR3 instruments),
so the music and effects belong to whoever runs it.

    from sound import *
    m = Score(60.0, bpm=120)                 # seconds, beats a minute
    m.play('kalimba', [(beat, 'E4', beats, 0.8), ...], gain=-8, room=.3)
    m.kick(range(8, 40)); m.bass([...]); m.pad([(0, 8, 'A2 E3 C4 G4'), ...])
    m.rest(16.2, 17.4)                       # the music falls silent between these seconds
    m.finish('film.wav', heard=json, cues=cues, voice='voice/')

Needs numpy, scipy, soundfile and ffmpeg. `play` sounds best with fluidsynth and a General MIDI sound font such as FluidR3_GM.sf2
(Debian and Ubuntu: apt install fluidsynth fluid-soundfont-gm; macOS: brew install fluid-synth, and set SOUNDFONT to the .sf2 file).
Without them it plays plainer instruments that are worked out here, so a film can always be finished.
"""
import functools, glob, json, os, shutil, struct, subprocess, tempfile
import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt

SR = 44100
_FONTS = ['/usr/share/sounds/sf2/FluidR3_GM.sf2', '/usr/share/soundfonts/FluidR3_GM.sf2', *sorted(glob.glob('/usr/share/sounds/sf2/*.sf2')), *sorted(glob.glob('/usr/share/soundfonts/*.sf2')),
          *sorted(glob.glob('/opt/homebrew/share/soundfonts/*.sf2')), *sorted(glob.glob('/usr/local/share/soundfonts/*.sf2')), *sorted(glob.glob(os.path.expanduser('~/Library/Audio/Sounds/Banks/*.sf2')))]
FONT = os.environ.get('SOUNDFONT') or next((f for f in _FONTS if os.path.exists(f)), '')
PLAIN = not (FONT and os.path.exists(FONT) and shutil.which('fluidsynth'))   # no sound font here: play the plain instruments
PROGRAMS = dict(piano=0, glockenspiel=9, brass=61, bassoon=70, epiano=4, celesta=8, musicbox=10, vibes=11, marimba=12, xylophone=13, kalimba=108, nylon=24, muted=28, bassfinger=33, bassfretless=35, cello=42, pizzicato=45, harp=46, strings=48, slowstrings=49, choir=52, warmpad=89, halo=94, woodblock=115)
db = lambda x: 10 ** (x / 20)
NOTE = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())} | dict(Db=1, Eb=3, Gb=6, Ab=8, Bb=10)


def midi(n):
    return n if isinstance(n, (int, float)) else NOTE[n[:-1]] + 12 * (int(n[-1]) + 1)


hz = lambda n: 440 * 2 ** ((midi(n) - 69) / 12)
T = lambda s: np.arange(int(s * SR)) / SR
rng = np.random.default_rng(7)


def flt(x, kind, f, order=2, both=False):
    s = butter(order, f, kind, fs=SR, output='sos')
    return (sosfiltfilt if both else sosfilt)(s, x, axis=0)


def noise(s):
    return rng.standard_normal(int(s * SR))


def env(n, a, d, curve=4.0):
    """Up in a, then falling away over d."""
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * np.maximum(0, t - a) / d)


def wide(x, pan=0.0, spread=0.0):
    """One channel to two. `spread` is a few thousandths of a second between the ears."""
    if x.ndim == 2:
        return x * np.array([min(1, 1 - pan), min(1, 1 + pan)])
    k = int(spread * SR)
    l, r = (np.pad(x, (0, k)), np.pad(x, (k, 0))) if k else (x, x)
    a = (pan + 1) * np.pi / 4
    return np.stack([l * np.cos(a), r * np.sin(a)], 1) * 2 ** 0.5


def sweep(x, f0, f1, q=0.6, parts=48, shape=1.0):
    """Noise through a band that moves from f0 to f1."""
    n, out, size = len(x), np.zeros(len(x)), len(x) // parts + 1
    w = np.hanning(size * 2)
    for i in range(-1, parts):
        a, b = i * size, (i + 2) * size
        f = f0 * (f1 / f0) ** (min(max((i + 1) / parts, 0), 1) ** shape)
        lo, hi = max(30, f * (1 - q * 0.6)), min(SR / 2.2, f * (1 + q))
        s, e = max(0, a), min(n, b)
        if e > s:
            pre = max(0, s - 800)
            out[s:e] += flt(x[pre:e], 'band', [lo, hi])[s - pre:] * w[s - a:e - a]
    return out


def tone(f, s, d, parts=((1, 1.0),), a=0.002, curve=5.0):
    t = T(s)
    return sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-curve * (0.6 + 0.4 * k) * t / d) for k, g in parts) * np.minimum(1, t / a)


TINE = ((1, 1.0), (2.0, 0.18), (3.01, 0.10), (6.27, 0.07))
norm = lambda x, p=1.0: x / (np.abs(x).max() + 1e-9) * p


# ---------------------------------------------------------------- effects: each a function of a small random number

def _key(v):
    n = flt(noise(0.05), 'band', [1500 + 900 * v, 5200]) * env(int(0.05 * SR), 0.0006, 0.012)
    return norm(n + 0.8 * tone(170 + 60 * v, 0.05, 0.035) + 0.35 * np.pad(n, (int(0.028 * SR), 0))[:len(n)], 0.5)


def _click(v):
    n = flt(noise(0.09), 'band', [1800, 7000]) * env(int(0.09 * SR), 0.0004, 0.008)
    up = np.pad(n * 0.6, (int(0.06 * SR), 0))[:len(n)]
    return norm(n + up + 0.7 * tone(240, 0.09, 0.05), 0.6)


def _pop(v, f=420):
    t = T(0.16)
    f = f * (1 + 0.16 * v) * (1 + 1.3 * np.exp(-t * 60))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.09, 5), 0.6)


def _whoosh(v, s=0.55, lo=260, hi=2600):
    n = int(s * SR)
    t = np.linspace(0, 1, n)
    e = np.sin(np.pi * t ** 0.75) ** 2.2
    body = np.stack([sweep(noise(s), lo, hi * (1 + 0.2 * v)), sweep(noise(s), lo, hi * (1 + 0.2 * v))], 1)
    return norm(body * e[:, None], 0.5)


def _whooshdown(v):
    return _whoosh(v)[::-1].copy()


def _riser(v, s=1.6):
    n, t = int(s * SR), T(s)
    e = (t / s) ** 2.6
    a = np.stack([sweep(noise(s), 300, 6000, shape=1.4), sweep(noise(s), 300, 6000, shape=1.4)], 1) * e[:, None]
    f = 110 * 2 ** (1.6 * (t / s) ** 1.5)
    return norm(norm(a) + wide(np.sin(2 * np.pi * np.cumsum(f) / SR) * e * 0.25), 0.55) * np.minimum(1, (s - t) / 0.02)[:, None]


def _thump(v, f=62, s=0.7):
    t = T(s)
    return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t * 38))) / SR) * env(len(t), 0.002, 0.34, 4) + 0.10 * flt(noise(s), 'low', 700) * env(len(t), 0.001, 0.03), 0.9)


def _impact(v):
    s = 2.4
    low = _thump(v, 44, s)
    air = flt(noise(s), 'low', 1800) * env(int(s * SR), 0.002, 0.5, 5)
    return room(norm(wide(low) + 0.22 * wide(norm(air), 0, 0.011)[:len(low)], 0.95), 0.25, 1.8)


def _buzz(v):
    """A phone shaking on a table, twice."""
    one = T(0.32)
    b = np.sign(np.sin(2 * np.pi * 152 * one)) * 0.5 + np.sin(2 * np.pi * 76 * one)
    b = flt(b, 'band', [60, 900]) * np.minimum(1, one / 0.02) * np.minimum(1, (0.32 - one) / 0.04) * (0.85 + 0.15 * np.sin(2 * np.pi * 23 * one))
    rattle = flt(noise(0.32), 'band', [900, 2600]) * (np.sin(2 * np.pi * 76 * one) > 0.6) * 0.12
    return norm(np.concatenate([b + rattle, np.zeros(int(0.12 * SR)), b + rattle]), 0.6)


def _ding(v, notes=('B5', 'E6')):
    out = np.zeros(int(1.4 * SR))
    for i, n in enumerate(notes):
        x, k = tone(hz(n), 1.2, 0.55, TINE), int(i * 0.095 * SR)
        out[k:k + len(x)] += x
    return room(wide(norm(out, 0.45)), 0.22, 1.2)


def _send(v):
    w = _whoosh(v, 0.5, 500, 5200)
    x = tone(hz('E5'), 0.5, 0.3, TINE) + np.pad(tone(hz('B5'), 0.42, 0.3, TINE), (int(0.08 * SR), 0))[:int(0.5 * SR)]
    return norm(w[:len(x)] + 0.5 * wide(norm(x, 0.5))[:len(w)], 0.6)


def _coin(v):
    parts = ((1, 1), (1.51, 0.7), (2.64, 0.5), (3.9, 0.35), (5.2, 0.2))
    a = tone(1830 * (1 + 0.03 * v), 1.1, 0.5, parts, 0.0008, 3.2)
    b = np.pad(tone(2310, 1.1, 0.6, parts, 0.0008, 3.2), (int(0.07 * SR), 0))[:len(a)]
    return room(wide(norm(a * 0.6 + b, 0.45)), 0.15, 0.8)


def _shimmer(v):
    out = np.zeros((int(2.2 * SR), 2))
    for i, n in enumerate(['E5', 'G#5', 'B5', 'E6', 'F#6', 'B6']):
        x, k = wide(tone(hz(n), 1.3, 0.8, TINE) * (0.9 - i * 0.09), -0.6 + i * 0.24), int(i * 0.052 * SR)
        out[k:k + len(x)] += x
    return room(norm(out, 0.4), 0.45, 2.2)


def _slide(v):
    return _whoosh(v, 0.28, 700, 1900) * 0.7


def _snap(v):
    """Something is cut off."""
    x = flt(noise(0.12), 'band', [900, 6500]) * env(int(0.12 * SR), 0.0003, 0.018)
    return norm(x + 0.9 * tone(120, 0.12, 0.05), 0.75)


def _print(v):
    """A till printing one line."""
    s = 0.34
    t = T(s)
    return norm(flt(noise(s), 'band', [1300, 5200]) * (0.35 + 0.65 * (np.sin(2 * np.pi * 34 * t) > 0)) * np.minimum(1, t / 0.01) * np.minimum(1, (s - t) / 0.03), 0.4)


def _stamp(v):
    return norm(_thump(v, 84, 0.35) + 0.5 * np.pad(_click(v), (0, int(0.35 * SR) - int(0.09 * SR))), 0.85)


def _tick(v):
    return norm(flt(noise(0.05), 'band', [2300, 5200]) * env(int(0.05 * SR), 0.0004, 0.007) + 0.5 * tone(1150 if v > 0 else 980, 0.05, 0.02), 0.45)


def _fall(v):
    """Small squares dropping away."""
    out = np.zeros((int(0.9 * SR), 2))
    for i in range(15):
        x, k = wide(_pop(v, 900 - i * 38) * (1 - i / 20), rng.uniform(-0.7, 0.7)), int((i * 0.04 + rng.uniform(0, 0.02)) * SR)
        out[k:k + len(x)] += x[:len(out) - k]
    return norm(out, 0.4)


EFFECTS = dict(key=_key, click=_click, pop=_pop, bub=lambda v: _pop(v, 260), whoosh=_whoosh, down=_whooshdown, long=lambda v: _whoosh(v, 1.1, 160, 1800), riser=_riser, thump=_thump, impact=_impact, buzz=_buzz, ding=_ding, dong=lambda v: _ding(v, ('E5', 'B4')), send=_send, coin=_coin, shimmer=_shimmer, slide=_slide, snap=_snap, print=_print, stamp=_stamp, tick=_tick, fall=_fall)


# ---------------------------------------------------------------- the room, the instruments and the mix

_ir = {}


def room(x, wet, s=1.6, damp=5200):
    if s not in _ir:
        t = T(s)
        r = np.random.default_rng(3).standard_normal((len(t), 2)) * np.exp(-6.2 * t / s)[:, None]
        r = flt(flt(r, 'low', damp), 'high', 180)
        r[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
        _ir[s] = r / np.sqrt((r ** 2).sum(0))
    y = np.stack([fftconvolve(x[:, c], _ir[s][:, c]) for c in (0, 1)], 1)
    y[:len(x)] = y[:len(x)] * wet + x * (1 - wet * 0.35)
    y[len(x):] *= wet
    return y


def _var(n):
    b = [n & 127]
    while n := n >> 7:
        b.insert(0, n & 127 | 128)
    return bytes(b)


def _one(program, f, d, v):
    """One note of a plain instrument: struck wood and metal, keys, plucked strings, and everything else as a soft held tone."""
    ring = lambda s, parts: sum(g * np.sin(2 * np.pi * f * k * T(s)) * np.exp(-T(s) / q) for k, g, q in parts if f * k < 16000)
    if program in (12, 13, 115): x = ring(1.0, ((1, 1, .22), (3.93, .3 * v, .05), (9.5, .08 * v, .02)))
    elif program == 108: x = ring(1.8, ((1, 1, .5), (2, .1, .3), (5.42, .22 * v, .06)))
    elif program in (8, 9, 10, 11, 14): x = ring(2.6, ((1, 1, .9), (4, .28 * v, .35), (10.1, .06 * v, .08)))
    elif program in (4, 5):
        t = T(d + .7)
        x = np.sin(2 * np.pi * f * t + (.9 * v * np.exp(-t / .5) + .12) * np.sin(2 * np.pi * f * t)) * np.exp(-t / 1.5) + .1 * v * np.sin(2 * np.pi * 14 * f * t) * np.exp(-t / .03) * (f < 1100)
    elif program < 8: x = ring(min(d + .9, 3.5), [(k * (1 + .0003 * k * k), k ** -1.35 * (1 if k < 3 else v), 1.5 / k ** .7) for k in range(1, 12)])
    elif program in (24, 25, 26, 27, 28, 45, 46, 104, 105):
        n, short = max(2, int(SR / f)), program in (28, 45)
        x = np.zeros(int((.55 if short else 1.8) * SR)); x[:n] = flt(np.random.default_rng(n).standard_normal(n), 'low', min(9000, 1500 + 4500 * v))
        k = .5 * (.965 if short else .996)                                     # a string: the first breath of noise, going round and losing its edge
        for a in range(n, len(x), n):
            z = min(len(x), a + n); x[a:z] = k * (x[a - n:z - n] + np.concatenate([x[a - n - 1:a - n] if a > n else [0.], x[a - n:z - n - 1]]))
    elif program in (33, 34, 35): x = ring(d + .2, ((1, 1, 1.2), (2, .45, .6), (3, .2, .3)))
    else:
        t = T(d + .5); x = sum(2 * ((f * 2 ** (c / 1200) * t + j / 3) % 1) - 1 for j, c in enumerate((-6, 0, 7))) / 3
        x = flt(x, 'low', min(6000, 500 + f * 3)) * np.minimum(1, t / .09)
    n, z = len(x), int(.06 * SR); out = int((d + (.35 if program not in (8, 9, 10, 11, 12, 13, 14, 108, 24, 45, 46) else 9)) * SR)
    if out < n: x = x[:out]; n = out
    return x * np.minimum(1, np.arange(n) / (.0015 * SR)) * np.minimum(1, (n - np.arange(n)) / z) * v ** 1.5


_TRIM = {0: -9, 9: -7, 4: -2, 8: -5, 10: -6.5, 11: -9, 13: -10, 108: -9, 24: 4, 28: 3, 33: -3.5, 35: -3.5, 45: 11, 46: 5, 49: 3, 89: -4, 115: -11}   # as loud as the sound font's own


def _plain(program, events):
    out = np.zeros(int((max((a + d for a, _, d, _ in events), default=0) + 3) * SR))
    for at, n, d, v in events:
        x, k = _one(program, hz(n), d, float(np.clip(v, 0, 1))), int(max(0, at) * SR)
        m = min(len(x), len(out) - k); out[k:k + m] += x[:m]
    return wide(out * .16 * db(_TRIM.get(program, 0)), 0, .0006)[:len(out)]


def font(program, events, drums=False):
    """[(seconds, midi, seconds, 0..1)] played by the sound font, or by the plain instruments where there is none."""
    if PLAIN: return _plain(program, events)
    msgs, ch = [], 9 if drums else 0
    for at, n, d, v in events:
        vel = int(np.clip(v * 127, 1, 127))
        msgs += [(at, 1, bytes([0x90 | ch, int(n), vel])), (at + d, 0, bytes([0x80 | ch, int(n), 0]))]
    trk, last = b'\x00\xff\x51\x03\x0f\x42\x40' + (b'' if drums else b'\x00' + bytes([0xC0, program])), 0
    for at, _, m in sorted(msgs, key=lambda q: (q[0], q[1])):
        tick = int(round(max(0, at) * 960))
        trk, last = trk + _var(tick - last) + m, tick
    trk += b'\x8f\x00\xff\x2f\x00'
    with tempfile.TemporaryDirectory() as d:
        open(d + '/a.mid', 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 960) + b'MTrk' + struct.pack('>I', len(trk)) + trk)
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.7', '-R', '0', '-C', '0', '-r', str(SR), '-F', d + '/a.wav', FONT, d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return sf.read(d + '/a.wav', always_2d=True)[0]


@functools.lru_cache(None)
def recording(path):
    """A recorded or generated sound, brought to the level of the made ones and starting where it is first heard."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    x = x[max(0, int(np.argmax(np.abs(x) > 0.06 * np.abs(x).max())) - 200):].copy()
    x[-2000:] *= np.linspace(1, 0, len(x[-2000:]))
    loudest = np.sqrt(np.convolve(x ** 2, np.ones(4410) / 4410, 'same').max())
    return x * min(0.16 / (loudest + 1e-9), 0.9 / np.abs(x).max())


# The same light treatment for every voice.
VOICE = 'highpass=f=75,equalizer=f=260:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1.1:g=2,acompressor=threshold=-22dB:ratio=2.6:attack=8:release=140'


class Score:
    def __init__(self, length, bpm):
        self.length, self.beat, self.n = length, 60 / bpm, int((length + 0.5) * SR)
        self.tracks, self.kicks, self.gaps, self.shape = [(np.zeros((self.n, 2)), 0.0)], [], [], None

    def add(self, x, at=0.0, gain=0.0, duck=0.0):
        """`duck` is how far the kick pushes this down, 0 to 1."""
        out = np.zeros((self.n, 2))
        k = int(at * SR)
        x = wide(x) if x.ndim == 1 else x
        m = min(len(x), self.n - k)
        out[k:k + m] = x[:m] * db(gain)
        self.tracks.append((out, duck))

    def play(self, name, notes, gain=-8.0, wet=0.2, size=1.6, pan=0.0, duck=0.0, low=None, high=None, human=0.006, swing=0.0):
        ev = []
        for b, n, d, v in notes:
            at = (b + (swing if abs(b * 2 % 2 - 1) < 0.01 else 0)) * self.beat + rng.normal(0, human)
            for k in (n.split() if isinstance(n, str) else [n]):
                ev.append((max(0, at), midi(k), d * self.beat, v * rng.uniform(0.93, 1.05)))
        x = font(PROGRAMS[name], ev)
        if low: x = flt(x, 'low', low)
        if high: x = flt(x, 'high', high)
        self.add(room(wide(x, pan), wet, size), 0, gain, duck)

    def hits(self, sound, beats, gain, pan=0.0, wet=0.0, vary=0.12, size=1.0):
        out = np.zeros((self.n + SR * 3, 2))
        for b in beats:
            b, v = b if isinstance(b, tuple) else (b, 1.0)
            x = wide(sound(rng.uniform(-1, 1)), pan) * v * rng.uniform(1 - vary, 1)
            k = int(b * self.beat * SR)
            if 0 <= k < self.n: out[k:k + len(x)] += x
        self.add(room(out, wet, size) if wet else out, 0, gain)

    def kick(self, beats, gain=-7.0, f=50):
        beats = list(beats)
        self.kicks += [(b[0] if isinstance(b, tuple) else b) * self.beat for b in beats]
        self.hits(lambda v: _thump(0, f, 0.42), beats, gain, vary=0.04)

    def clap(self, beats, gain=-17.0):
        def one(v):
            x = flt(noise(0.28), 'band', [900, 4200])
            e = sum(env(len(x), 0.0005, 0.012) * 0 + np.where(np.arange(len(x)) >= int(k * SR), np.exp(-(np.arange(len(x)) - int(k * SR)) / (SR * (0.006 if k < 0.02 else 0.055))), 0) for k in (0, 0.011, 0.022))
            return norm(x * e, 0.6)
        self.hits(one, beats, gain, wet=0.25)

    def shaker(self, beats, gain=-27.0, pan=0.25, f=(5200, 11000)):
        self.hits(lambda v: norm(flt(noise(0.09), 'band', list(f)) * env(int(0.09 * SR), 0.012, 0.03), 0.6), beats, gain, pan, vary=0.35)

    def rim(self, beats, gain=-20.0, pan=-0.2):
        self.hits(lambda v: norm(tone(820, 0.07, 0.03, ((1, 1), (2.1, 0.5))) + 0.3 * flt(noise(0.07), 'high', 2500) * env(int(0.07 * SR), 0.0004, 0.01), 0.6), beats, gain, pan, wet=0.2)

    def bass(self, notes, gain=-10.0, duck=0.75, bright=0.18):
        out = np.zeros(self.n + SR)
        for b, n, d, v in notes:
            s, f = d * self.beat, hz(n)
            t = T(s)
            x = np.tanh(1.4 * (np.sin(2 * np.pi * f * t) + bright * np.sin(4 * np.pi * f * t) + bright * 0.5 * np.sin(6 * np.pi * f * t)))
            x *= np.minimum(1, t / 0.008) * np.minimum(1, (s - t) / min(0.06, s / 3)) * (0.72 + 0.28 * np.exp(-t * 5)) * v
            k = int(b * self.beat * SR)
            m = min(len(x), len(out) - k)
            if m > 0: out[k:k + m] += x[:m]
        self.add(out, 0, gain, duck)

    def pad(self, chords, gain=-20.0, duck=0.5, low=900, open_to=None, wet=0.45, a=0.6, rel=0.9):
        """[(beat, beats, 'A2 E3 C4')]: soft, detuned, wide."""
        out = np.zeros((self.n + SR * 4, 2))
        for b, d, names in chords:
            s = d * self.beat + rel
            t = T(s)
            x = np.zeros((len(t), 2))
            for n in names.split():
                for j, det in enumerate((-7, -2.5, 3, 8)):
                    f, ph = hz(n) * 2 ** (det / 1200), rng.uniform(0, 1)
                    saw = 2 * ((f * t + ph) % 1) - 1
                    x += np.stack([saw * (0.9 if j % 2 else 0.35), saw * (0.35 if j % 2 else 0.9)], 1)
            x *= (np.minimum(1, t / a) ** 1.5 * np.minimum(1, (s - t) / rel) ** 1.5)[:, None]
            k = int(b * self.beat * SR)
            m = min(len(x), len(out) - k)
            if m > 0: out[k:k + m] += x[:m] / (len(names.split()) * 2)
        y = flt(out, 'low', low, 2)
        if open_to:  # the sound opens up between two moments: (from second, to second, brighter Hz)
            q = np.clip((np.arange(len(out)) / SR - open_to[0]) / (open_to[1] - open_to[0]), 0, 1)[:, None]
            y = y * (1 - q) + flt(out, 'low', open_to[2], 2) * q
        self.add(room(y, wet, 2.6), 0, gain, duck)

    def rest(self, a, b, fall=0.05, rise=0.02):
        self.gaps.append((a, b, fall, rise))

    def level(self, *points):
        """How loud the whole of the music is: (second, dB), ..."""
        self.shape = points

    def music(self):
        t = np.arange(self.n) / SR
        push = np.zeros(self.n)
        for k in self.kicks:
            i = int(k * SR)
            m = min(int(0.32 * SR), self.n - i)
            if m > 0: push[i:i + m] = np.maximum(push[i:i + m], np.exp(-np.arange(m) / (0.10 * SR)))
        out = sum(x * (1 - push * d)[:, None] for x, d in self.tracks)
        g = np.ones(self.n)
        if self.shape: g *= db(np.interp(t, *zip(*self.shape)))
        for a, b, f, r_ in self.gaps:
            g *= np.interp(t, [a, a + f, b, b + r_], [1, 0, 0, 1])
        return out * g[:, None]

    def finish(self, path, heard=(), cues=None, voice=None, real=None, loud=-14.0, music=-2.0, effects=-5.0, duck=7.5, stems=False, pitch=None):
        """Music, then effects, then the voice above both; the music steps back while somebody is speaking."""
        bed, fx, vo = self.music() * db(music), np.zeros((self.n, 2)), np.zeros((self.n, 2))
        for i, (at, name, gain, pan) in enumerate(heard):
            file = os.path.join(real or '', name + '.mp3')
            x = wide(recording(file) if real and os.path.exists(file) else EFFECTS[name](rng.uniform(-1, 1)), pan) * gain * rng.uniform(0.88, 1)
            k = int(at * SR)
            if k < 0: x, k = x[-k:], 0
            m = min(len(x), self.n - k)
            if m > 0: fx[k:k + m] += x[:m]
        talk = np.zeros(self.n)
        said = lambda file: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(voice, file), '-ac', '1', '-ar', str(SR), '-af', VOICE, '-f', 'f32le', '-'], check=True, capture_output=True).stdout, np.float32).astype(float)
        whole = said('take.mp3') if voice and os.path.exists(os.path.join(voice, 'take.mp3')) else None
        for id, c in (cues or {}).items():
            if whole is not None:  # one reading: one level, cut only in the silence around each line
                a, z = (int(q * SR) for q in c['cut'])
                x, fade = whole[a:z].copy(), int(0.04 * SR)
                first = max(1, int(min(0.04, c['lead'] / 2) * SR))
                x[:first] *= np.linspace(0, 1, first); x[-fade:] *= np.linspace(1, 0, fade)
                src, k = whole, int((c['at'] - c['lead']) * SR)
            else:
                src = x = said(id + ('.wav' if os.path.exists(os.path.join(voice, id + '.wav')) else '.mp3'))
                k = int((c['at'] - c.get('lead', 0)) * SR)
            on = np.abs(src) > 0.02 * np.abs(src).max()
            x = x / np.sqrt((src[on] ** 2).mean()) * db(-17 + c.get('gain', 0))
            if k < 0: x, k = x[-k:], 0
            m = min(len(x), self.n - k)
            vo[k:k + m] += wide(x[:m])
            talk[int(c['at'] * SR):int((c['at'] + c['length']) * SR)] = 1
        # The music stays down through a short pause; coming up between every two lines is heard as a break in the voice.
        ends = sorted((c['at'], c['at'] + c['length']) for c in (cues or {}).values())
        for (_, z), (a, _) in zip(ends, ends[1:]):
            if a - z < 1.6: talk[int(z * SR):int(a * SR)] = 0.85
        near = wide(vo[:, 0])
        vo = vo + (room(near, 1.0, 0.5)[:self.n] - near * 0.65) * 0.05
        # Heard to be talking, 80 ms early, leaving over a third of a second.
        a, soft = int(0.08 * SR), np.zeros(self.n)
        talk = np.concatenate([talk[a:], np.zeros(a)])
        step, y = SR // 200, 0.0
        for i in range(0, self.n, step):
            goal = talk[i:i + step].max()
            y += (goal - y) * (0.09 if goal > y else 0.014)
            soft[i:i + step] = y
        soft = flt(soft, 'low', 8, 1, True)
        bed *= db(-duck * soft)[:, None]
        fx *= db(effects - 2.0 * soft)[:, None]
        mix = bed + fx + vo
        end = np.interp(np.arange(self.n) / SR, [self.length - 0.35, self.length], [1, 0])[:, None]
        sf.write(path + '.raw.wav', (mix * end)[:int(self.length * SR)] * 0.5, SR, subtype='FLOAT')
        if stems:
            for name, x in (('music', bed), ('effects', fx), ('voice', vo)):
                sf.write(f'{path[:-4]}-{name}.wav', (x * end)[:int(self.length * SR)] * 0.5, SR)
        first = subprocess.run(['ffmpeg', '-hide_banner', '-i', path + '.raw.wav', '-af', f'loudnorm=I={loud}:TP=-1.5:LRA=14:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
        d = json.loads(first[first.rindex('{'):first.rindex('}') + 1])
        gain = loud - float(d['input_i'])
        for _ in range(4):                                                     # the limiter takes a little away: put it back, within reason
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path + '.raw.wav', '-af', f'volume={gain:.2f}dB,aresample=176400,alimiter=limit={db(-1.6):.4f}:attack=3:release=60:level=false,aresample=44100', '-c:a', 'pcm_s16le', path], check=True)
            log = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
            short = loud - float(log[log.rindex('I:') + 2:].split()[0])
            if short < 0.35: break
            gain += short * 1.25
        os.remove(path + '.raw.wav')
