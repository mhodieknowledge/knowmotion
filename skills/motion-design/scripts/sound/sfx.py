"""Sounds for things that move, made from nothing, so they belong to whoever runs them.

They join the ones in sound.py: `from sfx import *` gives everything of `sound` as well. Each is a function of a small random
number (-1..1), so that no two are quite the same, and starts at its first sample: put it on the frame where the thing happens.
Those in LEAD end on the hit: place them that much earlier. `studio.py` lists them, writes them as files and mixes them.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from sound import *
from sound import _click, _ding, _impact, _pop, _thump, _whoosh, _key

pi2 = 2 * np.pi
glide = lambda f0, f1, s, shape=1.0: np.sin(pi2 * np.cumsum(f0 * (f1 / f0) ** (np.linspace(0, 1, int(s * SR)) ** shape)) / SR)
fade = lambda n, a, z: np.minimum(1, np.arange(n) / SR / a) * np.minimum(1, (n - np.arange(n)) / SR / z)
soft = lambda x, f=6500: flt(x, 'low', f)


def lay(s, *parts):
    """Puts (seconds, sound, level) on one strip of s seconds."""
    out = np.zeros((int(s * SR), 2))
    for at, x, g in parts:
        x, k = wide(x) if x.ndim == 1 else x, int(at * SR)
        m = min(len(x), len(out) - k)
        if m > 0: out[k:k + m] += x[:m] * g
    return out


# ------------------------------------------------ weight: what lands, knocks, presses

def _land(v):
    """Something with weight comes down: a low drop in pitch and the slap of the floor."""
    return norm(_thump(v, 74 + 6 * v, 0.45) + 0.16 * np.pad(norm(flt(noise(0.09), 'band', [180, 1300]) * env(int(0.09 * SR), 0.0008, 0.018)), (0, int(0.45 * SR) - int(0.09 * SR))), 0.85)


def _knock(v):
    """A letter set down: wood on wood."""
    f = 560 * (1 + 0.14 * v)
    return norm(tone(f, 0.11, 0.035, ((1, 1), (2.72, 0.35), (5.2, 0.08))) + 0.12 * flt(noise(0.11), 'band', [900, 3800]) * env(int(0.11 * SR), 0.0004, 0.006), 0.5)


def _blink(v):
    return norm(lay(0.07, (0, tone(900, 0.05, 0.012), 1), (0.015, tone(1240, 0.045, 0.012), 1)), 0.3)


def _dropout(v):
    """Letters let go and tumble out of the frame."""
    return lay(0.75, (0, _whoosh(v, 0.5, 200, 1500)[::-1], 0.7), *[(0.03 * i + 0.01, _knock(-i / 4), 0.5 - 0.045 * i) for i in range(8)])


def _check(v):
    """A tick is drawn: two short strokes of a felt pen, the second longer, and a small wooden yes."""
    pen = lambda s, a, b: sweep(noise(s), a, b, 0.5, 16) * fade(int(s * SR), 0.006, 0.02)
    return norm(lay(0.42, (0, norm(pen(0.05, 900, 1400)), 0.4), (0.06, norm(pen(0.1, 1200, 2600)), 0.5), (0.13, tone(hz('C6'), 0.28, 0.12, ((1, 1), (3.9, 0.12))), 0.55), (0.13, tone(hz('G5'), 0.28, 0.1), 0.35)), 0.55)


def _strike(v):
    """A line through a word."""
    s = 0.2
    return norm(sweep(noise(s), 700, 2600, 0.5, 24) * fade(int(s * SR), 0.01, 0.05), 0.36)


# ------------------------------------------------ air and liquid: what travels, swells, closes

def _fallin(v):
    """Coming down from out of the frame: a whistle that sinks, hardly there."""
    s = 0.5
    return norm(glide(950, 210, s, 1.4) * np.linspace(0.2, 1, int(s * SR)) * fade(int(s * SR), 0.03, 0.01) + 0.3 * norm(flt(noise(s), 'low', 700)) * np.linspace(0, 1, int(s * SR)) ** 2, 0.3)


def _floop(v):
    """Something round is blown up in one breath."""
    s = 0.2
    return norm(glide(150, 470 + 40 * v, s, 0.7) * fade(int(s * SR), 0.01, 0.07) + 0.12 * soft(noise(s), 900) * fade(int(s * SR), 0.05, 0.1), 0.5)


def _gulp(v):
    """And let down again."""
    s = 0.17
    return norm(glide(430, 120, s, 0.8) * fade(int(s * SR), 0.004, 0.06), 0.5)


def _split(v):
    """One drop becomes several."""
    return lay(0.3, (0, _pop(v, 260), 0.8), (0.05, _pop(v, 370), 0.6), (0.1, _pop(v, 520), 0.5))


def _suck(v, s=0.34):
    """Ends on the hit. The air goes in before something opens."""
    n = int(s * SR)
    e = np.linspace(0, 1, n) ** 2.6 * np.minimum(1, (n - np.arange(n)) / (0.008 * SR))
    return norm(np.stack([sweep(noise(s), 180, 1700, 0.7, 24), sweep(noise(s), 180, 1700, 0.7, 24)], 1) * e[:, None] + wide(glide(90, 230, s) * e * 0.5), 0.45)


def _bloom(v):
    """A colour becomes the ground: a deep soft push, and air spreading outwards."""
    s = 0.95
    n = int(s * SR)
    air = np.stack([sweep(noise(s), 1500, 170, 0.8), sweep(noise(s), 1500, 170, 0.8)], 1) * (np.exp(-np.arange(n) / SR * 5.5) * np.minimum(1, np.arange(n) / SR / 0.02))[:, None]
    return norm(0.55 * norm(air) + wide(np.pad(_thump(v, 56, 0.7), (0, n - int(0.7 * SR)))), 0.85)


def _zip(v):
    s = 0.26
    return norm(np.stack([sweep(noise(s), 380, 3600, 0.5, 30), sweep(noise(s), 380, 3600, 0.5, 30)], 1) * (np.sin(np.pi * np.linspace(0, 1, int(s * SR)) ** 1.6) ** 1.6)[:, None], 0.4)


def _shrink(v):
    """The frame draws in: the opposite of bloom, and it shuts with a tap."""
    s = 0.55
    n = int(s * SR)
    x = np.stack([sweep(noise(s), 2400, 240, 0.7), sweep(noise(s), 2400, 240, 0.7)], 1) * (np.linspace(0.15, 1, n) ** 1.6 * np.minimum(1, (n - np.arange(n)) / (0.03 * SR)))[:, None]
    return lay(0.8, (0, norm(x), 0.32), (0.53, _land(0.6), 0.45))


def _shove(v):
    """Pushed in from the side: a scrape that stops dead."""
    s = 0.2
    return lay(0.6, (0, norm(sweep(noise(s), 260, 900, 0.8, 20) * np.linspace(0.2, 1, int(s * SR)) * fade(int(s * SR), 0.01, 0.012)), 0.4), (0.13, _land(-0.4), 0.9))


# ------------------------------------------------ material: rubber, paper, wire, glass

def _stretch(v):
    """Rubber pulled, held for a moment, let go."""
    s = 0.5
    t = np.linspace(0, 1, int(s * SR))
    f = 150 * 2 ** (1.35 * np.sin(np.pi * t ** 0.9)) * (1 + 0.012 * np.sin(pi2 * 23 * t * s))
    x = np.tanh(1.8 * np.sin(pi2 * np.cumsum(f) / SR)) * fade(len(t), 0.03, 0.09)
    return norm(flt(flt(x, 'low', 1400), 'high', 120), 0.42)


def _creak(v):
    """A crouch before a jump."""
    s = 0.22
    t = T(s)
    ph = np.cumsum(38 + 60 * (t / s)) / SR
    x = np.diff(np.floor(ph), prepend=0) * 1.0
    return norm(flt(np.convolve(x, np.exp(-np.arange(500) / 70) * np.sin(pi2 * 620 * np.arange(500) / SR))[:len(t)], 'band', [250, 2200]) * fade(len(t), 0.02, 0.04), 0.3)


def _wind(v, up=True, s=0.52):
    """A line winds itself up: a small ratchet that hurries, with a tone climbing under it."""
    n = int(s * SR)
    parts, at, i = [(0, glide(220, 660, s) * fade(n, 0.03, 0.08) * 0.35, 1)], 0.0, 0
    while at < s - 0.04:
        parts.append((at, _tock(i % 3 / 3), 0.32 + 0.3 * at / s))
        at += 0.062 - 0.075 * at
        i += 1
    x = norm(lay(s, *parts), 0.5)
    return x if up else x[::-1] * fade(n, 0.004, 0.02)[:, None]


def _tock(v):
    return tone(760 * (1 + 0.1 * v), 0.045, 0.014, ((1, 1), (2.4, 0.3)))


def _tear(v):
    """Paper torn across: hundreds of small snaps that hurry, then hang."""
    s = 0.3
    n, out = int(s * SR), np.zeros(int(s * SR))
    for _ in range(170):
        k = int(rng.beta(1.7, 1.3) * (n - 400))
        out[k:k + 260] += rng.uniform(0.3, 1) * rng.standard_normal(260) * np.exp(-np.arange(260) / 45)
    return norm(flt(out, 'band', [700, 5600]) * fade(n, 0.02, 0.03), 0.55)


def _paper(v):
    """A sheet or a card turned over."""
    s = 0.3
    t = np.linspace(0, 1, int(s * SR))
    flap = np.sin(np.pi * t ** 0.8) ** 2 * (0.7 + 0.3 * np.sin(pi2 * 19 * t))
    return norm(np.stack([sweep(noise(s), 500, 2600, 0.8, 24), sweep(noise(s), 520, 2300, 0.8, 24)], 1) * flap[:, None] + lay(s, (0.18, tone(150, 0.1, 0.04), 0.2)), 0.38)


def _bell(v):
    """A small desk bell."""
    return room(wide(norm(tone(hz('A5'), 1.3, 0.9, ((1, 1), (2.0, 0.35), (2.41, 0.4), (3.01, 0.2), (4.2, 0.12)), 0.0008, 3.4), 0.42)), 0.2, 1.1)


def _toggle(v):
    """A switch goes over: in, and a rounder click out."""
    return norm(lay(0.2, (0, _tock(0.6), 0.5), (0.055, _tock(-0.9), 0.9), (0.055, tone(190, 0.12, 0.05), 0.6)), 0.55)


def _wheel(v):
    """One notch of a wheel. Place them closer and closer together, or wider and wider apart."""
    return norm(_tock(-0.6 + 0.25 * v) + 0.15 * flt(noise(0.045), 'band', [1500, 4200]) * env(int(0.045 * SR), 0.0004, 0.006), 0.4)


def _alert(v):
    """A phone tells of a message: two round notes, near a wooden box, not a ringtone of any maker."""
    return room(lay(0.7, (0, tone(hz('G5'), 0.5, 0.26, ((1, 1), (3.0, 0.14))), 0.5), (0.11, tone(hz('C6'), 0.55, 0.32, ((1, 1), (3.0, 0.14))), 0.5)), 0.16, 0.7)


def _wrong(v):
    """No: two dull notes falling. For a doubt or a mistake."""
    n = lambda f: flt(np.tanh(2 * tone(f, 0.24, 0.16, ((1, 1), (2, 0.4), (3, 0.3)), 0.004)), 'low', 900)
    return norm(lay(0.5, (0, n(hz('E3')), 0.6), (0.14, n(hz('C#3')), 0.7)), 0.5)


def _roll(v):
    """Something slides across a table and stops."""
    s = 0.6
    t = np.linspace(0, 1, int(s * SR))
    return norm(flt(noise(s), 'band', [140, 900]) * (0.75 + 0.25 * np.sin(pi2 * np.cumsum(34 * (1 - 0.7 * t)) / SR)) * fade(len(t), 0.05, 0.25), 0.34)


def _space(v):
    """The long key of a keyboard: lower and softer than the others."""
    return norm(flt(noise(0.07), 'band', [700 + 200 * v, 3000]) * env(int(0.07 * SR), 0.0008, 0.02) + 0.9 * tone(120 + 20 * v, 0.07, 0.045), 0.5)


def _scroll(v):
    """Two fingers push a page up, and it runs out."""
    s = 0.5
    t = np.linspace(0, 1, int(s * SR))
    return norm(flt(noise(s), 'band', [320, 1500]) * np.sin(np.pi * t ** 0.45) ** 2, 0.3)


@functools.lru_cache(None)
def _note(name):
    """'mar:E5', 'kal:C6', 'piz:G4', 'vib:C5', 'pno:C4': one note of an instrument, for things that move in tune with the music."""
    who, n = name.split(':')
    x = font(PROGRAMS[dict(mar='marimba', kal='kalimba', piz='pizzicato', vib='vibes', pno='piano', glo='glockenspiel', cel='celesta', harp='harp')[who]], [(0.02, midi(n), 0.6, 0.72)])[int(0.018 * SR):int(1.4 * SR)]
    return room(norm(x, 0.5) * np.interp(np.arange(len(x)), [len(x) - 6000, len(x)], [1, 0])[:, None], 0.12, 0.9)


EFFECTS.update(land=_land, knock=_knock, blink=_blink, dropout=_dropout, check=_check, strike=_strike, fallin=_fallin, floop=_floop, gulp=_gulp, split=_split, suck=_suck, bloom=_bloom, zip=_zip, shrink=_shrink, shove=_shove, stretch=_stretch, creak=_creak, wind=_wind, unwind=lambda v: _wind(v, False, 0.3), tear=_tear, paper=_paper, bell=_bell, toggle=_toggle, wheel=_wheel, alert=_alert, wrong=_wrong, roll=_roll, space=_space, scroll=_scroll)
LEAD = dict(suck=0.34, riser=1.6)


class _Named(dict):
    def __missing__(self, k):
        if ':' not in k: raise KeyError(k)
        return lambda v: _note(k)


import sound
sound.EFFECTS = EFFECTS = _Named(EFFECTS)

# What each is for: group, and the movement it belongs to.
ABOUT = {}
for group, rows in {
    'Weight': dict(land='something heavy comes down', thump='the largest thing of a scene', impact='the one big moment, with a tail', knock='a letter or a small thing is set down', shove='pushed in from the side, stops dead', stamp='approval, a seal', snap='something is cut off', roll='slides over a table and stops', dropout='letters let go and tumble out', fall='small squares drop away'),
    'Air': dict(whoosh='fast travel', down='the same, leaving', long='a slow wipe', zip='close-up to whole', slide='a card or sheet slides', riser='ends on the hit: 1.6 s of climb', suck='ends on the hit: air goes in', bloom='a colour becomes the ground', shrink='the frame draws in and shuts', fallin='comes down from out of the frame'),
    'Round': dict(pop='a bubble or chip appears', bub='a larger, lower bubble', floop='blown up in one breath', gulp='let down, or swallowed', split='one drop becomes several', stretch='rubber pulled and let go', creak='a crouch before a jump', wind='a line winds itself up', unwind='and runs back'),
    'Material': dict(paper='a sheet or card turned over', tear='a ticket or page torn', strike='a line through a word', print='a till prints a line', bell='a small desk bell'),
    'Interface': dict(key='one letter typed', space='the space bar', scroll='a page pushed up with two fingers', click='a press', toggle='a switch goes over', check='a tick is drawn', tick='a counter steps', wheel='one notch of a wheel', blink='a typing dot, a cursor'),
    'News': dict(alert='a message arrives', ding='good news, a short bell', dong='the same, falling', buzz='a phone shakes on a table', send='a message leaves', coin='money', wrong='no, or a doubt', shimmer='light, under a name'),
}.items():
    for k, what in rows.items(): ABOUT[k] = (group, what)
