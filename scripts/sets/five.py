import sys,json
from refit import refit
d=sys.argv[1]+'/src/maps/'
refit(d+'docks.json',add=[(10,3,'pallets'),(10,10,'crate')])
C=lambda x,y:[(x+i,y+j,'parkedCar') for i in range(3) for j in range(2)]
g=C(8,6);g.remove((8,6,'parkedCar'));h=C(13,6);h.remove((13,6,'parkedCar'))
refit(d+'garage.json',add=g+h+C(10,13))
refit(d+'biker-den.json',add=[(10,3,'motorbike'),(4,3,'motorbike'),(11,9,'poolTable'),(11,11,'poolTable')])
def name(n,c):
    p=d+n+'.json';raw=open(p).read();m=json.loads(raw)
    for (x,y),k in c.items():
        f=next(f for f in m['furniture'] if (f['x'],f['y'])==(x,y));f['frame']=k
    import refit as r
    i=raw.index('"furniture"');j=raw.index('[',i);q=0;e=j
    while True:
        q+=raw[e]=='[';q-=raw[e]==']';e+=1
        if q==0:break
    raw=raw[:j]+'[\n'+',\n'.join('  '+json.dumps(v,ensure_ascii=False) for v in m['furniture'])+'\n ]'+raw[e:];assert json.loads(raw)==m;open(p,'w').write(raw)
name('garage',{(8,6):'parkedCar',(13,6):'parkedCar'});name('biker-den',{(3,3):'motorbike',(13,11):'lowCabinet'})
