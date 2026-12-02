import {ECONOMY_KEY,settleEconomyRun} from './economy.js';
import {DEPLOYMENT_KEY} from './deploymentLoadout.js';
import {CONTRACT_RECORD_KEY,contractOutcome,readContractRecord,recordContractOutcome,writeContractRecord} from './contracts.js';
import {CAMPAIGN_KEY,readCampaign,writeCampaign,recordCampaignOutcome,recordCampaignFollowup} from './campaign.js';
import {missionReport} from './report.js';
const fail=reason=>({ok:false,reason});
// Calculate the ancillary accounting writes on an isolated storage snapshot.
// The caller can place these exact before/after values in a durable intent;
// nothing is committed here, including when a later validation fails.
export function planWithdrawalAccounting(storage,sim,{runId,stage=null,followup=null}={}){
 try{
  if(!storage||sim?.state?.phase!=='failed'||sim.state.aborted!==true||
   !Number.isSafeInteger(runId)||runId<=0||(stage!==null&&followup!==null))return fail('invalid-withdrawal');
  const report=missionReport(sim.state);
  if(!report?.aborted||report.success)return fail('invalid-withdrawal');
  const keys=[ECONOMY_KEY,DEPLOYMENT_KEY,CONTRACT_RECORD_KEY,...(stage!==null||followup!==null?[CAMPAIGN_KEY]:[])];
  const before=Object.fromEntries(keys.map(k=>[k,storage.getItem(k)]));
  for(const key of keys){
   const raw=before[key];if(raw===null)continue;
   const parsed=JSON.parse(raw);
   if(parsed?.version!==1)return fail('invalid-storage');
   if(key===ECONOMY_KEY&&(!Number.isSafeInteger(parsed.issued)||!Number.isSafeInteger(parsed.settled)||parsed.settled<0||parsed.issued<parsed.settled))return fail('invalid-storage');
   if(key===CONTRACT_RECORD_KEY&&(!parsed.record||typeof parsed.record!=='object'||Array.isArray(parsed.record)))return fail('invalid-storage');
   if(key===CAMPAIGN_KEY&&!Array.isArray(parsed.stages))return fail('invalid-storage');
  }
  const after={...before};
  const snapshot={getItem:k=>Object.hasOwn(after,k)?after[k]:null,setItem(k,v){if(!Object.hasOwn(after,k))throw Error('unexpected write');after[k]=v;}};
  const contract=contractOutcome(sim,report),payment=settleEconomyRun(snapshot,runId,report,contract);
  if(!payment.accepted||payment.payment.total!==0)return fail('unsettled-run-required');
  const oldContracts=readContractRecord(snapshot),result=recordContractOutcome(oldContracts,contract);
  if(result.record[contract.id].attempts!==oldContracts[contract.id].attempts+1||
   !writeContractRecord(snapshot,result.record))return fail('contract');
  let campaignAccepted=false;
  if(stage!==null||followup!==null){
   const current=readCampaign(snapshot);
   const outcome=followup!==null?recordCampaignFollowup(current,followup,sim.scenario,report):recordCampaignOutcome(current,stage,sim.scenario,report,sim.state.agents);
   // As in the report UI, an out-of-sequence stage is not scored.
   if(outcome.accepted){if(!writeCampaign(snapshot,outcome.record))return fail('campaign');campaignAccepted=true;}
  }
  return {ok:true,runId,payment:0,campaignAccepted,changes:keys.filter(k=>before[k]!==after[k]).map(key=>({key,before:before[key],after:after[key]}))};
 }catch{return fail('storage');}
}
