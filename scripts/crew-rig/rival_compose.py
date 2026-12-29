# The painted sheets cut out along the rig and gathered into one sheet per rival.
import cv2,sys
from paint import *
N=192;OUT=os.environ.get('CREW_OUT','../../public/art/enemies/')
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def cut(im,ref,denim=False):
    f=im.astype('float32');body=(ref>90).astype('uint8');near=cv2.dilate(body,EL(15));far=1-cv2.dilate(body,EL(25))
    # The backdrop from its nearest clear pixels; from further away inside pockets.
    F=far.astype('float32');bg=None
    for k in(301,151,61):
        w=cv2.blur(F,(k,k));e=cv2.blur(f*F[...,None],(k,k))/(w[...,None]+1e-4);m=np.clip((w-.02)/.06,0,1)[...,None];bg=e if bg is None else bg*(1-m)+e*m
    a=cv2.cvtColor(f/255,cv2.COLOR_RGB2LAB);b=cv2.cvtColor(bg.clip(0,255)/255,cv2.COLOR_RGB2LAB)
    # A floor shadow is the same blue, only darker: weigh hue over lightness.
    d=np.sqrt((.35*(a[...,0]-b[...,0]))**2+(a[...,1]-b[...,1])**2+(a[...,2]-b[...,2])**2)
    # As blue as the backdrop or bluer is backdrop, however dark: no cloth is.
    q=(b[...,1]**2+b[...,2]**2)+1;t=(a[...,1]*b[...,1]+a[...,2]*b[...,2])/q;off=np.abs(a[...,1]*b[...,2]-a[...,2]*b[...,1])/np.sqrt(q);open_=cv2.dilate(body,EL(7))==0;d=np.where((t>.72)|(open_&(t>.3)&(off<14)),np.minimum(d,off*.6),d)
    al=np.clip((d-9)/16,0,1);al=np.maximum(al,cv2.erode(body,EL(9)).astype('float32')*(1-np.clip((t-.6)/.12,0,1)))
    # Jeans are as blue as the backdrop: well inside the body, trust the body.
    if denim:al=np.maximum(al,cv2.erode(body,EL(11)).astype('float32'))
    al=cv2.GaussianBlur(cv2.erode(al.astype('float32'),EL(2)),(0,0),.6)*cv2.GaussianBlur(near.astype('float32'),(0,0),1.5)
    f=((f-bg*(1-al[...,None]))/np.maximum(al[...,None],.15)).clip(0,255)
    edge=(al<.95)&(al>0);cap=np.maximum(f[...,0],f[...,1])+10;f[...,2]=np.where(edge,np.minimum(f[...,2],cap),f[...,2])
    return f,al
def cellof(path,c,ref,denim=False):
    im=np.array(Image.open(path).convert('RGB'))[c//4*384:c//4*384+384,c%4*384:c%4*384+384];return cut(im,np.array(ref)[...,3],denim)
def settle(f,al,ref):
    r=np.array(ref);m=(r[...,3:]/255.).astype('float32');w=cv2.GaussianBlur(m,(0,0),7)[...,None]+1e-3;base=cv2.GaussianBlur(r[...,:3].astype('float32')/255*m,(0,0),7)/w
    av=al.astype('float32')[...,None];own=cv2.GaussianBlur(f/255*av,(0,0),7)/(cv2.GaussianBlur(av,(0,0),7)[...,None]+1e-3)
    L,B,O=(cv2.cvtColor(x.clip(0,1).astype('float32'),cv2.COLOR_RGB2LAB) for x in(f/255,base,own))
    # Keep the painting; only its slow colour drift is pulled towards the body.
    o=L.copy();o[...,0]=L[...,0]+.3*(B[...,0]-O[...,0])+4;o[...,1:]=L[...,1:]+.45*(B[...,1:]-O[...,1:])
    return cv2.cvtColor(o.clip([0,-127,-127],[100,127,127]).astype('float32'),cv2.COLOR_LAB2RGB).clip(0,1)*255
def finish(c3,al,n=N):
    s=np.dstack([c3*al[...,None],al*255]).clip(0,255).astype('uint8');s=np.array(Image.fromarray(s,'RGBA').resize((n,n),Image.LANCZOS)).astype(float)
    s[...,:3]=np.where(s[...,3:]>0,s[...,:3]*255/np.maximum(s[...,3:],1),0);return Image.fromarray(s.clip(0,255).astype('uint8'),'RGBA')
def one(a):
    who,act,d,c=a[:4];n,p=(act,c) if act!='pose' else (POSES[c],0);ref=render(who,n,p,d,384)[0]
    f,al=cellof(a[4] if len(a)>4 else f'out/{who}_{act}_{d}.png',c,ref,any(w in WHO[who] for w in('jeans','denim','police','gendarme')));return finish(settle(f,al,ref),al)
if __name__=='__main__':
    with Pool(int(os.environ.get('JOBS','2'))) as P:
        for who in sys.argv[1:]:
            o=Image.new('RGBA',(N*16,N*12))
            for i,m in enumerate(P.map(one,[(who,act,d,c) for act in('walk','run','pose') for d in range(8) for c in range(8)])):o.paste(m,(i%16*N,i//16*N))
            o.save(f'{OUT}{who}_motion.webp',quality=84,method=5,alpha_quality=85);print(who,flush=True)
