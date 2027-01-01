import json,sys
OUT=sys.argv[1]
def make(file,meta,W,H,walls,F,patrols,E,D,rooms,lights,vent,zones=(),floor='concrete'):
    g=[['#' if x in(0,W-1) or y in(0,H-1) else '.' for x in range(W)] for y in range(H)]
    for x,y,c in walls:g[y][x]=c
    L=[]
    for k,x,y in F:
        assert g[y][x]=='.',(file,k,x,y);g[y][x]='F';L.append({'x':x,'y':y,'frame':k,'w':.9,'h':.85})
    g[E[1]][E[0]]='E';g[D[1]][D[0]]='D'
    for p in patrols:
        for x,y in p:assert g[y][x]=='.',(file,'patrol',x,y)
    m={**meta,"intel":None,"patrols":patrols,"security":{},"floor":floor,"zones":list(zones),"rooms":[{"x":a,"y":b,"text":t} for a,b,t in rooms],"lights":[{"x":a,"y":b,"color":c,"radius":r,"strength":s,"zone":floor} for a,b,c,r,s in lights],"interior":{},"vents":[vent]}
    t=json.dumps(m,ensure_ascii=False,indent=1)[:-2]+',\n "grid":[\n'+',\n'.join('  '+json.dumps(''.join(r)) for r in g)+'\n ],\n "furniture":[\n'+',\n'.join('  '+json.dumps(f) for f in L)+'\n ]\n}\n'
    json.loads(t);open(f'{OUT}/src/maps/{file}.json','w').write(t);print(file);print('\n'.join(''.join(r) for r in g))
def meta(i,n,sub,obj,ex):return {"id":i+"-v1","name":n,"title":n.upper(),"subtitle":sub,"button":"select-"+i,"bestKey":f"tactical-shadowops.{i}.best.v1","objectiveRoom":obj,"exitRoom":ex}
# night train: seats, freight and mail, one narrow aisle
w=[(x,y,'#') for x in(12,23) for y in range(1,7)];w=[c for c in w if c[1]!=4 or c[0]!=12]+[(12,4,'+')];w=[c for c in w if not(c[0]==23 and c[1]==3)]+[(23,3,'+')]
F=[('sofa',x,y) for x in(4,6,8,10) for y in(1,2,5,6)]+[('crate',14,1),('crate',15,1),('pallets',18,2),('crate',18,1),('pallets',21,5),('crate',21,6),('crate',15,5),('crate',16,5),('pallets',19,6),('crate',14,3)]+[('cabinet',25,1),('cabinet',26,1),('cabinet',27,1),('desk',29,2),('cabinet',25,6),('cabinet',26,6),('cabinet',30,6),('safe',32,2),('crate',32,6)]
make('night-train',meta('night-train','Tren nocturno','Tres vagones y un túnel','Vagón correo','Plataforma de cola'),34,8,w,F,[[[11,3],[5,3]],[[16,3],[20,3]],[[20,4],[16,4]],[[24,4],[30,4]],[[31,5],[28,3]]],(1,3),(31,1),[(2.4,6.4,'Plataforma'),(7,3.9,'Vagón de viajeros'),(17.5,4.4,'Vagón de carga'),(28,5.3,'Vagón correo')],[(7,3.8,'#ffd9a0',3.6,.4),(17.5,3.8,'#dfe8ee',3.4,.3),(28,3.8,'#ffd9a0',3.4,.4)],{"id":"night-train-roof","a":[11,1],"b":[13,2],"rooms":["Vagón de viajeros","Vagón de carga"]},[{"x":1,"y":1,"w":11,"h":6,"kind":"office"},{"x":24,"y":1,"w":9,"h":6,"kind":"archive"}])
# a cove by night
F=[('sandbags',x,y) for x,y in((3,5),(8,2),(14,1),(20,3),(25,1),(6,9),(17,8),(24,6),(11,5))]+[('hedge',x,y) for x,y in((5,3),(10,1),(16,3),(22,1),(2,8),(27,4),(12,8))]+[('pallets',9,10),('pallets',14,11),('pallets',20,10)]+[('largeDesk',x,y) for x in(22,23,24,25) for y in(11,12)]+[('barrels',18,11),('crate',13,4),('barrels',27,8)]
make('smugglers-cove',meta('smugglers-cove','Cala de los contrabandistas','Fardos en la arena','El faro','Senda de la cala'),30,15,[],F,[[[10,11],[17,12]],[[21,9],[26,9]],[[15,6],[20,6]],[[9,7],[9,4]],[[25,3],[19,1]]],(1,2),(28,1),[(2.6,3.5,'Senda'),(14,6.5,'Arena'),(23,13.4,'Orilla'),(26.6,2.6,'El faro')],[(8,6,'#9fb8dc',4,.3),(21,10,'#ffd089',3.6,.45)],{"id":"cove-gully","a":[4,2],"b":[12,10],"rooms":["Senda","Orilla"]})
# a pass in the mountains, with the old customs wall
w=[(16,y,'#') for y in range(1,15) if y not in(3,4,11,12)]+[(21,6,'#'),(22,6,'#'),(23,6,'#'),(24,6,'#'),(25,6,'#'),(21,7,'#'),(25,7,'#'),(21,8,'#'),(25,8,'#'),(21,9,'#'),(22,9,'#'),(23,9,'+'),(24,9,'#'),(25,9,'#')]
F=[('planter',x,y) for x,y in((3,3),(6,5),(5,10),(9,2),(10,8),(12,11),(8,12),(13,5),(18,2),(19,12),(27,11),(24,2),(28,4),(20,5),(2,7))]+[('sandbags',x,y) for x,y in((7,8),(11,4),(4,13),(14,9),(18,7),(22,12),(26,3),(13,13),(22,4))]+[('generator',19,9),('desk',24,7),('crate',27,8)]
make('mountain-pass',meta('mountain-pass','Paso de montaña','Una raya que no se ve','Puesto de aduana','Al otro lado'),30,16,w,F,[[[15,2],[15,6]],[[17,10],[17,14]],[[19,3],[19,7]],[[8,6],[12,7]],[[26,6],[26,10]],[[22,10],[25,10]]],(28,13),(22,7),[(3,1.6,'Pinar'),(16.5,8.5,'Muro viejo'),(23.5,8.4,'Aduana'),(26.6,14.4,'Al otro lado')],[(23.5,8,'#ffd089',2.8,.5),(17,3.8,'#ffd089',2.8,.4),(17,12,'#9fb8dc',2.8,.3)],{"id":"pass-gully","a":[14,14],"b":[18,14],"rooms":["Pinar","Al otro lado"]})
