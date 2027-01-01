from paint import *
if __name__=='__main__':
    os.makedirs('src',exist_ok=True);os.makedirs('out',exist_ok=True)
    with Pool(2) as P:
        for who in(sys.argv[1:] or STAFF):
            J=[]
            for act in('walk','run'):
                for d in range(8):
                    f=f'out/{who}_{act}_{d}.png'
                    if os.path.exists(f):continue
                    o,z=sheet2(P,who,act,d);J.append(queue3(o,z,who,act,d,7,f))
            for j in J:wait(*j)
            print('painted',who,len(J),flush=True)
