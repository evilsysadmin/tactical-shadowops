# The standing sheet from the same painted stances: 4 x 2 headings of 256 px.
import sys
from rival_compose import *
who=sys.argv[1];o=Image.new('RGBA',(1024,512))
for d in range(8):
    ref=render(who,'idle',0,d,384)[0];f,al=cellof(f'out/{who}_pose_{d}.png',0,ref,True);m=finish(settle(f,al,ref),al,290);b=m.getchannel('A').point(lambda v:255*(v>60)).getbbox()
    x=(b[0]+b[2])//2-128;y=b[3]-228;c=m.crop((x,y,x+256,y+256));o.paste(c,(d%4*256,d//4*256))
o.save(f'{OUT}{who}_idle_8.webp',quality=88,method=6);print(who)
