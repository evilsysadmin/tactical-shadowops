import {weaponReferenceValue,weaponResalePrice} from './armoryEconomy.js';
import {normalizeVendorStock} from './vendorStock.js';
import {nexoAccessTier} from './nexoReputation.js';
import {validateWeaponInstances} from './weaponInstances.js';
import {deploymentSerials,planWeaponInstanceAssignments} from './weaponInstanceAssignment.js';
// Fictional market balance. The merchant's purchase ceiling remains well
// below retail. Use actual shelf stock even if reputation hides those items.
export function ordinaryWeaponValuation(wallet,unit){
 const base=weaponResalePrice(unit?.model);
 if(base===null||unit?.edition||!Number.isSafeInteger(unit?.condition)||unit.condition<0||unit.condition>100)return null;
 const tier=nexoAccessTier(wallet?.nexoReputation),trust=[50,55,60,60][tier];
 const shelf=normalizeVendorStock(wallet?.vendorStock).weapons[unit.model]??0;
 const demand=Math.max(40,100-Math.max(0,shelf-3)*15);
 const conservation=20+Math.min(100,unit.condition+Math.min(10,Math.floor((unit.polish??0)/3)))*.8;
 return Math.max(1,Math.floor(weaponReferenceValue(unit.model)*trust*demand*conservation/1000000+1e-9));
}
// Select the same ordinary serial for quote and settlement. Explicit and
// valid automatic assignments in either saved or live briefing are protected.
// A requested serial is returned only if it is itself free to sell.
export function ordinarySaleCandidate(wallet,model,choiceSets=[],serial=null){
 const counts=wallet?.equipmentUnits?.weapons,ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(counts,ledger))return null;
 const protectedSerials=new Set(wallet.issued>wallet.settled?deploymentSerials(wallet.weaponDeployment):[]);
 for(const choices of choiceSets){
  for(const name of ['Vega','Echo'])for(const slot of ['primary','secondary']){
   const serial=choices?.[name]?.[slot+'Serial'];
   if(Number.isSafeInteger(serial))protectedSerials.add(serial);
  }
  const plan=planWeaponInstanceAssignments(counts,ledger,choices,wallet.weaponDeployment?.assignments);
  if(plan.ok)for(const serial of deploymentSerials({assignments:plan.assignments}))protectedSerials.add(serial);
 }
 return ledger.items.filter(u=>u.model===model&&!u.edition&&!protectedSerials.has(u.serial)&&(serial===null||u.serial===serial)).sort((a,b)=>b.serial-a.serial)[0]??null;
}
