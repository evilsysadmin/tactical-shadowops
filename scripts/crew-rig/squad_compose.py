# The crew's painted sheets, cut like the rivals' but written in the crew's own
# three files, 8 x 8 cells of 256 px.
from rival_compose import *
OUT=os.environ.get('CREW_OUT','../../public/art/crew/');NAME={'walk':'walk','run':'run','pose':'stance','sneak':'sneak'}
def clean(f,al):
    # The rim still carries backdrop: it takes the colour of the cloth beside it.
    inner=cv2.erode((al>.97).astype('uint8'),EL(3)).astype('float32');w=cv2.GaussianBlur(inner,(0,0),2.5)[...,None]
    near=cv2.GaussianBlur(f.astype('float32')*inner[...,None],(0,0),2.5)/(w+1e-4);k=((1-inner[...,None])*np.clip(w/.04,0,1));return f*(1-k)+near*k
def dress(f,al,ref):
    # Eight sheets of one person must wear the same clothes: the slow colour
    # comes from the body, folds and faces from the painting.
    r=np.array(ref);m=(r[...,3:]/255.).astype('float32');blur=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
    base=blur(r[...,:3].astype('float32')/255*m,6)/(blur(m,6)[...,None]+1e-3);av=al.astype('float32')[...,None];own=blur((f/255*av).astype('float32'),6)/(blur(av,6)[...,None]+1e-3)
    L,B,O=(cv2.cvtColor(x.clip(0,1).astype('float32'),cv2.COLOR_RGB2LAB) for x in(f/255,base,own))
    o=L.copy();o[...,0]=L[...,0]+.5*(B[...,0]-O[...,0])+5;o[...,1:]=L[...,1:]+.75*(B[...,1:]-O[...,1:])
    return cv2.cvtColor(o.clip([0,-127,-127],[100,127,127]).astype('float32'),cv2.COLOR_LAB2RGB).clip(0,1)*255
def one(a):
    who,act,d,c=a[:4];n,p=(act,c) if act!='pose' else (POSES[c],0);ref=render(who,n,p,d,384)[0]
    f,al=cellof(a[4] if len(a)>4 else f'out/{who}_{act}_{d}.png',c,ref);return finish(dress(clean(f,al),al,ref),al,256)
if __name__=='__main__':
    with Pool(int(os.environ.get('JOBS','2'))) as P:
        for who in(sys.argv[1:] or sorted(CREW,key=list(WHO).index)):
            for act in os.environ.get('ACTS','walk run pose sneak').split():
                o=Image.new('RGBA',(2048,2048))
                for i,m in enumerate(P.map(one,[(who,act,d,c) for d in range(8) for c in range(8)])):o.paste(m,(i%8*256,i//8*256))
                o.save(f'{OUT}{who}_{NAME[act]}_8x8.webp',quality=84,method=5,alpha_quality=85)
            print(who,flush=True)
