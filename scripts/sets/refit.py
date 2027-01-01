# refit.py <map.json> — add/move/drop furniture tiles; grid and list stay together
import json,re
def refit(p,add=(),move=(),drop=(),patrols=None):
    raw=open(p).read();m=json.loads(raw);g=[list(r) for r in m['grid']];F=m['furniture'];new=[]
    at=lambda x,y:next(f for f in F if (f['x'],f['y'])==(x,y))
    for x,y in drop:F.remove(at(x,y));g[y][x]='.'
    for a,b in move:
        f=at(*a);assert g[b[1]][b[0]]=='.',b;f['x'],f['y']=b;g[a[1]][a[0]]='.';g[b[1]][b[0]]='F'
    for x,y,k in add:
        assert g[y][x]=='.',(p,x,y,g[y][x]);g[y][x]='F';F.append({'x':x,'y':y,'frame':k,'w':.9,'h':.8})
    m['grid']=[''.join(r) for r in g]
    for i,v in (patrols or {}).items():m['patrols'][i]=v
    # touch only the three blocks that changed
    for k in('grid','furniture','patrols'):
        i=raw.index('"%s"'%k);j=raw.index('[',i);d=0;e=j
        while True:
            c=raw[e];d+=c=='[';d-=c==']';e+=1
            if d==0:break
        old=json.loads(raw[j:e])
        if old!=m[k]:raw=raw[:j]+'[\n'+',\n'.join('  '+json.dumps(v,ensure_ascii=False) for v in m[k])+'\n ]'+raw[e:]
    assert json.loads(raw)==m;open(p,'w').write(raw)
