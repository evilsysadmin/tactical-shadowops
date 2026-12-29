import paint
from rival_batch import *
paint.VIEW[6]='seen strictly from behind, rear view, back of the head, plain back of the jacket, face not visible'
front=paint.NEG;J=[]
with Pool(2) as Q:
    for who in('police_officer','police_officer_b'):
        for act in('walk','pose'):
            o,z=sheet2(Q,who,act,6);paint.NEG=front+', face, eyes, front view, chest badge, buttons, tie';J.append(queue3(o,z,who,act,6,23,f'redo_{who}_{act}_6.png',.68,.8))
    paint.NEG=front;old=WHO['police_officer'];WHO['police_officer']=old.replace('uniform jacket','winter uniform jacket with full length sleeves down to the wrists')
    o,z=sheet2(Q,'police_officer','run',4);J.append(queue3(o,z,'police_officer','run',4,23,'redo_police_officer_run_4.png',.6,.8))
for j in J:wait(*j)
o=Image.new('RGB',(1536,5*384))
for i,(_,f) in enumerate(J):o.paste(Image.open(f).convert('RGB').crop((0,0,1536,384)),(0,i*384))
o.resize((1152,1440)).save(sys.argv[1]);print('redone')
