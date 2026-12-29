import {operativeCallsign} from './campaignIdentity.js';
import {serviceIdentity} from './operativeIdentity.js';
import {finalizedServiceLosses} from './operativeLossEvidence.js';

// The debrief shows one exceptional event, after successful settlement.
// The speaker must be alive and conscious. No dialogue on ordinary outcomes.
export function fieldCompanionRemark(state,report,settlement,{mortal=true}={}){
 const agents=state?.agents;
 if(settlement?.accepted!==true||!Array.isArray(agents)||agents.length!==2||typeof report?.success!=='boolean'||state.phase==='active')return null;
 const ids=agents.map(serviceIdentity);
 if(ids.some(id=>!id)||ids[0]===ids[1]||report.success!==(state.phase==='won'))return null;
 const ready=a=>a.hp>0&&!a.downed;
 const line=(i,event,text)=>({speakerId:ids[i],speaker:operativeCallsign(agents[i]),event,text});
 const losses=finalizedServiceLosses(state);
 if(losses.length){
  const i=agents.findIndex(ready);
  if(i<0||!losses.some(row=>row.serviceId===ids[1-i])||!report.serviceLosses?.some(row=>row.serviceId===ids[1-i]))return null;
  const name=operativeCallsign(agents[1-i]);
  return line(i,'loss',mortal?'No hemos vuelto todos. '+name+' merece que recordemos esta operación.':'Creía que '+name+' no salía de esta. Está en la enfermería, de un humor de perros.');
 }
 if(!report.success)return null;
 for(let i=0;i<2;i++){
  const a=agents[i],other=agents[1-i];
  if(ready(a)&&a.carrying===1-i&&other.downed===true&&other.carriedBy===i)
   return line(i,'carry','He sacado a '+operativeCallsign(other)+' de allí. Ahora que le atiendan.');
 }
 // In the present two-person squad the only possible revive recipient is
 // the other operative. Do not speak for somebody still downed.
 for(const i of [0,1].sort((a,b)=>ids[a].localeCompare(ids[b]))){
  const a=agents[i],other=agents[1-i];
  if(ready(a)&&Number.isSafeInteger(other.record?.revives)&&other.record.revives>0)
   return line(i,'revive',operativeCallsign(other)+', gracias por levantarme. Hemos conseguido salir.');
 }
 for(const i of [0,1].sort((a,b)=>ids[a].localeCompare(ids[b]))){
  const a=agents[i],max=a.maxHp;
  if(ready(a)&&Number.isFinite(max)&&max>0&&a.hp/max<=.25)
   return line(i,'wounded','He llegado a la salida por los pelos. Necesito recuperarme.');
 }
 if(report.ghost===true&&report.rank==='S'&&agents.every(a=>ready(a)&&a.hp===a.maxHp)){
  const i=ids[0].localeCompare(ids[1])<=0?0:1;
  return line(i,'ghost','Los dos de vuelta, sin heridas ni alarma. Así da gusto.');
 }
 return null;
}
