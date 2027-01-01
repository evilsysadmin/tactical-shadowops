# Top-down blockouts: rounded boxes with a height, lit from the top left. They
# fix the angle and the outline; the painter only adds the material.
import numpy as np,io,json,urllib.request,sys
from PIL import Image,ImageFilter
from gen import *
def sm(a,r):
    r=max(1,int(r))
    for ax in(0,1):
        for _ in range(2):
            p=np.pad(a,[(r+1,r) if k==ax else (0,0) for k in(0,1)],'edge');c=np.cumsum(p,ax);n=a.shape[ax];t=np.take;a=(t(c,range(2*r+1,2*r+1+n),ax)-t(c,range(0,n),ax))/(2*r+1)
    return a
class Plate:
    def __init__(s,w,h,bg=(150,152,154)):
        s.w,s.h=w,h;s.z=np.zeros((h,w),'float32');s.c=np.zeros((h,w,3),'float32')+bg;s.m=np.zeros((h,w),bool);s.y,s.x=np.mgrid[0:h,0:w].astype('float32')
    def box(s,x,y,w,h,z,col,r=.02,puff=0,angle=0,on=True):
        W,H=s.w,s.h;cx,cy=(x+w/2)*W,(y+h/2)*H;ca,sa=np.cos(angle),np.sin(angle);u=(s.x-cx)*ca+(s.y-cy)*sa;v=-(s.x-cx)*sa+(s.y-cy)*ca
        rr=r*H;qx=np.abs(u)-w*W/2+rr;qy=np.abs(v)-h*H/2+rr;d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rr
        inside=d<0;e=np.clip(-d/(max(puff,.008)*H),0,1);zz=z*(1-(1-e)**2*(.55 if puff else .2));top=inside&(zz>=s.z-.02)
        s.z=np.where(top,zz,s.z);s.c=np.where(top[...,None],np.array(col,'float32'),s.c)
        if on:s.m|=inside
        return s
    def disc(s,x,y,r,z,col,puff=.02):return s.box(x-r*s.h/s.w,y-r,2*r*s.h/s.w,2*r,z,col,r,puff)
    def render(s,grain=7):
        z=sm(s.z,1.5)*s.h*.35;gy,gx=np.gradient(z);n=1/np.sqrt(gx*gx+gy*gy+1);l=np.clip((.45*gx+.5*gy)*n+.74*n,.12,1.3)
        zz=s.z;sh=np.zeros_like(zz)
        for k in(8,18,34):
            sh=np.maximum(sh,np.clip(np.roll(np.roll(zz,k,1),k,0)-zz,0,.35)*1.5)
        c=s.c*(l[...,None]*.9+.12)*(1-sm(sh,5)[...,None]*.85);c+=np.random.default_rng(3).normal(0,grain,zz.shape)[...,None]
        return Image.fromarray(np.clip(c,0,255).astype('uint8'))
def upload(im,name):
    b=io.BytesIO();im.save(b,'PNG');q='----zz';d=(f'--{q}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{q}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode()+b.getvalue()+f'\r\n--{q}--\r\n'.encode()
    return json.load(urllib.request.urlopen(urllib.request.Request(U+'/upload/image',d,{'Content-Type':'multipart/form-data; boundary='+q}),timeout=60))['name']
def paint(im,name,prompt,neg,seed=11,denoise=.62,steps=34,cfg=6.5):
    f=upload(im,'set_'+name+'.png');g={'1':{'class_type':'CheckpointLoaderSimple','inputs':{'ckpt_name':'sd_xl_base_1.0.safetensors'}},
     '2':{'class_type':'CLIPTextEncode','inputs':{'clip':['1',1],'text':prompt}},'3':{'class_type':'CLIPTextEncode','inputs':{'clip':['1',1],'text':neg}},
     '4':{'class_type':'LoadImage','inputs':{'image':f}},'8':{'class_type':'VAEEncode','inputs':{'pixels':['4',0],'vae':['1',2]}},
     '5':{'class_type':'KSampler','inputs':{'model':['1',0],'positive':['2',0],'negative':['3',0],'latent_image':['8',0],'seed':seed,'steps':steps,'cfg':cfg,'sampler_name':'dpmpp_2m','scheduler':'karras','denoise':denoise}},
     '6':{'class_type':'VAEDecode','inputs':{'samples':['5',0],'vae':['1',2]}},'7':{'class_type':'SaveImage','inputs':{'images':['6',0],'filename_prefix':'set_'+name}}}
    return name,post('/prompt',{'prompt':g})['prompt_id']
L=(104,58,34);D=(84,46,27);W=(92,56,32);DK=(30,31,34)
def sofa3():
    p=Plate(1216,576);p.box(.03,.05,.94,.9,.35,D,.06,.05)
    for i in range(3):p.box(.115+i*.258,.3,.252,.6,.5,L,.06,.07)
    p.box(.03,.05,.94,.26,.85,L,.09,.08);p.box(.03,.05,.09,.9,.7,L,.08,.07);p.box(.88,.05,.09,.9,.7,L,.08,.07)
    p.box(.15,.2,.13,.22,.95,(150,120,70),.05,.08,.3);return p
def armchair():
    p=Plate(832,832);p.box(.08,.08,.84,.84,.35,D,.08,.05);p.box(.22,.3,.56,.58,.5,L,.08,.08);p.box(.08,.08,.84,.25,.85,L,.1,.08);p.box(.08,.08,.17,.8,.7,L,.08,.07);p.box(.75,.08,.17,.8,.7,L,.08,.07);return p
def coffee():
    p=Plate(1216,640);p.box(.05,.1,.9,.8,.5,W,.02);p.box(.16,.26,.16,.38,.54,(190,185,175),.01,0,.12);p.box(.2,.32,.15,.36,.57,(120,50,45),.01,0,-.1);p.disc(.72,.5,.1,.56,(170,185,190));p.disc(.72,.5,.07,.52,(70,75,78));return p
def car():
    p=Plate(1344,640);B=(38,41,47)
    for x in(.17,.72):
        for y in(.06,.86):p.box(x,y,.11,.08,.3,(16,16,17),.02)
    p.box(.02,.08,.96,.84,.5,B,.24,.12);p.box(.3,.13,.5,.74,.72,(18,24,30),.16,.07);p.box(.42,.18,.28,.64,.84,B,.1,.06)
    p.box(.01,.14,.025,.16,.55,(225,225,205),.02);p.box(.01,.7,.025,.16,.55,(225,225,205),.02);p.box(.965,.14,.02,.18,.55,(150,20,18),.02);p.box(.965,.68,.02,.18,.55,(150,20,18),.02)
    p.box(.32,.02,.045,.07,.6,B,.03);p.box(.32,.91,.045,.07,.6,B,.03);return p
def lounger():
    p=Plate(1216,576);p.box(.03,.1,.94,.8,.35,(150,105,62),.03);p.box(.07,.17,.6,.66,.5,(226,222,210),.05,.05);p.box(.68,.17,.26,.66,.68,(232,228,216),.05,.06);p.box(.8,.3,.12,.4,.8,(240,237,228),.06,.08);return p
def hedge():
    p=Plate(1216,640);p.box(.02,.05,.96,.9,.75,(48,82,36),.12,.1);r=np.random.default_rng(5)
    for _ in range(520):p.disc(r.uniform(.05,.95),r.uniform(.1,.9),r.uniform(.02,.05),.75+r.uniform(0,.16),tuple(int(v*r.uniform(.7,1.35)) for v in(50,86,38)),.03)
    return p
def desk():
    p=Plate(1216,832);p.box(.3,.68,.26,.28,.5,(40,34,32),.08,.06);p.box(.3,.9,.26,.08,.7,(46,38,35),.03,.03);p.box(.04,.06,.92,.58,.6,(96,48,28),.02);p.box(.2,.14,.4,.4,.63,(34,58,44),.01)
    p.box(.28,.2,.13,.25,.65,(232,228,214),.005,0,.08);p.box(.43,.22,.12,.24,.65,(225,220,205),.005,0,-.1);p.disc(.13,.24,.085,.82,(36,98,60),.05);p.box(.7,.2,.17,.24,.7,(26,27,29),.02);p.disc(.76,.5,.03,.68,(190,150,90));return p
def books():
    p=Plate(1344,512);p.box(.01,.06,.98,.88,.6,(66,40,24),.01);r=np.random.default_rng(9);x=.03
    while x<.95:
        w=r.uniform(.012,.028);c=[(110,40,34),(44,62,84),(150,128,88),(52,74,54),(88,58,36),(170,160,140)][r.integers(6)];p.box(x,.34,w-.002,r.uniform(.42,.5),.56+r.uniform(0,.1),c,.004);x+=w
    p.box(.01,.06,.98,.24,.78,(78,48,29),.01);return p
def wardrobe():
    p=Plate(1344,512);p.box(.01,.05,.98,.9,.45,(150,120,84),.01);p.box(.03,.12,.94,.76,.3,(70,55,40),.005);p.z[:]=np.where(p.z<.31,p.z*.5,p.z);p.box(.03,.47,.94,.04,.62,(170,172,176),.01);r=np.random.default_rng(4);x=.05
    while x<.93:
        w=r.uniform(.02,.036);c=[(34,38,48),(210,205,196),(96,30,38),(70,78,88),(140,110,80),(24,24,26)][r.integers(6)];p.box(x,.16+r.uniform(0,.04),w-.004,.66,.58,c,.02,.04,r.uniform(-.04,.04));x+=w
    return p
def bike():
    p=Plate(1216,512);p.box(.02,.42,.24,.16,.4,(20,20,21),.07,.05);p.box(.74,.4,.24,.2,.4,(20,20,21),.07,.05);p.box(.2,.4,.6,.2,.5,(70,72,76),.06,.05);p.box(.34,.3,.2,.4,.6,(96,98,102),.05,.05);p.box(.32,.33,.24,.34,.78,(120,24,20),.14,.12);p.box(.54,.36,.26,.28,.74,(26,24,23),.1,.1);p.box(.255,.06,.025,.88,.85,(150,152,156),.02,.02);p.disc(.2,.5,.1,.7,(190,192,190),.05);return p
def dining():
    p=Plate(1216,832);C=(92,52,30)
    for x in(.22,.44,.66):
        for y,b in((.03,.03),(.75,.9)):p.box(x,y,.13,.22,.45,C,.04,.04);p.box(x,b,.13,.06,.75,(70,38,22),.02,.02)
    for x,b in((.02,.02),(.84,.94)):p.box(x,.39,.14,.22,.45,C,.04,.04);p.box(b,.39,.04,.22,.75,(70,38,22),.02,.02)
    p.box(.12,.2,.76,.6,.7,(132,84,48),.03)
    for x in(.24,.46,.68):
        for y in(.3,.7):p.disc(x+.045,y,.062,.73,(226,224,216));p.disc(x+.045,y,.04,.725,(206,203,194))
    p.disc(.505,.5,.085,.78,(120,80,44),.04)
    for a in range(7):p.disc(.505+.035*np.cos(a),.5+.05*np.sin(a),.026,.84,[(206,120,30),(150,30,26),(120,150,50)][a%3],.025)
    return p
def tree():
    p=Plate(832,832);r=np.random.default_rng(8);p.disc(.5,.5,.38,.3,(60,74,42),.2)
    for _ in range(420):
        q=.41*np.sqrt(r.uniform());t=r.uniform(0,6.283);p.disc(.5+q*np.cos(t),.5+q*np.sin(t),r.uniform(.025,.06),.35+(.45-q)*1.1+r.uniform(0,.12),tuple(int(v*r.uniform(.75,1.3)) for v in(92,108,66)),.03)
    return p
def island():
    p=Plate(1216,640);p.box(.02,.06,.96,.88,.6,(222,222,218),.03);p.box(.58,.24,.26,.5,.62,(150,154,158),.03);p.z[:]=p.z;p.box(.6,.28,.22,.42,.63,(92,96,100),.04);p.box(.7,.12,.02,.24,.75,(190,194,198),.01)
    p.box(.1,.26,.24,.44,.65,(150,104,62),.03);p.disc(.17,.44,.05,.7,(190,50,36),.04);p.disc(.25,.56,.05,.7,(196,58,40),.04);p.box(.4,.2,.1,.3,.85,(34,35,38),.03,.03);return p
def counter():
    p=Plate(1344,384);p.box(.01,.06,.98,.88,.6,(208,206,200),.02);p.box(.1,.16,.24,.68,.63,(26,27,29),.03)
    for x in(.16,.28):
        for y in(.33,.68):p.disc(x,y,.12,.67,(52,54,57))
    p.box(.44,.2,.2,.6,.62,(140,144,148),.05);p.box(.455,.26,.17,.48,.63,(88,92,96),.05);p.box(.72,.25,.08,.5,.8,(168,170,172),.05,.04);p.disc(.87,.5,.14,.75,(150,62,40),.05);return p
def safebox():
    p=Plate(832,832);p.box(.1,.1,.8,.8,.7,(64,78,70),.03);p.box(.16,.8,.68,.12,.6,(84,98,90),.02);p.disc(.5,.87,.05,.7,(170,170,160));p.box(.3,.28,.3,.3,.74,(196,188,168),.01,0,.2);return p
CB=[(168,128,82),(152,112,70),(184,146,98),(140,104,66)]
def rack():
    p=Plate(1344,512);r=np.random.default_rng(6);p.box(.01,.05,.98,.9,.3,(70,74,78),.01)
    for x in(.01,.34,.66,.965):p.box(x,.05,.025,.9,.85,(36,70,120),.005)
    for y in(.05,.89):p.box(.01,y,.98,.055,.8,(206,104,30),.005)
    x=.045
    while x<.94:
        w=r.uniform(.07,.12)
        for y in(.12,.5):p.box(x,y+r.uniform(0,.03),w-.008,r.uniform(.3,.35),r.uniform(.5,.72),CB[r.integers(4)],.01,0,r.uniform(-.03,.03))
        x+=w
    return p
def pallet():
    p=Plate(832,832);r=np.random.default_rng(3);p.box(.05,.05,.9,.9,.2,(150,118,78),.01)
    for i in range(3):
        for j in range(3):p.box(.1+i*.27,.1+j*.27,.255,.255,.6+r.uniform(0,.1),CB[r.integers(4)],.01);p.box(.1+i*.27+.11,.1+j*.27,.035,.255,.72,(196,176,136),.0)
    return p
def crates():
    p=Plate(832,832);C=(124,92,54)
    for x,y,w,h,z in((.05,.06,.56,.5,.7),(.63,.1,.32,.42,.5),(.08,.58,.4,.36,.5),(.5,.56,.45,.38,.62)):
        p.box(x,y,w,h,z,C,.01)
        for k in range(5):p.box(x+.01+k*(w-.02)/5,y+.02,(w-.02)/5-.008,h-.04,z+.02,(138,104,62),.004)
        for yy in(y+.03,y+h-.08):p.box(x+.005,yy,w-.01,.05,z+.06,(106,76,44),.004)
    return p
def drums():
    p=Plate(832,832)
    for x,y,c in((.3,.3,(44,84,120)),(.7,.32,(120,60,34)),(.5,.7,(46,86,122))):p.disc(x,y,.2,.7,c);p.disc(x,y,.17,.66,tuple(int(v*.85) for v in c));p.disc(x+.08,y-.06,.03,.7,(160,160,150));p.disc(x-.09,y+.07,.02,.7,(150,150,140))
    return p
def forklift():
    p=Plate(1216,640);Y=(214,154,26)
    for y in(.3,.58):p.box(.02,y,.34,.1,.15,(60,62,64),.01)
    for x in(.42,.82):
        for y in(.1,.76):p.box(x,y,.13,.14,.35,(20,20,21),.03)
    p.box(.36,.2,.05,.6,.9,(44,46,48),.01);p.box(.41,.16,.55,.68,.5,Y,.06,.04);p.box(.82,.18,.15,.64,.6,(52,54,56),.08,.05);p.box(.6,.32,.18,.36,.62,(28,28,30),.06,.06);p.disc(.53,.5,.09,.7,(30,30,32));p.disc(.53,.5,.06,.6,Y)
    for y in(.18,.76):p.box(.44,y,.4,.05,.95,(40,42,44),.01)
    for x in(.44,.55,.66,.8):p.box(x,.18,.022,.62,.94,(40,42,44),.005)
    return p
def jersey():
    p=Plate(1216,576);p.box(.03,.25,.94,.5,.4,(176,174,166),.02,.1);p.box(.04,.4,.92,.2,.8,(190,188,180),.02,.04)
    for k in range(5):p.box(.08+k*.18,.41,.08,.18,.82,(190,60,36) if k%2==0 else (226,222,210),.0)
    return p
def workdesk():
    p=Plate(832,832);p.box(.06,.08,.88,.56,.55,(134,112,84),.02);p.box(.34,.12,.34,.09,.85,(24,25,27),.01);p.box(.34,.28,.34,.13,.6,(40,42,45),.01);p.box(.12,.2,.16,.24,.6,(226,222,208),.0,0,.15);p.disc(.78,.3,.05,.68,(150,40,30));p.box(.33,.7,.34,.24,.5,(34,36,40),.08,.07);p.box(.33,.88,.34,.08,.7,(28,30,33),.03,.03);return p
def serverbox():
    p=Plate(832,832);p.box(.16,.06,.68,.88,.85,(30,33,37),.02)
    for k in range(7):p.box(.22,.14+k*.1,.56,.05,.87,(54,60,66),.0)
    p.box(.3,.87,.06,.03,.9,(80,220,140),0);p.box(.4,.87,.06,.03,.9,(80,180,220),0);return p
def files():
    p=Plate(832,832);p.box(.14,.06,.72,.86,.75,(104,112,108),.02);p.box(.14,.84,.72,.09,.6,(120,128,124),.01);p.box(.4,.87,.2,.03,.68,(190,190,180),.01);p.box(.24,.2,.3,.36,.79,(196,164,104),.01,0,.12);p.box(.5,.4,.26,.32,.81,(226,220,204),.01,0,-.1);return p
def pool():
    p=Plate(1216,640);p.box(.03,.05,.94,.9,.7,(82,44,24),.05);p.box(.085,.15,.83,.7,.62,(24,104,66),.02);p.z=np.where((p.c[...,1]>95)&(p.c[...,0]<60),.6,p.z);B=(14,14,15)
    for x in(.075,.5,.925):
        for y in(.13,.87):p.disc(x,y,.045,.72,B)
    r=np.random.default_rng(2)
    for k in range(11):p.disc(r.uniform(.2,.85),r.uniform(.25,.75),.026,.7,[(220,60,40),(230,190,40),(40,70,180),(240,238,226),(20,20,22),(120,40,120)][k%6],.025)
    p.box(.25,.5,.5,.016,.73,(200,160,100),.0,0,.35);return p
def bar():
    p=Plate(1344,512);p.box(.01,.3,.98,.46,.7,(96,52,28),.03);p.box(.02,.34,.96,.1,.73,(120,70,38),.01);r=np.random.default_rng(7)
    for k in range(8):p.disc(.08+k*.118,.58+r.uniform(-.06,.06),.045,.82,[(40,90,50),(120,66,20),(190,190,180),(150,110,40)][k%4],.03)
    p.box(.44,.4,.1,.16,.95,(176,178,180),.03,.03)
    for k in range(6):p.disc(.11+k*.155,.89,.085,.55,(120,26,22),.05)
    p.box(.01,.04,.98,.16,.9,(60,34,20),.01)
    for k in range(34):p.disc(.03+k*.0285,.12,.032,1.0,[(40,90,50),(130,70,20),(170,180,170),(150,40,30)][k%4],.02)
    return p
def juke():
    p=Plate(832,832);p.box(.14,.2,.72,.56,.7,(132,34,26),.14,.06);p.box(.24,.28,.52,.36,.76,(228,150,50),.1,.04);p.box(.34,.36,.32,.2,.8,(60,24,20),.04);p.box(.14,.7,.72,.08,.6,(200,202,204),.03);return p
def chopper():
    p=Plate(1216,576);K=(18,18,19);p.box(.01,.43,.26,.14,.4,K,.07,.05);p.box(.73,.4,.26,.2,.42,K,.09,.06);p.box(.24,.465,.2,.07,.6,(170,172,176),.03,.03);p.box(.38,.34,.24,.32,.5,(112,114,118),.05,.05);p.box(.36,.36,.24,.28,.82,(26,26,30),.13,.12);p.box(.43,.45,.1,.1,.86,(190,90,24),.05,.04)
    p.box(.58,.37,.17,.26,.72,(34,24,19),.12,.1);p.box(.74,.41,.13,.18,.66,(30,22,18),.08,.07);p.box(.3,.1,.03,.8,.95,(176,178,182),.02,.02);p.box(.3,.08,.07,.07,.95,K,.03);p.box(.3,.85,.07,.07,.95,K,.03);p.disc(.255,.5,.085,.8,(196,198,196),.05);p.box(.5,.68,.42,.07,.45,(160,162,166),.03,.03);return p
def chest():
    p=Plate(832,832);p.box(.08,.16,.84,.66,.7,(146,30,24),.03);p.box(.13,.22,.74,.46,.73,(46,46,48),.02);r=np.random.default_rng(4)
    for k in range(6):p.box(.17+k*.115,.28,.035,.32,.8,(176,178,180),.02,.02,r.uniform(-.3,.3))
    p.box(.08,.8,.84,.06,.55,(190,190,186),.02);return p
def bunk():
    p=Plate(1216,640);p.box(.02,.06,.96,.88,.4,(64,66,68),.02);p.box(.045,.11,.91,.78,.55,(196,190,174),.05,.05);p.box(.3,.1,.66,.8,.62,(70,78,62),.05,.05);p.box(.06,.24,.16,.52,.72,(224,220,206),.08,.08);p.box(.7,.2,.2,.5,.7,(40,36,34),.05,.05,.3);return p
def beer():
    p=Plate(832,832)
    for x,y,c in((.06,.08,(170,34,26)),(.52,.1,(34,90,60)),(.1,.52,(34,90,60)),(.53,.54,(170,34,26))):
        p.box(x,y,.41,.38,.6,c,.02)
        for i in range(5):
            for j in range(4):p.disc(x+.05+i*.078,y+.06+j*.088,.03,.66,(70,40,16),.015)
    return p
def sandbags():
    p=Plate(1216,576);r=np.random.default_rng(5)
    for row,(y,z,n) in enumerate(((.14,.4,6),(.5,.4,6),(.32,.7,5))):
        for k in range(n):p.box(.03+k*.158+(.07 if row==2 else 0),y+r.uniform(-.015,.015),.15,.34,z,(168,148,108) if k%3 else (150,132,96),.07,.1,r.uniform(-.06,.06))
    return p
def tyres():
    p=Plate(832,832)
    for x,y in((.29,.29),(.71,.3),(.5,.7)):p.disc(x,y,.205,.6,(28,28,29),.05);p.disc(x,y,.11,.2,(12,12,13))
    return p
def genset():
    p=Plate(832,832);p.box(.1,.14,.8,.7,.7,(70,92,58),.03);p.box(.16,.2,.42,.56,.74,(54,72,46),.02)
    for k in range(6):p.box(.19,.25+k*.08,.36,.035,.78,(30,38,28),.0)
    p.box(.64,.22,.2,.24,.76,(178,180,176),.02);p.disc(.74,.64,.07,.85,(60,60,62));p.box(.1,.88,.8,.04,.3,(40,42,40),.01);return p
def hotelbed():
    p=Plate(1216,832);p.box(.01,.06,.05,.88,.95,(74,44,28),.02);p.box(.05,.05,.92,.9,.45,(226,222,212),.03,.04);p.box(.36,.03,.6,.94,.52,(112,30,40),.04,.05);p.box(.36,.03,.1,.94,.56,(236,232,222),.02,.03)
    for y in(.12,.54):p.box(.09,y,.18,.34,.66,(244,242,236),.06,.09)
    return p
def reception():
    p=Plate(1344,512);p.box(.01,.2,.98,.5,.7,(104,64,38),.03);p.box(.02,.24,.96,.16,.8,(212,206,194),.01);p.box(.2,.46,.13,.12,.9,(24,26,28),.01);p.box(.6,.46,.13,.12,.9,(24,26,28),.01);p.disc(.45,.32,.03,.88,(208,170,70),.03);p.disc(.86,.33,.045,.95,(60,120,54),.06);p.box(.38,.78,.1,.18,.5,(36,36,40),.05,.05);return p
def teller():
    p=Plate(1344,512);p.box(.01,.3,.98,.42,.7,(88,58,38),.02);p.box(.01,.3,.98,.06,.95,(150,190,196),.0)
    for k in range(4):x=.05+k*.245;p.box(x,.42,.08,.12,.85,(24,26,28),.01);p.box(x+.1,.44,.07,.14,.74,(228,224,212),.0,0,.1);p.box(x+.03,.78,.1,.17,.5,(38,40,46),.05,.05)
    return p
def labbench():
    p=Plate(1344,512);p.box(.01,.1,.98,.8,.55,(214,218,220),.01);p.box(.05,.2,.13,.3,.8,(236,238,238),.02);p.disc(.27,.34,.06,.85,(70,76,82),.02);p.box(.36,.18,.16,.2,.65,(40,44,50),.01)
    for k in range(7):p.disc(.4+k*.03,.66,.02,.8,[(70,160,190),(190,90,70),(110,180,90)][k%3],.02)
    p.box(.64,.18,.14,.42,.75,(52,58,66),.02);p.box(.84,.3,.1,.34,.5,(150,160,168),.02);return p
def stallm():
    p=Plate(1216,832);p.box(.03,.05,.94,.9,.8,(206,196,170),.01)
    for k in range(5):p.box(.03+k*.188,.05,.094,.9,.82,(150,52,40),.0)
    return p
def shopshelf():
    p=Plate(1344,512);r=np.random.default_rng(8);p.box(.01,.06,.98,.88,.5,(206,208,206),.01)
    for y in(.14,.56):
        for k in range(20):p.box(.03+k*.0475,y+r.uniform(0,.02),.04,.28,r.uniform(.6,.75),[(190,50,44),(44,90,160),(222,178,50),(60,140,80),(232,230,222),(150,80,150)][r.integers(6)],.01)
    p.box(.01,.46,.98,.05,.85,(160,162,164),0);return p
def ammo():
    p=Plate(832,832);C=(78,88,54)
    for x,y,w,h in((.06,.08,.56,.38),(.06,.52,.56,.4),(.66,.1,.28,.5),(.66,.64,.28,.28)):p.box(x,y,w,h,.6,C,.01);p.box(x+.03,y+.03,w-.06,h-.06,.64,(90,100,62),.01);p.box(x+w/2-.07,y+h/2-.03,.14,.05,.66,(206,196,140),0)
    return p
def cot():
    p=Plate(1216,640);p.box(.02,.1,.96,.8,.4,(84,90,66),.02,.03)
    for k in range(4):p.box(.06+k*.28,.06,.02,.88,.45,(150,126,84),0)
    p.box(.05,.2,.16,.6,.6,(196,188,164),.07,.08);p.box(.45,.12,.5,.76,.56,(112,104,78),.05,.06);return p
def minecart():
    p=Plate(1216,640);p.box(.05,.16,.9,.68,.7,(92,70,54),.02);p.box(.1,.24,.8,.52,.4,(40,36,32),.01);r=np.random.default_rng(9)
    for k in range(40):p.disc(r.uniform(.15,.85),r.uniform(.3,.7),r.uniform(.025,.055),r.uniform(.5,.72),[(120,110,98),(96,88,80),(146,128,96)][k%3],.03)
    for x in(.14,.76):
        for y in(.06,.84):p.box(x,y,.1,.1,.4,(38,38,40),.03)
    return p
def conftable():
    p=Plate(1344,832);p.box(.14,.24,.72,.52,.6,(86,50,30),.12,.02)
    for k in range(4):x=.2+k*.165;p.box(x,.06,.1,.15,.5,(34,34,38),.04,.05);p.box(x,.79,.1,.15,.5,(34,34,38),.04,.05);p.box(x+.01,.31,.08,.1,.64,(232,228,216),0);p.box(x+.01,.6,.08,.1,.64,(232,228,216),0)
    return p
def washer():
    p=Plate(832,832);p.box(.06,.06,.88,.88,.7,(226,228,228),.03);p.box(.08,.08,.84,.14,.76,(150,156,162),.01);p.disc(.5,.58,.3,.8,(176,182,188),.02);p.disc(.5,.58,.23,.6,(48,64,78),.03);p.disc(.2,.15,.04,.82,(40,44,50));p.box(.6,.12,.2,.05,.8,(60,190,120),0);return p
def planter():
    p=Plate(832,832);r=np.random.default_rng(12);p.box(.2,.2,.6,.6,.35,(96,82,70),.06);p.disc(.5,.5,.24,.3,(44,32,24))
    for k in range(60):
        a=r.uniform(0,6.28);d=r.uniform(.02,.34);p.disc(.5+d*np.cos(a),.5+d*np.sin(a),r.uniform(.04,.085),.95-d,[(44,92,42),(64,118,52),(36,76,38)][k%3],.03)
    return p
def clothes():
    p=Plate(1344,512);r=np.random.default_rng(3);p.box(.02,.47,.96,.05,.95,(190,192,194),.01)
    for k in range(34):x=.03+k*.0277;p.box(x,.14+r.uniform(0,.05),.022,.66,r.uniform(.6,.85),[(40,52,84),(150,40,44),(226,218,200),(60,62,66),(92,112,84),(196,150,70)][r.integers(6)],.01,0,r.uniform(-.05,.05))
    return p
def showcase():
    p=Plate(832,832);p.box(.08,.14,.84,.72,.7,(90,58,38),.02);p.box(.13,.19,.74,.62,.74,(34,38,64),.02);r=np.random.default_rng(4)
    for k in range(5):
        for j in range(3):p.disc(.22+k*.14,.3+j*.2,.032,.8,(226,186,82),.02);p.disc(.22+k*.14,.3+j*.2,.014,.82,[(230,240,250),(190,40,60),(60,150,110)][(k+j)%3],.01)
    return p
def bench():
    p=Plate(832,832)
    for k in range(5):p.box(.06,.3+k*.085,.88,.07,.5,(158,112,68),.02)
    for x in(.14,.8):p.box(x,.27,.06,.48,.4,(60,64,68),.01)
    return p
def truck():
    p=Plate(1344,576);K=(20,20,21)
    for x in(.1,.2,.8):
        for y in(.06,.82):p.box(x,y,.09,.12,.3,K,.03)
    p.box(.02,.1,.66,.8,.9,(86,96,70),.02,.02)
    for k in range(7):p.box(.06+k*.09,.1,.016,.8,.94,(72,80,58),.0)
    p.box(.7,.12,.24,.76,.75,(74,84,62),.05,.05);p.box(.84,.17,.05,.66,.78,(52,72,84),.02,.02);p.box(.93,.16,.05,.68,.5,(58,64,50),.03,.03);p.box(.95,.18,.03,.1,.55,(230,224,190),.01);p.box(.95,.72,.03,.1,.55,(230,224,190),.01);return p
def suv():
    p=Plate(1216,608);K=(18,18,19);C=(44,48,54)
    for x in(.16,.7):
        for y in(.05,.84):p.box(x,y,.13,.11,.3,K,.03)
    p.box(.03,.09,.94,.82,.5,C,.1,.06);p.box(.24,.15,.5,.7,.85,C,.08,.05);p.box(.68,.18,.08,.64,.8,(46,66,78),.03,.03);p.box(.2,.2,.05,.6,.8,(40,58,68),.03,.03)
    for y in(.2,.77):p.box(.28,y,.42,.03,.9,(120,122,124),.01)
    p.box(.94,.14,.03,.12,.52,(232,226,196),.01);p.box(.94,.74,.03,.12,.52,(232,226,196),.01);return p
def log():
    p=Plate(1344,448);p.box(.02,.3,.96,.4,.7,(96,70,46),.12,.05);p.box(.02,.34,.03,.32,.72,(178,142,96),.06)
    for x,y,r in((.3,.16,.5),(.55,.66,-.6),(.75,.14,.4)):p.box(x,y,.05,.24,.5,(84,62,42),.02,0,r)
    return p
def bush():
    p=Plate(832,832);r=np.random.default_rng(21)
    for k in range(90):
        a=r.uniform(0,6.28);d=r.uniform(0,.38);p.disc(.5+d*np.cos(a)*1.05,.5+d*np.sin(a)*.9,r.uniform(.035,.08),.8-d,[(62,78,44),(78,92,54),(50,66,38),(96,98,62)][k%4],.03)
    return p
def boulder():
    p=Plate(832,832);r=np.random.default_rng(23)
    for x,y,s,z in((.42,.45,.3,.8),(.7,.62,.2,.6),(.34,.74,.15,.45)):
        for k in range(14):p.disc(x+r.uniform(-.06,.06),y+r.uniform(-.06,.06),s*r.uniform(.6,1),z*r.uniform(.8,1),[(128,122,112),(112,106,98),(140,134,122)][k%3],.05)
    return p
def boat():
    p=Plate(1344,576);C=(214,210,200)
    for k in range(22):
        t=k/21;h=.72*(1-max(0,(t-.55)/.45)**2.2)+.04;p.box(.03+t*.9,.5-h/2,.05,h,.5,C if k%7 else (150,60,44),.02)
    for k in range(18):
        t=k/17;h=.52*(1-max(0,(t-.6)/.42)**2.2)+.02;p.box(.07+t*.78,.5-h/2,.05,h,.24,(120,88,58),.0)
    for x in(.26,.44,.62):p.box(x,.26,.05,.48,.46,(146,110,74),.01)
    p.box(.0,.4,.09,.2,.7,(34,36,40),.03,.04);return p
def bale():
    p=Plate(832,832)
    for x,y,r in((.08,.1,.05),(.5,.14,-.06),(.28,.48,.1)):
        p.box(x,y,.4,.34,.6,(96,82,58),.04,.04,r);p.box(x+.12,y,.035,.34,.63,(52,48,40),.0,0,r);p.box(x+.25,y,.035,.34,.63,(52,48,40),.0,0,r)
    return p
def pine():
    p=Plate(896,896);r=np.random.default_rng(31)
    for k in range(260):
        a=r.uniform(0,6.28);d=.44*r.uniform(0,1)**.6;L=.11;q=a+r.uniform(-.3,.3);z=.95-d*1.5
        p.box(.5+d*np.cos(a)-L/2,.5+d*np.sin(a)-.014,L,.028,max(.12,z),[(38,62,40),(50,78,46),(30,50,36),(62,88,52)][k%4],.0,0,q)
    return p
def seats():
    p=Plate(832,832);C=(70,92,118)
    for y in(.06,.53):
        p.box(.08,y,.84,.41,.35,C,.04,.05);p.box(.08,y,.2,.41,.75,(54,72,96),.04,.05);p.box(.1,y+.03,.1,.35,.85,(206,204,196),.02,.03);p.box(.3,y-.0,.55,.05,.6,(40,44,50),.02)
    return p
def strip(f,n):
    def g():return f()
    return g
B=', seen directly from above, orthographic top down view, straight overhead, isolated on a plain grey background, soft light from the top left, photorealistic, sharp fine detail'
N='perspective, side view, front view, three quarter view, horizon, people, text, watermark, cartoon, painting, blurry, plastic toy, lowres'
ITEMS={'boat':(boat,'old white wooden fishing motorboat with outboard motor'),'bale':(bale,'burlap wrapped smuggled bales tied with straps'),'pine':(pine,'dense green pine tree crown'),'seats':(seats,'two blue upholstered train seats with white headrest covers'),'truck':(truck,'olive green canvas covered military cargo truck, seen exactly from above'),'suv':(suv,'dark grey armoured off-road SUV with roof rails'),'log':(log,'fallen tree trunk with broken branches'),'bush':(bush,'dry mediterranean bush shrub'),'boulder':(boulder,'group of grey limestone boulders'),'clothes':(clothes,'clothes rack in a fashion shop, row of hanging jackets and shirts'),'showcase':(showcase,'jewellery shop glass display case with gold rings and gems on dark blue velvet'),'bench':(bench,'wooden slatted public bench with steel legs'),'washer':(washer,'white front loading industrial washing machine with round glass door'),'planter':(planter,'leafy green potted plant in a square stone planter'),'sandbags':(sandbags,'stacked beige burlap sandbags wall'),'tyres':(tyres,'three black rubber car tyres'),'genset':(genset,'olive green diesel power generator with ventilation grille and exhaust'),'hotelbed':(hotelbed,'hotel double bed with white sheets, two white pillows and a dark red bedspread'),'reception':(reception,'hotel reception desk of dark wood and marble with two monitors, a brass bell and a plant'),'teller':(teller,'bank teller counter with glass screen, monitors, papers and office chairs'),'labbench':(labbench,'white laboratory bench with microscope, centrifuge, coloured test tubes and a laptop'),
'stallm':(stallm,'market stall canvas awning with cream and dark red stripes, dusty'),'shopshelf':(shopshelf,'supermarket gondola shelf full of colourful packaged products'),'ammo':(ammo,'olive green military ammunition boxes stacked'),'cot':(cot,'army folding cot with olive blanket and pillow'),'minecart':(minecart,'rusty mine cart full of ore rocks'),'conftable':(conftable,'dark wood conference table with black leather chairs and papers'),'rack':(rack,'blue and orange steel warehouse pallet rack full of cardboard boxes'),'pallet':(pallet,'wooden pallet stacked with taped cardboard boxes'),'crates':(crates,'four stacked wooden shipping crates with nailed planks'),'drums':(drums,'three steel oil drums, blue and rusty'),
'forklift':(forklift,'yellow forklift truck with black overhead guard and two steel forks'),'jersey':(jersey,'concrete jersey traffic barrier with red and white stripes'),'workdesk':(workdesk,'cheap office desk with a computer monitor, keyboard, papers, coffee mug and a black office chair'),'serverbox':(serverbox,'black server cabinet top with ventilation slots'),'files':(files,'grey metal filing cabinet with folders and papers on top'),
'pool':(pool,'pool billiard table with green cloth, coloured balls and a cue'),'bar':(bar,'wooden pub bar counter with bottles, beer taps, a row of red leather bar stools and a back shelf full of liquor bottles'),'juke':(juke,'vintage jukebox with glowing amber lights and chrome'),'chopper':(chopper,'black chopper motorcycle with orange flames on the tank, wide chrome handlebar, leather seat and exhaust pipes'),
'chest':(chest,'red mechanic tool chest with spanners and screwdrivers on top'),'bunk':(bunk,'single metal bed with a white pillow, olive green blanket and a black jacket thrown on it'),'beer':(beer,'stack of plastic beer crates full of brown bottles'),'dining':(dining,'rectangular oak dining table set with white plates and a wooden fruit bowl, eight wooden chairs around it'),'tree':(tree,'round olive tree canopy, dense small silvery green leaves'),'island':(island,'white marble kitchen island with a steel sink, a wooden chopping board with tomatoes and an espresso machine'),'counter':(counter,'long kitchen worktop with a black gas hob, a steel sink, a toaster and a copper pot'),'safebox':(safebox,'heavy green steel office safe with a few papers on top'),'sofa3':(sofa3,'brown leather three seat sofa with soft creased seat cushions and a throw pillow'),'armchair':(armchair,'brown leather armchair with creased cushion'),'coffee':(coffee,'dark walnut coffee table with magazines and a glass ashtray'),
'car':(car,'black luxury sedan car, glossy paint, windscreen, sunroof'),'lounger':(lounger,'teak garden sun lounger with white padded cushions'),'hedge':(hedge,'clipped boxwood hedge, dense small green leaves'),
'desk':(desk,'mahogany executive desk with green leather top, papers, banker lamp, telephone and a black office chair'),'books':(books,'dark wooden bookcase filled with a row of old books'),'wardrobe':(wardrobe,'open wardrobe with a rail full of suits, shirts and coats on hangers'),'bike':(bike,'classic motorcycle with red fuel tank, chrome handlebar, black leather seat')}
if __name__=='__main__':
    J=[]
    for k in(sys.argv[1:] or ITEMS):
        f,t=ITEMS[k];p=f();p.render().save(f'out/b_{k}.png');Image.fromarray((p.m*255).astype('uint8')).save(f'out/m_{k}.png')
        for dn in(55,68):J.append(paint(p.render(),f'p_{k}_{dn}','a '+t+B,N,11,dn/100))
    fetch(J)
