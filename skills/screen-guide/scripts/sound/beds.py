"""Ready music to lay under a film: six thin beds that leave room for the sounds of what moves.

    from beds import *
    m = Score(24, bpm=BEDS['marimba']['bpm'])
    bed(m, 'marimba', start=0, drop=12.0, end=20.0)      # in seconds

`start` is where the music begins, `drop` the biggest moment (there is a short gap before it and the full band after it), `end` the
second on which the last chord falls, usually with the name; it rings out from there. Bars are counted from `start`, and again from
`drop`, so that both land on a first beat. `key` moves everything up or down by half tones.
"""
import re
from sfx import *

_hand = lambda v: norm(flt(noise(.14), 'band', [1000, 3300]) * env(int(.14 * SR), .0007, .024) + .4 * tone(1400, .14, .02), .6)
_rim = lambda v: norm(tone(410 * (1 + .03 * v), .09, .03, ((1, 1), (2.3, .4))) + .25 * flt(noise(.09), 'band', [1500, 4000]) * env(int(.09 * SR), .0004, .01), .6)
_rattle = lambda v: norm(flt(noise(.1), 'band', [3800, 8800]) * env(int(.1 * SR), .014, .03), .6)
_brush = lambda v: norm(flt(noise(.08), 'band', [4500, 10000]) * env(int(.08 * SR), .003, .02), .5)
_wood = lambda v: norm(tone(760, .09, .02) + .4 * tone(1500, .09, .012), .55)


class _Band:
    """Gathers the notes and plays each instrument once, which is far quicker. Notes at or after `until` are left out."""
    def __init__(self, score, key=0):
        self.m, self.key, self.until, self.got = score, key, 1e9, {}

    def _put(self, kind, who, rows, opt):
        rows = [r if isinstance(r, tuple) else (r,) for r in rows]
        self.got.setdefault((kind, who, tuple(sorted(opt.items()))), []).extend(r for r in rows if r[0] < self.until - 1e-6)

    def up(self, names):
        return ' '.join(_name(midi(n) + self.key) for n in names.split())

    def play(self, who, notes, **opt): self._put('play', who, [(b, self.up(n), d, v) for b, n, d, v in notes], opt)
    def bass(self, notes, **opt): self._put('bass', None, [(b, midi(n) + self.key, d, v) for b, n, d, v in notes], opt)
    def hits(self, f, beats, **opt): self._put('hits', f, beats, opt)
    def kick(self, beats, **opt): self._put('kick', None, beats, opt)
    def pad(self, chords, **opt): self._put('pad', None, chords, opt)

    def flush(self):
        for (kind, who, opt), rows in self.got.items():
            if not rows: continue
            opt = dict(opt)
            if kind == 'play': self.m.play(who, rows, **opt)
            elif kind == 'bass': self.m.bass(rows, **{**opt, 'gain': opt['gain'] - 3, 'bright': .3})   # some overtones, so that a phone plays it too
            elif kind == 'hits': self.m.hits(who, [(r[0], r[1] if len(r) > 1 else 1.0) for r in rows], **opt)
            elif kind == 'kick': self.m.kick([(r[0], r[1] if len(r) > 1 else 1.0) for r in rows], **{**opt, 'gain': opt['gain'] - 2.5})
            else:
                for b, d, names in rows: self.m.pad([(b, d, self.up(names))], **opt)


_name = lambda k: 'C C# D D# E F F# G G# A A# B'.split()[k % 12] + str(k // 12 - 1)
_run = lambda s, names, v, step=.5, d=.45: [(s + i * step, n, d, v * (1.15 if i % 4 == 0 else .88)) for i, n in enumerate(names.split()) if n != '-']


# Each bed has three parts: open(band, beat, bar) for its first bars, groove(band, beat, bar, full) and close(band, beat).

def _marimba():
    CH = [('C2', 'C3', 'G2', 'C4 E4 G4 B4', 'C4 G4 E4 C5 G4 E4 G4 C5', 'E4 G4'), ('F1', 'F2', 'C2', 'F3 A3 C4 E4 G4', 'F4 A4 C5 A4 F4 C5 A4 E5', 'F4 A4'), ('A1', 'A2', 'E2', 'G3 C4 E4 G4', 'E4 A4 C5 A4 E4 C5 A4 E5', 'E4 A4'), ('G1', 'G2', 'D2', 'G3 B3 D4 F4 A4', 'G4 B4 D5 B4 G4 D5 B4 D5', 'G4 B4')]
    def open(p, s, i):
        r, hi, f5, c, arp, st = CH[i % 4]
        p.play('marimba', _run(s, arp if i else 'C4 - - C5 - - G4 -', .36), gain=-15, wet=.18, pan=-.2)
        p.bass([(s, r, 1.2, .6), (s + 2, f5, .9, .5)], gain=-11)
    def groove(p, s, i, full):
        r, hi, f5, c, arp, st = CH[i % 4]
        p.kick([s, s + 1, s + 2, s + 3], gain=-9); p.hits(_hand, [s + 1, s + 3], gain=-15, pan=.12, wet=.16)
        p.hits(_rattle, [(s + j * .25, [.55, .4, 1, .4][j % 4]) for j in range(16)], gain=-27, pan=.25)
        p.bass([(s, r, .8, .85), (s + .75, hi, .35, .6), (s + 1.5, f5, .45, .7), (s + 2, r, .8, .8), (s + 3, f5, .45, .7), (s + 3.5, hi, .35, .55)], gain=-10)
        p.play('marimba', _run(s, arp, .34), gain=-15, wet=.16, pan=-.25)
        if full: p.play('epiano', [(s, c, 1.8, .5), (s + 2.5, c, 1.2, .42)], gain=-12, wet=.35, size=2.2)
        else: p.play('pizzicato', [(s + x, st, .4, .5) for x in (.5, 1.5, 2.5)], gain=-14, wet=.22, pan=.3)
    def close(p, s):
        p.play('epiano', [(s, 'C3 G3 E4 G4 C5', 6, .48)], gain=-10, wet=.4, size=2.6); p.bass([(s, 'C2', 3, .85)], gain=-10); p.kick([s], gain=-9)
        p.play('marimba', _run(s + 1, 'G4 C5 E5 G5 - C6', .4), gain=-14, wet=.3, pan=-.1); p.pad([(s, 6, 'C3 G3 E4 B4')], gain=-22, low=1500)
    return open, groove, close


def _thumbpiano():
    CH = dict(A=('A1', 'A2', 'G3 C4 E4 G4', 'A4 - E5 C5 - A4 G4 -'), F=('F1', 'F2', 'A3 C4 E4 G4', 'A4 - C5 E5 - C5 A4 -'), C=('C2', 'G1', 'G3 B3 E4 G4', 'G4 - C5 E5 - G5 E5 -'), G=('G1', 'G2', 'F3 B3 D4 E4', 'G4 - B4 D5 - E5 D5 -'))
    half = lambda p, s, c, k=.62: p.play('kalimba', _run(s, CH[c][3], k, .25, .5), gain=-3.5, wet=.2, pan=-.15)
    def open(p, s, i):
        half(p, s, 'AF'[i % 2], .56); half(p, s + 2, 'AC'[i % 2], .5)
        p.play('epiano', [(s, 'A2 G3 C4 E4' if i % 2 == 0 else 'F2 A3 C4 E4', 3.6, .36)], gain=-7, wet=.4, size=2.4); p.bass([(s, 'A1' if i % 2 == 0 else 'F1', 2.6, .6)], gain=-13)
        if i: p.hits(_rattle, [(s + j * .25, [1, .45, .7, .45][j % 4]) for j in range(16)], gain=-26, pan=.3)
    def groove(p, s, i, full):
        for h, c in enumerate(('AF', 'CG')[i % 2]):
            r, other, ch, _ = CH[c]; a = s + h * 2
            half(p, a, c); p.play('epiano', [(a + .5, ch, .3, .42), (a + 1.25, ch, .55, .36)] + ([(a, ch, 1.6, .34)] if full else []), gain=-9, wet=.3, pan=.2, size=2)
            p.bass([(a, r, .62, .9), (a + .75, r, .2, .6), (a + 1.5, other, .4, .7)], gain=-12.5)
            p.kick([a, a + 1], gain=-11.5, f=56); p.hits(_rim, [a + 1], gain=-14, pan=.1, wet=.2); p.hits(_rattle, [(a + j * .25, [1, .45, .7, .45][j % 4]) for j in range(8)], gain=-24, pan=.3)
    def close(p, s):
        p.play('epiano', [(s, 'C3 G3 B3 E4 G4', 5.5, .5)], gain=-4, wet=.42, size=2.8); p.bass([(s, 'C2', 3.2, .8)], gain=-11); p.kick([s], gain=-10, f=56)
        p.play('kalimba', _run(s + .5, 'E5 G5 - C6', .66, .25, .8) + _run(s + 2.5, 'G4 - C5 E5 - - G5', .5, .25, .8), gain=-4, wet=.3, pan=-.1); p.pad([(s, 6.5, 'C3 G3 E4 B4')], gain=-18, low=1500)
    return open, groove, close


def _snaps():
    CH = [('F1', 'C2', 'E3 A3 C4 G4', 'A4 C5 E5'), ('D2', 'A1', 'F3 A3 C4 E4', 'F4 A4 C5'), ('G1', 'D2', 'F3 Bb3 D4 A4', 'Bb4 D5 F5'), ('C2', 'G1', 'E3 Bb3 D4 G4', 'G4 Bb4 D5')]
    def open(p, s, i):
        r, f5, c, hi = CH[i % 4]
        p.play('epiano', [(s, c, 3.2, .4)], gain=-7, wet=.42, size=2.4); p.hits(_hand, [s + 1.02, s + 3.02], gain=-19, wet=.3, size=1.6); p.bass([(s, r, 2, .5)], gain=-15, duck=0)
    def groove(p, s, i, full):
        r, f5, c, hi = CH[i % 4]
        p.kick([s, s + 1.75, s + 2.5], gain=-11, f=53); p.hits(_hand, [s + 1.025, s + 3.025], gain=-15, pan=.1, wet=.2)
        p.hits(_brush, [(s + j * .5 + (.04 if j % 2 else 0), [.9, .5, .7, .5][j % 4]) for j in range(8)], gain=-25, pan=.3)
        p.bass([(s, r, 1.2, .85), (s + 1.75, f5, .5, .6), (s + 2.5, r, .9, .75), (s + 3.5, f5, .4, .55)], gain=-13)
        p.play('epiano', [(s, c, 1.4, .42), (s + 1.75, c, .5, .3), (s + 2.5, c, 1.1, .36)], gain=-6.5, wet=.34, pan=-.15, size=2.2)
        p.play('muted', [(s + x, n, .5, .42) for x, n in zip((.5, 1.5, 3.25), hi.split())], gain=-9, wet=.3, pan=.3)
        if full: p.play('kalimba', _run(s + 1, hi + ' ' + hi.split()[1], .32, .5), gain=-9, wet=.3, pan=.2)
    def close(p, s):
        p.play('epiano', [(s, 'F2 C3 A3 E4 G4', 6, .56)], gain=-4, wet=.44, size=2.8); p.kick([s], gain=-9, f=52); p.bass([(s, 'F1', 3.8, .8)], gain=-12)
        p.play('kalimba', [(s + 1.5, 'C5', 1.2, .5), (s + 2, 'E5', 1.2, .5), (s + 2.5, 'A5', 1.2, .5), (s + 3.5, 'G5', 1.2, .5)], gain=-6, wet=.4, size=2.4); p.pad([(s, 5, 'F3 C4 E4 A4')], gain=-18, low=1400, a=.05)
    return open, groove, close


def _tiptoe():
    CH = [('G1', 'D2', 'F#3 B3 D4', 'B4 D5 F#5', 'G2 D3 G3 E3 D3 B2'), ('E2', 'B1', 'G3 B3 D4', 'G4 B4 D5', 'E2 B2 E3 G3 D3 B2'), ('C2', 'G1', 'E3 G3 B3', 'G4 B4 E5', 'C3 G2 C3 E3 B2 A2'), ('D2', 'A1', 'G3 A3 C4', 'A4 C5 D5', 'D3 A2 D3 F#3 A2 C3')]
    toes = lambda p, s, i, v, g=-7: p.play('pizzicato', [(s + x, n, .45, .62 * v) for x, n in zip((0, 1, 1.5, 2, 3, 3.5), CH[i % 4][4].split())], gain=g, wet=.3, pan=-.12, size=1.8)
    def open(p, s, i): toes(p, s, i, 1, -2); p.hits(_wood, [s + 1, s + 3], gain=-21, pan=.25, wet=.25)
    def groove(p, s, i, full):
        r, f5, c, hi, _ = CH[i % 4]
        p.play('vibes', [(s, c, 1.6, .42), (s + 1.5, c, .6, .28), (s + 2.5, c, 1.3, .36)], gain=-6, wet=.4, pan=-.18, size=2.4)
        p.bass([(s, r, 1.2, .8), (s + 1.5, f5, .6, .6), (s + 2.5, r, .8, .7), (s + 3.5, f5, .4, .5)], gain=-14)
        p.hits(_brush, [(s + j * .5 + (.05 if j % 2 else 0), [.9, .5, .75, .5][j % 4]) for j in range(8)], gain=-26, pan=.3); p.kick([s, s + 2.5], gain=-12.5, f=55); p.hits(_wood, [s + 1.02, s + 3.02], gain=-22, pan=.15, wet=.2)
        if full: p.play('kalimba', [(s + x, n, .5, .38) for x, n in zip((.5, 1, 2, 3), (hi + ' ' + hi.split()[1]).split())], gain=-8, wet=.34, pan=.3)
        else: toes(p, s, i, .6)
    def close(p, s):
        p.play('vibes', [(s, 'G2 D3 B3 F#4 A4', 5, .5)], gain=-4, wet=.5, size=3); p.bass([(s, 'G1', 3.6, .7)], gain=-13); p.kick([s], gain=-12, f=55)
        p.play('pizzicato', [(s + 1.5, 'D4', .5, .5), (s + 2, 'G4', .5, .55)], gain=-7, wet=.4, size=2); p.pad([(s, 3.6, 'G3 B3 D4')], gain=-22, low=1100, a=.1)
    return open, groove, close


def _pulse():
    CH = [('A1', 'A3 C4 E4 B4', 'A4 E5 C5 E5 B4 E5 C5 E5'), ('F1', 'A3 C4 F4 G4', 'A4 F5 C5 F5 G4 F5 C5 F5'), ('C2', 'G3 C4 E4 D5', 'G4 E5 C5 E5 D5 E5 C5 E5'), ('G1', 'G3 B3 D4 A4', 'G4 D5 B4 D5 A4 D5 B4 D5')]
    def open(p, s, i):
        r, c, arp = CH[i % 4]
        p.play('muted', _run(s, arp, .4 + .04 * min(i, 4), .5, .3), gain=0, wet=.3, pan=-.15); p.pad([(s, 4, r.replace('1', '2') + ' ' + c)], gain=-13, low=900)
    def groove(p, s, i, full):
        r, c, arp = CH[i % 4]
        p.kick([s, s + 1, s + 2, s + 3], gain=-9, f=54); p.hits(_hand, [s + 1, s + 3], gain=-17, pan=0, wet=.25); p.hits(_rattle, [(s + .5 + j, .9) for j in range(4)], gain=-24, pan=.2)
        p.bass([(s + .5 * j, r, .4, .8 if j % 2 else .5) for j in range(8)], gain=-13, duck=.85)
        p.play('muted', _run(s, arp, .42, .5, .3), gain=-3, wet=.28, pan=-.2); p.pad([(s, 4, c)], gain=-19 if full else -22, low=1900 if full else 900, duck=.65, a=.05)
        if full: p.play('celesta', _run(s + .25, arp, .26, .5, .3), gain=-13, wet=.4, pan=.25)
    def close(p, s):
        p.pad([(s, 6, 'C3 G3 C4 E4 D5')], gain=-16, low=1800, a=.03); p.bass([(s, 'C2', 3.4, .8)], gain=-11); p.kick([s], gain=-8, f=50)
        p.play('celesta', _run(s + 1, 'G4 C5 D5 G5', .4, .5, 1.2), gain=-10, wet=.5, size=2.6)
    return open, groove, close


def _calm():
    CH = [('D2', 'D3 A3 F#4 A4', 'A4 D5 F#5 E5'), ('B1', 'B2 F#3 D4 A4', 'F#4 B4 D5 C#5'), ('G1', 'G2 D3 B3 F#4', 'D4 G4 B4 A4'), ('A1', 'A2 E3 B3 D4', 'E4 A4 B4 D5')]
    def open(p, s, i):
        r, c, tune = CH[i % 4]
        p.pad([(s, 4.2, c)], gain=-15, low=900, a=.5); p.play('piano', _run(s, tune, .36, 1, 2), gain=-4, wet=.5, size=2.8)
    def groove(p, s, i, full):
        r, c, tune = CH[i % 4]
        p.pad([(s, 4.2, c)], gain=-18, low=1300 if full else 900, a=.8); p.bass([(s, r, 3.4, .6)], gain=-15, duck=0)
        p.play('piano', [(s, c, 3.6, .32)] + _run(s + .5, tune + (' ' + tune if full else ''), .34, .5 if full else 1, 1.6), gain=-8, wet=.45, size=2.6)
        if full: p.hits(_brush, [(s + j, .8 if j % 2 else .5) for j in range(4)], gain=-27, pan=.2, wet=.3); p.kick([s, s + 2.5], gain=-14, f=52)
    def close(p, s):
        p.play('piano', [(s, 'D2 A2 F#3 A3 E4', 7, .42), (s + 1, 'A4', 3, .34), (s + 2, 'D5', 4, .34)], gain=-7, wet=.5, size=3); p.pad([(s, 6, 'D3 A3 F#4 E4')], gain=-17, low=1300, a=.2); p.bass([(s, 'D2', 4, .6)], gain=-15, duck=0)
    return open, groove, close


BEDS = {
    'marimba': dict(bpm=120, make=_marimba, feel='bright, bouncing; flat colour, shapes, launches'),
    'thumbpiano': dict(bpm=112.5, make=_thumbpiano, feel='warm, southern African; lists, everyday work, people'),
    'snaps': dict(bpm=107, make=_snaps, feel='laid back electric piano and finger snaps; talking, humour, food'),
    'tiptoe': dict(bpm=100, make=_tiptoe, feel='plucked strings on tiptoe, then vibes; a question, a mystery, a wink'),
    'pulse': dict(bpm=124, make=_pulse, feel='steady pulse that opens up; software, speed, numbers'),
    'calm': dict(bpm=76, make=_calm, feel='piano and air, hardly any drums; care, health, a story, slow pictures'),
}


def bed(m, name, start=0.0, drop=None, end=None, gap=0.45, key=0, intro=None, close=True):
    spec, B = BEDS[name], m.beat
    opening, groove, last = spec['make']()
    p, end = _Band(m, key), m.length - 3.2 if end is None else end
    def passage(a, z, first, full):
        s, i, stop = a / B, 0, z / B
        p.until = stop
        while s + i * 4 < stop - .2:
            (opening(p, s + i * 4, i) if i < first else groove(p, s + i * 4, i, full)); i += 1
        p.until = 1e9
    bars = lambda a, z: (z - a) / B / 4
    first = intro if intro is not None else (1 if bars(start, drop or end) < 5 else 2)
    if drop is None: passage(start, end, first, False)
    else:
        passage(start, drop - gap, first, False); m.rest(max(0, drop - gap), drop, .05, .004); passage(drop, end, 0, True)
    if close and end < m.length: last(p, end / B)
    p.flush()
