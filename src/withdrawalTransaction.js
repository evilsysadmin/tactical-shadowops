import {planWithdrawalAccounting} from './withdrawalAccounting.js';
import {ECONOMY_KEY} from './economy.js';
import {DEPLOYMENT_KEY} from './deploymentLoadout.js';
import {CONTRACT_RECORD_KEY} from './contracts.js';
import {CAMPAIGN_KEY} from './campaign.js';
import {CAREER_KEY,readCareer,applyMission,operativeCareer} from './career.js';
import {ROSTER_KEY,initialRoster,validateRoster} from './operativeRoster.js';
import {serviceIdentity} from './operativeIdentity.js';
import {planWithdrawalLosses} from './withdrawalLosses.js';
import {missionReport} from './report.js';
export const WITHDRAWAL_PENDING_KEY='tactical-shadowops:withdrawal-pending:v1';
const readOnly=raw=>({getItem:()=>raw});
const parseRoster=raw=>raw===null?initialRoster():validateRoster(JSON.parse(raw));
const parseCareer=raw=>{
 if(raw===null)return {};
 const data=JSON.parse(raw);
 if(data?.version!==1||!data.operatives||typeof data.operatives!=='object'||Array.isArray(data.operatives))return null;
 return readCareer(readOnly(raw));
};
const fail=reason=>({ok:false,reason});
const ACTIVE_SAVE_KEY='tactical-shadowops.mission.v1';
const rawValue=v=>v===null||typeof v==='string';
const accountingKeys=context=>[ECONOMY_KEY,DEPLOYMENT_KEY,CONTRACT_RECORD_KEY,...(context.stage!==null||context.followup!==null?[CAMPAIGN_KEY]:[])];
function validContext(context){
 return !!context&&Number.isSafeInteger(context.runId)&&context.runId>0&&typeof context.scenario==='string'&&!!context.scenario.trim()&&
  (typeof context.code==='string'||Number.isSafeInteger(context.code))&&
  (context.stage===null||Number.isInteger(context.stage)&&context.stage>=0&&context.stage<=2)&&
  (context.followup===null||['cipher','iris'].includes(context.followup))&&!(context.stage!==null&&context.followup!==null);
}
function validActiveSave(raw,intent){
 if(raw===null)return true;
 const saved=JSON.parse(raw),agents=saved?.sim?.state?.agents;
 return saved?.economyRun===intent.context.runId&&saved.scenario===intent.context.scenario&&
  (saved.campaignStage??null)===intent.context.stage&&(saved.followupId??null)===intent.context.followup&&
  Array.isArray(agents)&&agents.length===intent.state.agents.length&&
  agents.every((a,i)=>serviceIdentity(a)===serviceIdentity(intent.state.agents[i]));
}
// Derive the target records from the original committed data and the final
// simulation state. Recovery repeats this pure calculation, not applyMission
// against the partially updated current career.
function targets(intent){
 if(![1,2].includes(intent?.version)||!intent.before||!['turns','realtime'].includes(intent.state?.mode)||
  ![null,'string'].includes(intent.before.career===null?null:typeof intent.before.career)||
  ![null,'string'].includes(intent.before.roster===null?null:typeof intent.before.roster))return null;
 const roster=parseRoster(intent.before.roster),career=parseCareer(intent.before.career);
 if(!roster||!career)return null;
 const plan=planWithdrawalLosses(roster,intent.state,intent.operation);
 if(!plan.ok||!plan.changed)return null;
 const out=applyMission(career,intent.state,missionReport(intent.state),plan.operation);
 if(out.gains.length!==intent.state.agents.length)return null;
 for(const agent of intent.state.agents){
  const id=serviceIdentity(agent),previous=operativeCareer(career,id),next=operativeCareer(out.career,id),last=next.journal[0];
  if(!Number.isSafeInteger(next.missions)||next.missions!==previous.missions+1||last?.mission!==next.missions||
   last.aborted!==true||last.casualty!==(agent.hp===0))return null;
 }
 const target={career:JSON.stringify({version:1,operatives:out.career}),roster:JSON.stringify(plan.roster)};
 if(intent.version===1)return target;
 if(!validContext(intent.context)||!intent.before.accounting||!rawValue(intent.before.save)||!validActiveSave(intent.before.save,intent))return null;
 const keys=accountingKeys(intent.context);
 if(keys.some(key=>!Object.hasOwn(intent.before.accounting,key)||!rawValue(intent.before.accounting[key])))return null;
 const accounting=planWithdrawalAccounting({getItem:key=>intent.before.accounting[key]??null},
  {state:intent.state,scenario:intent.context.scenario,operation:{code:intent.context.code}},intent.context);
 if(!accounting.ok)return null;
 target.accounting=accounting;
 return target;
}
export function prepareWithdrawalTransaction(storage,state,operation,expectedRevision,context=null){
 try{
  if(!storage)return fail('storage');
  if(storage.getItem(WITHDRAWAL_PENDING_KEY)!==null)return fail('pending');
  const before={career:storage.getItem(CAREER_KEY),roster:storage.getItem(ROSTER_KEY)};
  const roster=parseRoster(before.roster);
  if(!roster||roster.revision!==expectedRevision)return fail('stale-revision');
  // Persist the immutable intent before either destination record changes.
  const intent={version:context===null?1:2,before,state:JSON.parse(JSON.stringify(state)),operation};
  if(context!==null){
   intent.context={runId:context.runId,scenario:context.scenario,code:context.code,stage:context.stage??null,followup:context.followup??null};
   if(!validContext(intent.context))return fail('invalid-withdrawal');
   before.accounting=Object.fromEntries(accountingKeys(intent.context).map(key=>[key,storage.getItem(key)]));
   before.save=storage.getItem(ACTIVE_SAVE_KEY);
  }
  if(!targets(intent))return fail('invalid-withdrawal');
  storage.setItem(WITHDRAWAL_PENDING_KEY,JSON.stringify(intent));
  return {ok:true};
 }catch{return fail('storage');}
}
export function recoverWithdrawalTransaction(storage){
 try{
  if(!storage)return fail('storage');
  const raw=storage.getItem(WITHDRAWAL_PENDING_KEY);
  if(raw===null)return {ok:true,recovered:false};
  let intent,target;
  try{intent=JSON.parse(raw);target=targets(intent);}catch{return fail('invalid-intent');}
  if(!target)return fail('invalid-intent');
  const writes=[{key:CAREER_KEY,before:intent.before.career,after:target.career},
   ...(target.accounting?.changes??[]),
   {key:ROSTER_KEY,before:intent.before.roster,after:target.roster},
   ...(intent.version===2?[{key:ACTIVE_SAVE_KEY,before:intent.before.save,after:null}]:[])];
  if(intent.version===2){
   // The accounting plan also reads deployment choices and may read a campaign
   // without writing it. A changed input invalidates the plan.
   for(const key of accountingKeys(intent.context)){
    if(!writes.some(w=>w.key===key)&&storage.getItem(key)!==intent.before.accounting[key])return fail('conflict');
   }
  }
  // Validate every key before writing anything. A partially committed intent
  // must be a prefix of the ordered writes, never an out-of-order settlement.
  let unfinished=false;
  const pending=[];
  for(const w of writes){
   const current=storage.getItem(w.key);
   if(w.before===w.after){if(current!==w.before)return fail('conflict');continue;}
   if(current===w.after){if(unfinished)return fail('conflict');}
   else if(current===w.before){unfinished=true;pending.push(w);}
   else return fail('conflict');
  }
  for(const w of pending){
   if(w.after===null)storage.removeItem(w.key);else storage.setItem(w.key,w.after);
  }
  storage.removeItem(WITHDRAWAL_PENDING_KEY);
  return {ok:true,recovered:true,roster:JSON.parse(target.roster)};
 }catch{return fail('storage');}
}

// Unreadable storage is not evidence that an outstanding intent is absent.
export function hasPendingWithdrawal(storage){
 try{return !storage||storage.getItem(WITHDRAWAL_PENDING_KEY)!==null;}catch{return true;}
}
