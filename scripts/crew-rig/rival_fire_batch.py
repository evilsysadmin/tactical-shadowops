"""Paint recoil recovery from the existing armed rivals' stance cells."""
from fire_batch import phase, queue3, wait, render, build, project, pi, Image, BG, os, sys, json
from rival_compose import cellof, settle, finish, WHO

SOURCE_CELL=192
CELL=160
LOOKS=('street_thug','street_thug_b','street_thug_c','street_soldier','street_soldier_b','street_lieutenant','private_guard','private_guard_b','bodyguard','bodyguard_b','police_mossos','police_urbana')

def stance(who,d,c):
    with Image.open(f'../../public/art/enemies/{who}_motion.webp') as sheet:
        i=128+d*8+c
        x,y=i%16*SOURCE_CELL,i//16*SOURCE_CELL
        return sheet.crop((x,y,x+SOURCE_CELL,y+SOURCE_CELL)).convert('RGBA')

def inputs(who,d):
    image=Image.new('RGB',(1536,768),BG)
    depth=Image.new('RGB',image.size)
    for c in range(8):
        n,p=phase(c);render(who,n,p,d,384)
        at=(c%4*384,c//4*384);depth.paste(render.depth.convert('RGB'),at)
        source=(6 if c>=4 else 2) if p>.5 else (5 if c>=4 else 1)
        frame=stance(who,d,source).resize((384,384),Image.Resampling.LANCZOS)
        image.paste(frame,at,frame)
    return image,depth

def compose(who,d,path):
    row=Image.new('RGBA',(8*CELL,CELL))
    for c in range(8):
        n,p=phase(c);ref=render(who,n,p,d,384)[0]
        f,al=cellof(path,c,ref,any(w in WHO[who] for w in ('jeans','denim','police','gendarme')))
        frame=finish(settle(f,al,ref),al,CELL)
        row.paste(frame,(c*CELL,0))
    return row

def write_hands():
    hands={}
    for who in LOOKS:
        rows=[]
        for d in range(8):
            row=[]
            for c in range(8):
                name,p=phase(c);_,hand=build(who,name,p);x,y,_=project(hand['R'],d*pi/4)
                row.append([round(float(x)*.76/1.8*1000),round((float(y)*.76/1.8+.38)*1000)])
            rows.append(row)
        hands[who]=rows
    with open('../../src/rivalFireHands.js','w') as stream:
        stream.write('// Grip coordinates for the street rivals’ standing and kneeling firing phases.\nexport const RIVAL_FIRE_HANDS=Object.freeze('+json.dumps(hands,separators=(',',':'))+');\n')

if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    for who in sys.argv[1:] or LOOKS:
        dirs=[int(os.environ['FIRE_DIRECTION'])] if 'FIRE_DIRECTION' in os.environ else list(range(8))
        sheet=Image.new('RGBA',(8*CELL,8*CELL))
        for d in dirs:
            path=f'out/{who}_firecycle_{d}.png';rowpath=f'out/{who}_firecycle_row_{d}.png'
            if not os.path.exists(path):
                image,depth=inputs(who,d)
                wait(*queue3(image,depth,who,'firecycle',d,7,path,den=.38,strength=.75))
            row=Image.open(rowpath) if os.path.exists(rowpath) else compose(who,d,path)
            row.save(rowpath);sheet.paste(row,(0,d*CELL));print(who,d,flush=True)
        if len(dirs)==8:sheet.save(f'../../public/art/enemies/{who}_fire.webp',quality=84,method=5,alpha_quality=85)
    write_hands()
