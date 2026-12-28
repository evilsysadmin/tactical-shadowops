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
def curve(keys,p):  # periodic Catmull-Rom over 8 keys
    p%=8;i=int(p);t=p-i;a,b,c,d=(keys[(i+k)%8] for k in(-1,0,1,2))
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
HIP=[32,14,-8,-26,-16,16,46,46];KNEE=[18,38,26,14,74,104,88,42];FOOT=[8,0,0,-34,-40,-20,0,12]
def pose(name,p=0):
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
    m=(joints['R'][0]+joints['R'][1])/2;cap(m+[-.01,-.09*w,.06],m+[-.02,-.1*w,-.05],.045,.045,L['belt'],8)
    # trunk
    for z in np.linspace(-.02,.12,8):
        for y in np.linspace(-.075,.075,7):S.append((*up(0,y*w,z),.092,*(L['belt'] if .055<z<.085 else L['hem'] if z>.085 else L['pants'])))
    for z in np.linspace(.12,.46,20):
        t=(z-.12)/.34
        for y in np.linspace(-1,1,9):S.append((*up(.012,y*(.075+.05*t)*w,z),(.092+.018*sin(pi*t)),*L['torso']))
    for s in(1,-1):cap(up(.1,s*.075*w,.2),up(.07,s*.085*w,.45),.022,.022,L['strap'],14);ball(up(.115,s*.055*w,.22),.035,L['belt'])
    for z in np.linspace(.16,.42,9):
        for y in np.linspace(-.08,.08,6):
            for x in(-.15,-.19):S.append((*up(x,y*w,z),.052,*L['pack']))
    cap(up(-.17,-.08*w,.46),up(-.17,.08*w,.46),.05,.05,tuple(int(v*1.12) for v in L['pack']),10)
    # head
    nk=rd(d['neck'])+ln*.35;base=up(.01,0,.5);hd=base+np.array([.03+.1*sin(nk),0,.135]);cap(base,hd,.058,.055,L['skin'],8)
    for a in np.linspace(0,2*pi,18):S.append((*(base+np.array([.075*cos(a)+.015,.085*sin(a),.022+.012*cos(a)])),.044,*L['scarf']))
    if who=='vega':cap(base+[.09,.0,.0],up(.125,.02,.3),.04,.026,L['scarf'],10)
    F=np.array([1,0,0]);
    for z,r,x in((.0,.086,0),(.03,.092,0),(-.045,.066,.022)):ball(hd+[x,0,z],r,L['skin'])
    ball(hd+[.092,0,-.012],.017,tuple(int(v*.94) for v in L['skin']))
    for s in(1,-1):ball(hd+[.08,s*.034,.016],.0135,(30,24,24))
    for a in np.linspace(0,1,9):
        for b in np.linspace(-1,1,9):
            th=a*2.3;S.append((*(hd+np.array([.034-.075*sin(th*.75)-.01,b*.066*(1 if a<.8 else .8),.052*cos(th)+.036])),.05,*L['hair']))
    if L.get('beard'):
        for y in(-.03,0,.03):ball(hd+[.045,y,-.075],.045,L['hair'])
    if L['pony']:
        sw=.05*sin(2*pi*(p%4)/4) if name in('run','sneak') else 0;bk=.13 if name=='run' else .03
        cap(hd+[-.1,0,.0],hd+[-.16-bk*.5,0,-.09+sw*.5],.045,.04,L['hair'],10);cap(hd+[-.16-bk*.5,0,-.09+sw*.5],hd+[-.17-bk,0,-.21+sw],.042,.02,L['hair'],10)
    # arms
    hand={}
    for s,k in((1,'L'),(-1,'R')):
        sh=up(.0,s*.165*w,.44);a=rd(d['sh'+k]);e=a+rd(d['el'+k]);ab=rd(d['ab'+k]);inn=rd(d['in'+k])
        ln2=ln*.0;E=sh+.27*np.array([sin(a),s*sin(ab)*abs(cos(a))+s*.02,-cos(a)*cos(ab)]);H=E+.25*np.array([sin(e)*cos(inn),-s*sin(inn),-cos(e)])
        if 'aim' in name or 'fire' in name:
            back=.07 if 'fire' in name else 0;T=sh*0+up(0,0,.44)+np.array([.47-back,-.05,-.03+back*.9])+(np.array([.09,.03,-.035]) if k=='L' else 0)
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
    H={}
    for s,P in hand.items():
        X,Y,D=project(P,ang);H[s]=(round(float(X*tall/1.8),4),round(float(Y*tall/1.8+.38),4))
    if bg:b=Image.new('RGBA',(n,n),(*bg,255));b.alpha_composite(im);im=b.convert('RGB')
    return im,H
