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
// Objective readiness, not a promise that both operatives are already in range.
export function extractionVisual(sim){
 const ready=sim.state.carrier!==null&&(!sim.level?.requiresIntel||sim.state.intel?.collected===true);
 return ready?{ready,color:0x70dcb0,edge:0xa7f1cf}:{ready,color:0xb39c68,edge:0xf0cd88};
}
export function drawBeacon(g,sim,S,time,reduced=false){
 const pulse=ambientPulse(time,reduced),x=sim.exit.x*S,y=sim.exit.y*S;
 const {ready,color,edge}=extractionVisual(sim),radius=1.6,steps=8,unit=S/steps;
 // Render only the small local footprint. Mask solid tiles and the actual
 // extraction radius; the ring is an inset painted band, not new geometry.
 for(let ty=Math.max(0,Math.floor(sim.exit.y-radius));ty<Math.min(sim.h,Math.ceil(sim.exit.y+radius));ty++)for(let tx=Math.max(0,Math.floor(sim.exit.x-radius));tx<Math.min(sim.w,Math.ceil(sim.exit.x+radius));tx++){
  if(sim.cell(tx,ty)==='#'||sim.cell(tx,ty)==='F')continue;
  for(let v=0;v<steps;v++)for(let u=0;u<steps;u++){
   const xx=tx+(u+.5)/steps,yy=ty+(v+.5)/steps,d=Math.hypot(xx-sim.exit.x,yy-sim.exit.y);
   if(d>=radius)continue;
   const band=d>1.42,inner=d>1.30&&d<1.38;
   const alpha=band?(ready?.33:.22):inner?.15:(ready?.07:.04)+pulse*.015;
   g.fillStyle(band?edge:color,alpha);g.fillRect((tx+u/steps)*S,(ty+v/steps)*S,unit,unit);
  }
 }
 // Small industrial landing plate and directional chevrons at the exit.
 const k=S/48;
 g.fillStyle(0x142229,.88);g.fillRect(x-14*k,y-14*k,28*k,28*k);
 g.lineStyle(1,edge,.75);g.strokeRect(x-14*k,y-14*k,28*k,28*k);
 g.lineStyle(2,edge,ready?.95:.65);
 for(const offset of [-5,5]){
  g.lineBetween(x-8*k,y+(offset+3)*k,x,y+(offset-4)*k);
  g.lineBetween(x,y+(offset-4)*k,x+8*k,y+(offset+3)*k);
 }
 g.fillStyle(color,ready?.95:.55);g.fillRect(x-5*k,y+10*k,10*k,2*k);
}
// Baked graphics: rebuild only when the scenario, exit or objective readiness
// changes, leaving the frame loop to animate alpha without geometry churn.
const beaconCache=new WeakMap();
export function refreshBeacon(g,sim,S){
 const signature=[sim.exit.x,sim.exit.y,S,extractionVisual(sim).ready].join(':');
 const cached=beaconCache.get(g);
 if(cached?.sim===sim&&cached.signature===signature)return false;
 g.clear();drawBeacon(g,sim,S,0,true);beaconCache.set(g,{sim,signature});return true;
}
