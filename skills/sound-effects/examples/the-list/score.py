"""The List, 27 s, no voice: thumb piano at 112.5. Four jobs are ticked; the night is only a clock and one held chord.
A score written by hand. heard.json holds the effects, as the film's own code asked for them.   python3 score.py"""
import sys, json, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, D + '../../scripts')
from sfx import *
h=json.load(open(D+'heard.json'));m=Score(h['length'],112.5)
B=lambda bar,six=0:bar*4+six/4
rimk=lambda v:norm(tone(410*(1+.03*v),.09,.03,((1,1),(2.3,.4)))+.25*flt(noise(.09),'band',[1500,4000])*env(int(.09*SR),.0004,.01),.6)
hosho=lambda v:norm(flt(noise(.1),'band',[3800,8800])*env(int(.1*SR),.014,.03),.6)          # the rattle that goes with an mbira
def kal(a,pat,v=.62,gain=-3.5,pan=-.15):m.play('kalimba',[(a+i*.25,n,.5,v*(1.15 if i%4==0 else .85)) for i,n in enumerate(pat.split()) if n!='-'],gain=gain,wet=.2,pan=pan)
CH=dict(A=('A1','G3 C4 E4 G4','A4 - E5 C5 - A4 G4 -'),F=('F1','A3 C4 E4 G4','A4 - C5 E5 - C5 A4 -'),C=('C2','G3 B3 E4 G4','G4 - C5 E5 - G5 E5 -'),G=('G1','F3 B3 D4 E4','G4 - B4 D5 - E5 D5 -'))
def groove(a,seq,drums=True,keys=.42,k=True):
    """half a bar for each chord"""
    for i,c in enumerate(seq):
        s=a+i*2;b,ch,pat=CH[c]
        if k:kal(s,pat)
        m.play('epiano',[(s+.5,ch,.3,keys),(s+1.25,ch,.55,keys*.85)],gain=-9,wet=.3,pan=.2,size=2)
        m.bass([(s,b,.62,.9),(s+.75,b,.2,.6),(s+1.5,b.replace('1','2') if b[-1]=='1' else 'G1',.4,.7)],gain=-12)
        if drums:
            m.kick([(s,1),(s+1,1)],gain=-11,f=56);m.hits(rimk,[s+1],gain=-14,pan=.1,wet=.2)
            m.hits(hosho,[(s+j*.25,[1,.45,.7,.45][j%4]) for j in range(8)],gain=-24,pan=.3)
# the list: a few plucked notes, the rattle joins
kal(B(0),'A4 - - E5 - - C5 -',.7);m.play('epiano',[(B(0),'A2 G3 C4 E4',1.9,.42)],gain=-6,wet=.4,size=2.4);m.bass([(B(0),'A1',1.7,.6),(B(0,8),'A1',1.7,.6),(B(1),'F1',1.7,.7)],gain=-12);kal(B(0,8),'A4 - E5 C5 - A4 G4 -',.7);kal(B(1),'F4 - C5 A4 - F4 A4 -',.7);kal(B(1,8)-2,'A4 - C5 E5 - C5 G4 -',.0001)
m.play('epiano',[(B(0,8),'G3 C4 E4',1.8,.3),(B(1),'A3 C4 E4 G4',1.6,.34)],gain=-6,wet=.4,size=2.4)
m.hits(hosho,[(B(1)+j*.25,[1,.45,.7,.45][j%4]) for j in range(7)],gain=-25,pan=.3)
# one job after another
groove(B(1,8),'AFCG');groove(B(3,8),'AFCG',keys=.46);groove(B(5,8),'FGAG',keys=.46)
# the night: almost only the clock
m.pad([(B(7,8),4.4,'A2 E3 B3 C4')],gain=-14,low=620);kal(B(7,8),'A4 - - - - - E5 -',.3);m.bass([(B(7,8),'A1',3.4,.5)],gain=-13,duck=0)
# the sun
groove(B(8,10)-.5,'',False)
m.play('epiano',[(B(8,10),'F3 A3 C4 E4 G4',1.4,.62)],gain=-6,wet=.4,size=2.6);m.pad([(B(8,10),6,'F2 C3 A3 E4 G4')],gain=-19,open_to=(18.6,20,2800))
m.kick([B(8,10),B(9),B(9)+1],gain=-10,f=56);m.hits(rimk,[B(9)+1],gain=-14,pan=.1,wet=.2);m.bass([(B(8,10),'F1',1.1,.95),(B(9),'G1',.9,.9),(B(9)+1,'G1',.4,.7),(B(9)+1.5,'B1',.4,.7)],gain=-12)
kal(B(9),'G4 B4 D5 E5 G5 E5 D5 B4',.5);m.hits(hosho,[(B(8,12)+j*.25,[1,.45,.7,.45][j%4]) for j in range(12)],gain=-24,pan=.3)
# all ticked
groove(B(9,8),'CG',keys=.5)
m.rest(B(10,7)*60/112.5,B(10,8)*60/112.5+.44,fall=.05,rise=.004)
# the name
a=B(10,8)+.46/(60/112.5)
m.play('epiano',[(a,'C3 G3 B3 E4 G4',5.5,.5)],gain=-2.5,wet=.42,size=2.8);m.bass([(a,'C2',3.2,.85)],gain=-9);m.kick([a],gain=-8)
kal(a+.5,'E5 G5 - C6 - - - -',.7);kal(a+2.5,'G4 - C5 E5 - - G5 -',.55);m.pad([(a,6.5,'C3 G3 E4 B4')],gain=-17,low=1500)
m.finish(D+'film.wav',heard=h['heard'],music=-3.0,effects=-3.0,stems=True)
