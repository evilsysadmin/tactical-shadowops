import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';
import {deploymentSerials} from './weaponInstanceAssignment.js';
import {isStreetWeapon} from './loadout.js';
import {isIron} from './weaponSchool.js';
import {WEAPON_TRAITS,validWeaponTraits} from './weaponTraits.js';
// Joaquim's workshop jobs on one identified unit. Each job sets one part: it
// replaces a fault on that part or adds an improvement. Hierro is cheaper.
export const WEAPON_UPGRADES=Object.freeze([
 Object.freeze({id:'trigger-job',label:'Cambiar muelle y gatillo',part:'trigger',result:'tuned-trigger',cost:90,streetCost:60}),
 Object.freeze({id:'barrel-fit',label:'Ajustar cañón',part:'barrel',result:'fitted-barrel',cost:110,streetCost:70}),
 Object.freeze({id:'action-fit',label:'Ajustar corredera o cerrojo',part:'action',result:'fitted-action',cost:60,streetCost:40}),
 Object.freeze({id:'magazine-swap',label:'Cambiar cargador',part:'magazine',result:null,cost:40,streetCost:25}),
 // Only on old iron: there is metal to work with, and something is always lost.
 Object.freeze({id:'chamber-job',label:'Reforzar recámara',part:'chamber',result:'hot-chamber',cost:220,streetCost:130,iron:true}),
 Object.freeze({id:'barrel-long',label:'Montar cañón largo',part:'barrel',result:'long-barrel',cost:160,streetCost:95,iron:true}),
 Object.freeze({id:'grip-fit',label:'Cachas a medida',part:'grip',result:'fitted-grip',cost:140,streetCost:80,iron:true})
]);
export function weaponUpgrade(id){return WEAPON_UPGRADES.find(u=>u.id===id)??null;}
function upgradedTraits(traits,job){
 const kept=traits.filter(id=>WEAPON_TRAITS[id].part!==job.part);
 return job.result?[...kept,job.result]:kept;
}
export function upgradeQuote(wallet,serial,id){
 const reject=(reason,cost=null)=>({ok:false,reason,serial,cost});
 const job=weaponUpgrade(id);if(!job)return reject('unknown-job');
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!unit||!isWeaponIdentified(unit))return reject('unknown-unit');
 if(job.iron&&!isIron(unit.model))return reject('not-iron');
 const cost=isStreetWeapon(unit.model)?job.streetCost:job.cost;
 if(wallet.issued>wallet.settled&&deploymentSerials(wallet.weaponDeployment).includes(serial))return reject('deployed',cost);
 const traits=unit.traits??[],next=upgradedTraits(traits,job);
 if(next.length===traits.length&&next.every(t=>traits.includes(t)))return reject('done',cost);
 if(!validWeaponTraits(next))return reject('full',cost);
 if(!Number.isSafeInteger(wallet.balance)||wallet.balance<cost)return reject('funds',cost);
 return {ok:true,reason:null,serial,cost,traits:next};
}
export function planWeaponUpgrade(wallet,serial,id,expectedTraits=[]){
 const quote=upgradeQuote(wallet,serial,id);
 if(!quote.ok)return {accepted:false,reason:quote.reason,record:wallet};
 const ledger=wallet.weaponInstances,unit=ledger.items.find(i=>i.serial===serial);
 if(JSON.stringify(unit.traits??[])!==JSON.stringify(expectedTraits))return {accepted:false,reason:'stale',record:wallet};
 const updated={...unit};if(quote.traits.length)updated.traits=quote.traits;else delete updated.traits;
 return {accepted:true,cost:quote.cost,record:{...wallet,balance:wallet.balance-quote.cost,weaponInstances:{...ledger,items:ledger.items.map(i=>i.serial===serial?updated:i)}}};
}
