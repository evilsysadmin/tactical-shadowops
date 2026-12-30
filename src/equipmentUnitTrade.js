import {ordinaryWeaponValuation,ordinarySaleCandidate} from './nexoValuation.js';
import {weaponPrice,weaponResalePrice,STARTER_SCRAP_PRICE,starterUnitsSold} from './armoryEconomy.js';
import {accessoryDefinition,accessoryResalePrice} from './accessoryCatalog.js';
import {normalizeEquipmentUnits} from './equipmentUnits.js';
import {STARTER_WEAPON} from './loadout.js';
import {vendorQuantity,vendorAccess,nexoUsedUnit} from './vendorStock.js';

const slots={weapons:['primary','secondary'],accessories:['primaryAccessory','secondaryAccessory']};
// Protect the union of saved and live assignments, counting each slot once.
function reserved(group,id,choices){
 let count=0;
 for(const name of ['Vega','Echo'])for(const slot of slots[group])
  if(choices.some(c=>c?.[name]?.[slot]===id))count++;
 return count;
}
export function equipmentUnitTradePlan(wallet,group,id,action,...choices){
 return tradePlan(wallet,group,id,action,choices,null);
}
// Same quote and protections, for one exact serial chosen by the player.
export function weaponUnitSalePlan(wallet,serial,...choices){
 const unit=wallet?.weaponInstances?.items?.find(i=>i.serial===serial);
 if(!unit)return {ok:false,reason:'not-owned',balance:wallet?.balance};
 if(unit.edition)return {ok:false,reason:'rare-unit',balance:wallet.balance};
 return tradePlan(wallet,'weapons',unit.model,'sell',choices,serial);
}
function tradePlan(wallet,group,id,action,choices,serial){
 const balance=wallet?.balance;
 if(!Object.hasOwn(slots,group)||!['buy','sell'].includes(action))return {ok:false,reason:'unknown',balance};
 const used=group==='weapons'&&action==='buy'&&id!==STARTER_WEAPON.id&&weaponPrice(id)!==null?nexoUsedUnit(wallet,id):null;
 const price=used?used.price:group==='weapons'?weaponPrice(id):accessoryDefinition(id)?.price??null;
 const starter=group==='weapons'&&id===STARTER_WEAPON.id;
 const candidate=group==='weapons'&&action==='sell'&&wallet?.weaponInstances?ordinarySaleCandidate(wallet,id,choices,serial):null;
 const baseRefund=starter?STARTER_SCRAP_PRICE:group==='weapons'?weaponResalePrice(id):accessoryResalePrice(id);
 const refund=!starter&&candidate?ordinaryWeaponValuation(wallet,candidate)??baseRefund:baseRefund;
 const units=normalizeEquipmentUnits(wallet),weaponCount=Object.values(units.weapons).reduce((sum,n)=>sum+n,0);
 const owned=Object.hasOwn(units[group],id)?units[group][id]:0;
 const assigned=reserved(group,id,choices),vendor=vendorQuantity(wallet,group,id);
 const special=group==='weapons'&&Array.isArray(wallet?.weaponInstances?.items)?wallet.weaponInstances.items.filter(i=>i?.model===id&&i.edition).length:0;
 // Street hierro has no shop price but Joaquim still buys it back as scrap.
 const reason=price===null&&(action==='buy'||baseRefund===null)?'unknown':starter&&action==='buy'?'starter':
  !Number.isSafeInteger(balance)||balance<0?'invalid-balance':
  action==='buy'?(!vendorAccess(wallet,group,id)?'reputation':vendor===0?'sold-out':owned===Number.MAX_SAFE_INTEGER?'stock':balance<price?'funds':null):
  !owned?'not-owned':assigned>=owned?'equipped':special>0&&assigned>=owned-special?'rare-unit':group==='weapons'&&(starter||starterUnitsSold(wallet?.starterUnitsSold)>0)&&weaponCount<=2?'minimum-kit':group==='weapons'&&wallet?.weaponInstances&&!candidate?'equipped':balance>Number.MAX_SAFE_INTEGER-refund?'overflow':null;
 return {ok:reason===null,reason,price,refund,balance,owned,assigned,vendor,available:Math.max(0,owned-assigned),...(used?{condition:used.condition}:{}),...(candidate?{serial:candidate.serial}:{})};
}
// The persistence layer applies the unit delta atomically with the balance.
export function equipmentUnitTrade(wallet,group,id,action,...choices){
 const plan=equipmentUnitTradePlan(wallet,group,id,action,...choices);
 if(!plan.ok)return {accepted:false,reason:plan.reason,record:wallet};
 const delta=action==='buy'?-plan.price:plan.refund;
 return {accepted:true,reason:null,...(action==='buy'?{price:plan.price,...(plan.condition!==undefined?{condition:plan.condition}:{})}:{refund:plan.refund,...(plan.serial?{serial:plan.serial}:{})}),record:{...wallet,balance:plan.balance+delta}};
}
