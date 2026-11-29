// A stable optional contract per operation, independent of play mode and actions.
const CONTRACTS=Object.freeze([
 {id:'silent-extraction',name:'Sin disparos',detail:'Completa la extracción sin efectuar ningún disparo.',eligible:()=>true,fulfilled:(s,r)=>r.shots===0},
 {id:'standing-team',name:'Todos en pie',detail:'Completa la extracción con ambos operativos en pie.',eligible:()=>true,fulfilled:s=>s.agents.every(a=>a.hp>0&&!a.downed)},
 {id:'discreet-intel',name:'Inteligencia discreta',detail:'Asegura la inteligencia secundaria sin activar la alarma general.',eligible:s=>!!s.intel&&!!s.security?.alarms?.length,fulfilled:(s,r)=>r.intelSecured&&!r.alarm},
 {id:'pacifist',name:'Sin bajas',detail:'Completa la extracción sin disparar ni neutralizar vigilantes.',eligible:()=>true,fulfilled:(s,r)=>r.shots===0&&r.neutralized===0}
].map(Object.freeze));
export function missionContract(sim){
 const eligible=CONTRACTS.filter(c=>c.eligible(sim.state));
 const key=(sim.scenario||'black-envelope')+':'+(sim.operation?.code??0);
 let hash=0;for(const char of key)hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
 const {id,name,detail}=eligible[hash%eligible.length];
 return {id,name,detail};
}
export function contractOutcome(sim,report){
 if(!report)return null;
 const contract=missionContract(sim),rule=CONTRACTS.find(c=>c.id===contract.id);
 return {...contract,fulfilled:report.success===true&&rule.fulfilled(sim.state,report)===true};
}
