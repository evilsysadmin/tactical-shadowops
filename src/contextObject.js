import {pickContextDevice,pickContextVent} from './contextTarget.js';
// Inspection only: mirror the radial's device, door, then vent priority.
export function contextObjectAt(sim,x,y){
 const target=pickContextDevice(sim,x,y);
 if(target){
  const {item,kind,name,done}=target;
  const status=kind==='sensor'?(item.destroyed?'Destruido':!item.active?'Desactivado':item.jamRounds>0?'Inhibido ('+item.jamRounds+' turnos)':item.alerted?'Alerta':'Activo'):(item.hacked?done:'Activo');
  return {x:item.x,y:item.y,label:name+' · '+status};
 }
 const door=sim.doorAt(Math.floor(x),Math.floor(y));
 if(door)return {x:door.x+.5,y:door.y+.5,label:door.open?'Puerta · Abierta':door.locked?'Puerta · Cerradura electrónica':'Puerta · Cerrada'};
 // Inspect the visible hatch, not its remote destination.
 const vent=pickContextVent(sim,x,y);
 return vent?{x:vent.entry.x,y:vent.entry.y,label:'Conducto de ventilación',kind:'vent'}:null;
}
