// Visual state derives from the simulation; no collision or timing changes.
export function doorVisual(door,doorTime){
 const fraction=door.open?1:Math.max(0,Math.min(.88,door.progress/Math.max(.001,doorTime)*.88));
 return {fraction,length:36*(1-fraction),color:door.open?0x78d4ac:door.progress>0?0xf0c16b:0xc7815b};
}
// Recessed industrial sliding door, with paired guide rails, boxed jambs
// and brushed panel relief. Every mark is contained in the original tile.
export function doorFinish(door,doorTime){
 const {length,color}=doorVisual(door,doorTime),marks=[];
 const add=(u,v,w,h,c,alpha=1)=>{if(w>0&&h>0)marks.push({rect:[u,v,w,h],color:c,alpha});};
 // Threshold and recessed channel (consistent in open and closed states).
 add(0,10,48,28,0x0d171c,.6);
 add(0,12,48,24,0x3c4b50);
 add(6,15,36,18,0x202c31);
 for(const v of [15,31]){
  add(6,v,36,2,0x839294,.55);add(6,v+2,36,1,0x101c22,.75);
 }
 for(const u of [0,42]){
  add(u,10,6,28,0x52636a);
  add(u+1,11,4,3,0xa0aeae,.65);add(u+1,34,4,3,0x19262c,.75);
  add(u+1,15,4,16,0x26373e);
  add(u+2,17,2,3,0x849391,.55);add(u+2,26,2,3,0x849391,.55);
 }
 if(!door.open){
  // The actual sliding edge follows the authoritative door progress.
  add(6,18,length,12,0x172229,.8);
  add(6,19,length,10,0x66767b);
  add(6,19,length,2,0xb6c1bf,.65);
  add(6,27,length,2,0x273940,.9);
  for(let u=10;u<6+length-2;u+=8){
   add(u,22,Math.min(1,6+length-u),5,0x33474e,.65);
  }
  const cap=Math.min(3,length);
  add(6+length-cap,19,cap,10,0x28383e);
  add(6+length-cap,22,Math.min(1,cap),4,0xb99754,.85);
 }else{
  add(7,22,34,4,0x4d776c,.35);
  for(let u=9;u<40;u+=6)add(u,23,3,2,0x9bc7b4,.28);
 }
 // Paired recessed status LEDs remain the sole semantic color cue.
 for(const u of [2,41]){
  add(u,39,5,5,0x111d22);
  add(u+1,40,3,3,color,.95);
 }
 return marks;
}
export function drawDoor(g,door,vertical,S,doorTime){
 const x=door.x*S,y=door.y*S,k=S/48;
 for(const {rect:[u,v,w,h],color,alpha} of doorFinish(door,doorTime)){
  g.fillStyle(color,alpha);
  if(vertical)g.fillRect(x+v*k,y+u*k,h*k,w*k);
  else g.fillRect(x+u*k,y+v*k,w*k,h*k);
 }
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
