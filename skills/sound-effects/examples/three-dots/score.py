"""Three Dots, 23 s, no voice: marimba, snaps and round bass at 120. Three dots each own a note; they sound together only at the name.
A score written by hand. heard.json holds the effects, as the film's own code asked for them.   python3 score.py"""
import sys, json, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, D + '../../scripts')
from sfx import *
h=json.load(open(D+'heard.json'));m=Score(h['length'],120)
S=lambda t:t*2                                    # seconds to beats
sixt=lambda a,z,step=.25:list(np.arange(S(a),S(z)-1e-6,step))
snap_=lambda v:norm(flt(noise(.12),'band',[1100,3600])*env(int(.12*SR),.0006,.02)+.5*tone(1500,.12,.02),.6)
# it starts with next to nothing: a heartbeat, then a hand
m.kick([S(1.5),S(2),S(2.5)],gain=-13)
m.shaker([(b,.5+.5*(i%4==2)) for i,b in enumerate(sixt(2,3))],gain=-29)
m.kick([S(3+.5*i) for i in range(4)],gain=-10);m.hits(snap_,[S(3.5),S(4.5)],gain=-16,pan=.15,wet=.15)
m.bass([(S(3),'C2',.8,.8),(S(3.75),'G1',.4,.7),(S(4),'A1',.8,.8),(S(4.5),'G1',.35,.6)],gain=-10)
# the three: one bass walk, a new colour every bar and a half
kicks=[5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,12.5]
m.kick([S(x) for x in kicks],gain=-7.5)
m.hits(snap_,[S(x) for x in np.arange(5.5,13,1)],gain=-14,pan=.12,wet=.16)
m.clap([S(x) for x in np.arange(5.5,13,1)],gain=-23)
m.shaker([(b,.45+.55*(i%4==2)) for i,b in enumerate(sixt(5,13))],gain=-26)
walk=[(5,'C2'),(5.375,'C3'),(5.75,'G2'),(6,'E2'),(6.25,'G2'),(6.5,'F2'),(6.875,'F3'),(7.25,'C3'),(7.5,'A2'),(7.75,'C3'),(8,'G2'),(8.375,'G3'),(8.75,'D3'),(9,'B2'),(9.25,'G2')]
walk+=[(9.5+a,n) for a,n in [(0,'C2'),(.375,'C3'),(.75,'G2'),(1,'A2'),(1.25,'G2'),(1.5,'F2'),(1.875,'F3'),(2.25,'C3'),(2.5,'G2'),(2.875,'G3'),(3.25,'D3')]]
m.bass([(S(t),n,.42,.85) for t,n in walk],gain=-8.5)
arp=lambda a,ns,v=.34:[(S(a)+i*.5,n,.4,v+.1*(i%3==0)) for i,n in enumerate(ns)]
m.play('marimba',arp(5,['C4','G4','E4','C5','G4','E4'])+arp(6.5,['F4','A4','C5','A4','F4','C5'])+arp(8,['G4','B4','D5','B4','G4','D5']),gain=-15,wet=.16,pan=-.25)
m.play('pizzicato',[(S(t),c,.4,.55) for t,c in [(5.25,'E4 G4'),(5.75,'E4 G4'),(6.25,'E4 G4'),(6.75,'F4 A4'),(7.25,'F4 A4'),(7.75,'F4 A4'),(8.25,'G4 B4'),(8.75,'G4 B4'),(9.25,'G4 B4')]],gain=-13,wet=.22,pan=.3)
# everyone: chords open out
m.play('epiano',[(S(9.5),'C4 E4 G4 B4',2.6,.5),(S(11),'F3 A3 C4 E4 G4',1.8,.62),(S(12),'G3 B3 D4 F4 A4',1.7,.6)],gain=-11,wet=.35,size=2.2)
m.pad([(S(11),4,'F2 C3 A3 E4 G4')],gain=-20,open_to=(11,12.4,2600))
m.play('marimba',arp(11,['F4','A4','C5','E5','C5','A4'],.4)+arp(12.5,['G4','B4'],.4),gain=-14,wet=.16,pan=-.25)
# nothing but the question
m.rest(13.02,14.72,fall=.04,rise=.005)
# five dollars: the groove again, warmer
m.kick([S(x) for x in np.arange(14.75,17.5,.5)],gain=-7.5);m.hits(snap_,[S(x) for x in np.arange(15.25,17.5,1)],gain=-14,pan=.12,wet=.16);m.clap([S(x) for x in np.arange(15.25,17.5,1)],gain=-23)
m.shaker([(b,.45+.55*(i%4==2)) for i,b in enumerate(sixt(14.75,17.5))],gain=-26)
m.bass([(S(14.75+a),n,.42,.85) for a,n in [(0,'F2'),(.375,'F3'),(.75,'C3'),(1,'A2'),(1.25,'C3'),(1.5,'G2'),(1.875,'G3'),(2.25,'D3'),(2.5,'B2')]],gain=-8.5)
m.play('epiano',[(S(14.75),'A3 C4 E4 G4',2.7,.5),(S(16.25),'B3 D4 F4 A4',2.3,.5)],gain=-12,wet=.35,size=2.2)
m.play('marimba',arp(15.25,['C5','A4','F4'])+arp(16.25,['D5','B4','G4','D5']),gain=-16,wet=.16,pan=-.25)
# home
m.kick([S(18),S(18.5)]+[S(x) for x in (19,19.5,20)],gain=-8);m.bass([(S(18),'C2',.9,.9),(S(18.5),'C2',.9,.9),(S(19),'A1',.9,.8),(S(19.5),'F1',.45,.8),(S(19.75),'G1',.45,.8),(S(20),'C2',2.6,.9)],gain=-8.5)
m.hits(snap_,[S(18.25),S(18.75),S(19.25),S(19.75)],gain=-14,pan=.12,wet=.16);m.shaker([(b,.45+.55*(i%4==2)) for i,b in enumerate(sixt(18,20))],gain=-27)
m.play('epiano',[(S(18.5),'E4 G4 B4 D5',2.9,.5),(S(20),'C3 G3 E4 G4 C5',5,.46)],gain=-11,wet=.4,size=2.6)
m.pad([(S(18.5),7.5,'C3 G3 E4 B4')],gain=-23,low=1500)
m.finish(D+'film.wav',heard=h['heard'],music=-3.5,effects=-5.0,stems=True)
