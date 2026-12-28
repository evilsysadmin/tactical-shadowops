import os
from paint import *
if __name__=='__main__':
    os.makedirs('src',exist_ok=True);os.makedirs('out',exist_ok=True);J=[]
    with Pool(2) as P:
        for who in(sys.argv[1:] or WHO):
            for act in('run','pose','sneak'):
                for d in range(8):
                    f=f'{who}_{act}_{d}.png';s=sheet(P,who,act,d);s.save('src/'+f);J.append(queue(s,who,act,d,.4 if act=='pose' and d==2 else .52,21 if act=='pose' and d==2 else 7,'out/'+f))
    for j in reversed(J):wait(*j);print(j[1],flush=True)
