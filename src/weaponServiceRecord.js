import {WEAPON_SERVICE_OPERATOR_LIMIT} from './weaponServiceValidation.js';
import {campaignServiceIdentity} from './campaignIdentity.js';
import {normalizeDeploymentSelection,deploymentSelectionMatchesMission} from './personnelDeployment.js';
import {normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
const safe=n=>Number.isSafeInteger(n)&&n>=0;
const add=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const LIMIT=WEAPON_SERVICE_OPERATOR_LIMIT;
// The record starts when this feature ships. Never backfill from condition.
// Called inside the same wallet settlement that commits wear and salvage.
// Recovery without a field snapshot is not an observed deployment.
export function recordWeaponService(ledger,deployment,run,report,agents,personnel){
 if(!ledger||!Array.isArray(agents)||agents.length!==2||typeof report?.success!=='boolean')return ledger;
 const binding=normalizeWeaponDeployment(deployment,run,ledger);
 if(!binding)return ledger;
 const ids=agents.map(campaignServiceIdentity);
 if(ids.some(id=>!id)||ids[0]===ids[1]||agents[0].name!=='Vega'||agents[1].name!=='Echo')return ledger;
 if(personnel!==undefined&&(!normalizeDeploymentSelection(personnel)||!deploymentSelectionMatchesMission(personnel,run,agents)))return ledger;
 const bySerial=new Map();
 for(const [i,name] of ['Vega','Echo'].entries())for(const slot of ['primary','secondary']){
  const serial=binding.assignments[name][slot],uses=report.equipmentUse?.[name]?.[slot]??0;
  if(serial!==null&&safe(uses))bySerial.set(serial,{serviceId:ids[i],uses});
 }
 return {...ledger,items:ledger.items.map(item=>{
  const event=bySerial.get(item.serial);
  if(!event)return item;
  const before=item.serviceRecord??{deployments:0,successes:0,uses:0,lastRun:0,operators:[]};
  if(before.lastRun>=run)return item;
  const old=before.operators.find(row=>row.serviceId===event.serviceId)??{serviceId:event.serviceId,deployments:0,uses:0};
  const operators=[{serviceId:event.serviceId,deployments:add(old.deployments,1),uses:add(old.uses,event.uses)},...before.operators.filter(row=>row.serviceId!==event.serviceId)].slice(0,LIMIT);
  return {...item,serviceRecord:{deployments:add(before.deployments,1),successes:add(before.successes,report.success?1:0),uses:add(before.uses,event.uses),lastRun:run,operators}};
 })};
}
