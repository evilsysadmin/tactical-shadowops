import {specialWearLoss} from './nexoSpecialEdition.js';
import {normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
import {weaponSchool} from './weaponSchool.js';
import {validateWeaponInstances} from './weaponInstances.js';

// Abstract RPG balancing only, not a model of real-world durability.
// Each used item loses a small bounded amount of its condition; a modern gun
// twice as fast as old iron.
export function gameWear(uses,model){
 if(!Number.isSafeInteger(uses)||uses<0)return null;
 return Math.min(100,Math.ceil(uses/weaponSchool(model).shotsPerPoint));
}
export function settleEquipmentWear(counts,ledger,deployment,run,usage){
 if(usage===undefined||!deployment)return {ok:true,ledger,changes:[]};
 if(!validateWeaponInstances(counts,ledger)||!usage||typeof usage!=='object'||Array.isArray(usage))return {ok:false,reason:'invalid-usage'};
 const binding=normalizeWeaponDeployment(deployment,run,ledger);
 if(!binding)return {ok:false,reason:'invalid-deployment'};
 const losses=new Map();
 for(const [name,slots] of Object.entries(usage)){
  if(!['Vega','Echo'].includes(name)||!slots||typeof slots!=='object'||Array.isArray(slots))return {ok:false,reason:'invalid-usage'};
  for(const [slot,count] of Object.entries(slots)){
   if(!['primary','secondary'].includes(slot))return {ok:false,reason:'invalid-usage'};
   const serial=binding.assignments[name][slot],loss=gameWear(count,ledger.items.find(i=>i.serial===serial)?.model);
   if(loss===null||loss>0&&serial===null)return {ok:false,reason:'invalid-usage'};
   if(loss>0)losses.set(serial,loss);
  }
 }
 const changes=[];
 const items=ledger.items.map(item=>{
  if(!losses.has(item.serial))return item;
  const condition=Math.max(0,item.condition-specialWearLoss(losses.get(item.serial),item));
  if(condition===item.condition)return item;
  changes.push({serial:item.serial,model:item.model,before:item.condition,after:condition});
  // The new finish goes faster than the steel.
  const {polish=0,...rest}=item,left=polish-3*(item.condition-condition);
  return {...rest,condition,...(left>0?{polish:left}:{})};
 });
 return {ok:true,ledger:{...ledger,items},changes};
}
