import {AP_COST} from './turns.js';

const devices=[
 ['sensors','sensor','Desactivar cámara'],
 ['terminals','terminal','Hackear terminal'],
 ['computers','computer','Descargar patrullas'],
 ['alarms','alarm','Desactivar alarma'],
 ['breakers','breaker','Cortar electricidad']
];
const reasons={inactive:'Misión terminada',busy:'Operativo ocupado',phase:'Espera tu turno',budget:'AP insuficientes',none:'Fuera de alcance'};
export function contextDeviceOrder(sim,index,x,y){
 const s=sim.state;
 const candidates=devices.flatMap(([group,kind,label])=>(s.security[group]||[]).map(item=>({item,kind,label,d:Math.hypot(item.x-x,item.y-y)}))).filter(p=>p.d<.58).sort((a,b)=>a.d-b.d);
 const door=sim.doorAt(Math.floor(x),Math.floor(y));
 const target=candidates[0]||(door?.locked&&!door.open?{item:door,kind:'lock',label:'Desbloquear cerradura'}:null);
 if(target){
  const {item,kind,label}=target,id=kind==='lock'?item.x+','+item.y:item.id;
  const matches=p=>p?.kind===kind&&p.target===id;
  const requested={kind,target:id};
  const plan=sim.previewHack(index,requested),mine=matches(plan),done=kind==='sensor'?!item.active:!!item.hacked,ok=!done&&mine&&plan.ok;
  const detail=done?'Ya desactivado':!mine?'Fuera de alcance o sin visión':!plan.ok?(reasons[plan.reason]||'No disponible'):plan.keycard?'Tarjeta de acceso'+(plan.ap?' · '+plan.ap+' AP':''):plan.ap?plan.ap+' AP':plan.seconds?plan.seconds.toFixed(1)+' s':'Disponible';
  return {id:'hack-device',label:'Usar',effect:label,detail:label+' · '+detail,ok,run:()=>{const current=sim.previewHack(index,requested);return ok&&matches(current)&&current.ok&&sim.hack(index,requested);}};
 }
 if(!door)return null;
 const occupied=door.open&&[...s.agents,...s.guards].some(a=>Math.hypot(a.x-door.x-.5,a.y-door.y-.5)<.82);
 const ok=!occupied&&sim.canReachDoor(door.x,door.y);
 const effect=door.open?'Cerrar puerta':'Abrir puerta';
 return {id:'door',label:'Usar',effect,detail:effect+' · '+(occupied?'Puerta ocupada':!ok?'Fuera de alcance, turno o AP insuficientes':s.mode==='turns'?AP_COST.door+' AP':'Disponible'),ok,run:()=>ok&&sim.interactDoor(door.x,door.y)};
}
