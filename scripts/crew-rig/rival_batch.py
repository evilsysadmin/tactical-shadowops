from paint import *
RIVALS=[k for k in WHO if k not in CREW and k not in STAFF]
# Seed 7 loses the sleeves of these seven when they run left.
BARE=('police_officer','street_soldier_b','biker','bodyguard','bodyguard_b','soldier_b','zealot')
if __name__=='__main__':
    J=[]
    with Pool(2) as P:
        for who in RIVALS:
            for act in('pose','run','walk'):
                for d in range(8):
                    f=f'out/{who}_{act}_{d}.png'
                    if os.path.exists(f):continue
                    o,z=sheet2(P,who,act,d);o.save('src/'+os.path.basename(f));z.save('src/z_'+os.path.basename(f));J.append(queue3(o,z,who,act,d,*((23,f,.66) if who in BARE and (act,d)==('run',4) else (7,f))))
    for j in J:wait(*j)
    print('painted',len(J))
