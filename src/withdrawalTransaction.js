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
// Derive the target records from the original committed data and the final
// simulation state. Recovery repeats this pure calculation, not applyMission
// against the partially updated current career.
function targets(intent){
 if(intent?.version!==1||!intent.before||!['turns','realtime'].includes(intent.state?.mode)||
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
 return {career:JSON.stringify({version:1,operatives:out.career}),roster:JSON.stringify(plan.roster)};
}
export function prepareWithdrawalTransaction(storage,state,operation,expectedRevision){
 try{
  if(!storage)return fail('storage');
  if(storage.getItem(WITHDRAWAL_PENDING_KEY)!==null)return fail('pending');
  const before={career:storage.getItem(CAREER_KEY),roster:storage.getItem(ROSTER_KEY)};
  const roster=parseRoster(before.roster);
  if(!roster||roster.revision!==expectedRevision)return fail('stale-revision');
  // Persist the immutable intent before either destination record changes.
  const intent={version:1,before,state:JSON.parse(JSON.stringify(state)),operation};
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
  const career=storage.getItem(CAREER_KEY),roster=storage.getItem(ROSTER_KEY);
  // Never overwrite another writer's changes. Also reject roster-first state:
  // a veteran's final record must exist before archiving that identity.
  if((career!==intent.before.career&&career!==target.career)||
   (roster!==intent.before.roster&&roster!==target.roster)||
   (roster===target.roster&&career!==target.career))return fail('conflict');
  if(career!==target.career)storage.setItem(CAREER_KEY,target.career);
  if(roster!==target.roster)storage.setItem(ROSTER_KEY,target.roster);
  storage.removeItem(WITHDRAWAL_PENDING_KEY);
  return {ok:true,recovered:true,roster:JSON.parse(target.roster)};
 }catch{return fail('storage');}
}

// Unreadable storage is not evidence that an outstanding intent is absent.
export function hasPendingWithdrawal(storage){
 try{return !storage||storage.getItem(WITHDRAWAL_PENDING_KEY)!==null;}catch{return true;}
}
