"""The sounds of the site, made from the skill itself: one file with every effect and the notes the page's film asks for, and a
short piece of each bed. Run it after a change to shared/sound: python3 site/sound.py"""
import json, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.realpath(__file__)); sys.path.insert(0, os.path.join(HERE, '../shared/sound')); sys.dont_write_bytecode = True
import sfx, soundfile as sf
from beds import BEDS, Score, bed
SR, OUT = 44100, os.path.join(HERE, 'sound')
NOTES = [f'mar:{n}' for n in 'C4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6'.split()]

def mono(x):
    x = np.asarray(x, float); x = x if x.ndim == 1 else x.mean(axis=int(np.argmin(x.shape))); return x

def write(x, name, rate='72k'):
    p = os.path.join(OUT, name); f = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1] if x.ndim > 1 else 1), '-i', '-', '-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart', p], input=x.astype('<f4').tobytes()); assert not f.returncode
    print(f'{name}: {os.path.getsize(p) // 1024} KB, {len(x) / SR:.1f} s')

os.makedirs(OUT, exist_ok=True)
def phone(x):
    """How loud 50 ms of it can be above 300 Hz, in dB: about all that the speaker of a phone plays."""
    S, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR); y = np.fft.irfft(np.where(f > 300, S, 0), len(x)); w = min(len(y), int(.05 * SR)); return 10 * np.log10(np.convolve(y * y, np.ones(w) / w, 'valid').max() + 1e-12)

def small(x):
    """A thump is a tone of 60 Hz, which a phone cannot play. Its overtones are added, so that the ear hears the low tone in them."""
    S, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR); low = np.fft.irfft(np.where(f < 300, S, 0), len(x)); k = np.abs(low).max()
    if k < .1: return x
    h = np.tanh(low / k * 5) + .5 * np.abs(low / k); H = np.fft.rfft(h); H[(f < 260) | (f > 2600)] = 0; h = np.fft.irfft(H, len(x)); h /= np.abs(h).max() + 1e-9
    best = min((g for g in np.arange(0, .62, .02)), key=lambda g: abs(phone(x + g * h) + 19)); return x + best * h

# A click at the start of the file tells the page how much silence its decoder put in front.
parts, at, t, pads = [np.r_[np.zeros(4410), .9, -.9, np.zeros(4410 - 2)]], {}, 8820, {}
for name in list(sfx.EFFECTS) + NOTES:
    x = mono(sfx.EFFECTS[name](0.0)); x = x[:int(2.4 * SR)].copy(); n = min(len(x), int(.25 * SR)); x[-n:] *= np.linspace(1, 0, n) ** 2; x = small(x)
    pads[name] = round(float(np.clip(10 ** ((-17 - phone(x)) / 20), .8, min(14, .95 / np.abs(x).max()))), 2)                 # on the sound board every one is heard alone, so the quiet ones are turned up
    loud = np.flatnonzero(np.abs(x) > .002); x = x[:loud[-1] + 400] if len(loud) else x
    at[name] = [round(t / SR, 4), round(len(x) / SR, 3), sfx.LEAD.get(name, 0)]; pad = np.zeros(int(.06 * SR)); parts += [x, pad]; t += len(x) + len(pad)
all_ = np.concatenate(parts); write(all_ / max(1, np.abs(all_).max()) * .95, 'effects.m4a')
loops = {}
for b in sys.argv[1:] or list(BEDS):
    bar = 240 / BEDS[b]['bpm']; n = 4; L = bar * n * 2 + 3
    with tempfile.TemporaryDirectory() as d:
        m = Score(L, bpm=BEDS[b]['bpm']); bed(m, b, drop=bar * n, end=bar * n * 2, close=False); m.finish(d + '/a.wav', music=0); x = sf.read(d + '/a.wav')[0]
    a, k = int(bar * n * SR), int(bar * n * SR); y = x[a:a + k].copy(); tail = x[a + k:][:k]; y[:len(tail)] += tail                # what rings on after the last bar rings into the first: it goes round
    click = np.zeros((8820, 2)); click[4410:4412] = [[.9, .9], [-.9, -.9]]; write(np.r_[click, y / np.abs(y).max() * .7, y[:2000] / np.abs(y).max() * .7], b + '.m4a', '80k'); loops[b] = [.2, round(k / SR, 5), BEDS[b]['bpm']]
json.dump(dict(at=at, pads={k: pads[k] for k in sfx.ABOUT}, about=sfx.ABOUT, beds=loops), open(os.path.join(OUT, 'sounds.json'), 'w'), separators=(',', ':'))
