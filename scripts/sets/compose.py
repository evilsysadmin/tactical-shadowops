# One painted picture per map: real floors, furniture over its own tiles,
# contact shadows and the room's lamps. Walls and doors stay transparent.
import json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageChops
T=80
def tex(n,tiles,bright=1,sat=1,rot=0):
    a=Image.open(f'out/f_{n}.png').convert('RGB').resize((tiles*T,)*2,Image.LANCZOS)
    if rot:a=a.rotate(rot)
    return ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(bright)).enhance(sat)
class Map:
    def __init__(s,path):
        s.m=json.load(open(path));s.g=s.m['grid'];s.h,s.w=len(s.g),len(s.g[0]);s.im=Image.new('RGB',(s.w*T,s.h*T));s.a=Image.new('L',s.im.size,0)
        d=ImageDraw.Draw(s.a)
        for y,r in enumerate(s.g):
            for x,c in enumerate(r):
                if c not in'#+':d.rectangle([x*T,y*T,x*T+T-1,y*T+T-1],fill=255)
    def floor(s,t,x,y,w,h):
        # mirrored repeats: no visible seam where the picture starts again
        n=t.size[0]
        for j in range(0,int(h*T),n):
            for i in range(0,int(w*T),n):
                q=t
                if (i//n)%2:q=q.transpose(Image.FLIP_LEFT_RIGHT)
                if (j//n)%2:q=q.transpose(Image.FLIP_TOP_BOTTOM)
                s.im.paste(q.crop((0,0,min(n,int(w*T)-i),min(n,int(h*T)-j))),(int(x*T)+i,int(y*T)+j))
    def put(s,f,cx,cy,w,rot=0,h=None,mask=None,crop=None,bright=1,lift=.09):
        a=Image.open(f'out/{f}.png').convert('RGB');k=Image.open(f'out/{mask}.png').convert('L').resize(a.size) if isinstance(mask,str) else mask(a) if mask else Image.new('L',a.size,255)
        if crop:b=[int(v*n) for v,n in zip(crop,a.size*2)];a,k=a.crop(b),k.crop(b)
        bb=k.getbbox();a,k=a.crop(bb),k.crop(bb);h=h or w*a.size[1]/a.size[0];z=(max(1,int(w*T)),max(1,int(h*T)));a,k=a.resize(z,Image.LANCZOS),k.resize(z,Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))
        if rot:a,k=a.rotate(rot,expand=True,resample=Image.BICUBIC),k.rotate(rot,expand=True,resample=Image.BICUBIC)
        a=ImageEnhance.Brightness(a).enhance(bright);x,y=int(cx*T-a.size[0]/2),int(cy*T-a.size[1]/2)
        sh=Image.new('L',s.im.size,0)
        for n,o in((3,.75),(int(lift*T),.5)):
            l=Image.new('L',s.im.size,0);l.paste(k.point(lambda v:int(v*o)),(x+n,y+n));sh=ImageChops.lighter(sh,l.filter(ImageFilter.GaussianBlur(n*.8+1)))
        s.im.paste((8,9,12),(0,0),sh);s.im.paste(a,(x,y),k)
    def light(s,base=.5,lamps=()):
        W,H=s.im.size;y,x=np.mgrid[0:H,0:W].astype('float32');L=np.ones((H,W,3),'float32')*base*np.array([.86,.95,1.08])
        for lx,ly,r,c,st in lamps:
            d=np.clip(1-np.hypot(x-lx*T,y-ly*T)/(r*T),0,1)**1.6;L+=d[...,None]*np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])*st
        # walls keep light out of the corners
        o=255-np.asarray(s.a.filter(ImageFilter.GaussianBlur(9)),'float32');L*=(1-o/255*.75)[...,None]
        s.im=Image.fromarray(np.clip(np.asarray(s.im,'float32')*L,0,255).astype('uint8'))
    def save(s,out):
        o=s.im.convert('RGBA');o.putalpha(s.a);o.save(out,quality=82,method=6,alpha_quality=90);return o
def notgrey(t=26,soft=10):
    # cut from a grey studio backdrop: what differs from the corner colour
    def f(a):
        v=np.asarray(a,'float32');c=np.median(np.concatenate([v[:12].reshape(-1,3),v[-12:].reshape(-1,3)]),0);d=np.abs(v-c).max(2)
        k=Image.fromarray((np.clip((d-t)/soft,0,1)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9));return k
    return f
