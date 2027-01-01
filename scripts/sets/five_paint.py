import sys,os
W=sys.argv[1];which=sys.argv[2:] or ['docks','garage','biker-den','mall','black-envelope'];sys.argv=['x','']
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
def docks(m):
    P=kitp(m);m.floor(tex('garage',5,.6,.4),0,0,20,13);m.floor(tex('ware',6,.85,.7),6.5,0,7,6.5);m.floor(tex('vinyl',4,.85,.8),13.5,0,6.5,8.5);m.floor(tex('ware',5,.75,.6),6.5,6.5,7,2);m.floor(tex('oily',5,.9,.7),6.5,8.5,6,4.5);m.floor(tex('walnut',4,.9),12.5,8.5,7.5,4.5)
    rugs(m,14,9.2,3.4,1.9,(40,54,70),(150,140,112));stripes(m,[(1,8.9,6,8.9),(5.7,1,5.7,12)],(206,170,60,120))
    P('crates',2.5,3.5,.96);P('crates',3.5,5.5,.96,90,v='68');P('jersey',4.5,2.5,1.1,90,.5);P('drums',5.5,4.5,.96);P('pallet',1.5,7.5,.97);P('pallet',3.5,8.5,.98,6,v='68');P('drums',3.5,10.5,.97,100,v='68')
    P('rack',10.5,3.5,2.97,0,.98,v='68');P('crates',9.5,10.5,.96);P('chest',10.5,10.5,.92);P('jersey',11.5,10.5,1.1,90,.5,v='68')
    P('workdesk',16.5,3.5,.98);P('serverbox',15.5,6.5,.9,b=1.3);P('files',13.5,11.5,.9);P('files',18.5,11.5,.9,v='68');P('books',16,9.2,2.6,0,.38)
    return .7,[(3,2.5,3.6,'#9fc0dc',.5),(3,8.5,3.8,'#ffd089',.6),(10,2.8,3.8,'#dfe8ee',.65),(16.3,2.6,3.5,'#ffe0b0',.7),(16,6.5,3,'#8fd0e6',.6),(9.8,7.4,3,'#dfe8ee',.45),(9.5,10.6,3.3,'#e6ecf0',.65),(15.8,10.4,3.4,'#ffc27a',.8)]
def garage(m):
    P=kitp(m);m.floor(tex('garage',6,.8,.5),0,0,24,16);m.floor(tex('vinyl',4,.85,.8),16.5,0,7.5,4.5);m.floor(tex('oily',5,.9,.7),0,11.5,4.5,4.5)
    stripes(m,[(x,5.9,x,8.1) for x in(7.9,11.1,12.9,16.1,17.2)]+[(x,12.9,x,15) for x in(9.9,13.1)]+[(4,9,23,9)][:0]);stripes(m,[(5,10.5,22,10.5)],(206,170,60,110))
    P('jersey',4.5,2.5,1.15,90,.5);P('drums',9.5,2.5,.97);P('workdesk',20.5,2.5,.98);P('files',22.5,2.5,.9)
    P('car',9.5,7,2.9,b=1.35,v='68');P('car',14.5,7,2.9,180,b=1.2);P('car',11.5,14,2.9,b=1.3);P('jersey',21.5,7.5,1.15,90,.5,v='68');P('drums',2.5,7.5,.97,80,v='68');P('chest',7.5,12.5,.94);P('crates',13.5,14.5,.95);P('jersey',22.5,13.5,1.15,90,.5)
    return .68,[(4,2.5,3.8,'#dfe8ee',.6),(12,2.5,3.8,'#dfe8ee',.6),(20.3,2.3,3.4,'#ffe0b0',.75),(6,8,4,'#e8efe0',.55),(14,8,4.2,'#e8efe0',.6),(20.5,7.5,3.5,'#e8efe0',.5),(12,12.3,4,'#e8efe0',.6),(19,13,3.8,'#e8efe0',.5),(2.5,13.3,2.8,'#ffcf8f',.8)]
def biker_den(m):
    P=kitp(m);m.floor(tex('garage',5,.6,.35),0,0,7.5,9);m.floor(tex('oily',5,.9,.7),7.5,0,6,4.5);m.floor(tex('ware',5,.8,.7),13.5,0,8.5,4.5);m.floor(tex('pubwood',4,1.1,.9),7,4.5,15,9.5);m.floor(tex('garage',5,.5,.3),0,9,7.5,5);m.floor(tex('carpetred',3,.8,.75),15.5,7.5,6.5,6)
    P('planter',4.5,1.5,.9);P('chopper',4,3.5,1.95,b=1.2,v='68');P('drums',2.5,5.5,.95);P('crates',5.5,5.5,.95);P('crates',3.5,7.5,.95,90,v='68')
    P('chopper',10,3.5,1.95,180,b=1.2);P('chest',11.5,3.5,.92);P('crates',16.5,3.5,.95);P('beer',19.5,3.5,.94);P('pallet',18.5,1.5,.96)
    P('tyres',12.5,5.5,.94);P('beer',14.5,5.5,.92,90,v='68');P('tyres',18.5,5.5,.94,40,v='68')
    P('pool',11,9.5,1.96,0,.98,v='55_g');P('pool',11,11.5,1.96,180,.98,v='68_g');P('juke',13.5,9.5,.94,b=1.15);P('beer',13.5,11.5,.94);P('armchair',8.5,10.5,.94,90)
    P('workdesk',18.5,9.5,.98);P('safebox',18.5,11.5,.9,b=1.15);P('crates',3.5,11.5,.95);P('planter',5.5,11.5,.9,60)
    return .7,[(3.5,2.6,3.4,'#9fc0dc',.5),(3.5,7,3.2,'#9fc0dc',.45),(10.3,2.4,3.3,'#dce8ee',.8),(17.5,2.3,3.6,'#dce8ee',.5),(10,5.8,3,'#e0b88a',.5),(16.5,5.8,3.4,'#e0b88a',.5),(10.9,9.4,3.1,'#ffb06a',.85),(11.4,11.7,3,'#ffb06a',.75),(18.3,10.2,3.6,'#ffc07a',.85),(3.6,11.4,3.2,'#ffd089',.55)]
def mall(m):
    P=kitp(m);t=tex('tilemall',5,.82,.7);m.floor(t,0,0,26,15);m.floor(tex('ware',5,.8,.6),0,0,5.5,15);m.floor(tex('parquet',4,.85,1),5.5,0,5,4.5);m.floor(tex('labtile',4,.68,.5),10.5,0,5,4.5);m.floor(tex('carpetred',3,.8,.5),15.5,0,5,4.5);m.floor(tex('marble',4,.8,.7),20.5,0,5.5,4.5)
    m.floor(tex('ware',5,.8,.6),5.5,10,8,5);m.floor(tex('vinyl',4,.85,.8),13.5,10,6.5,5);m.floor(tex('vinyl',4,.8,.6),20,10,6,5)
    rugs(m,9.5,5.2,2.2,3.6,(40,54,70),(150,140,112)) if 0 else None
    P('clothes',8,2.5,1.97,0,.95);P('shopshelf',13,2.5,1.97,0,.95);P('shopshelf',18,2.5,1.97,180,.95,v='68');P('showcase',21.5,2.5,.94)
    P('drums',2.5,3.5,.96);P('pallet',3.5,5.5,.97);P('jersey',1.5,6.5,1.1,90,.5)
    for x,y in((8,6),(18,6),(8,8),(18,8),(21,8),(10,6)):P('planter',x+.5,y+.5,.95,(x*40)%360)
    for x,y in((13,6),(13,8)):P('bench',x+.5,y+.5,.97)
    P('sofa3',22.5,6.5,.98,0,.72);P('sofa3',16.5,8.5,.98,0,.72)
    P('files',2.5,12.5,.9);P('crates',8.5,12.5,.96);P('pallet',9.5,12.5,.97,v='68');P('desk',16,12.5,1.95,180,crop=DESK);P('safebox',19.5,12.5,.9,b=1.15);P('files',23.5,12.5,.9,v='68')
    return .76,[(2.8,3,3.4,'#dfe8ee',.5),(8,2.3,3,'#ffe0b0',.75),(13,2.3,3,'#bfe2ff',.75),(18,2.3,3,'#ffd0c0',.75),(23,2.4,3,'#ffe6b0',.9),(8.5,7.2,3.9,'#fff0d8',.55),(14.5,7.2,3.9,'#fff0d8',.6),(20.5,7.2,3.9,'#fff0d8',.55),(2.7,11.8,3,'#ffcf8f',.5),(9.5,12,3.4,'#dfe8ee',.5),(16.5,12,3.3,'#ffe0b0',.65),(22.7,12,3,'#8fd0e6',.6)]
def black_envelope(m):
    P=kitp(m);m.floor(tex('marble',4,.72,.5),0,0,10.5,6.5);m.floor(tex('parquet',4,.85,1),10.5,0,9.5,5.5);m.floor(tex('ware',5,.82,.7),0,6.5,10.5,6.5);m.floor(tex('vinyl',4,.85,.8),10.5,5.5,9.5,7.5)
    rugs(m,13.9,1.3,3.9,2.3,(92,34,36),(176,146,104));rugs(m,1.3,1.3,3.4,1.5,(40,54,70),(150,140,112))
    P('workdesk',13.5,2.5,.98);P('files',1.5,5.5,.9);P('files',18.5,5.5,.9,v='68');P('crates',3.5,7.5,.95);P('files',1.5,9.5,.9);P('files',18.5,9.5,.9)
    P('files',13.5,10.5,.92,v='68');P('serverbox',14.5,10.5,.9,b=1.3);P('serverbox',9.5,10.5,.9,b=1.3);P('serverbox',9.5,11.5,.9,b=1.3)
    return .74,[(3.5,2.5,3.8,'#ffe6c0',.65),(7.7,4,3.4,'#ffe6c0',.5),(15.5,2.6,3.9,'#ffc680',.9),(4,8.6,3.9,'#dfe8ee',.6),(8,10,3.2,'#8fd0e6',.5),(14.5,8.6,3.9,'#dfe8ee',.6),(16.5,10.8,3,'#dfe8ee',.4)]
for n in which:
    m=Map(f'{W}/src/maps/{n}.json');b,l=globals()[n.replace('-','_')](m);m.light(b,l);m.save(f'{W}/public/art/sets/{n}.webp');print(n,os.path.getsize(f'{W}/public/art/sets/{n}.webp'))
