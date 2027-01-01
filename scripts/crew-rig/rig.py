# A small articulated mannequin, drawn as shaded spheres along its bones.
import numpy as np
from math import sin,cos,pi,radians as rd
from PIL import Image,ImageFilter
DIRS=['e','se','s','sw','w','nw','n','ne'];PITCH=rd(20);SS=2
LOOK={
'vega':dict(skin=(196,146,118),hair=(70,38,26),torso=(74,82,58),sleeve=(134,118,84),hand=(196,146,118),scarf=(140,122,38),pants=(70,70,66),boot=(70,52,42),pack=(58,72,48),strap=(48,56,40),belt=(52,46,36),hem=(128,112,80),wide=.92,pony=True),
'echo':dict(skin=(186,132,104),hair=(38,28,24),torso=(112,88,56),sleeve=(118,93,60),hand=(38,37,38),scarf=(44,45,48),pants=(66,66,64),boot=(58,46,40),pack=(88,68,48),strap=(60,48,36),belt=(46,40,34),hem=(104,80,52),wide=1.1,pony=False),
'brick':dict(skin=(178,126,100),hair=(34,26,24),torso=(66,62,54),sleeve=(100,98,96),hand=(178,126,100),scarf=(50,48,44),pants=(62,58,54),boot=(44,38,36),pack=(62,58,50),strap=(48,44,38),belt=(46,42,36),hem=(64,60,52),wide=1.24,pony=False,beard=True),
'bruma':dict(skin=(214,172,152),hair=(168,170,176),torso=(76,78,86),sleeve=(82,84,92),hand=(48,48,54),scarf=(90,92,100),pants=(68,69,76),boot=(56,52,52),pack=(54,56,62),strap=(48,50,56),belt=(50,50,54),hem=(76,78,86),wide=.92,pony=False),
'lince':dict(skin=(200,142,110),hair=(166,120,66),torso=(92,98,60),sleeve=(98,104,64),hand=(200,142,110),scarf=(82,66,50),pants=(92,80,56),boot=(88,62,42),pack=(76,84,50),strap=(84,60,40),belt=(80,58,40),hem=(92,98,60),wide=1.14,pony=False,beard=True),
'lumen':dict(skin=(222,170,146),hair=(176,66,32),torso=(64,108,94),sleeve=(70,118,102),hand=(92,68,54),scarf=(180,166,142),pants=(100,84,68),boot=(96,64,46),pack=(66,104,90),strap=(84,70,54),belt=(74,58,44),hem=(66,112,98),wide=.92,pony=True),
'marea':dict(skin=(182,128,98),hair=(30,26,28),torso=(112,102,80),sleeve=(168,156,130),hand=(182,128,98),scarf=(122,38,46),pants=(82,84,88),boot=(86,64,50),pack=(100,90,70),strap=(84,76,58),belt=(74,66,52),hem=(170,158,132),wide=.92,pony=True),
'sable':dict(skin=(110,70,52),hair=(28,24,26),torso=(110,88,62),sleeve=(114,92,66),hand=(110,70,52),scarf=(112,90,64),pants=(74,72,74),boot=(66,52,46),pack=(100,84,64),strap=(84,68,50),belt=(66,56,46),hem=(110,88,62),wide=.92,pony=True)}
D=dict
SK=(186,138,112)
LOOK.update({
'street_thug':D(skin=(150,104,80),hair=(48,32,26),torso=(62,82,62),sleeve=(64,86,64),hand=(150,104,80),hood=(56,76,56),pants=(66,92,132),boot=(206,206,204),belt=(44,76,50),hem=(48,84,56),wide=1.1,beard=True),
'street_thug_b':D(skin=(212,164,140),hair=(222,196,128),torso=(128,130,134),sleeve=(132,134,138),hand=(212,164,140),hood=(118,120,124),pants=(52,52,58),boot=(176,34,34),belt=(118,120,124),hem=(128,130,134),wide=1.02),
'street_thug_c':D(skin=(168,118,90),hair=(58,38,28),torso=(162,102,50),sleeve=(166,106,52),hand=(168,118,90),hood=(150,94,46),pants=(82,74,78),boot=(110,66,42),belt=(146,92,46),hem=(162,102,50),wide=1.12,beard=True,hat=(52,74,116)),
'street_soldier':D(skin=(164,114,88),hair=(44,30,26),torso=(78,40,36),sleeve=(82,42,38),hand=(164,114,88),hood=(172,146,118),pants=(48,50,56),boot=(96,54,38),belt=(120,66,40),hem=(76,40,36),wide=1.06,beard=True,hat=(116,32,38)),
'street_soldier_b':D(skin=(142,96,74),hair=(30,26,26),torso=(44,58,128),sleeve=(46,60,132),hand=(142,96,74),hood=(172,144,92),pants=(104,132,168),boot=(214,214,212),belt=(38,50,112),hem=(44,58,128),wide=1.06),
'street_lieutenant':D(skin=(178,128,100),hair=(28,24,24),torso=(108,28,40),sleeve=(112,30,42),hand=(178,128,100),hood=(150,124,72),pants=(46,44,48),boot=(74,42,34),belt=(60,54,56),hem=(108,28,40),wide=1.04,coat=True),
'biker':D(skin=(188,134,106),hair=(98,54,32),torso=(46,42,42),sleeve=(48,44,44),hand=(188,134,106),pants=(62,96,148),boot=(88,54,40),belt=(120,112,104),hem=(46,42,42),wide=1.06,beard=True,long=True),
'biker_b':D(skin=(196,146,120),hair=(206,204,200),torso=(74,48,36),sleeve=(78,50,38),hand=(196,146,120),hood=(118,84,56),pants=(52,60,72),boot=(66,42,34),belt=(110,98,84),hem=(74,48,36),wide=1.08,beard=True,long=True),
'police_mossos':D(skin=(196,148,120),hair=(48,40,36),torso=(30,34,54),sleeve=(34,42,76),pants=(30,36,60),belt=(24,24,28),hem=(30,34,54),wide=1.08,hat=(30,36,64),hand=(196,148,120),boot=(28,28,32),brim='cap'),
'police_urbana':D(skin=(190,140,110),hair=(60,44,36),torso=(206,214,58),sleeve=(40,54,100),pants=(32,40,74),belt=(26,26,30),hem=(206,214,58),wide=1.08,hat=(34,44,86),hand=(190,140,110),boot=(28,28,32),brim='cap'),
'police_gendarme':D(skin=(206,160,134),hair=(70,52,40),torso=(38,48,82),sleeve=(142,176,216),pants=(36,46,80),belt=(26,26,30),hem=(38,48,82),wide=1.06,hat=(36,46,82),hand=(206,160,134),boot=(28,28,32),brim='cap'),
'police_carabiniere':D(skin=(196,146,116),hair=(36,30,28),torso=(34,36,48),sleeve=(34,36,48),pants=(32,34,46),belt=(214,212,204),hem=(34,36,48),wide=1.06,hat=(32,34,46),hand=(196,146,116),boot=(28,28,32),brim='cap'),
'police_gulf':D(skin=(160,110,82),hair=(26,22,22),torso=(150,138,98),sleeve=(152,140,100),pants=(140,128,90),belt=(84,54,36),hem=(150,138,98),wide=1.06,hat=(48,72,50),hand=(160,110,82),boot=(28,28,32)),
'police_porteno':D(skin=(184,134,104),hair=(40,32,28),torso=(222,122,46),sleeve=(160,186,214),pants=(34,40,66),belt=(26,26,30),hem=(222,122,46),wide=1.08,hat=(32,40,72),hand=(184,134,104),boot=(28,28,32),brim='cap'),
'police_civil':D(skin=(190,142,112),hair=(46,38,32),torso=(52,66,44),sleeve=(92,104,66),pants=(84,94,60),belt=(26,26,26),hem=(52,66,44),wide=1.08,hat=(80,92,58),hand=(190,142,112),boot=(28,28,28),brim='cap'),
'police_swiss':D(skin=(212,168,144),hair=(110,82,56),torso=(40,52,84),sleeve=(150,168,190),pants=(36,46,76),belt=(26,26,30),hem=(40,52,84),wide=1.06,hat=(36,48,82),hand=(212,168,144),boot=(28,28,32),brim='cap'),
'police_lux':D(skin=(218,174,152),hair=(196,160,98),torso=(214,216,222),sleeve=(214,216,222),pants=(36,44,74),belt=(26,26,30),hem=(214,216,222),wide=1.0,hand=(218,174,152),boot=(28,28,32),pony=True),
'police_turk':D(skin=(184,134,102),hair=(30,26,24),torso=(30,32,38),sleeve=(34,72,92),pants=(32,62,80),belt=(22,22,26),hem=(30,32,38),wide=1.08,hat=(28,30,36),hand=(184,134,102),boot=(26,26,30),brim='cap'),
'police_met':D(skin=(210,166,142),hair=(92,66,46),torso=(32,32,38),sleeve=(216,218,222),pants=(32,32,38),belt=(22,22,26),hem=(32,32,38),wide=1.08,hat=(30,30,36),hand=(210,166,142),boot=(26,26,30),brim='cap'),
'police_thai':D(skin=(176,126,92),hair=(26,22,20),torso=(134,104,68),sleeve=(134,104,68),pants=(124,96,62),belt=(26,24,24),hem=(134,104,68),wide=1.0,hat=(84,62,42),hand=(176,126,92),boot=(28,26,26),brim='cap'),
'police_officer':D(skin=(196,148,120),hair=(48,40,36),torso=(40,50,84),sleeve=(40,50,84),hand=(196,148,120),pants=(34,40,64),boot=(28,28,32),belt=(26,26,30),hem=(40,50,84),wide=1.08,hat=(26,34,68),brim='cap'),
'police_officer_b':D(skin=(214,168,146),hair=(96,58,40),torso=(40,50,84),sleeve=(150,178,212),hand=(214,168,146),pants=(34,40,64),boot=(28,28,32),belt=(26,26,30),hem=(40,50,84),wide=1.0,pony=True),
'private_guard':D(skin=(180,130,104),hair=(70,58,52),torso=(196,186,62),sleeve=(196,186,62),hand=(180,130,104),hood=(128,128,130),pants=(44,54,86),boot=(36,34,36),belt=(200,190,44),hem=(196,186,62),wide=1.12,hat=(36,44,82),brim='cap'),
'private_guard_b':D(skin=(222,176,154),hair=(66,42,34),torso=(168,192,220),sleeve=(172,196,224),hand=(222,176,154),pants=(38,46,78),boot=(34,34,40),belt=(150,174,204),hem=(168,192,220),wide=1.04,pony=True),
'bodyguard':D(skin=(184,132,104),hair=(32,26,24),torso=(52,53,60),sleeve=(54,55,62),hand=(184,132,104),pants=(48,48,54),boot=(24,24,26),belt=(46,46,52),hem=(52,53,60),wide=1.06,coat=True),
'bodyguard_b':D(skin=(176,124,98),hair=(150,108,86),torso=(142,138,130),sleeve=(144,140,132),hand=(176,124,98),pants=(138,134,126),boot=(34,30,28),belt=(130,126,118),hem=(142,138,130),wide=1.1,coat=True,beard=False),
'soldier':D(skin=(190,142,112),hair=(70,48,36),torso=(112,112,76),sleeve=(116,116,78),hand=(190,142,112),strap=(92,86,58),holster=True,pants=(112,112,76),boot=(132,88,54),belt=(96,84,58),hem=(110,110,74),wide=1.06,hat=(104,106,70),brim='cap'),
'soldier_b':D(skin=(168,118,90),hair=(40,30,26),torso=(170,142,102),sleeve=(174,146,104),hand=(168,118,90),strap=(124,100,70),holster=True,pants=(168,140,100),boot=(132,88,54),belt=(124,98,66),hem=(168,140,100),wide=1.06,hat=(158,132,94),brim='cap'),
'militia':D(skin=(182,132,104),hair=(126,70,42),torso=(172,138,88),sleeve=(176,142,90),hand=(182,132,104),hood=(140,128,106),pants=(116,104,78),boot=(110,70,46),belt=(106,82,56),hem=(170,136,86),wide=1.06,beard=True,coat=True),
'militia_b':D(skin=(180,128,100),hair=(140,66,38),torso=(108,108,78),sleeve=(112,112,80),hand=(180,128,100),pants=(134,102,68),boot=(112,66,42),belt=(94,72,48),hem=(108,108,78),wide=1.08,beard=True,hat=(166,46,38),coat=True),
'militia_c':D(skin=(170,120,94),hair=(32,26,26),torso=(74,98,134),sleeve=(76,102,138),hand=(170,120,94),pants=(178,154,116),boot=(116,74,48),belt=(66,88,122),hem=(74,98,134),wide=1.1,beard=True),
'warlord':D(skin=(186,132,106),hair=(150,82,52),torso=(96,102,52),sleeve=(100,106,54),hand=(186,132,106),pants=(108,118,56),boot=(48,34,28),belt=(84,90,46),hem=(96,102,52),wide=1.14,hat=(168,30,36),coat=True),
'zealot':D(skin=(174,124,82),hair=(44,44,48),torso=(56,56,60),sleeve=(58,58,62),hand=(60,46,38),hood=(48,48,52),pants=(82,76,70),boot=(94,56,42),belt=(82,48,34),hem=(56,56,60),wide=1.08,hat=(46,46,50),coat=True)})
# People who work where the crew breaks in. They only ever walk or run.
LOOK.update({
'dock_worker':D(skin=(188,138,110),hair=(70,46,32),torso=(222,112,32),sleeve=(226,116,36),hand=(188,138,110),hood=(206,100,28),pants=(62,76,104),boot=(128,92,62),belt=(200,98,28),hem=(222,112,32),wide=1.36,beard=True,hat=(240,196,40)),
'hotel_staff':D(skin=(204,156,130),hair=(66,44,32),torso=(140,28,42),sleeve=(144,30,44),hand=(204,156,130),pants=(44,44,50),boot=(28,26,28),belt=(134,26,40),hem=(140,28,42),wide=1.3,beard=True),
'housekeeper':D(skin=(206,158,132),hair=(46,32,28),torso=(54,142,136),sleeve=(58,146,140),hand=(206,158,132),pants=(56,58,68),boot=(222,222,220),belt=(52,138,132),hem=(54,142,136),wide=1.34,long=True),
'office_worker':D(skin=(206,158,132),hair=(74,50,36),torso=(152,184,214),sleeve=(156,188,218),hand=(206,158,132),pants=(112,102,92),boot=(104,64,40),belt=(84,62,44),hem=(152,184,214),wide=1.36,beard=True),
'secretary':D(skin=(218,170,146),hair=(164,74,42),torso=(98,54,112),sleeve=(102,56,116),hand=(218,170,146),pants=(48,48,52),boot=(28,26,28),belt=(94,52,108),hem=(98,54,112),wide=1.24,long=True)})
def curve(keys,p):  # periodic Catmull-Rom over 8 keys
    p%=8;i=int(p);t=p-i;a,b,c,d=(keys[(i+k)%8] for k in(-1,0,1,2))
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
HIP=[32,14,-8,-26,-16,16,46,46];KNEE=[18,38,26,14,74,104,88,42];FOOT=[8,0,0,-34,-40,-20,0,12]
def pose(name,p=0):
    if name in ('firecycle','crouchfirecycle'):
        prefix='crouch' if name.startswith('crouch') else ''
        a,b=pose(prefix+'aim'),pose(prefix+'fire')
        return {key:a[key]+(b[key]-a[key])*p for key in a}
    d=dict(lean=4,twist=0,hipL=6,kneeL=8,footL=0,hipR=-6,kneeR=6,footR=0,outL=7,outR=7,shL=-4,elL=22,abL=12,inL=0,shR=8,elR=48,abR=10,inR=18,head=0,air=0,roll=0,neck=0)
    if name=='run':
        q=p+4
        d.update(lean=17,twist=9*cos(2*pi*(p-6.5)/8),hipL=curve(HIP,p),kneeL=curve(KNEE,p),footL=curve(FOOT,p),hipR=curve(HIP,q),kneeR=curve(KNEE,q),footR=curve(FOOT,q),outL=2,outR=2,
          shL=-8-40*cos(2*pi*(p-6.5)/8),elL=92,abL=10,inL=12,shR=4-13*cos(2*pi*(q-6.5)/8),elR=84,abR=14,inR=26,neck=-9,air=.05*max(0,-cos(2*pi*((p%4)-1.4)/4)))
    aim=dict(shR=78,elR=14,abR=3,inR=14,shL=70,elL=34,abL=6,inL=44,twist=14,neck=0)
    if name=='idle':pass
    if name in('aim','fire'):d.update(aim,lean=9,hipL=24,kneeL=24,hipR=-20,kneeR=12,footR=-6,outL=8,outR=9)
    if name=='fire':d.update(lean=0,shR=88,elR=28,shL=80,elL=50,neck=4)
    if name=='hit':d.update(lean=-16,roll=9,hipL=30,kneeL=22,footL=12,hipR=-6,kneeR=36,shR=26,elR=60,abR=42,inR=0,shL=34,elL=70,abL=44,inL=0,neck=14,twist=-22)
    if name.startswith('crouch') or name.startswith('sneak'):
        d.update(lean=22,hipL=92,kneeL=94,footL=0,hipR=4,kneeR=98,footR=-52,outL=9,outR=10,shR=22,elR=74,inR=20,neck=-14)
    if name=='half':d.update(lean=20,hipL=56,kneeL=62,footL=0,hipR=4,kneeR=58,footR=-24,outL=9,outR=10,shR=18,elR=64,inR=20,neck=-12)
    if name in('crouchaim','crouchfire'):d.update(aim,lean=12,neck=0)
    if name=='crouchfire':d.update(lean=5,shR=88,elR=28,shL=80,elL=50)
    if name=='sneak':
        q=p+4;H=[52,40,26,10,10,40,66,64];K=[52,58,56,52,84,100,92,66]
        d.update(lean=30,neck=-18,twist=5*cos(2*pi*(p-6.5)/8),hipL=curve(H,p),kneeL=curve(K,p),footL=curve(FOOT,p)*.4,hipR=curve(H,q),kneeR=curve(K,q),footR=curve(FOOT,q)*.4,outL=4,outR=4,shL=10-16*cos(2*pi*(p-6.5)/8),elL=70)
    if name=='walk':
        q=p+4;H=[24,17,6,-7,-18,-8,16,28];K=[5,14,8,6,24,56,46,14];F=[14,2,0,-2,-20,-26,-4,14]
        d.update(lean=5,twist=5*cos(2*pi*(p-6.5)/8),hipL=curve(H,p),kneeL=curve(K,p),footL=curve(F,p),hipR=curve(H,q),kneeR=curve(K,q),footR=curve(F,q),outL=4,outR=4,shL=-2-22*cos(2*pi*(p-6.5)/8),elL=24,shR=8-6*cos(2*pi*(q-6.5)/8),elR=50,neck=-2)
    return d
def build(who,name,p=0):
    L=LOOK[who];d=pose(name,p);w=L['wide'];S=[]  # spheres: x fwd, y left, z up, r, color
    def cap(a,b,ra,rb,c,n=26):
        a=np.array(a,float);b=np.array(b,float)
        for t in np.linspace(0,1,n):S.append((*(a+(b-a)*t),ra+(rb-ra)*t,*c))
    def ball(a,r,c,sq=(1,1,1)):S.append((*a,r,*c))
    ln,rl,tw=rd(d['lean']),rd(d['roll']),rd(d['twist'])
    def up(x,y,z):  # chest space: z above the pelvis, bent forward, twisted
        x,y=x*cos(tw*z/.5)-y*sin(tw*z/.5),x*sin(tw*z/.5)+y*cos(tw*z/.5)
        y,z=y-z*sin(rl),z*cos(rl);return np.array([x*cos(ln)+z*sin(ln),y,z*cos(ln)-x*sin(ln)])
    # legs
    joints={}
    for s,k in((1,'L'),(-1,'R')):
        h=np.array([0,s*.095*w,0]);th=rd(d['hip'+k]);kn=th-rd(d['knee'+k]);o=s*rd(d['out'+k])
        K=h+.44*np.array([sin(th),sin(o)*cos(th),-cos(th)*cos(o)]);A=K+.42*np.array([sin(kn),sin(o)*.4,-cos(kn)])
        f=kn*.0+rd(d['foot'+k]);
        if d['knee'+k]>60 and name=='run':f=kn+rd(12)
        T=A+.17*np.array([cos(f),s*.03,sin(f)])+np.array([0,0,-.035]);B=A+np.array([-.05*cos(f),0,-.05*sin(f)-.035]);joints[k]=(h,K,A,B,T)
    low=min(min(j[3][2]-.05,j[4][2]-.045,j[1][2]-.07) for j in joints.values());hz=-low+d['air']
    for k,(h,K,A,B,T) in joints.items():
        cap(h+[-.012,0,.02],K,.118*w,.086*w,L['pants']);cap(K,K+(A-K)*.62,.088*w,.08*w,L['pants']);cap(K+(A-K)*.6,A,.066,.06,L['boot'],14);cap(B,T,.056,.045,L['boot'],18);ball(K+np.array([.015,0,0]),.074*w,tuple(int(v*.86) for v in L['pants']))
    if L.get('holster',L.get('pack')):m=(joints['R'][0]+joints['R'][1])/2;cap(m+[-.01,-.09*w,.06],m+[-.02,-.1*w,-.05],.045,.045,L['belt'],8)
    # trunk
    for z in np.linspace(-.02,.12,8):
        for y in np.linspace(-.075,.075,7):S.append((*up(0,y*w,z),.092,*(L['belt'] if .055<z<.085 else L['hem'] if z>.085 else L['pants'])))
    for z in np.linspace(.12,.46,20):
        t=(z-.12)/.34
        for y in np.linspace(-1,1,9):S.append((*up(.012,y*(.075+.05*t)*w,z),(.092+.018*sin(pi*t)),*L['torso']))
    for s in((1,-1) if L.get('strap') else ()):cap(up(.1,s*.075*w,.2),up(.07,s*.085*w,.45),.022,.022,L['strap'],14);ball(up(.115,s*.055*w,.22),.035,L['belt'])
    for z in(np.linspace(.16,.42,9) if L.get('pack') else ()):
        for y in np.linspace(-.08,.08,6):
            for x in(-.15,-.19):S.append((*up(x,y*w,z),.052,*L['pack']))
    if L.get('pack'):cap(up(-.17,-.08*w,.46),up(-.17,.08*w,.46),.05,.05,tuple(int(v*1.12) for v in L['pack']),10)
    # head
    nk=rd(d['neck'])+ln*.35;base=up(.01,0,.5);hd=base+np.array([.03+.1*sin(nk),0,.135]);cap(base,hd,.058,.055,L['skin'],8)
    for a in(np.linspace(0,2*pi,18) if L.get('scarf') else ()):S.append((*(base+np.array([.075*cos(a)+.015,.085*sin(a),.022+.012*cos(a)])),.044,*L['scarf']))
    if who=='vega':cap(base+[.09,.0,.0],up(.125,.02,.3),.04,.026,L['scarf'],10)
    F=np.array([1,0,0]);
    for z,r,x in((.0,.086,0),(.03,.092,0),(-.045,.066,.022)):ball(hd+[x,0,z],r,L['skin'])
    ball(hd+[.092,0,-.012],.017,tuple(int(v*.94) for v in L['skin']))
    for s in(1,-1):ball(hd+[.08,s*.034,.016],.0135,(30,24,24))
    for a in np.linspace(0,1,9):
        for b in np.linspace(-1,1,9):
            th=a*2.3;o=0 if L.get('pack') or L.get('long') or L.get('pony') else 1;S.append((*(hd+np.array([.034-(.075-.02*o)*sin(th*.75)-.01,b*(.066-.012*o)*(1 if a<.8 else .8),(.052-.006*o)*cos(th)+.036-.004*o])),.05-.006*o,*L['hair']))
    if L.get('beard'):
        for y in(-.03,0,.03):ball(hd+[.045,y,-.075],.045,L['hair'])
    if L.get('hood'):
        for a in np.linspace(-1.9,1.9,13):S.append((*(base+np.array([-.085*cos(a)-.015,.1*sin(a)*w,.0-.03*cos(a)])),.052,*L['hood']))
    if L.get('hat'):
        for a in np.linspace(0,2*pi,16):
            for q,z in((.062,.07),(.045,.1),(.02,.115)):S.append((*(hd+np.array([q*cos(a)-.008,q*sin(a),z])),.045,*L['hat']))
        if L.get('brim'):
            for a in np.linspace(-1.1,1.1,11) if L['brim']=='cap' else np.linspace(0,2*pi,26):S.append((*(hd+np.array([.125*cos(a),.115*sin(a),.062])),.018,*L['hat']))
    if L.get('long'):
        for z in(-.05,.0,.04):
            for y in(-.05,0,.05):S.append((*(hd+np.array([-.07,y,z-.05])),.045,*L['hair']))
    if L.get('coat'):
        for z in np.linspace(-.2,.0,8):
            for y in np.linspace(-.095,.095,8):S.append((*up(-.01,y*w,z),.1,*L['hem']))
    if L.get('pony'):
        sw=.05*sin(2*pi*(p%4)/4) if name in('run','sneak') else 0;bk=.13 if name=='run' else .03
        cap(hd+[-.1,0,.0],hd+[-.16-bk*.5,0,-.09+sw*.5],.045,.04,L['hair'],10);cap(hd+[-.16-bk*.5,0,-.09+sw*.5],hd+[-.17-bk,0,-.21+sw],.042,.02,L['hair'],10)
    # arms
    hand={}
    for s,k in((1,'L'),(-1,'R')):
        sh=up(.0,s*.165*w,.44);a=rd(d['sh'+k]);e=a+rd(d['el'+k]);ab=rd(d['ab'+k]);inn=rd(d['in'+k])
        ln2=ln*.0;E=sh+.27*np.array([sin(a),s*sin(ab)*abs(cos(a))+s*.02,-cos(a)*cos(ab)]);H=E+.25*np.array([sin(e)*cos(inn),-s*sin(inn),-cos(e)])
        if 'aim' in name or 'fire' in name:
            back=.07*(p if name.endswith('firecycle') else 1) if 'fire' in name else 0;T=sh*0+up(0,0,.44)+np.array([.47-back,-.05,-.03+back*.9])+(np.array([.09,.03,-.035]) if k=='L' else 0)
            D=T-sh;q=min(np.linalg.norm(D),.518);D=D/np.linalg.norm(D);x=(.27**2-.25**2+q*q)/(2*q);hh=np.sqrt(max(0,.27**2-x*x));bend=np.array([0,s*.45,-1.]);bend-=D*bend.dot(D);bend/=np.linalg.norm(bend);E=sh+D*x+bend*hh;H=sh+D*q
        ball(sh,.075*w,L['sleeve']);cap(sh,E,.066*w,.054*w,L['sleeve']);cap(E,E+(H-E)*.86,.054*w,.043*w,L['sleeve']);ball(H,.044,L['hand']);ball(H+(H-E)*.14,.036,L['hand']);hand[k]=H+(H-E)*.12
    A=np.array(S);A[:,2]+=hz;return A,{k:v+[0,0,hz] for k,v in hand.items()}
def project(P,ang):
    X=P[...,0]*cos(ang)+P[...,1]*sin(ang);Y=P[...,0]*sin(ang)-P[...,1]*cos(ang);Z=P[...,2]
    return X,Y*sin(PITCH)-Z*cos(PITCH),Y*cos(PITCH)+Z*sin(PITCH)
# Cell of n px: feet line at 88 % of the height, 1.8 m figure is `tall` of it.
def render(who,name,p,dirn,n=384,tall=.76,bg=None):
    A,hand=build(who,name,p);ang=dirn*pi/4;sx,sy,dz=project(A,ang);k=n*SS*tall/1.8;N=n*SS;oy=.88*N
    img=np.zeros((N,N,3));zb=np.full((N,N),-9.);px,py=sx*k+N/2,sy*k+oy;lt=np.array([-.45,-.68,.58]);lt/=np.linalg.norm(lt)
    for i in range(len(A)):
        r=A[i,3]*k;x0,x1,y0,y1=int(px[i]-r),int(px[i]+r)+2,int(py[i]-r),int(py[i]+r)+2
        if x0<0 or y0<0 or x1>N or y1>N:x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,N),min(y1,N)
        if x1<=x0 or y1<=y0:continue
        yy,xx=np.mgrid[y0:y1,x0:x1];u=(xx-px[i])/r;v=(yy-py[i])/r;q=1-u*u-v*v;m=q>0;w=np.sqrt(np.maximum(q,0));z=dz[i]+w*A[i,3];sub=zb[y0:y1,x0:x1];m&=z>sub
        sub[m]=z[m];sh=np.clip(u*lt[0]+v*lt[1]+w*lt[2],0,1)*.8+.5;img[y0:y1,x0:x1][m]=(sh[...,None]*A[i,4:7])[m]
    al=(zb>-8);out=np.dstack([img.clip(0,255),al*255]).astype('uint8');im=Image.fromarray(out,'RGBA').resize((n,n),Image.LANCZOS)
    m=zb>-8;lo,hi=(zb[m].min()-.12,zb[m].max()) if m.any() else (0,1);render.depth=Image.fromarray((np.where(m,(zb-lo)/(hi-lo),0)*255).astype('uint8')).resize((n,n),Image.LANCZOS)
    H={}
    for s,P in hand.items():
        X,Y,D=project(P,ang);H[s]=(round(float(X*tall/1.8),4),round(float(Y*tall/1.8+.38),4))
    if bg:b=Image.new('RGBA',(n,n),(*bg,255));b.alpha_composite(im);im=b.convert('RGB')
    return im,H
