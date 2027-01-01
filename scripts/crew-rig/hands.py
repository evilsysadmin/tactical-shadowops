from paint import *
def h(a):
    who,act,d,c=a;n,p=(act,c) if act!='pose' else (POSES[c],0);_,H=build(who,n,p);X,Y,_z=project(H['R'],d*pi/4)
    return [round(float(X)*.76/1.8*1000),round((float(Y)*.76/1.8+.38)*1000)]
o="// Where the right hand of each drawing is, in thousandths of the figure's size from\n// its centre: [heading][cell]. Written with the drawings, by the same body.\nexport const CREW_HANDS=Object.freeze({\n"
for w in WHO:o+=f" {w}:{{"+',\n  '.join(f"{k}:"+json.dumps([[h((w,a,d,c)) for c in range(8)] for d in range(8)],separators=(',',':')) for k,a in(('walk','walk'),('run','run'),('sneak','sneak'),('stance','pose')))+"},\n"
open(sys.argv[1],'w').write(o+"});\n")
