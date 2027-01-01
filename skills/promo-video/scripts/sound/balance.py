"""How a mix sits: loudness, the balance of low and high, attacks a second, and what to change. Used by `studio.py check`."""
import os, re, subprocess
import numpy as np, soundfile as sf


def loud(f):
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+|-inf)', log)[-1])


def attacks(y, sr):
    """Starts of sounds a second: peaks in the growth of the spectrum."""
    n, hop = 1024, 512
    S = np.log1p(40 * np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(y, n // 2), n)[::hop] * np.hanning(n), axis=1)))
    g = np.maximum(0, np.diff(S, axis=0)).mean(1); w = 12
    near = np.array([g[max(0, i - w):i + w].mean() for i in range(len(g))])
    return sum(1 for i in range(1, len(g) - 1) if g[i] > g[i - 1] and g[i] >= g[i + 1] and g[i] > near[i] * 1.35 + .01) / (len(y) / sr)


def report(path):
    """path: a WAV, or a folder with film.wav in it. Stems beside it (film-music.wav, film-effects.wav, film-voice.wav) are compared."""
    f = os.path.join(path, 'film.wav') if os.path.isdir(path) else path
    whole, peak = loud(f)
    print(f'mix    {whole} LUFS, peak {peak} dB')
    stem = {k: loud(f'{f[:-4]}-{k}.wav')[0] for k in ('music', 'effects', 'voice') if os.path.exists(f'{f[:-4]}-{k}.wav')}
    if stem: print('stems ', '  '.join(f'{k} {v}' for k, v in stem.items() if v > -69))
    x, sr = sf.read(f, always_2d=True)
    y = x.mean(1)
    E, fr = np.abs(np.fft.rfft(y)) ** 2, np.fft.rfftfreq(len(y), 1 / sr)
    band = {(a, b): 100 * E[(fr >= a) & (fr < b)].sum() / (E.sum() + 1e-12) for a, b in ((0, 60), (60, 250), (250, 2000), (2000, 6000), (6000, 20000))}
    print('energy', '  '.join(f'{a}-{b} Hz {v:.0f} %' for (a, b), v in band.items()))
    print(f'starts {attacks(y, sr):.1f} a second')
    print('level of each half second', ' '.join(f'{20 * np.log10(np.sqrt((y[int(i * sr):int((i + .5) * sr)] ** 2).mean()) + 1e-9):.0f}' for i in np.arange(0, len(y) / sr - .5, .5)))
    bad, talk = [], stem.get('voice', -70) > -69
    if abs(whole + 14) > 1: bad.append('not at -14 LUFS, the level that phones and platforms expect')
    if peak > -1: bad.append('peaks above -1 dB')
    if band[(0, 60)] > 45: bad.append('too much under 60 Hz: a phone will play none of it. Turn the bass and kick down, not the rest up')
    if band[(6000, 20000)] > 12: bad.append('sharp: a lot of energy above 6 kHz')
    if talk and max(stem.get('music', -70), stem.get('effects', -70)) > stem['voice'] - 6: bad.append('music or effects are less than 6 LU under the voice')
    if not talk and min(stem.get('music', -70), stem.get('effects', -70)) > -69 and abs(stem['music'] - stem['effects']) > 6: bad.append('music and effects are more than 6 LU apart')
    print('\n'.join('  ! ' + b for b in bad) or '  sits well')
    return bad
