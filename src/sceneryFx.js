import {planReady,planPlaces} from './missionPlan.js';
// Visual state derives from the simulation; no collision or timing changes.
export function doorVisual(door,doorTime){
 const fraction=door.open?1:Math.max(0,Math.min(.88,(Number.isFinite(door.progress)?door.progress:0)/Math.max(.001,doorTime)*.88));
 const state=door.open?'open':fraction>0?'opening':'closed';
 return {state,fraction,length:36*(1-fraction),color:state==='open'?0x78d4ac:state==='opening'?0xf0c16b:0xc7815b};
}
export function drawDoor(g,door,vertical,S,doorTime){
 const {state,length:len,color}=doorVisual(door,doorTime),x=door.x*S,y=door.y*S;
 // Coordinates relative to the passage: u along wall, v across it.
 const rect=(u,v,w,h)=>vertical?g.fillRect(x+v,y+u,h,w):g.fillRect(x+u,y+v,w,h);
 const k=S/48,R=(u,v,w,h)=>rect(u*k,v*k,w*k,h*k);
 g.fillStyle(0x10191d,.9);R(0,12,48,24);
 // Recessed floor track and metallic jambs stay visible in every state.
 g.fillStyle(0x26373d);R(6,15,36,18);
 g.fillStyle(0x52646a);R(6,15,36,2);R(6,31,36,2);
 g.fillStyle(0x687a80);R(0,11,6,26);R(42,11,6,26);
 g.fillStyle(0xb7c4c0,.85);R(1,12,4,3);R(43,12,4,3);
 g.fillStyle(0x121c22);R(1,25,4,9);R(43,25,4,9);
 if(state!=='open'){
  // The actual sliding leaf: a solid barrier with a readable reinforced edge.
  g.fillStyle(0x111a20,.7);R(6,19,len,12);
  g.fillStyle(0x747f81);R(6,18,len,12);
  g.fillStyle(0xbfc6c3,.85);R(6,18,len,2);
  g.fillStyle(0x3c4b50);R(6,27,len,3);
  g.fillStyle(0x263238);R(6+len-2,19,2,10);
  g.fillStyle(color,.85);for(let u=8;u<6+len-1;u+=7)R(u,22,Math.min(3,6+len-u),4);
  if(state==='opening'){
   // Only the uncovered gap has the thin direction-of-travel markings.
   const start=6+len,remaining=42-start;
   if(remaining>2){g.fillStyle(color,.65);R(start+1,23,remaining-2,2);}
  }
 }else{
  // Empty centre with twin dashed threshold tracks instead of a solid bar.
  g.fillStyle(0x111c21);R(6,18,36,12);
  g.fillStyle(color,.7);for(const u of [8,17,26,35]){R(u,17,5,2);R(u,29,5,2);}
 }
 // Integrated status lamps, wider than the old tiny one-pixel appearance.
 g.fillStyle(0x0d151a);R(0,34,7,6);R(41,34,7,6);
 g.fillStyle(color);R(1,35,5,4);R(42,35,5,4);
}
export function ambientPulse(time,reduced=false){return reduced?.5:.5+.5*Math.sin(time*2.1);}
// Objective readiness, not a promise that both operatives are already in range.
export function extractionVisual(sim){
 const ready=sim.state.plan?planReady(sim.state,sim.exit):sim.state.eliminateAll?sim.state.guards.every(g=>g.hp<=0):sim.state.rescueOnly?sim.state.rescue?.released===true&&sim.state.rescue.hp>0&&sim.state.rescue.leader!==null:sim.state.carrier!==null&&(!sim.level?.requiresIntel||sim.state.intel?.collected===true);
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

// Only inspected bodies expose remaining loot state. Unsearched bodies
// never disclose their inventory through the marker.
export function bodySearchVisual(guard){
 if(!guard||guard.hp!==0||guard.stashed||guard.draggedBy!=null)return null;
 if(!guard.searched)return 'unsearched';
 const i=guard.inventory;
 if((Array.isArray(guard.remainingLoot)&&guard.remainingLoot.length>0)||i&&[i.rounds,i.keycards,i.medkits,i.jammers].some(n=>Number.isFinite(n)&&n>0))return 'remaining';
 // Old saves may lack an explicit inventory; do not claim they're empty.
 if(!i||!Array.isArray(guard.remainingLoot))return 'inspected';
 return 'empty';
}
export function drawBodySearchMarker(g,guard,S){
 const state=bodySearchVisual(guard);if(!state)return;
 const x=guard.x*S,y=guard.y*S+17*S/48,k=S/48;
 const color=state==='unsearched'?0xd8bd83:state==='remaining'?0x84d8bd:0xc6d4d7;
 const alpha=1;
 g.fillStyle(0x142127,.9);g.fillRect(x-12*k,y-7*k,24*k,14*k);
 g.lineStyle(2,color,alpha);g.strokeRect(x-12*k,y-7*k,24*k,14*k);
 if(state==='unsearched'){
  // Open circle: needs inspection, not a promise of loot.
  g.strokeCircle(x,y,2.5*k);
 }else if(state==='remaining'){
  g.lineBetween(x-4*k,y,x+4*k,y);g.lineBetween(x,y-3*k,x,y+3*k);
 }else if(state==='empty'){
  g.lineBetween(x-4*k,y,x-1*k,y+2*k);g.lineBetween(x-1*k,y+2*k,x+4*k,y-3*k);
 }else g.lineBetween(x-3*k,y,x+3*k,y);
}

// The briefing discloses these fixed coordinates. Never derive labels from
// hidden actors, unobserved intel, or the informant's current position.
export function knownObjectiveLabels(sim){
 const s=sim.state;if(s.phase!=='active')return [];
 const labels=[];
 if(s.plan)labels.push(...planPlaces(sim).map(p=>({...p,color:'#f0c46c'})));
 else if(s.rescueOnly?!s.rescue?.released:s.carrier===null){
  labels.push({id:'objective',x:sim.objective.x,y:sim.objective.y,label:s.eliminateAll?'ALIJO':s.rescueOnly?'ÚLTIMA UBICACIÓN':s.siege?'EQUIPO DE RADIO':'OBJETIVO',color:'#f0c46c'});
 }
 const {ready}=extractionVisual(sim);
 labels.push({id:'exit',x:sim.exit.x,y:sim.exit.y,label:ready?'EXTRACCIÓN LISTA':'EXTRACCIÓN',color:ready?'#a7f1cf':'#f0cd88'});
 return labels;
}
