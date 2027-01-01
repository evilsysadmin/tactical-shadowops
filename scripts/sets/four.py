import sys
from refit import refit
d=sys.argv[1]+'/src/maps/'
refit(d+'bank.json',add=[(8,3,'desk'),(10,3,'desk'),(16,3,'desk'),(9,7,'sofa')])
refit(d+'hotel.json',add=[(10,2,'desk'),(11,2,'desk'),(17,1,'lowCabinet'),(18,1,'lowCabinet')],move=[((3,7),(2,7))],patrols={1:[[16,2],[18,2],[18,3],[16,3]]})
refit(d+'lab.json')
refit(d+'consulate.json',add=[(15,4,'desk'),(9,6,'sofa'),(14,6,'sofa')])
import json
for n,c in(('hotel',{(9,2):'desk',(12,2):'desk'}),('bank',{(9,3):'desk',(10,7):'sofa'})):
    p=d+n+'.json';m=json.load(open(p));raw=open(p).read()
    for (x,y),k in c.items():
        f=next(f for f in m['furniture'] if (f['x'],f['y'])==(x,y));o=json.dumps(f,ensure_ascii=False);assert o in raw,(n,o);raw=raw.replace(o,json.dumps({**f,'frame':k},ensure_ascii=False))
    open(p,'w').write(raw)
