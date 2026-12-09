// Inspection only: this does not grant access or change the target of an action.
const devices=[
 ['terminals','Terminal de seguridad','Comprometido'],
 ['computers','Ordenador de patrullas','Descargado'],
 ['alarms','Panel de alarma','Desactivado'],
 ['breakers','Cuadro eléctrico','Desactivado']
];
export function contextObjectAt(sim,x,y){
 const security=sim.state.security;
 const candidates=[];
 for(const [key,name,done] of devices){
  for(const item of security[key]||[]){
   const d=Math.hypot(x-item.x,y-item.y);
   if(d<.45)candidates.push({d,x:item.x,y:item.y,label:name+' · '+(item.hacked?done:'Activo')});
  }
 }
 for(const item of security.sensors||[]){
  const d=Math.hypot(x-item.x,y-item.y);
  if(d<.35)candidates.push({d,x:item.x,y:item.y,label:'Sensor · '+(item.destroyed?'Destruido':!item.active?'Desactivado':item.jamRounds>0?'Inhibido ('+item.jamRounds+' turnos)':item.alerted?'Alerta':'Activo')});
 }
 // Inspect the visible hatch, not its remote destination.
 for(const v of sim.state.vents||[])for(const e of v.ends){
  const d=Math.hypot(x-e.x,y-e.y);
  if(d<.45)candidates.push({d,x:e.x,y:e.y,label:'Conducto de ventilación',kind:'vent'});
 }
 if(candidates.length){candidates.sort((a,b)=>a.d-b.d);const {d,...result}=candidates[0];return result;}
 const door=sim.doorAt(Math.floor(x),Math.floor(y));
 if(!door)return null;
 return {x:door.x+.5,y:door.y+.5,label:door.open?'Puerta · Abierta':door.locked?'Puerta · Cerradura electrónica':'Puerta · Cerrada'};
}
