# The staff's walk and run, 8 x 16 cells of 160 px: walking rows, then running.
from rival_compose import *
M=160
def step(a):
    who,act,d,c=a;ref=render(who,act,c,d,384)[0];f,al=cellof(f'out/{who}_{act}_{d}.png',c,ref,who in('dock_worker','office_worker'));return finish(settle(f,al,ref),al,M)
if __name__=='__main__':
    with Pool(int(os.environ.get('JOBS','2'))) as P:
        for who in(sys.argv[1:] or STAFF):
            o=Image.new('RGBA',(8*M,16*M))
            for i,m in enumerate(P.map(step,[(who,act,d,c) for act in('walk','run') for d in range(8) for c in range(8)])):o.paste(m,(i%8*M,i//8*M))
            o.save(f'{OUT}{who}_gait.webp',quality=84,method=5,alpha_quality=85);print(who,flush=True)
