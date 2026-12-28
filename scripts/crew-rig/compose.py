import cv2,sys
from paint import *
N=256;OUT=sys.argv[1] if len(sys.argv)>1 else '../../public/art/crew/'
NAME={'run':'run','pose':'stance','sneak':'sneak'}
def one(a):
    who,act,d,c=a;n,p=(act,c) if act!='pose' else (POSES[c],0)
    ref=np.array(render(who,n,p,d,384)[0]);im=np.array(Image.open(f'out/{who}_{act}_{d}.png').convert('RGB'))[c//4*384:c//4*384+384,c%4*384:c%4*384+384]
    f=im.astype(float);e=f[...,2]-np.maximum(f[...,0],f[...,1]);al=np.clip(1.15-1.7*e/90,0,1);al=cv2.erode(al.astype('float32'),np.ones((2,2)))
    gate=cv2.GaussianBlur(cv2.dilate((ref[...,3]>90).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))).astype('float32'),(0,0),1.5);al*=gate
    f[...,2]=np.minimum(f[...,2],np.maximum(f[...,0],f[...,1])+4)
    # Folds and faces from the painting, colours from the body: nothing flickers.
    m=(ref[...,3:]/255.).astype('float32');rgb=ref[...,:3].astype('float32')/255*m;w=cv2.GaussianBlur(m,(0,0),4)[...,None]+1e-3;base=cv2.GaussianBlur(rgb,(0,0),4)/w
    L=cv2.cvtColor((f.clip(0,255)/255).astype('float32'),cv2.COLOR_RGB2LAB);B=cv2.cvtColor(base.clip(0,1).astype('float32'),cv2.COLOR_RGB2LAB)
    av=(al>.6);fine=L[...,0]-cv2.GaussianBlur(L[...,0]*av.astype('float32'),(0,0),9)/(cv2.GaussianBlur(av.astype('float32'),(0,0),9)+1e-3)
    o=np.dstack([np.clip(.45*L[...,0]+.55*(B[...,0]+fine*1.25)+3,0,100),.3*L[...,1]+.7*B[...,1],.3*L[...,2]+.7*B[...,2]]).astype('float32')
    c3=(cv2.cvtColor(o,cv2.COLOR_LAB2RGB).clip(0,1)*255);im=Image.fromarray(np.dstack([c3,al*255]).clip(0,255).astype('uint8'),'RGBA')
    pm=np.array(im).astype(float);pm[...,:3]*=pm[...,3:]/255;s=np.array(Image.fromarray(pm.clip(0,255).astype('uint8'),'RGBA').resize((N,N),Image.LANCZOS)).astype(float);s[...,:3]=np.where(s[...,3:]>0,s[...,:3]*255/np.maximum(s[...,3:],1),0)
    return Image.fromarray(s.clip(0,255).astype('uint8'),'RGBA')
if __name__=='__main__':
    with Pool(3) as P:
        for who in('vega','echo'):
            for act in('run','pose','sneak'):
                o=Image.new('RGBA',(N*8,N*8))
                for i,m in enumerate(P.map(one,[(who,act,d,c) for d in range(8) for c in range(8)])):o.paste(m,(i%8*N,i//8*N))
                o.save(f'{OUT}{who}_{NAME[act]}_8x8.webp',quality=84,method=5,alpha_quality=85)
    v=Image.new('RGB',(2048,2560),(90,100,90))
    for r,(f,row) in enumerate([('vega_run',0),('vega_run',1),('vega_run',2),('vega_run',6),('vega_stance',0),('vega_stance',2),('echo_run',1),('echo_run',3),('echo_stance',1),('echo_stance',2)]):
        a=Image.open(f'{OUT}{f}_8x8.webp').convert('RGBA').crop((0,row*N,N*8,row*N+N));v.paste(a,(0,r*N),a)
    v.save('view.png')
