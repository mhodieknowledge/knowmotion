#!/usr/bin/env python3
"""Measures a film worth learning from: study.py <video> [out/ [seconds between pictures]]     study.py doctor

Prints length, tempo, loudness, balance, attacks a second, what kind of sound each attack is, how close sounds sit to
movement and to the sixteenths, and the gaps. With a folder, it also writes contact sheets to look at.
Needs ffmpeg, and Python with numpy and scipy.
"""
import os, re, subprocess, sys
from collections import Counter
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import find_peaks

if len(sys.argv) < 2: sys.exit(__doc__.strip())
if sys.argv[1] == 'doctor':
    import shutil
    sys.exit(print('  yes  numpy and scipy\n  ' + ('yes  ffmpeg' if shutil.which('ffmpeg') else 'NO   ffmpeg: brew install ffmpeg, apt install ffmpeg or winget install ffmpeg')) or int(not shutil.which('ffmpeg')))
film = sys.argv[1]
if not os.path.exists(film): sys.exit(f'There is no {film}')
run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', *a], capture_output=True)
if len(sys.argv) > 2:
    os.makedirs(sys.argv[2], exist_ok=True)
    every = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
    run('-y', '-i', film, '-vf', f'fps={1 / every},scale=240:-2,tile=10x12:padding=4', os.path.join(sys.argv[2], 'sheet-%02d.jpg'))

W, H, FPS = 160, 90, 30
v = np.frombuffer(run('-v', 'error', '-i', film, '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-').stdout, np.uint8).reshape(-1, H, W).astype(float)
moved = np.r_[0, np.abs(np.diff(v, axis=0)).mean((1, 2))]
length = len(v) / FPS
SR, HOP = 22050, 256
y = np.frombuffer(run('-v', 'error', '-i', film, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-').stdout, '<f4').astype(float)
if len(y) < SR // 2: sys.exit(f'{length:.1f} s, no sound')


def frames(x, n, hop):
    """The power of every short piece of a sound, piece by piece and frequency by frequency."""
    x = np.pad(x, n // 2)
    return np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n), axis=1)) ** 2


def rising(x):
    """How much louder each moment is than the one before, over 64 bands that are spaced as the ear hears them."""
    f, mel = np.fft.rfftfreq(2048, 1 / SR), lambda h: 2595 * np.log10(1 + h / 700)
    at = np.linspace(mel(30), mel(10000), 66)
    bank = np.array([np.clip(np.minimum((mel(f) - a) / (b - a), (c - mel(f)) / (c - b)), 0, None) for a, b, c in zip(at, at[1:], at[2:])])
    power = frames(x, 2048, HOP) @ bank.T
    db = 10 * np.log10(np.maximum(power, 1e-10))
    return np.r_[0, np.maximum(0, np.diff(np.maximum(db, db.max() - 80), axis=0)).mean(1)]


def beat(up):
    """The tempo, and the beats: the chain of moments that are both loud and evenly spaced."""
    e = up - uniform_filter1d(up, 86)
    near = np.correlate(e, e, 'full')[len(e) - 1:]
    lag = np.arange(1, len(near))
    bpm = 60 * SR / HOP / lag
    with np.errstate(divide='ignore'): score = near[1:] / (len(e) - lag) * np.exp(-.5 * (np.log2(bpm / 120) / .6) ** 2) * (bpm > 55) * (bpm < 200)
    i = int(score.argmax()); l, m, r = score[i - 1], score[i], score[i + 1]; step = lag[i] + (.5 * (l - r) / (l - 2 * m + r) if l - 2 * m + r else 0)
    u, back = np.maximum(up, 0) / (up.std() or 1), np.arange(-round(2 * step), -round(step / 2))
    cost, total, last = -100 * np.log(-back / step) ** 2, u.copy(), np.full(len(u), -1)
    for t in range(-back[0], len(u)):
        k = total[t + back] + cost; j = k.argmax(); total[t] += k[j]; last[t] = t + back[j]
    t, chain = len(u) - int(step) + int(total[-int(step):].argmax()), []
    while t >= 0: chain.append(t); t = last[t]
    return 60 * SR / HOP / step, np.array(chain[::-1]) * HOP / SR


log = run('-i', film, '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr.decode(errors='replace')
log = log[log.rindex('Summary'):]
take = lambda k: re.search(k + r':\s+(-?[\d.]+)', log)[1]

rise = rising(y)
top = find_peaks(rise, height=uniform_filter1d(rise, 35) + .12 * rise.max(), distance=5)[0]
hits, (tempo, beats) = top * HOP / SR, beat(rise)
power, freq = frames(y, 4096, 1024).sum(0), np.fft.rfftfreq(4096, 1 / SR)
print(f"{os.path.basename(film)}: {length:.1f} s, {tempo:.0f} beats a minute, {take('I')} LUFS, range {take('LRA')}, peak {take('Peak')} dB")
print('  energy ', '  '.join(f'{a}-{b} Hz {100 * power[(freq >= a) & (freq < b)].sum() / power.sum():.0f} %' for a, b in ((0, 60), (60, 250), (250, 2000), (2000, 6000), (6000, 11025))))

kinds, ring = Counter(), []
for t in hits:
    s = y[int(t * SR):int((t + .35) * SR)]
    if len(s) < 4096 or not s.any(): continue
    S = np.abs(np.fft.rfft(s[:4096] * np.hanning(4096))) ** 2
    f = np.fft.rfftfreq(4096, 1 / SR)
    low, high, centre = S[f < 200].sum() / S.sum(), S[f > 2000].sum() / S.sum(), (S * f).sum() / S.sum()
    r = np.sqrt(np.convolve(s ** 2, np.ones(220) / 220, 'same'))
    top = r.argmax()
    gone = np.where(r[top:] < r[top] * .1)[0]
    lasts = gone[0] / SR if len(gone) else .35
    ring.append(lasts)
    kinds['swell' if top / SR > .12 else 'thump' if low > .8 else 'knock' if centre < 900 and lasts < .16 else 'click' if lasts < .08 else 'air' if high > .25 else 'tone'] += 1
print(f'  attacks {len(hits) / length:.1f} a second:', ', '.join(f'{n} {k}' for k, n in kinds.most_common()), f'(ring {1000 * np.median(ring or [0]):.0f} ms)')

peaks = find_peaks(moved, height=max(2.0, np.percentile(moved, 85)), distance=8)[0] / FPS
if len(hits) and len(peaks): print(f'  sound to movement {1000 * np.median([np.abs(hits - p).min() for p in peaks]):.0f} ms in the middle, {len(peaks)} large movements at', ' '.join(f'{p:.1f}' for p in peaks[:30]))
if len(beats) > 2:
    step = np.diff(beats).mean() / 4
    print(f'  sound to the sixteenths {1000 * np.median([abs((t - beats[0]) / step - round((t - beats[0]) / step)) * step for t in hits]):.0f} ms in the middle')
loud = np.sqrt(uniform_filter1d(y ** 2, 2048)[::512] + 1e-14); level = 20 * np.log10(loud / loud.max())
quiet = np.flatnonzero(np.diff(np.r_[0, level < -34, 0]))
print('  gaps', ' '.join(f'{a * 512 / SR:.2f}-{b * 512 / SR:.2f}' for a, b in zip(quiet[::2], quiet[1::2]) if (b - a) * 512 / SR > .15) or 'none', f'  still {100 * np.mean(moved < .35):.0f} % of the time')
