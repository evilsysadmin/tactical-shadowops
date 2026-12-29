#!/usr/bin/env python3
"""Add cover to the authored maps: more pieces, of more kinds, room by room.

Run once per art drop; the maps are the source of truth afterwards. A piece
never narrows a passage, never sits by a door, on a patrol leg or on anything
placed by hand, and goes where the floor is furthest from existing cover.
"""
import json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'src/maps'
SIZE={'barrels':(.8,.76),'pallets':(.86,.7),'sandbags':(.92,.62),'tyres':(.8,.76),'sofa':(.92,.66),'poolTable':(.94,.72),'barCounter':(.94,.7),'jukebox':(.62,.84),'planter':(.74,.8),'barrier':(.94,.6),'safe':(.7,.8),'generator':(.88,.72),'toolChest':(.76,.8),'motorbike':(.94,.68)}
THEME=[(r'BAR\b|TALLER.*BAR',['sofa','jukebox','barrels']),(r'TALLER|GARAJE|MANTENIMIENTO',['toolChest','tyres','motorbike']),(r'PATIO|PLAZA|JARD|CALLE|POZO',['planter','barrels','tyres']),
 (r'RECOGIDA|PASO|COLLADO|PISTA|EXCAVA|CAMPAMENTO|MERCADO|BASURERO|GARITA|CONTENEDORES',['sandbags','barrels','barrier','generator']),(r'ALMAC|MUELLE|CARGA|LOG.STICA|SERVICIO|DESPENSA|LAVANDER|COCINA|ACCESO|ENTRADA',['pallets','barrels','barrier']),
 (r'SUITE|SAL.N|BIBLIOTECA|VEST.BULO|RECEPCI|SALA P|LITERAS|DORMITORIO|MODA|JUGUETES|GALER|ESCUELA|CASA',['sofa','planter']),(r'DESPACHO|DIRECCI|C.MARA|JOYER|CAPITAN|OFICINA|MANDO|ARCHIVO|SEGURIDAD|VESTIDOR',['safe','sofa','planter']),(r'SERVIDORES|RADIO|EMISI|ANTENAS|CONTROL|COMUNIC|BIOLAB',['generator','toolChest'])]
OUTDOOR={'mountain-fort':['sandbags','barrier','barrels'],'desert-town':['sandbags','barrels','planter'],'sahel-mine':['barrels','generator','sandbags'],'docks':['pallets','barrels','barrier']}
HALL={'biker-club':['tyres','jukebox','sofa'],'biker-den':['tyres','barrels'],'villa':['sofa','planter'],'mall':['planter','sofa'],'bank':['planter','sofa'],'hotel':['planter','sofa'],'consulate':['planter','sofa'],'barracks':['sandbags','barrier']}
# Ground the opening lesson and its recorded walkthrough rely on.
KEEP={'black-envelope':[(0,0,20,13)]}
civ=re.findall(r"'([\w-]+)-v1':\[(.*?)\](?:,\n|\n)",(ROOT.parent/'civilians.js').read_text(),re.S)
CIV={k:[tuple(map(int,p)) for p in re.findall(r'\[(\d+),(\d+)\]',v)] for k,v in civ}
def legs(points):
    out=set()
    for a,b in zip(points,points[1:]+points[:1]):
        n=max(abs(a[0]-b[0]),abs(a[1]-b[1]),1)
        for i in range(n+1):out.add((round(a[0]+(b[0]-a[0])*i/n),round(a[1]+(b[1]-a[1])*i/n)))
    return out
def coords(v):
    if isinstance(v,dict):
        if 'x' in v and 'y' in v and 'text' not in v and 'radius' not in v:yield (int(v['x']),int(v['y']))
        for k,x in v.items():
            if k not in('rooms','zones','lights','interior','grid','furniture'):yield from coords(x)
    elif isinstance(v,list):
        if len(v)==2 and all(isinstance(n,(int,float)) for n in v):yield (int(v[0]),int(v[1]))
        else:
            for x in v:yield from coords(x)
def place(path):
    m=json.loads(path.read_text());name=path.stem;g=[list(r) for r in m['grid']];H,W=len(g),len(g[0])
    at=lambda x,y:g[y][x] if 0<=y<H and 0<=x<W else '#'
    rooms=[(r['x'],r['y'],r['text']) for r in m['rooms']]
    region={}
    for y in range(H):
        for x in range(W):
            if (x,y) in region or at(x,y) in '#+':continue
            k=len(region),;todo=[(x,y)];region[x,y]=k
            while todo:
                a,b=todo.pop()
                for p in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                    if p not in region and at(*p) not in '#+':region[p]=k;todo.append(p)
    label={}
    for x,y,t in rooms:
        for dy in(0,1,-1,2,-2):
            k=region.get((int(x),int(y)+dy))
            if k:label.setdefault(k,t.upper());break
    ban=set(coords(m))|set(CIV.get(name,[]))
    for loop in m['patrols']:ban|=legs([tuple(p) for p in loop])
    pts=CIV.get(name,[])
    for a,b in zip(pts[::2],pts[1::2]):ban|=legs([a,b])
    ban|={(int(x)+i,int(y)) for x,y,_ in rooms for i in (-1,0,1)}  # room names stay readable
    ex,ey=next((x,y) for y in range(H) for x in range(W) if g[y][x]=='E');ban|={(ex+i,ey+j) for i in range(-2,3) for j in range(-1,2)}  # the squad starts beside the exit
    for x,y,w,h in KEEP.get(name,[]):ban|={(i,j) for i in range(x,x+w) for j in range(y,y+h)}
    def fine(x,y):
        if at(x,y)!='.' or (x,y) in ban:return False
        ring=[(x-1,y-1),(x,y-1),(x+1,y-1),(x+1,y),(x+1,y+1),(x,y+1),(x-1,y+1),(x-1,y)]
        if any(at(*p) in '+ED' for p in ring):return False
        # Free ground all round, or a wall flush behind: the way past is never cut.
        solid=[at(*p) in '#F' for p in ring];turns=sum(solid[i]!=solid[i-1] for i in range(8))
        if turns>2:return False
        return True
    floor=sum(r.count('.') for r in g);want=round(floor/26);added=[];turn={}
    while len(added)<want:
        best=None
        for y in range(H):
            for x in range(W):
                if not fine(x,y):continue
                near=min([((x-p['x'])**2+(y-p['y'])**2)**.5 for p in m['furniture']]+[9]);walls=sum(at(x+dx,y+dy)=='#' for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
                # A corner shelters nobody; count the bare floor this piece would serve.
                if walls>1 or near<1.9:continue
                bare=sum(at(x+i,y+j) in '.ED' and region.get((x+i,y+j))==region[x,y] and min([max(abs(x+i-p['x']),abs(y+j-p['y'])) for p in m['furniture']]+[9])>1 for i in range(-2,3) for j in range(-2,3))
                same=sum(region[p['x'],p['y']]==region[x,y] for p in added);area=sum(k==region[x,y] for k in region.values())
                squeeze=sum(at(x+dx,y+dy)=='.' and at(x+2*dx,y+2*dy) in '#F' for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))
                score=bare+min(near,4)-3*walls-2*squeeze-same*90/area
                if best is None or score>best[0]:best=(score,x,y)
        if not best:break
        _,x,y=best;t=label.get(region[x,y],'');kinds=OUTDOOR.get(name) or next((k for r,k in THEME if re.search(r,t)),HALL.get(name,['barrels','pallets']))
        if 'PASILLO' in t:kinds=HALL.get(name,kinds)
        n=turn[region[x,y]]=turn.get(region[x,y],-1)+1;f=min(kinds,key=lambda k:(sum(p['frame']==k for p in added),kinds.index(k)));w,h=SIZE[f];g[y][x]='F';p={'x':x,'y':y,'frame':f,'w':w,'h':h};m['furniture'].append(p);added.append(p)
    m['grid']=[''.join(r) for r in g];return m,added,want
def rewrite(text,m,added):
    # Keep each file's own layout: only the grid rows and the new records change.
    i=text.index('"grid"');i=text.index('[',i);j=text.index(']',i);rows=iter(m['grid'])
    text=text[:i]+re.sub(r'"[^"]*"',lambda _:'"'+next(rows)+'"',text[i:j])+text[j:]
    i=text.index('"furniture"');i=text.index('[',i);j=text.index(']',i);old=text[i:j].rstrip()
    text=text[:i]+old+''.join(',\n  '+json.dumps(p) for p in added)+'\n '+text[j:];assert json.loads(text)==m;return text
if __name__=='__main__':
    for p in sorted(ROOT.glob('*.json')):
        m,added,want=place(p);print(p.stem,len(added),'/',want,' '.join(f"{a['frame']}@{a['x']},{a['y']}" for a in added))
        if '--write' in sys.argv:p.write_text(rewrite(p.read_text(),m,added))
