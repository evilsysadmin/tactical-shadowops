import {handsOn} from './missionPlan.js';
// Shared map hit testing for inspection and contextual orders. No simulation writes.
const devices=[
 ['sensors','sensor','Desactivar cámara','Sensor','Desactivado'],
 ['terminals','terminal','Hackear terminal','Terminal de seguridad','Comprometido'],
 ['computers','computer','Descargar patrullas','Ordenador de patrullas','Descargado'],
 ['alarms','alarm','Desactivar alarma','Panel de alarma','Desactivado'],
 ['breakers','breaker','Cortar electricidad','Cuadro eléctrico','Desactivado'],
 ['charges','charge','Poner la carga','Sitio para la carga','Carga puesta'],
 ['lamps','lamp','Romper la bombilla','Lámpara','Rota']
];
export function pickContextDevice(sim,x,y){
 const deed=handsOn(sim.state.plan),named=p=>deed&&p?.kind==='charge'?{...p,label:deed.act,name:deed.spot,done:deed.done}:p;
 return named( devices.flatMap(([group,kind,label,name,done])=>(sim.state.security[group]||[]).map(item=>({item,kind,label,name,done,d:Math.hypot(item.x-x,item.y-y)}))).filter(p=>p.d<.58).sort((a,b)=>(a.kind==='lamp')-(b.kind==='lamp')||a.d-b.d)[0]??null);
}
export function pickContextVent(sim,x,y){
 return (sim.state.vents||[]).flatMap(v=>v.ends.map((entry,i)=>({id:v.id,entry,exit:v.ends[1-i],d:Math.hypot(entry.x-x,entry.y-y)}))).filter(v=>v.d<.7).sort((a,b)=>a.d-b.d)[0]??null;
}
