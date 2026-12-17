import {serviceIdentity} from './operativeIdentity.js';
const safe=n=>Number.isSafeInteger(n)&&n>=0;
export const WEAPON_SERVICE_OPERATOR_LIMIT=32;
const LIMIT=WEAPON_SERVICE_OPERATOR_LIMIT;
export function validWeaponServiceRecord(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||!safe(value.deployments)||!safe(value.successes)||value.successes>value.deployments||!safe(value.uses)||!safe(value.lastRun)||value.lastRun<1||!Array.isArray(value.operators)||value.operators.length>LIMIT)return false;
 const seen=new Set();
 for(const row of value.operators){
  const id=serviceIdentity(row?.serviceId);
  if(!id||seen.has(id)||!safe(row.deployments)||row.deployments<1||row.deployments>value.deployments||!safe(row.uses)||row.uses>value.uses)return false;
  seen.add(id);
 }
 return true;
}
