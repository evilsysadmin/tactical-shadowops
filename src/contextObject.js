import {DEVICE_HIT_RADIUS,VENT_HIT_RADIUS} from './contextHitRadii.js';
// Inspection only: use the same hit areas and hardware precedence as orders.
const devices=[
 ['terminals','Terminal de seguridad','Comprometido'],
 ['computers','Ordenador de patrullas','Descargado'],
 ['alarms','Panel de alarma','Desactivado'],
 ['breakers','Cuadro eléctrico','Desactivado']
];
function nearest(candidates){
 candidates.sort((a,b)=>a.d-b.d);const {d,...result}=candidates[0];return result;
}
export function contextObjectAt(sim,x,y){
 const security=sim.state.security,candidates=[];
 // Camera first on exact ties, matching contextDeviceOrder.
 for(const item of security.sensors||[]){
  const d=Math.hypot(x-item.x,y-item.y);
  if(d<DEVICE_HIT_RADIUS)candidates.push({d,x:item.x,y:item.y,label:'Sensor · '+(item.destroyed?'Destruido':!item.active?'Desactivado':item.jamRounds>0?'Inhibido ('+item.jamRounds+' turnos)':item.alerted?'Alerta':'Activo')});
 }
 for(const [key,name,done] of devices)for(const item of security[key]||[]){
  const d=Math.hypot(x-item.x,y-item.y);
  if(d<DEVICE_HIT_RADIUS)candidates.push({d,x:item.x,y:item.y,label:name+' · '+(item.hacked?done:'Activo')});
 }
 if(candidates.length)return nearest(candidates);
 const door=sim.doorAt(Math.floor(x),Math.floor(y));
 if(door)return {x:door.x+.5,y:door.y+.5,label:door.open?'Puerta · Abierta':door.locked?'Puerta · Cerradura electrónica':'Puerta · Cerrada'};
 // Vents remain secondary to hardware, as in the mobile radial.
 for(const v of sim.state.vents||[])for(const e of v.ends){
  const d=Math.hypot(x-e.x,y-e.y);
  if(d<VENT_HIT_RADIUS)candidates.push({d,x:e.x,y:e.y,label:'Conducto de ventilación',kind:'vent'});
 }
 return candidates.length?nearest(candidates):null;
}
