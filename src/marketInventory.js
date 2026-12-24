import {ARMORY,isStreetWeapon} from './loadout.js';
import {normalizeEquipmentUnits,equipmentAvailability} from './equipmentUnits.js';
import {equipmentUnitTradePlan} from './equipmentUnitTrade.js';
import {weaponReferenceValue,NEXO_WEAPON_CATALOG} from './armoryEconomy.js';
import {vendorQuantity} from './vendorStock.js';
import {STARTER_WEAPON} from './loadout.js';

// Read-only view of the fictional squad inventory. Keep catalog order stable.
export function marketInventory(wallet,category,filter='all',sort='catalog'){
 const owned=normalizeEquipmentUnits(wallet).weapons;
 // Owned street hierro stays listed so it can be sold back as scrap.
 const catalog=filter==='owned'?ARMORY:ARMORY.filter(w=>NEXO_WEAPON_CATALOG.includes(w)||isStreetWeapon(w.id)&&Object.hasOwn(owned,w.id));
 const items=catalog.filter(w=>w.category===category).filter(w=>{
  if(filter==='owned')return Object.hasOwn(owned,w.id);
  if(filter==='affordable')return equipmentUnitTradePlan(wallet,'weapons',w.id,'buy').ok;
  // What you see is what NEXO has today, plus your own units to sell.
  return Object.hasOwn(owned,w.id)||w.id!==STARTER_WEAPON.id&&vendorQuantity(wallet,'weapons',w.id)>0;
 });
 if(sort==='availability')items.sort((a,b)=>vendorQuantity(wallet,'weapons',b.id)-vendorQuantity(wallet,'weapons',a.id));
 if(sort==='price-asc'||sort==='price-desc'){
  // Order by the figure on the tag: today's used price, or the reference value.
  const direction=sort==='price-asc'?1:-1,shown=id=>equipmentUnitTradePlan(wallet,'weapons',id,'buy').price??weaponReferenceValue(id);
  items.sort((a,b)=>direction*(shown(a.id)-shown(b.id)));
 }
 return items;
}

// Display only the verified shortfall from the same plan used by the trade.
export function marketCreditShortfall(plan){
 return plan?.reason==='funds'&&Number.isSafeInteger(plan.price)&&Number.isSafeInteger(plan.balance)&&plan.balance>=0&&plan.price>plan.balance?plan.price-plan.balance:null;
}

// The explicit finite ledger is authoritative, even for inconsistent legacy deployments.
export function marketWeaponStock(wallet,choices,id){
 const stock=equipmentAvailability(normalizeEquipmentUnits(wallet,choices),choices,'weapons',id);
 return {...stock,shortage:Math.max(0,stock.assigned-stock.owned)};
}
