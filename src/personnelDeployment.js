import {ROSTER_SLOTS,validateRoster} from './operativeRoster.js';
import {normalizeRecruitment,recruitmentContacts} from './mercenaryRecruitment.js';
import {serviceIdentity} from './operativeIdentity.js';

// Pure briefing projection. Two tactical positions remain a simulation
// detail; the personnel occupying them are independent service identities.
// A contracted person must be explicitly available from the caller's future
// lifecycle policy. Until that exists the default excludes all recruits.
export function deploymentCandidates(roster,wallet,availableContractIds=[]){
 const current=validateRoster(roster);
 if(!current||!wallet||!Number.isSafeInteger(wallet.issued)||wallet.issued<0||!Array.isArray(availableContractIds))return null;
 const recruitment=Object.hasOwn(wallet,'recruitment')?normalizeRecruitment(wallet.recruitment,wallet.issued):{version:1,hired:[]};
 if(!recruitment)return null;
 const available=new Set(availableContractIds);
 const excluded=new Set(current.fallen.map(row=>row.serviceId));
 const originals=current.active.map(row=>({serviceId:row.serviceId,alias:row.slot,origin:'roster'}));
 const contracted=recruitment.hired.filter(row=>available.has(row.serviceId)&&!excluded.has(row.serviceId)).map(row=>({
  serviceId:row.serviceId,alias:recruitmentContacts.find(profile=>profile.id===row.id).alias,origin:'contract'
 }));
 const all=[...originals,...contracted];
 return new Set(all.map(row=>row.serviceId)).size===all.length?all:null;
}
export function normalizeDeploymentSelection(value){
 if(value?.version!==1||!Number.isSafeInteger(value.run)||value.run<1||!Array.isArray(value.positions)||value.positions.length!==ROSTER_SLOTS.length)return null;
 const seen=new Set(),positions=[];
 for(const [index,slot] of ROSTER_SLOTS.entries()){
  const row=value.positions[index],id=serviceIdentity(row?.serviceId);
  if(row?.slot!==slot||!id||seen.has(id))return null;
  seen.add(id);positions.push({slot,serviceId:id});
 }
 return {version:1,run:value.run,positions};
}
// Plan only before the run is issued. Do not write, charge or equip here.
// Once issued, resume must use this snapshot rather than current preferences.
export function planDeploymentSelection(roster,wallet,selectedIds,availableContractIds=[]){
 const candidates=deploymentCandidates(roster,wallet,availableContractIds);
 if(!candidates)return {ok:false,reason:'invalid-personnel'};
 if(wallet.issued!==wallet.settled)return {ok:false,reason:'deployed'};
 if(wallet.issued===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'overflow'};
 if(!Array.isArray(selectedIds)||selectedIds.length!==ROSTER_SLOTS.length||new Set(selectedIds).size!==selectedIds.length||
  !selectedIds.every(id=>candidates.some(row=>row.serviceId===id)))return {ok:false,reason:'invalid-selection'};
 const selection=normalizeDeploymentSelection({version:1,run:wallet.issued+1,positions:ROSTER_SLOTS.map((slot,i)=>({slot,serviceId:selectedIds[i]}))});
 return {ok:true,selection};
}
export function deploymentSelectionMatchesMission(snapshot,run,agents){
 const selection=normalizeDeploymentSelection(snapshot);
 return !!selection&&selection.run===run&&Array.isArray(agents)&&agents.length===selection.positions.length&&
  agents.every((agent,i)=>agent?.name===selection.positions[i].slot&&serviceIdentity(agent)===selection.positions[i].serviceId);
}
