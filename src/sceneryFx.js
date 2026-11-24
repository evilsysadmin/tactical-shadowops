// Visual state derives from the simulation; no collision or timing changes.
export function doorVisual(door,doorTime){
 const fraction=door.open?1:Math.max(0,Math.min(.88,door.progress/Math.max(.001,doorTime)*.88));
 return {fraction,length:36*(1-fraction),color:door.open?0x78d4ac:door.progress>0?0xf0c16b:0xc7815b};
}
export function drawDoor(g,door,vertical,S,doorTime){
 const {fraction,color}=doorVisual(door,doorTime),x=door.x*S,y=door.y*S;
 // Coordinates relative to the passage: u along wall, v across it.
 const rect=(u,v,w,h)=>vertical?g.fillRect(x+v,y+u,h,w):g.fillRect(x+u,y+v,w,h);
 const k=S/48, R=(u,v,w,h)=>rect(u*k,v*k,w*k,h*k);
 g.fillStyle(0x10191d,.8);R(0,13,48,22);
 g.fillStyle(0x59656b);R(0,12,6,24);R(42,12,6,24);
 g.fillStyle(0x9ca6a4);R(1,13,4,3);R(43,13,4,3);
 g.fillStyle(0x212c32);R(6,17,36,14);
 if(!door.open){
  const len=36*(1-fraction);
  g.fillStyle(0x6b7375);R(6,19,len,10);
  g.fillStyle(0xabb1ae,.7);R(6,19,len,2);
  g.fillStyle(0xb99754);for(let u=8;u<6+len-1;u+=7)R(u,22,Math.min(2,6+len-u),4);
  g.fillStyle(0x18232a);R(6+len-2,19,2,10);
 }else{g.fillStyle(0x4d776c,.6);R(7,22,34,4);}
 g.fillStyle(0x121c22);R(2,34,5,5);R(41,34,5,5);
 g.fillStyle(color);R(3,35,3,3);R(42,35,3,3);
}
export function ambientPulse(time,reduced=false){return reduced?.5:.5+.5*Math.sin(time*2.1);}
export function drawBeacon(g,sim,S,time,reduced=false){
 const pulse=ambientPulse(time,reduced),x=sim.exit.x*S,y=sim.exit.y*S;
 // Mark only traversable floor within the actual extraction radius.
 for(let ty=0;ty<sim.h;ty++)for(let tx=0;tx<sim.w;tx++){
  if(sim.cell(tx,ty)==='#'||sim.cell(tx,ty)==='F')continue;
  for(let v=0;v<6;v++)for(let u=0;u<6;u++){
   const xx=tx+(u+.5)/6,yy=ty+(v+.5)/6,d=Math.hypot(xx-sim.exit.x,yy-sim.exit.y);
   if(d<1.6){g.fillStyle(0x59c9a1,d>1.44?.37:.09+pulse*.035);g.fillRect((tx+u/6)*S,(ty+v/6)*S,S/6,S/6);}
  }
 }
 g.lineStyle(2,0x8be1bc,.8);g.lineBetween(x-9,y+3,x,y-5);g.lineBetween(x,y-5,x+9,y+3);
 g.lineBetween(x-9,y+10,x,y+2);g.lineBetween(x,y+2,x+9,y+10);
}
