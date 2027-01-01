import sys,os
W=sys.argv[1];which=sys.argv[2:] or ['bank','hotel','lab','consulate'];sys.argv=['x','']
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
def bank(m):
    P=kitp(m);mb=tex('marble',4,.8,.7);m.floor(mb,0,0,20,8.5);m.floor(tex('walnut',4,.95),14.5,0,5.5,5.5);m.floor(tex('vinyl',4,.8,.7),0,8.5,8.5,4);m.floor(tex('labtile',4,.7,.5),8.5,8.5,5,4);m.floor(tex('ware',5,.72,.5),13.5,8.5,6.5,4)
    rugs(m,5.6,1.15,2.6,1.3,(92,34,36),(176,146,104));rugs(m,15.3,1.2,3.4,1.6,(40,54,70),(150,140,112))
    P('teller',9.5,3.5,4.96,0,1.15);P('planter',9.5,1.5,.9);P('desk',17,3.5,1.96,180,crop=DESK)
    P('files',1.5,4.5,.9);P('files',1.5,7.5,.9,90);P('planter',6.5,7.5,.92);P('sofa3',9,7.5,1.95,180,.92);P('armchair',10.5,7.5,.9,180);P('planter',12.5,7.5,.92,60);P('files',18.5,7.5,.9,270)
    P('files',2.5,10.5,.92);P('files',3.5,10.5,.92,v='68');P('safebox',5.5,10.5,.9,b=1.1);P('files',1.5,11.5,.9,180);P('files',7.5,11.5,.9,180,v='68')
    P('serverbox',10.5,10.5,.9,b=1.3);P('serverbox',11.5,10.5,.9,b=1.3);P('safebox',14.5,11.5,.9,b=1.15);P('safebox',18.5,11.5,.9,b=1.15)
    return .74,[(2.5,2.3,3.2,'#ffe6c0',.55),(7.4,2.2,3.4,'#ffdca8',.7),(11.5,2.2,3.4,'#ffdca8',.7),(16.9,2.2,3.3,'#ffc680',.8),(4.5,6.7,3.5,'#ffe6c0',.5),(10.5,6.7,3.5,'#ffe6c0',.5),(16,6.7,3.5,'#ffe6c0',.5),(4.3,10.2,3.3,'#dce6ea',.5),(11,10.2,3,'#8fd0e6',.6),(16.4,10.2,3.1,'#ffd48c',.7)]
def hotel(m):
    P=kitp(m);m.floor(tex('ware',5,.8,.7),0,0,5.5,5.5);m.floor(tex('marble',4,.85,.7),5.5,0,10,5.5);m.floor(tex('carpetred',3,.8,.7),15.5,0,4.5,5.5);m.floor(tex('kitchen',4,.82,.7),0,5.5,5.5,3);m.floor(tex('hcarpet',3,1.15,.9),5.5,5,14.5,3.5);m.floor(tex('kitchen',4,.7,.5),0,8.5,7,4);m.floor(tex('labtile',4,.75,.5),7,8.5,7,4);m.floor(tex('vinyl',4,.8,.8),14,8.5,6,4)
    rugs(m,9.1,3.2,3.8,1.4,(92,34,36),(176,146,104))
    P('files',1.5,4.5,.9,v='68');P('reception',11,2.5,3.97,180,1.1);P('planter',6.5,4.5,.92);P('planter',8.5,4.5,.92,40);P('planter',11.5,4.5,.92,90);P('sofa3',13.5,5.5,.98,0,.7)
    P('hotelbed',18,1.55,1.97,180,1.05);P('armchair',16.5,4.5,.92,180)
    P('files',1.5,7.5,.9,90);P('island',2.5,7.5,.97,90,.97);P('planter',10.5,7.5,.9);P('armchair',16.5,7.5,.9,180)
    P('crates',2.5,10.5,.96);P('crates',3.5,10.5,.96,90,v='68');P('pallet',5.5,9.5,.97);P('files',1.5,11.5,.9,90);P('files',6.5,11.5,.9,270,v='68')
    P('washer',10.5,10.5,.94);P('washer',11.5,10.5,.94,v='68');P('files',15.5,11.5,.9);P('files',18.5,11.5,.9,v='68')
    return .74,[(2.8,2.4,3.3,'#cfdcea',.55),(8,2.2,3.5,'#ffd69a',.8),(13,2.6,3.5,'#ffd69a',.8),(17.3,2.4,3,'#ffb878',.85),(2.9,6.8,2.9,'#e8f0f2',.65),(8.5,6.6,3.2,'#ffc98a',.6),(13.5,6.6,3.2,'#ffc98a',.6),(17.5,6.6,3,'#ffc98a',.5),(3.5,10.3,3.2,'#e6e8dc',.5),(10.7,10.3,3.3,'#dfeef4',.65),(16.9,10.3,3,'#bcd0ea',.6)]
def lab(m):
    P=kitp(m);lt=tex('labtile',4,.82,.5);m.floor(lt,0,0,20,13);m.floor(tex('ware',5,.8,.7),0,0,5.5,4.5);m.floor(tex('labtile',4,.5,.6),5.5,0,10,4.5);m.floor(tex('vinyl',4,.8,.8),0,4.5,5.5,4);m.floor(tex('ware',5,.8,.7),0,8.5,7.5,4.5)
    P('files',4.5,1.5,.9)
    for x in(8,10,12):
        for y in(2,4):P('serverbox',x+.5,y+.5,.92,90 if y==4 else 0,b=1.3)
    P('genset',14.5,5.5,.96);P('chest',6.5,4.5,.9);P('drums',3.5,6.5,.95);P('files',1.5,7.5,.9,90);P('files',18.5,7.5,.9,270)
    P('labbench',9,7.5,1.97,180,.95);P('labbench',13,7.5,1.97,180,.95,v='68')
    P('crates',3.5,10.5,.96);P('pallet',4.5,10.5,.97);P('serverbox',1.5,11.5,.9,b=1.2);P('serverbox',2.5,11.5,.9,b=1.2);P('files',6.5,11.5,.9,v='68')
    P('files',10.5,10.5,.92);P('safebox',16.5,10.5,.9,b=1.15)
    return .76,[(2.8,2.2,3.2,'#dfe8ee',.5),(8.5,3,3.4,'#8fc6ea',.65),(12.5,3,3.4,'#8fc6ea',.65),(17.3,2.3,3,'#eaf6ff',.85),(2.7,6.3,3,'#e6ecdc',.5),(9,6.6,3.3,'#eaf6ff',.65),(14,6.6,3.3,'#eaf6ff',.65),(3.8,10.3,3.3,'#dfe8ee',.5),(10.5,10.3,3,'#b6f0cc',.6),(16.5,10.3,3.1,'#ffd6a0',.6)]
def consulate(m):
    P=kitp(m);m.floor(tex('marble',4,.82,.7),0,0,20,8.5);m.floor(tex('parquet',4,.85,1),12.5,0,7.5,5.5);m.floor(tex('vinyl',4,.8,.8),0,4.5,5.5,4);m.floor(tex('ware',5,.8,.7),0,8.5,7.5,4.5);m.floor(tex('labtile',4,.68,.5),7.5,8.5,4.5,4.5);m.floor(tex('walnut',4,.9),12,8.5,8,4.5)
    rugs(m,13.3,1.3,4.6,2.1,(92,34,36),(176,146,104));rugs(m,7.6,2.1,3,1.5,(40,54,70),(150,140,112))
    P('planter',7.5,1.5,.92);P('workdesk',7.5,4.5,.96);P('workdesk',10.5,4.5,.96,v='68');P('desk',15,4.5,1.96,180,crop=DESK);P('safebox',17.5,4.5,.9,b=1.15)
    P('planter',3.5,6.5,.92,50);P('files',1.5,7.5,.9,90);P('sofa3',9,6.5,1.95,0,.92);P('sofa3',14,6.5,1.95,0,.92)
    P('serverbox',9.5,9.5,.9,b=1.3);P('serverbox',10.5,9.5,.9,b=1.3);P('crates',3.5,10.5,.96);P('crates',4.5,10.5,.96,v='68');P('files',1.5,11.5,.9,90);P('files',6.5,11.5,.9,270)
    P('files',15.5,10.5,.92,v='68');P('files',18.5,11.5,.9,270);P('books',15.5,9.2,3,0,.42)
    return .74,[(2.8,2.2,3.2,'#ffe6c0',.55),(9,2.6,3.6,'#ffdca8',.8),(15.5,2.4,3.8,'#ffc680',.9),(2.8,6.3,3,'#e6ecdc',.5),(9.5,6.5,3.5,'#ffe2b6',.6),(15.5,6.5,3.5,'#ffe2b6',.6),(3.8,10.3,3.3,'#dfe8ee',.5),(9.8,10.6,2.9,'#8fd0e6',.65),(15.8,10.5,3.5,'#ffcb8c',.7)]
for n in which:
    m=Map(f'{W}/src/maps/{n}.json');b,l=globals()[n](m);m.light(b,l);m.save(f'{W}/public/art/sets/{n}.webp');print(n,os.path.getsize(f'{W}/public/art/sets/{n}.webp'))
