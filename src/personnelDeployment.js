import {hasLeft} from './loyalty.js';
import {ROSTER_SLOTS} from './operativeRoster.js';
import {companyFromLegacyRoster,validateCompanyRoster,planCompanyDeployment} from './companyRoster.js';
import {normalizeRecruitment} from './mercenaryRecruitment.js';
import {serviceIdentity} from './operativeIdentity.js';

// One membership authority. Legacy rosters project into the v2 contract
// without writing a migration. A signed contract alone never admits a hire.
function eligibleCompany(roster,wallet){
 const company=roster?.version===2?validateCompanyRoster(roster):companyFromLegacyRoster(roster);
 if(!company||!wallet||!Number.isSafeInteger(wallet.issued)||wallet.issued<0)return null;
 const recruitment=Object.hasOwn(wallet,'recruitment')?normalizeRecruitment(wallet.recruitment,wallet.issued):{version:1,hired:[]};
 if(!recruitment)return null;
 const contracted=new Set(recruitment.hired.map(row=>row.serviceId));
 // An admitted recruit must still have its real signed contract.
 if(company.members.some(row=>row.serviceId.startsWith('merc-')&&!contracted.has(row.serviceId)))return null;
 return {company,contracted};
}
export function deploymentCandidates(roster,wallet){
 const eligible=eligibleCompany(roster,wallet);
 if(!eligible)return null;
 return eligible.company.members.filter(row=>!hasLeft(wallet,row.serviceId)).map(row=>({serviceId:row.serviceId,alias:row.callsign,origin:eligible.contracted.has(row.serviceId)?'contract':'roster'}));
}
export function normalizeDeploymentSelection(value){
 if(value?.version!==1||!Number.isSafeInteger(value.run)||value.run<1||!Array.isArray(value.positions)||value.positions.length!==ROSTER_SLOTS.length)return null;
 const seen=new Set(),positions=[];
 for(const [index,slot] of ROSTER_SLOTS.entries()){
  const row=value.positions[index],id=serviceIdentity(row?.serviceId);
  if(row?.slot!==slot||!id||seen.has(id))return null;
  seen.add(id);positions.push({slot,serviceId:id});
 }
 if(Object.hasOwn(value,'companyRevision')){
  if(!Number.isSafeInteger(value.companyRevision)||value.companyRevision<1)return null;
  return {version:1,run:value.run,positions,companyRevision:value.companyRevision};
 }
 return {version:1,run:value.run,positions};
}
// Plan only before the run is issued. Do not write, charge or equip here.
// Once issued, resume must use this snapshot rather than current preferences.
export function planDeploymentSelection(roster,wallet,selectedIds){
 const eligible=eligibleCompany(roster,wallet);
 if(!eligible)return {ok:false,reason:'invalid-personnel'};
 if(wallet.issued!==wallet.settled)return {ok:false,reason:'deployed'};
 if(wallet.issued===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'overflow'};
 if(Array.isArray(selectedIds)&&selectedIds.some(id=>hasLeft(wallet,id)))return {ok:false,reason:'invalid-selection'};
 const planned=planCompanyDeployment(eligible.company,eligible.company.revision,selectedIds);
 if(!planned.ok)return {ok:false,reason:planned.reason==='overflow'?'overflow':'invalid-selection'};
 const selection=normalizeDeploymentSelection({version:1,run:wallet.issued+1,positions:planned.company.deployed});
 return {ok:true,selection};
}
export function deploymentSelectionMatchesMission(snapshot,run,agents){
 const selection=normalizeDeploymentSelection(snapshot);
 return !!selection&&selection.run===run&&Array.isArray(agents)&&agents.length===selection.positions.length&&
  agents.every((agent,i)=>agent?.name===selection.positions[i].slot&&serviceIdentity(agent)===selection.positions[i].serviceId);
}

export function restoreIssuedPersonnelMission(sim,saved,wallet){
 if(!Object.hasOwn(wallet,'personnelDeployment')){
  return saved.personnelBound!==true&&sim.restore(saved.sim);
 }
 const snapshot=normalizeDeploymentSelection(wallet.personnelDeployment);
 if(!snapshot||saved.economyRun!==wallet.issued||wallet.settled>=snapshot.run||
    !deploymentSelectionMatchesMission(snapshot,saved.economyRun,saved.sim?.state?.agents))return false;
 const agents=sim.state.agents;
 if(!Array.isArray(agents)||agents.length!==snapshot.positions.length||
    !agents.every((agent,i)=>agent?.name===snapshot.positions[i].slot))return false;
 const previous=agents.map(agent=>agent.serviceId);
 agents.forEach((agent,i)=>{agent.serviceId=snapshot.positions[i].serviceId;});
 if(sim.restore(saved.sim))return true;
 agents.forEach((agent,i)=>{agent.serviceId=previous[i];});
 return false;
}
