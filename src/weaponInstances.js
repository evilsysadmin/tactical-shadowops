// Fictional game inventory, not specifications of real equipment.
// One durable identity per owned unit. Never replace a damaged unit with
// a fresh instance merely because a saved count or slot changes.
export const MAX_WEAPON_INSTANCES=1024;
const safeCondition=n=>Number.isSafeInteger(n)&&n>=0&&n<=100;
function countEntries(counts){
 if(!counts||typeof counts!=='object'||Array.isArray(counts))return null;
 const entries=Object.entries(counts).sort(([a],[b])=>a<b?-1:a>b?1:0);
 let total=0;
 for(const [model,n] of entries){
  if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(model)||!Number.isSafeInteger(n)||n<=0||n>MAX_WEAPON_INSTANCES-total)return null;
  total+=n;
 }
 return entries;
}
export function validateWeaponInstances(counts,ledger){
 const entries=countEntries(counts);
 if(!entries||ledger?.version!==1||!Number.isSafeInteger(ledger.nextSerial)||ledger.nextSerial<1||!Array.isArray(ledger.items)||ledger.items.length>MAX_WEAPON_INSTANCES)return false;
 const expected=new Map(entries),seen=new Set();
 for(const item of ledger.items){
  if(!item||!Number.isSafeInteger(item.serial)||item.serial<1||item.serial>=ledger.nextSerial||seen.has(item.serial)||!safeCondition(item.condition)||!expected.has(item.model))return false;
  seen.add(item.serial);expected.set(item.model,expected.get(item.model)-1);
 }
 return [...expected.values()].every(n=>n===0);
}
export function initializeWeaponInstances(counts,existing){
 const entries=countEntries(counts);
 if(!entries)return {ok:false,reason:'invalid-stock'};
 if(existing!==undefined)return validateWeaponInstances(counts,existing)?{ok:true,ledger:existing}:{ok:false,reason:'invalid-ledger'};
 const items=[];
 for(const [model,n] of entries)for(let i=0;i<n;i++)items.push({serial:items.length+1,model,condition:100});
 return {ok:true,ledger:{version:1,nextSerial:items.length+1,items}};
}
export function wearWeaponInstance(counts,ledger,serial,expectedCondition,loss){
 if(!validateWeaponInstances(counts,ledger))return {ok:false,reason:'invalid-ledger'};
 if(!Number.isSafeInteger(loss)||loss<0||loss>100)return {ok:false,reason:'invalid-wear'};
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!unit)return {ok:false,reason:'unknown-unit'};
 if(unit.condition!==expectedCondition)return {ok:false,reason:'stale'};
 return {ok:true,ledger:{...ledger,items:ledger.items.map(i=>i.serial===serial?{...i,condition:Math.max(0,i.condition-loss)}:i)}};
}
export function weaponConditionLabel(condition){
 if(!safeCondition(condition))return 'Desconocido';
 if(condition===0)return 'Inutilizable';
 if(condition<25)return 'Crítico';
 if(condition<50)return 'Deteriorado';
 if(condition<80)return 'Usado';
 return 'Operativo';
}
