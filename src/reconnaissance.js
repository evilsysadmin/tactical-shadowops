import {rankFacts} from './enemyRanks.js';
import {ALL_ENEMY_PROFILES} from './enemyProfiles.js';
import {crewWording} from './crewWording.js';
const PROFILES=ALL_ENEMY_PROFILES;
// Fictional game dossier: numeric summaries only, no live positions or simulation changes.
export const RECON_COST=25;
export function reconScope(parts){
 if(!Array.isArray(parts))return null;
 const key=JSON.stringify(parts);
 return key.length<=512?key:null;
}
export function normalizeRecon(value,issued){
 if(!value||value.issued!==issued||!Number.isSafeInteger(issued)||issued<0||typeof value.key!=='string'||!value.key.length||value.key.length>512||![1,2].includes(value.tier))return null;
 return {key:value.key,issued,tier:value.tier};
}
export function reconQuote(wallet,key){
 const current=normalizeRecon(wallet?.recon,wallet?.issued);
 if(typeof key!=='string'||!key.length||key.length>512)return {ok:false,reason:'scope',tier:0,cost:0};
 const tier=current?.key===key?current.tier:0;
 const replacing=!!current&&current.key!==key;
 if(tier===2)return {ok:false,reason:'complete',tier,cost:0,replacing};
 const ok=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=RECON_COST;
 return {ok,reason:ok?null:'funds',tier,cost:RECON_COST,replacing};
}
// Count authored fictional archetypes, never infer them from HP, equipment
// or position. Old encounters without profile metadata stay unclassified.
export function reconProfileFacts(guards){
 if(!Array.isArray(guards))return [];
 const counts=new Map(PROFILES.map(p=>[p.id,0]));
 let unknown=0,dogs=0;
 for(const guard of guards){
  if(guard?.dog){dogs++;continue;}
  const id=guard?.profile?.id;
  if(counts.has(id))counts.set(id,counts.get(id)+1);
  else unknown++;
 }
 const facts=PROFILES.filter(p=>counts.get(p.id)>0).map(p=>p.name+': '+counts.get(p.id));
 if(dogs)facts.push('Perros de vigilancia: '+dogs);
 if(facts.length&&unknown)facts.push('Sin clasificar: '+unknown);
 return facts;
}
export function reconFacts(state,tier){
 const count=(label,items)=>Array.isArray(items)?label+': '+items.length:null;
 const sec=state?.security||{};
 const basic=[count(crewWording('Vigilantes del escenario',state?.guards),state?.guards),count('Sensores',sec.sensors),count('Cerraduras electrónicas',sec.locks),count('Alarmas',sec.alarms)];
 const advanced=[count('Terminales',sec.terminals),count('Ordenadores',sec.computers),count('Conductos',state?.vents),count('Cuadros eléctricos',sec.breakers)];
 return (tier===1?basic:tier===2?[...basic,...advanced,...reconProfileFacts(state?.guards),...rankFacts(state?.guards),...(state?.civilians?.length?['Civiles: '+state.civilians.length]:[])]:[]).filter(Boolean);
}
