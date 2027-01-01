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
B=', seen directly from above, orthographic top down view, straight overhead, isolated on a plain grey background, soft light from the top left, photorealistic, sharp fine detail'
N='perspective, side view, front view, three quarter view, horizon, people, text, watermark, cartoon, painting, blurry, plastic toy, lowres'
ITEMS={'dining':(dining,'rectangular oak dining table set with white plates and a wooden fruit bowl, eight wooden chairs around it'),'tree':(tree,'round olive tree canopy, dense small silvery green leaves'),'island':(island,'white marble kitchen island with a steel sink, a wooden chopping board with tomatoes and an espresso machine'),'counter':(counter,'long kitchen worktop with a black gas hob, a steel sink, a toaster and a copper pot'),'safebox':(safebox,'heavy green steel office safe with a few papers on top'),'sofa3':(sofa3,'brown leather three seat sofa with soft creased seat cushions and a throw pillow'),'armchair':(armchair,'brown leather armchair with creased cushion'),'coffee':(coffee,'dark walnut coffee table with magazines and a glass ashtray'),
'car':(car,'black luxury sedan car, glossy paint, windscreen, sunroof'),'lounger':(lounger,'teak garden sun lounger with white padded cushions'),'hedge':(hedge,'clipped boxwood hedge, dense small green leaves'),
'desk':(desk,'mahogany executive desk with green leather top, papers, banker lamp, telephone and a black office chair'),'books':(books,'dark wooden bookcase filled with a row of old books'),'wardrobe':(wardrobe,'open wardrobe with a rail full of suits, shirts and coats on hangers'),'bike':(bike,'classic motorcycle with red fuel tank, chrome handlebar, black leather seat')}
if __name__=='__main__':
    J=[]
    for k in(sys.argv[1:] or ITEMS):
        f,t=ITEMS[k];p=f();p.render().save(f'out/b_{k}.png');Image.fromarray((p.m*255).astype('uint8')).save(f'out/m_{k}.png')
        for dn in(55,68):J.append(paint(p.render(),f'p_{k}_{dn}','a '+t+B,N,11,dn/100))
    fetch(J)
