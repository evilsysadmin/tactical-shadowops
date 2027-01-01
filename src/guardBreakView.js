// What a guard on a break looks like from above: the ember and its smoke, the
// glow of a screen on a face, two of them with words going back and forth.
export function drawBreak(g,who,S,now,reduced=false){
 const kind=who.break?.kind,x=who.x*S,y=who.y*S,cs=Math.cos(who.angle||0),sn=Math.sin(who.angle||0),t=reduced?0:now;
 if(kind==='smoke'){
  const pull=reduced?.5:Math.max(0,Math.sin(t*1.3+who.x*3))**6,mx=x+cs*7,my=y-15+sn*4;
  for(let i=0;i<5;i++){const u=((t*.28+i/5)%1+1)%1;g.fillStyle(0xcfd6d4,.2*(1-u));g.fillCircle(mx+Math.sin(u*6+i*2+who.y)*4*u+u*5,my-u*24,1.6+u*5.5);}
  g.fillStyle(0xff8a3c,.16+.26*pull);g.fillCircle(mx,my,5+pull*5);g.fillStyle(0xffc07a,.7+.3*pull);g.fillCircle(mx,my,1.5+pull*.7);
 }else if(kind==='phone'){
  const px=x+cs*9,py=y-4+sn*7,glow=reduced?1:.85+.15*Math.sin(t*7+who.x);
  g.fillStyle(0x8fc9ff,.1*glow);g.fillCircle(px,py-5,17);g.fillStyle(0xa9d8ff,.14*glow);g.fillCircle(px,py-5,10);
  g.fillStyle(0x0d151b,1);g.fillRect(px-3.5,py-5,7,10);g.fillStyle(0xbfe3ff,glow);g.fillRect(px-2.5,py-4,5,8);
 }else if(kind==='chat'){
  const bx=x+cs*6,by=y-33,on=reduced?1:Math.floor(t*2.4)%4;
  g.fillStyle(0x101a20,.82);g.fillRoundedRect(bx-11,by-7,22,13,5);g.fillTriangle(bx-3,by+5,bx+3,by+5,bx,by+10);
  for(let i=0;i<3;i++){g.fillStyle(0xf3e6c4,i<on?.95:.3);g.fillCircle(bx-5.5+i*5.5,by-.5,1.6);}
 }
}
