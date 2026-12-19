import {validateWeaponInstances} from './weaponInstances.js';
import {deploymentSerials} from './weaponInstanceAssignment.js';
import {isStreetWeapon} from './loadout.js';
// Credits per restored condition point. Hierro is crude and cheap to patch up.
export const MAINTENANCE_RATE=2,STREET_MAINTENANCE_RATE=1;
// Fictional RPG economy, not real equipment servicing instructions.
export function maintenanceQuote(wallet,serial){
 const ledger=wallet?.weaponInstances;
 const reject=reason=>({ok:false,reason,serial,cost:null});
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 const item=ledger.items.find(i=>i.serial===serial);
 if(!item)return reject('unknown-unit');
 if(wallet.issued>wallet.settled&&deploymentSerials(wallet.weaponDeployment).includes(serial))return reject('deployed');
 if(!Number.isSafeInteger(wallet.balance)||wallet.balance<0)return reject('invalid-balance');
 const cost=(100-item.condition)*(isStreetWeapon(item.model)?STREET_MAINTENANCE_RATE:MAINTENANCE_RATE);
 return {ok:cost>0&&wallet.balance>=cost,reason:cost===0?'full':wallet.balance<cost?'funds':null,serial,condition:item.condition,cost};
}
export function planMaintenance(wallet,serial,expectedCondition){
 const quote=maintenanceQuote(wallet,serial);
 if(!quote.ok)return {accepted:false,reason:quote.reason,record:wallet};
 if(quote.condition!==expectedCondition)return {accepted:false,reason:'stale',record:wallet};
 const ledger=wallet.weaponInstances;
 return {accepted:true,cost:quote.cost,record:{...wallet,balance:wallet.balance-quote.cost,weaponInstances:{...ledger,items:ledger.items.map(i=>i.serial===serial?{...i,condition:100}:i)}}};
}
