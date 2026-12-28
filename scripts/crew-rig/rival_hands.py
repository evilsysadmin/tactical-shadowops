from paint import *
from hands import h
o="// Where a rival's right hand is, in thousandths of the figure's size from its\n// centre: [heading][cell]. Written with the drawings; every build shares it.\nexport const RIVAL_HANDS=Object.freeze({\n"
o+=',\n'.join(f" {k}:"+json.dumps([[h(('soldier',a,d,c)) for c in range(8)] for d in range(8)],separators=(',',':')) for k,a in(('walk','walk'),('run','run'),('stance','pose')))
open(sys.argv[1],'w').write(o+"});\n")
