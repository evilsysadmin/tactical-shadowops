import {serviceIdentity} from './operativeIdentity.js';
import {validateRoster,planRosterReplacement,readRoster,commitRosterReplacement} from './operativeRoster.js';
import {missionReport} from './report.js';
import {operativeCareer,readCareer} from './career.js';
// Deliberately limited to an explicitly confirmed withdrawal. Other types of
// failed extraction need their own loss policy, rather than assuming every
// incapacitated operative is dead. No roster writes occur during preview.
export function planWithdrawalLosses(roster,state,operation){
 const current=validateRoster(roster),agents=state?.agents;
 const label=typeof operation==='string'?operation.trim().slice(0,120):'';
 if(!current||!label||state?.phase!=='failed'||state.aborted!==true||
  !Array.isArray(agents)||agents.length!==current.active.length||
  agents.some((a,i)=>a?.name!==current.active[i].slot||serviceIdentity(a)!==current.active[i].serviceId||
   !Number.isFinite(a.hp)||!Number.isFinite(a.maxHp)||a.hp<0||a.hp>a.maxHp||a.maxHp<=0))return {ok:false,reason:'invalid-withdrawal'};
 const report=missionReport(state);
 if(!report?.aborted||report.success)return {ok:false,reason:'invalid-withdrawal'};
 const casualties=agents.filter(a=>a.hp===0).map(serviceIdentity);
 if(!casualties.length)return {ok:true,changed:false,roster:current,casualties:[],operation:label};
 const plan=planRosterReplacement(current,casualties,label);
 return plan.ok?{...plan,changed:true,casualties,operation:label}:plan;
}
// The caller must capture expected mission numbers before writing the career
// outcome. Never archive a veteran until their latest service record is saved.
// The roster revision guards retries; this is not a multi-tab atomic CAS.
export function commitWithdrawalLosses(storage,expectedRevision,state,operation,expectedMissions){
 const roster=readRoster(storage);
 if(!roster)return {ok:false,reason:'storage'};
 if(roster.revision!==expectedRevision)return {ok:false,reason:'stale-revision'};
 const plan=planWithdrawalLosses(roster,state,operation);
 if(!plan.ok||!plan.changed)return plan;
 const career=readCareer(storage);
 for(const a of state.agents){
  const id=serviceIdentity(a),service=operativeCareer(career,id),last=service.journal[0],expected=expectedMissions?.[id];
  if(!Number.isSafeInteger(expected)||expected<1||service.missions!==expected||
   last?.mission!==expected||last.operation!==plan.operation||last.mode!==state.mode||
   last.success!==false||last.aborted!==true||last.casualty!==(a.hp===0))return {ok:false,reason:'career-not-committed'};
 }
 const committed=commitRosterReplacement(storage,expectedRevision,plan.casualties,plan.operation);
 return committed.ok?{...plan,roster:committed.roster}:committed;
}
