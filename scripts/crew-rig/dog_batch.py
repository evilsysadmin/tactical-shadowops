"""Eight-direction security dog, with a rig for a repeatable four-beat gait."""
import rig
import paint
from paint import *
from rival_compose import cut, finish, cv2, EL

TAN=(166,109,55);BLACK=(39,35,28);DARK=(86,57,38)
CELL=192
POSE_NAMES=('alert','trot0','trot1','trot2','trot3','sniff','bite','down')
WHO['security_dog']='adult German shepherd guard dog, black saddle and tan legs, upright triangular ears, pointed dark muzzle, realistic short dense fur, no collar, no accessories'
ACT['dog']='eight full body frames of the same German shepherd dog in an animation sprite sheet, alert standing, four distinct trotting gait phases, sniffing with head down, lunging forward, resting on its side'
paint.STYLE='photorealistic photograph of a real German shepherd dog, individual strands of dense natural black and tan fur, realistic eyes and muzzle, anatomically correct legs and paws, soft studio lighting, plain solid blue background, no illustration'

def dog_build(who,name,p=0):
    spheres=[]
    def ball(point,r,c):spheres.append((*point,r,*c))
    def segment(a,b,ra,rb,color,n=18):
        a,b=np.array(a),np.array(b)
        for t in np.linspace(0,1,n):ball(a+(b-a)*t,ra+(rb-ra)*t,color)
    down=name=='down';run=name.startswith('trot');sniff=name=='sniff';bite=name=='bite'
    phase=int(name[-1])*pi/2 if run else 0
    bob=.035*cos(phase*2) if run else 0
    z=.76+bob if not down else .22
    shift=.13 if bite else 0
    shoulder=np.array([.38+shift,0,z]);rump=np.array([-.37+shift,0,z-.10]);
    segment(rump,shoulder,.19,.23,TAN)
    segment(rump+[0,0,.12],shoulder+[0,0,.11],.16,.19,BLACK)
    segment(shoulder,shoulder+[.13,0,.26 if not sniff else -.12],.21,.17,TAN)
    head=shoulder+np.array([.25 if not sniff else .38,0,.33 if not sniff else -.32])
    if down:head=shoulder+np.array([.3,0,-.015])
    if bite:head+=np.array([.15,0,-.06])
    ball(head,.16,DARK);ball(head+[.05,0,.035],.145,BLACK)
    segment(head+[.06,0,-.045],head+[.27,0,-.07],.105,.075,BLACK,12)
    ball(head+[.29,0,-.07],.065,BLACK)
    for side in (-1,1):
        root=head+[-.05,side*.09,.10];tip=root+[-.035,side*.035,.27 if not down else .10]
        segment(root,tip,.075,.012,BLACK,15);ball(head+[.09,side*.13,.025],.025,BLACK)
    tail=rump+[-.20,0,.03]
    segment(tail,tail+[-.26,.04*sin(phase),-.16],.105,.07,BLACK)
    segment(tail+[-.26,.04*sin(phase),-.16],tail+[-.42,.09*sin(phase),-.36 if not down else -.02],.07,.025,DARK)
    for front in (False,True):
        for side in (-1,1):
            root=(shoulder if front else rump)+[0,side*.15,-.02]
            clock=phase+(0 if (front==(side==1)) else pi)
            forward=.30*cos(clock) if run else (.28 if bite and front else 0)
            lift=.22*max(0,sin(clock)) if run else 0
            paw=np.array([(shoulder if front else rump)[0]+forward+(0 if front else -.1),side*.16,.07+lift])
            if down:paw=np.array([root[0]+(.20 if front else -.19),side*.32,.07])
            knee=(root+paw)*.5+np.array([.08 if front else -.12,0,.015])
            segment(root,knee,.10 if front else .145,.07,TAN)
            segment(knee,paw,.075,.045,TAN)
            segment(paw,paw+[.095,0,-.012],.055,.055,TAN,6)
    return np.array(spheres),{}

rig.build=dog_build

def inputs(d):
    image=Image.new('RGB',(1536,768),BG);depth=Image.new('RGB',image.size)
    with Image.open('../../public/art/enemies/security-dog.webp') as original:
        source=original.crop((0 if d in (0,4) else 256,0,256 if d in (0,4) else 512,256)).convert('RGBA')
    source=source.crop(source.getchannel('A').getbbox())
    if d in (3,4,5):source=source.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    for c,pose in enumerate(POSE_NAMES):
        ref,_=rig.render('security_dog',pose,0,d,384,tall=.62)
        bounds=ref.getchannel('A').getbbox();at=(c%4*384,c//4*384)
        frame=source.resize((bounds[2]-bounds[0],bounds[3]-bounds[1]),Image.Resampling.LANCZOS)
        image.paste(frame,(at[0]+bounds[0],at[1]+bounds[1]),frame);depth.paste(rig.render.depth.convert('RGB'),at)
    return image,depth

def compose(d,path):
    row=Image.new('RGBA',(8*CELL,CELL));sheet=np.array(Image.open(path).convert('RGB'))
    for c,pose in enumerate(POSE_NAMES):
        x,y=c%4*384,c//4*384;frame=sheet[y:y+384,x:x+384].astype('float32')
        # Fur is black or tan; a blue-screen key can keep all four paws even
        # where the painter has shifted them away from the guide skeleton.
        excess=frame[...,2]-np.maximum(frame[...,0],frame[...,1])
        mask=cv2.morphologyEx((excess<32).astype('uint8'),cv2.MORPH_CLOSE,EL(5))
        n,labels,stats,_=cv2.connectedComponentsWithStats(mask)
        if n>1:mask=(labels==1+np.argmax(stats[1:,cv2.CC_STAT_AREA])).astype('uint8')
        f,al=cut(frame,mask*255)
        row.paste(finish(f,al,CELL),(c*CELL,0))
    return row

def down_inputs():
    image=Image.new('RGB',(1536,768),BG);depth=Image.new('RGB',image.size)
    source=compose(0,'out/security_dog_motion_0.png').crop((7*CELL,0,8*CELL,CELL))
    source=source.crop(source.getchannel('A').getbbox())
    for d in range(8):
        ref,_=rig.render('security_dog','down',0,d,384,tall=.62)
        bounds=ref.getchannel('A').getbbox();at=(d%4*384,d//4*384)
        frame=source.resize((bounds[2]-bounds[0],bounds[3]-bounds[1]),Image.Resampling.LANCZOS)
        if d in (3,4,5):frame=frame.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        image.paste(frame,(at[0]+bounds[0],at[1]+bounds[1]),frame)
        depth.paste(rig.render.depth.convert('RGB'),at)
    return image,depth

def assemble(atlas):
    # The dedicated resting sheet makes the down state easy to read on the field.
    path='out/security_dog_down.png'
    if not os.path.exists(path):
        ACT['dogdown']='eight separate views of the same German shepherd lying completely flat on its side, sleeping, paws stretched out on the ground, head and muzzle resting on the ground, relaxed, no standing, no sitting, no blood, realistic animal photography'
        paint.VIEW[0]='eight different directions viewed from above at a three quarter tactical game angle'
        image,depth=down_inputs();wait(*queue2(image,depth,'security_dog','dogdown',0,.75,79,path,strength=.9))
    row=compose(0,path)
    # The painter flipped the side and rear diagonal views; preserve the headings.
    for d,source in enumerate((4,1,2,3,0,7,6,5)):
        frame=row.crop((source*CELL,0,(source+1)*CELL,CELL))
        atlas.paste(frame,(7*CELL,d*CELL))
    atlas.save('../../public/art/enemies/security-dog-motion.webp',quality=84,method=5,alpha_quality=85)

if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    dirs=[int(os.environ['DOG_DIRECTION'])] if 'DOG_DIRECTION' in os.environ else list(range(8))
    atlas=Image.new('RGBA',(CELL*8,CELL*8))
    for d in dirs:
        path=f'out/security_dog_motion_{d}.png'
        if not os.path.exists(path):
            image,depth=inputs(d)
            wait(*queue2(image,depth,'security_dog','dog',d,.62,18,path,strength=.85))
        row=compose(d,path);row.save(f'out/security_dog_motion_row_{d}.png');atlas.paste(row,(0,d*CELL));print(d,flush=True)
    if len(dirs)==8:assemble(atlas)
