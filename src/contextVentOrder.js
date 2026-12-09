import {VENT_HIT_RADIUS} from './contextHitRadii.js';
// Contextual vent interaction uses the existing simulation's actual preview.
const reasons={inactive:'Misión terminada',busy:'Operativo ocupado',phase:'Espera tu turno',budget:'AP insuficientes',none:'Fuera de alcance'};
export function contextVentOrder(sim,index,x,y){
 const candidates=(sim.state.vents||[]).flatMap(v=>v.ends.map((entry,i)=>({id:v.id,entry,exit:v.ends[1-i],d:Math.hypot(entry.x-x,entry.y-y)}))).filter(v=>v.d<VENT_HIT_RADIUS).sort((a,b)=>a.d-b.d);
 const target=candidates[0];if(!target)return null;
 const matches=p=>p?.vent===target.id&&p.entry&&Math.hypot(p.entry.x-target.entry.x,p.entry.y-target.entry.y)<.01;
 const plan=sim.previewVent(index),mine=matches(plan),ok=!!(mine&&plan.ok);
 const detail=['Entrar en el conducto','Sale en '+(target.exit?.room||'el otro extremo'),plan?.ap?plan.ap+' AP':'',ok?'':mine?reasons[plan.reason]||'No disponible':'Fuera de alcance'].filter(Boolean).join(' · ');
 return {id:'vent',label:'Usar',detail,ok,run:()=>{const current=sim.previewVent(index);return !!(ok&&matches(current)&&current.ok&&sim.crawl(index));}};
}
