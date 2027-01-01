import sys,os
W=sys.argv[1];which=sys.argv[2:] or ['barracks','desert-town','mountain-fort','radio-station','rail-yard','sahel-mine','warehouse-expanded'];sys.argv=['x','']
from compose import *
def kitp(m):
    def P(n,x,y,w,r=0,h=None,b=1,crop=None,v='55'):
        m.put(f'p_{n}_{v}',x,y,w,r,h=h,mask='m_'+n,bright=b,crop=crop)
    return P
DESK=(0,0,1,.645)
def rugs(m,x,y,w,h,c,e):
    d=ImageDraw.Draw(m.im);q=lambda k:[int((x+k)*T),int((y+k)*T),int((x+w-k)*T),int((y+h-k)*T)]
    d.rectangle(q(0),fill=c);d.rectangle(q(.09),outline=e,width=4);d.rectangle(q(.2),outline=e,width=2)
    a=np.asarray(m.im).copy();X0,Y0,X1,Y1=q(0);n=np.random.default_rng(3).normal(0,7,(Y1-Y0,X1-X0,1));a[Y0:Y1,X0:X1]=np.clip(a[Y0:Y1,X0:X1]+n,0,255);m.im.paste(Image.fromarray(a))

def stripes(m,l,c=(206,202,190,110)):
    d=ImageDraw.Draw(m.im,'RGBA')
    for x0,y0,x1,y1 in l:d.line([x0*T,y0*T,x1*T,y1*T],fill=c,width=5)

def ground(w,h,seed,lo,hi,pebbles=.0,peb=(120,112,100),grass=0,tracks=()):
    # open ground without a repeat: slow stains, fine grain, loose stones, wheel marks
    r=np.random.default_rng(seed);W,H=int(w*T),int(h*T);n=np.zeros((H,W),'float32');a=1.;tot=0
    for c in(420,190,80,34,14,6):
        q=r.random((H//c+3,W//c+3)).astype('float32');im=Image.fromarray(q).resize(((W//c+3)*c,(H//c+3)*c),Image.BICUBIC);n+=a*np.asarray(im)[:H,:W];tot+=a;a*=.62
    n=np.clip((n/tot-.5)*1.9+.5,0,1)[...,None];v=np.array(lo)*(1-n)+np.array(hi)*n+r.normal(0,5.5,(H,W,1))
    im=Image.fromarray(np.clip(v,0,255).astype('uint8'));d=ImageDraw.Draw(im,'RGBA')
    for x0,y0,x1,y1 in tracks:
        for o in(-13,13):
            pts=[((x0+(x1-x0)*t/24)*T+(o if y0==y1 else 0)*0+(o if x0==x1 else 0)+6*np.sin(t*.7),(y0+(y1-y0)*t/24)*T+(o if y0==y1 else 0)+6*np.sin(t*.7)) for t in range(25)]
            d.line(pts,fill=(20,14,8,46),width=11);d.line(pts,fill=(255,240,210,16),width=3)
    for _ in range(int(w*h*pebbles)):
        x,y,s=r.integers(0,W),r.integers(0,H),r.integers(2,7);k=r.integers(-26,20);c=tuple(int(np.clip(u+k,0,255)) for u in peb)
        d.ellipse([x-s+2,y-s*.7+3,x+s+2,y+s*.7+3],fill=(0,0,0,90));d.ellipse([x-s,y-s*.7,x+s,y+s*.7],fill=c+(255,));d.ellipse([x-s*.5,y-s*.5,x+s*.2,y],fill=(255,255,255,26))
    for _ in range(int(w*h*grass)):
        x,y=r.integers(0,W),r.integers(0,H)
        for _ in range(9):d.line([x,y,x+r.integers(-9,10),y+r.integers(-9,10)],fill=(92+int(r.integers(-16,24)),98,52,200),width=2)
    return im
AUTO={'crate':('crates',.96,None),'pallets':('pallet',.97,None),'barrels':('drums',.97,None),'sandbags':('sandbags',1.04,.62),'barrier':('jersey',1.1,.5),'desk':('workdesk',.98,None),'cabinet':('files',.9,None),'server':('serverbox',.88,None),'generator':('genset',.95,None),'tyres':('tyres',.95,None),'toolChest':('chest',.92,None),'lowCabinet':('ammo',.94,None),'planter':('planter',.94,None),'safe':('safebox',.9,None),'sofa':('sofa3',.98,.72)}
def auto(m,over={},skip=()):
    P=kitp(m)
    for f in m.m['furniture']:
        x,y=f['x'],f['y']
        if (x,y) in skip:continue
        o=over.get((x,y))or over.get(f['frame'])or AUTO[f['frame']];n,w,hh=o[:3];k=(x*7+y*13)
        r=o[3] if len(o)>3 else (k%4)*90 if n in('crates','drums','tyres','planter','pallet','ammo') else 90*(k%2) if n in('jersey','sandbags') else 0
        P(n,x+.5,y+.5,w,r,hh,1.25 if n=='serverbox' else 1,None,'68' if k%2 and n not in('workdesk',) else '55')
    return P
def barracks(m):
    w=tex('ware',5,.8,.6);pl=tex('parquet',4,.72,.6);v=tex('vinyl',4,.85,.7)
    m.floor(w,0,0,22,15);m.floor(pl,5.5,0,8,6.5);m.im.paste(ground(22,4,4,(78,68,54),(120,106,84),2,grass=.7,tracks=[(0,1.2,22,1.2)]),(0,int(6.5*T)));m.floor(tex('kitchen',4,.75,.5),0,10,7.5,5);m.floor(v,7.5,10,6,5);m.floor(tex('walnut',4,.85),13.5,10,8.5,5)
    rugs(m,15.2,11.2,4,1.6,(62,74,50),(150,140,112))
    auto(m,{(x,y):('bunk',.99,.6,0) for x in(7,9,11) for y in(2,4)}|{(3,4):('ammo',.94,None)})
    return .74,[(2.6,3,3.2,'#dfe8ee',.5),(9.5,3,4,'#ffdca8',.6),(17.5,3,4,'#dce8ee',.7),(5,8.4,4.4,'#c4d4e6',.45),(12,8.4,4.4,'#c4d4e6',.5),(18.5,8.4,4,'#c4d4e6',.45),(3.6,12,3.2,'#ffe2b6',.6),(10.3,12,3,'#8fd0e6',.65),(17.4,12,3.7,'#ffc680',.85)]
def desert_town(m):
    d=tex('terracotta',3,.72,.55);m.im.paste(ground(26,17,11,(150,122,84),(198,170,124),2.2,(150,134,108),.12,[(0,10.4,26,10.4),(3.4,0,3.4,14)]),(0,0));m.floor(d,6.2,4.5,7.3,4.5);m.floor(tex('terracotta',3,.8,.7),17.5,0,8.5,6.5);m.floor(d,18.5,11.5,7.5,5);None
    rugs(m,20.9,1.3,3.5,3.9,(112,42,34),(196,160,100))
    auto(m,{'lowCabinet':('stallm',1.12,1.1,0),(20,13):('stallm',1.1,1.1,0),(23,13):('crates',.96,None,0)})
    return .95,[(4,3,4.6,'#ffe2b0',.3),(13,2.5,4.6,'#ffe2b0',.3),(21.5,3,3.6,'#ffb766',.6),(9,6.4,3.6,'#ffd9a0',.4),(12,10.5,5,'#ffe2b0',.3),(20,9,4.6,'#ffe2b0',.3),(22,13.6,3.4,'#ffd090',.45)]
def mountain_fort(m):
    m.im.paste(ground(28,17,21,(74,74,74),(128,124,116),9,(118,116,112),.5,[(0,13,24,13)]),(0,0));m.floor(tex('ware',5,.72,.5),11.5,6.5,8,5.2);m.floor(tex('walnut',4,.8),19,6.5,9,5.2)
    rugs(m,20.3,7.2,4.6,3.4,(62,74,50),(150,140,112));auto(m,{(14,8):('cot',1.0,.6,0),(14,10):('cot',1.0,.6,0)})
    return .84,[(4,3,4.6,'#c8d8ea',.35),(14,3,4.6,'#c8d8ea',.35),(23,2.6,4.2,'#c8d8ea',.35),(5,9,4.8,'#c8d8ea',.35),(15.3,8.8,3.6,'#ffd59a',.6),(23,8.8,4,'#ffc27a',.8),(10,14,5,'#c8d8ea',.3),(20,14,5,'#c8d8ea',.3)]
def radio_station(m):
    w=tex('ware',5,.8,.6);m.floor(w,0,0,26,15);m.floor(tex('labtile',4,.56,.5),6.5,0,9,6.5);m.floor(tex('steel',4,.72,.5),15.5,0,6,6.5);m.floor(tex('garage',5,.6,.4),21.5,0,4.5,6.5);m.floor(tex('vinyl',4,.8,.7),0,6.5,26,3);m.floor(tex('oily',5,.9,.7),0,9.5,7.5,5);m.floor(tex('parquet',4,.75,.7),7.5,9.5,9,5);m.floor(tex('garage',5,.8,.5),16.5,9.5,9.5,5)
    auto(m,{(10,11):('bunk',1.0,.6,0),(13,11):('bunk',1.0,.6,0),(10,5):('serverbox',.88,None,0),(12,5):('serverbox',.88,None,0)})
    return .74,[(3.5,3,3.8,'#dfe8ee',.5),(11,3,4,'#8fc6ea',.75),(18.5,3,3.6,'#ffcf94',.5),(23.5,3,3,'#9fc0dc',.5),(6,8,4,'#ffe2b6',.45),(14,8,4,'#ffe2b6',.45),(21.5,8,4,'#ffe2b6',.45),(3.5,11.7,3.4,'#e6ecf0',.65),(12,11.7,3.6,'#ffd09a',.7),(21,11.7,4.2,'#e6ecf0',.6)]
def rail_yard(m):
    m.im.paste(ground(28,18,31,(62,60,58),(104,100,94),44,(104,100,96)),(0,0));m.floor(tex('garage',5,.55,.35),23.5,0,4.5,18);m.floor(tex('vinyl',4,.85,.7),11.5,6.5,4.5,2.4)
    d=ImageDraw.Draw(m.im,'RGBA');r=np.random.default_rng(1)
    for y in(3,5,11,15):
        for x in range(1*T,23*T,34):c=int(r.integers(44,66));d.rectangle([x,int(y*T+10),x+15,int(y*T+70)],fill=(c+14,c,c-12,255));d.rectangle([x,int(y*T+70),x+15,int(y*T+74)],fill=(10,10,10,120))
        for q in(20,54):d.rectangle([T,y*T+q,23*T,y*T+q+6],fill=(92,84,78,255));d.rectangle([T,y*T+q+1,23*T,y*T+q+3],fill=(184,182,178,255));d.rectangle([T,y*T+q+6,23*T,y*T+q+11],fill=(6,6,8,110))
    auto(m);return .7,[(4,2.5,4.4,'#ffd089',.55),(13,2.5,4.4,'#9fc0dc',.45),(21,2.5,4,'#ffd089',.5),(13.3,7.6,2.8,'#ffe0b0',.9),(5,8.5,4.4,'#9fc0dc',.45),(20,8,4.2,'#ffd089',.55),(6,13,4.6,'#ffd089',.5),(16,13,4.6,'#9fc0dc',.45),(25.6,8.5,4,'#dfe8ee',.5),(12,16,4,'#ffd089',.4)]
def sahel_mine(m):
    m.im.paste(ground(30,18,41,(146,110,72),(190,152,104),3,(140,118,92),.15,[(0,6.4,20,6.4),(9,6,9,18)]),(0,0));m.floor(tex('terracotta',3,.68,.5),10.5,1.5,6,4);m.im.paste(ground(13.5,7,42,(98,76,58),(150,118,88),14,(128,108,90),0,[(0,2.2,13.5,2.2)]),(int(16.5*T),0));m.floor(tex('terracotta',3,.75,.6),20.5,7.5,9.5,6)
    auto(m,{(20,3):('minecart',1.1,.62,0),(19,5):('minecart',1.1,.62,0),(25,1):('minecart',1.1,.62,0),(7,7):('cot',1.05,.62,0),(10,7):('cot',1.05,.62,0),(7,13):('cot',1.05,.62,0),(3,7):('sandbags',1.04,.62,0)})
    return .95,[(5,3,4.8,'#ffe2b0',.28),(13.3,3.4,3.2,'#ffc27a',.55),(23,3.3,5,'#ffe2b0',.28),(9,8.8,5,'#ffe2b0',.28),(24.8,10.2,3.9,'#ffd09a',.55),(5,15,4.8,'#ffe2b0',.28),(23,15,5,'#ffe2b0',.28)]
def warehouse_expanded(m):
    w=tex('ware',6,.85,.7);m.floor(w,0,0,26,17);m.floor(tex('vinyl',4,.85,.8),14.5,0,5,12.5);m.floor(tex('garage',5,.58,.35),19.5,0,6.5,17);m.floor(tex('garage',5,.66,.4),0,12.5,26,4.5)
    sk=[(x,y) for y in(2,5,10) for x in(8,9,10)]+[(3,6),(4,6)];P=auto(m,skip=sk)
    for y in(2.5,5.5,10.5):P('rack',9.5,y,2.98,180 if y==5.5 else 0,.98,v='68')
    P('forklift',4,6.5,1.98,b=1.1,v='68')
    return .72,[(3.5,2.3,3.4,'#ffe0b0',.6),(10,3.8,4,'#dfe8ee',.6),(4.5,8,3.9,'#dfe8ee',.55),(10.3,8.6,4,'#dfe8ee',.6),(17,3.6,3.7,'#ffd596',.75),(17,9.4,3.5,'#bcd0ea',.55),(22.7,4,4,'#9fc0dc',.5),(22.7,10,4,'#9fc0dc',.45),(6,14.3,4.4,'#ffd089',.5),(15,14.3,4.4,'#ffd089',.5)]
def coast_road(m):
    m.im.paste(ground(30,15,61,(66,70,52),(116,110,82),5,(126,120,108),3.4,[(0,3,10,3)]),(0,0))
    g=ground(30,2.6,62,(84,80,62),(126,118,92),12,(128,120,106),1.6);k=np.zeros((g.height,g.width),'uint8');k[:]=np.clip(np.arange(g.height)*3.4,0,255)[:,None];m.im.paste(g,(0,int(12*T)),Image.fromarray(k))
    m.floor(tex('garage',5,.5,.3),0,4.2,30,5.5);d=ImageDraw.Draw(m.im,'RGBA');r=np.random.default_rng(9)
    for y in(4.2,9.7):  # crumbling edge of the road
        for x in range(0,30*T,9):
            k=int(r.integers(2,8));d.ellipse([x-k,y*T-k*.7,x+k,y*T+k*.7],fill=((98,92,74,255) if r.random()<.55 else (52,52,52,255)))
    for y in(4.55,9.35):d.line([0,y*T,30*T,y*T],fill=(206,202,190,150),width=5)
    for x in range(0,30*T,150):d.rectangle([x,int(6.97*T),x+80,int(7.03*T)],fill=(206,202,190,120))
    for x0,y0,l in((3.2,5.6,2.2),(9.2,6.2,1.7),(16.3,8,1.9),(16.2,6.1,1.8)):  # braking marks
        for o in(0,.62):d.line([x0*T,(y0+o)*T,(x0+l)*T,(y0+o)*T],fill=(8,8,8,90),width=12)
    sk={(f['x'],f['y']) for f in m.m['furniture'] if f['frame']=='parkedCar'}|{(24,y) for y in(5,6,7,8)}
    P=auto(m,{'hedge':('bush',1.18,1.1),'sandbags':('boulder',1.12,1.05)},sk)
    P('suv',7.5,7,2.95,0,1.6);P('truck',14,7,3.98,0,1.85);P('suv',20.5,7,2.95,0,1.6,v='68');P('log',24.5,7,3.95,90,1.2)
    return .72,[(3,3,4.2,'#9fb8dc',.45),(10.2,7,2.6,'#ffe6b0',.75),(17.4,7,2.8,'#ffe6b0',.8),(23.1,7,3,'#ffedc4',1.05),(5,7,2.2,'#ff5a48',.35),(27,2.6,3.6,'#9fb8dc',.5),(8,12,5,'#9fb8dc',.35),(20,12,5,'#9fb8dc',.35),(14,2,5,'#9fb8dc',.3)]
def sea(w,h,seed):
    r=np.random.default_rng(seed);W,H=int(w*T),int(h*T);n=np.zeros((H,W),'float32')
    for c,a in((260,1),(90,.6),(34,.35),(12,.2)):
        q=r.random((H//c*2+4,W//(c*3)+3)).astype('float32');im=Image.fromarray(q).resize(((W//(c*3)+3)*c*3,(H//c*2+4)*(c//2)),Image.BICUBIC);n+=a*np.asarray(im)[:H,:W]
    n=np.clip((n/2.15-.5)*2.2+.5,0,1)[...,None];v=np.array((18,46,58))*(1-n)+np.array((52,104,112))*n+np.clip(n-.8,0,1)*300;return Image.fromarray(np.clip(v,0,255).astype('uint8'))
def night_train(m):
    m.floor(tex('vinyl',4,.62,.5),0,0,12.5,8);m.floor(tex('ware',5,.55,.5),12.5,0,11,8);m.floor(tex('parquet',4,.62,.6),23.5,0,10.5,8)
    rugs(m,2,3.05,9.9,1.9,(64,28,30),(150,118,70));d=ImageDraw.Draw(m.im,'RGBA')
    for x in(12.5,23.5):
        for y in range(int(.9*T),int(7.1*T),14):d.line([(x-.5)*T,y,(x+.5)*T,y],fill=(0,0,0,70),width=4)
    auto(m,{'sofa':('seats',1.02,1.0,0)})
    return .66,[(3,4,3,'#ffd9a0',.7),(6.5,4,3.2,'#ffd9a0',.75),(10,4,3,'#ffd9a0',.7),(15.5,4,3.2,'#dfe8ee',.5),(20.5,4,3.2,'#dfe8ee',.5),(26,4,3.2,'#ffc680',.8),(30.5,4,3.4,'#ffc680',.8)]
def smugglers_cove(m):
    m.im.paste(ground(30,15,71,(140,122,92),(186,166,128),2,(150,140,120),.5,[(0,2.6,9,2.6)]),(0,0))
    m.im.paste(ground(30,3.2,72,(82,82,66),(120,116,88),14,(140,134,120),2.6),(0,0),Image.fromarray(np.repeat(np.clip(255-np.arange(int(3.2*T))*1.15,0,255).astype('uint8')[:,None],30*T,1)))
    w=sea(30,4.4,5);W,H=w.size;r=np.random.default_rng(8);edge=70+26*np.sin(np.arange(W)/170)+12*np.sin(np.arange(W)/47);yy=np.arange(H)[:,None]
    wet=np.clip((yy-edge+64)*3.2,0,120).astype('uint8');m.im.paste((62,54,42),(0,int(10.6*T)),Image.fromarray(wet))
    m.im.paste(w,(0,int(10.6*T)),Image.fromarray(np.clip((yy-edge)*3.4,0,235).astype('uint8')));d=ImageDraw.Draw(m.im,'RGBA')
    for k,al in((0,190),(34,90),(80,50)):
        pts=[(x,int(10.6*T+edge[x]+6+k+5*np.sin(x/23+k))) for x in range(0,W,6)];d.line(pts,fill=(226,236,232,al),width=6 if k==0 else 3)
    sk={(x,y) for x in(22,23,24,25) for y in(11,12)}
    P=auto(m,{'hedge':('bush',1.18,1.1),'sandbags':('boulder',1.14,1.05),'pallets':('bale',1.1,None)},sk);P('boat',24,12,3.98,0,1.75,v='68')
    return .66,[(5,3,5,'#9fb8dc',.4),(14,6,5.4,'#9fb8dc',.45),(22.5,10.4,3.6,'#ffd089',.8),(26.5,3,4.4,'#ffe6b0',.55),(8,10,4.6,'#9fb8dc',.45),(16,12,4.4,'#9fb8dc',.45)]
def mountain_pass(m):
    m.im.paste(ground(30,16,81,(70,76,54),(118,114,84),9,(122,118,110),4.6,[(0,3.9,30,3.9),(0,12,30,12)]),(0,0));m.floor(tex('oily',5,.7,.5),21.5,6.5,4,3)
    auto(m,{'planter':('pine',1.5,None),'sandbags':('boulder',1.14,1.05)})
    return .64,[(5,4,5.4,'#9fb8dc',.45),(5,12,5.4,'#9fb8dc',.45),(12,8,4.6,'#9fb8dc',.4),(16.8,3.9,3,'#ffd089',.6),(23.4,7.8,2.9,'#ffc27a',1),(20,12,4.6,'#9fb8dc',.4),(27,12.6,4,'#bcd0ea',.55),(26,3,4,'#9fb8dc',.4)]
for n in which:
    m=Map(f'{W}/src/maps/{n}.json');b,l=globals()[n.replace('-','_')](m);m.light(b,l);m.save(f'{W}/public/art/sets/{n}.webp');print(n,os.path.getsize(f'{W}/public/art/sets/{n}.webp'))
