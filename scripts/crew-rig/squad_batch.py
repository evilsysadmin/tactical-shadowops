from rival_batch import *
ACTS=('walk','run','pose','sneak')
# Seed 7 undresses, dyes or turns these round: painted again closer to the body.
AGAIN={'vega':'run4 run5 sneak1','brick':'run1 run4 run5 pose1 sneak1 sneak2','lince':'run0 sneak0 sneak4','marea':'run1 sneak0 sneak7','sable':'sneak0 sneak2 sneak7'}
SAY={'vega':('muted ochre scarf, dark olive tactical vest over a beige khaki long sleeve shirt','olive scarf, dark olive tactical vest over a pale khaki long sleeve shirt'),'brick':('black canvas vest over a grey knit sweater','black canvas vest over a thick grey wool sweater with full sleeves covering both arms'),
'lince':('short blond hair','full head of short bright blond hair'),'marea':('khaki vest over a cream shirt, khaki backpack','khaki vest over a cream long sleeve shirt with sleeves covering both arms, khaki brown backpack'),'sable':('brown canvas jacket','brown canvas jacket with sleeves covering both arms, face visible')}
def again(who,act,d):return f'{act}{d}' in AGAIN.get(who,'').split()
if __name__=='__main__':
    os.makedirs('src',exist_ok=True);os.makedirs('out',exist_ok=True)
    with Pool(2) as P:
        for who in(sys.argv[1:] or sorted(CREW,key=list(WHO).index)):
            J=[]
            for act in os.environ.get('ACTS',' '.join(ACTS)).split():
                for d in range(8):
                    f=f'out/{who}_{act}_{d}.png'
                    if os.path.exists(f):continue
                    o,z=sheet2(P,who,act,d);redo=again(who,act,d);was=WHO[who]
                    if redo:WHO[who]=was.replace(*SAY[who])
                    J.append(queue3(o,z,who,act,d,31 if (who,act,d)==('lince','sneak',0) else 23,f,.62) if redo else queue3(o,z,who,act,d,7,f));WHO[who]=was
            for j in J:wait(*j)
            print('painted',who,len(J),flush=True)
