"""Paint four recoil phases per stance, in the same eight headings as the crew."""
from paint import *
from squad_compose import clean, dress, finish, cellof

RECOIL=(1,.65,.3,0)
ACT['firecycle']='two rows of four animation frames, recoil recovery after firing an invisible weapon with both hands, standing in the upper row, kneeling in the lower row'

def phase(col):
    return ('crouchfirecycle' if col >= 4 else 'firecycle', RECOIL[col % 4])

def inputs(who,d):
    current=Image.open(f'../../public/art/crew/{who}_stance_8x8.webp').convert('RGBA')
    image=Image.new('RGB',(1536,768),BG)
    depth=Image.new('RGB',image.size)
    for c in range(8):
        n,p=phase(c)
        render(who,n,p,d,384)
        at=(c%4*384,c//4*384)
        depth.paste(render.depth.convert('RGB'),at)
        source=(6 if c>=4 else 2) if p>.5 else (5 if c>=4 else 1)
        frame=current.crop((source*256,d*256,(source+1)*256,(d+1)*256)).resize((384,384),Image.Resampling.LANCZOS)
        image.paste(frame,at,frame)
    return image,depth

def compose(who,d,path):
    frames=[]
    current=Image.open(f'../../public/art/crew/{who}_stance_8x8.webp').convert('RGBA')
    for c in range(8):
        if who in ('vega','echo') and c in (3,7):
            source=5 if c==7 else 1
            frames.append(current.crop((source*256,d*256,(source+1)*256,(d+1)*256)))
            continue
        n,p=phase(c)
        ref=render(who,n,p,d,384)[0]
        f,al=cellof(path,c,ref)
        frames.append(finish(dress(clean(f,al),al,ref),al,256))
    return frames

def atlas(who):
    sheet=Image.new('RGBA',(2048,2048))
    for d in range(8):
        row=Image.open(f'out/{who}_firecycle_row_{d}.png')
        sheet.paste(row,(0,d*256))
    sheet.save(f'../../public/art/crew/{who}_fire_8x8.webp',quality=84,method=5,alpha_quality=85)

def write_hands():
    hands={}
    for who in sorted(CREW,key=list(WHO).index):
        rows=[]
        for d in range(8):
            row=[]
            for c in range(8):
                name,p=phase(c);_,hand=build(who,name,p);x,y,_=project(hand['R'],d*pi/4)
                row.append([round(float(x)*.76/1.8*1000),round((float(y)*.76/1.8+.38)*1000)])
            rows.append(row)
        hands[who]=rows
    with open('../../src/fireHands.js','w') as stream:
        stream.write('// Grip coordinates for the four recoil phases, standing and kneeling.\nexport const FIRE_HANDS=Object.freeze('+json.dumps(hands,separators=(',',':'))+');\n')

if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    for who in sys.argv[1:] or sorted(CREW,key=list(WHO).index):
        dirs=[int(os.environ['FIRE_DIRECTION'])] if 'FIRE_DIRECTION' in os.environ else list(range(8))
        for d in dirs:
            path=f'out/{who}_firecycle_{d}.png'
            if not os.path.exists(path):
                image,depth=inputs(who,d)
                wait(*queue3(image,depth,who,'firecycle',d,7,path,den=.38,strength=.75))
            frames=compose(who,d,path)
            row=Image.new('RGBA',(2048,256))
            for i,frame in enumerate(frames):row.paste(frame,(i*256,0))
            row.save(f'out/{who}_firecycle_row_{d}.png')
            print(who,d,flush=True)
        if len(dirs)==8:atlas(who)
    write_hands()
