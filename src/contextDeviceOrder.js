import {DEVICE_HIT_RADIUS} from './contextHitRadii.js';
import {AP_COST} from './turns.js';

const devices=[
 ['sensors','sensor','Desactivar cámara'],
 ['terminals','terminal','Hackear terminal'],
 ['computers','computer','Descargar patrullas'],
 ['alarms','alarm','Desactivar alarma'],
 ['breakers','breaker','Cortar electricidad']
];
const shotReasons={disabled:'Ya fuera de servicio',mode:'Solo por turnos',phase:'Espera tu turno',inactive:'Operativo no disponible',busy:'Operativo ocupado',range:'Fuera de alcance',blocked:'Sin línea de visión',ammo:'Cargador vacío',reserved:'Bala reservada para Overwatch',budget:'AP insuficientes'};
function cameraShot(sim,index,item){
 if(typeof sim.previewCameraShot!=='function')return null;
 const plan=sim.previewCameraShot(index,item.id);
 return {id:'camera-shot',label:'Disparar cámara',detail:plan?.ok?plan.ap+' AP · 1 bala · Genera ruido':shotReasons[plan?.reason]||'No disponible',ok:!!plan?.ok,run:()=>!!plan?.ok&&sim.shootCamera(index,item.id)};
}
function cameraJam(sim,index,item){
 if(typeof sim.previewCameraJam!=='function')return null;
 const plan=sim.previewCameraJam(index,item.id);
 const why={empty:'Sin inhibidores',jammed:'Ya inhibida',...shotReasons};
 return {id:'camera-jam',label:'Inhibir cámara',detail:plan?.ok?plan.ap+' AP · '+plan.rounds+' turnos · quedan '+plan.left:why[plan?.reason]||'No disponible',ok:!!plan?.ok,run:()=>!!plan?.ok&&sim.jamCamera(index,item.id)};
}
const reasons={inactive:'Misión terminada',busy:'Operativo ocupado',phase:'Espera tu turno',budget:'AP insuficientes',none:'Fuera de alcance'};
export function contextDeviceOrder(sim,index,x,y){
 const s=sim.state;
 const candidates=devices.flatMap(([group,kind,label])=>(s.security[group]||[]).map(item=>({item,kind,label,d:Math.hypot(item.x-x,item.y-y)}))).filter(p=>p.d<DEVICE_HIT_RADIUS).sort((a,b)=>a.d-b.d);
 const door=sim.doorAt(Math.floor(x),Math.floor(y));
 const target=candidates[0]||(door?.locked&&!door.open?{item:door,kind:'lock',label:'Desbloquear cerradura'}:null);
 if(target){
  const {item,kind,label}=target,id=kind==='lock'?item.x+','+item.y:item.id;
  const matches=p=>p?.kind===kind&&p.target===id;
  const requested={kind,target:id};
  const plan=sim.previewHack(index,requested),mine=matches(plan),done=kind==='sensor'?!item.active:!!item.hacked,ok=!done&&mine&&plan.ok;
  const detail=done?'Ya desactivado':!mine?'Fuera de alcance o sin visión':!plan.ok?(reasons[plan.reason]||'No disponible'):plan.keycard?'Tarjeta de acceso'+(plan.ap?' · '+plan.ap+' AP':''):plan.ap?plan.ap+' AP':plan.seconds?plan.seconds.toFixed(1)+' s':'Disponible';
  return {id:'hack-device',label:'Usar',effect:label,detail:label+' · '+detail,ok,...(kind==='sensor'?{attack:cameraShot(sim,index,item),jam:cameraJam(sim,index,item)}:{}),run:()=>{const current=sim.previewHack(index,requested);return ok&&matches(current)&&current.ok&&sim.hack(index,requested);}};
 }
 if(!door)return null;
 const isOccupied=d=>d.open&&[...s.agents,...s.guards].some(a=>Math.hypot(a.x-d.x-.5,a.y-d.y-.5)<.82);
 const occupied=isOccupied(door),expectedOpen=door.open,expectedLocked=door.locked;
 const ok=!occupied&&sim.canReachDoor(door.x,door.y);
 const effect=expectedOpen?'Cerrar puerta':'Abrir puerta';
 // Realtime can advance while the radial is open. Never invert the advertised action.
 return {id:'door',label:'Usar',effect,detail:effect+' · '+(occupied?'Puerta ocupada':!ok?'Fuera de alcance, turno o AP insuficientes':s.mode==='turns'?AP_COST.door+' AP':'Disponible'),ok,run:()=>{
  const current=sim.doorAt(door.x,door.y);
  return !!(ok&&current&&current.open===expectedOpen&&current.locked===expectedLocked&&!isOccupied(current)&&sim.canReachDoor(current.x,current.y)&&sim.interactDoor(current.x,current.y));
 }};
}
