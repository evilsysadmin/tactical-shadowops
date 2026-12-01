import {serviceIdentity} from './operativeIdentity.js';
export const ROSTER_KEY='tactical-shadowops:roster:v1';
export const ROSTER_SLOTS=Object.freeze(['Vega','Echo']);
const identityFor=(slot,generation)=>generation===1?slot:'op-'+slot.toLowerCase()+'-'+generation;
const validGeneration=n=>Number.isSafeInteger(n)&&n>=1;
const cleanOperation=v=>typeof v==='string'?v.trim().slice(0,120):'';
export function initialRoster(){
 return {version:1,revision:0,active:ROSTER_SLOTS.map(slot=>({slot,serviceId:slot,generation:1})),fallen:[]};
}
// Strict validation: corruption or unknown versions must not resurrect veterans.
export function validateRoster(value){
 if(value?.version!==1||!Number.isSafeInteger(value.revision)||value.revision<0||
  !Array.isArray(value.active)||value.active.length!==ROSTER_SLOTS.length||!Array.isArray(value.fallen))return null;
 const seen=new Set(),counts=Object.fromEntries(ROSTER_SLOTS.map(slot=>[slot,1])),fallen=[];
 for(const row of value.fallen){
  const slot=row?.slot,generation=row?.generation,operation=cleanOperation(row?.operation);
  if(!ROSTER_SLOTS.includes(slot)||!validGeneration(generation)||generation!==counts[slot]||
   serviceIdentity(row)!==identityFor(slot,generation)||row.serviceId!==identityFor(slot,generation)||!operation||seen.has(row.serviceId))return null;
  seen.add(row.serviceId);counts[slot]++;fallen.push({slot,serviceId:row.serviceId,generation,operation});
 }
 const active=[];
 for(const [i,slot] of ROSTER_SLOTS.entries()){
  const row=value.active[i],generation=row?.generation;
  if(row?.slot!==slot||!validGeneration(generation)||generation!==counts[slot]||
   row.serviceId!==identityFor(slot,generation)||seen.has(row.serviceId))return null;
  seen.add(row.serviceId);active.push({slot,serviceId:row.serviceId,generation});
 }
 if(value.revision>fallen.length||(fallen.length>0&&value.revision===0)||fallen.length>value.revision*ROSTER_SLOTS.length)return null;
 return {version:1,revision:value.revision,active,fallen};
}
// Only a caller with a finalized, explicitly accepted casualty outcome may
// invoke this planner. No integration with live game outcomes in this module.
export function planRosterReplacement(roster,casualtyIds,operation){
 const current=validateRoster(roster),label=cleanOperation(operation);
 if(!current||!label||!Array.isArray(casualtyIds)||!casualtyIds.length||
  new Set(casualtyIds).size!==casualtyIds.length||!casualtyIds.every(id=>current.active.some(row=>row.serviceId===id))||
  current.revision===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'invalid-transition'};
 const next={...current,revision:current.revision+1,fallen:[...current.fallen]};
 next.active=current.active.map(row=>{
  if(!casualtyIds.includes(row.serviceId))return row;
  next.fallen.push({...row,operation:label});
  const generation=row.generation+1;
  return {slot:row.slot,serviceId:identityFor(row.slot,generation),generation};
 });
 const validated=validateRoster(next);
 return validated?{ok:true,roster:validated}:{ok:false,reason:'invalid-transition'};
}
export function readRoster(storage){
 try{
  if(!storage)return null;
  const raw=storage.getItem(ROSTER_KEY);
  return raw===null?initialRoster():validateRoster(JSON.parse(raw));
 }catch{return null;}
}
// Reject stale revisions before writing. Local storage is not a cross-tab CAS.
export function commitRosterReplacement(storage,expectedRevision,casualtyIds,operation){
 const current=readRoster(storage);
 if(!current)return {ok:false,reason:'storage'};
 if(current.revision!==expectedRevision)return {ok:false,reason:'stale-revision'};
 const plan=planRosterReplacement(current,casualtyIds,operation);
 if(!plan.ok)return plan;
 try{storage.setItem(ROSTER_KEY,JSON.stringify(plan.roster));return plan;}catch{return {ok:false,reason:'storage'};}
}

// Callsigns remain the two squad positions until the presentation layer is
// migrated. Bind the real service identity before applying career or wounds.
export function bindRosterToMission(sim,roster){
 const current=validateRoster(roster),agents=sim?.state?.agents;
 if(!current||!Array.isArray(agents)||agents.length!==current.active.length||
  agents.some((a,i)=>a?.name!==current.active[i].slot))return false;
 agents.forEach((a,i)=>{a.serviceId=current.active[i].serviceId;});
 return true;
}
export function rosterMatchesMission(sim,roster){
 const current=validateRoster(roster),agents=sim?.state?.agents;
 return !!current&&Array.isArray(agents)&&agents.length===current.active.length&&
  agents.every((a,i)=>a?.name===current.active[i].slot&&serviceIdentity(a)===current.active[i].serviceId);
}
