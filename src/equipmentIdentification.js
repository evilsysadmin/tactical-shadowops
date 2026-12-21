import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';
import {deploymentSerials} from './weaponInstanceAssignment.js';
import {isStreetWeapon} from './loadout.js';
// Provisional fictional economy tuning; identification does not repair or reroll.
// Flat fee deliberately reveals no information about unidentified models.
export const IDENTIFICATION_COST=25;
// Street hierro shows its make and model on sight («Jennings J-22 · Sin analizar»);
// its cheaper appraisal reveals nothing that label does not already show.
export const STREET_IDENTIFICATION_COST=10;
export const identificationCost=unit=>isStreetWeapon(unit?.model)?STREET_IDENTIFICATION_COST:IDENTIFICATION_COST;
export function identificationQuote(wallet,serial){
 const ledger=wallet?.weaponInstances;
 const reject=reason=>({ok:false,reason,serial,cost:null});
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!unit)return reject('unknown-unit');
 if(isWeaponIdentified(unit))return reject('identified');
 if(wallet.issued>wallet.settled&&deploymentSerials(wallet.weaponDeployment).includes(serial))return reject('deployed');
 if(!Number.isSafeInteger(wallet.balance)||wallet.balance<0)return reject('invalid-balance');
 const cost=identificationCost(unit);
 return {ok:wallet.balance>=cost,reason:wallet.balance<cost?'funds':null,serial,cost};
}
export function planIdentification(wallet,serial,expectedCost){
 const quote=identificationQuote(wallet,serial);
 if(!quote.ok)return {accepted:false,reason:quote.reason,record:wallet};
 if(quote.cost!==expectedCost)return {accepted:false,reason:'stale',record:wallet};
 const ledger=wallet.weaponInstances;
 return {accepted:true,cost:quote.cost,record:{...wallet,balance:wallet.balance-quote.cost,weaponInstances:{...ledger,items:ledger.items.map(i=>i.serial===serial?{...i,identified:true}:i)}}};
}
