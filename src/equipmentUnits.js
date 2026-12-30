import {ARMORY,STARTER_WEAPON} from './loadout.js';
import {STARTER_WEAPON_QUANTITY,starterUnitsSold,normalizeWeaponLicenses} from './armoryEconomy.js';
import {ACCESSORIES,fittedParts} from './accessoryCatalog.js';
import {normalizeAccessoryLicenses} from './accessoryEconomy.js';

// Persistent finite-stock migration contract. Legacy licenses are converted
// once; an explicit count ledger must never be inflated by saved assignments.
const groups=Object.freeze({
 weapons:{catalog:ARMORY,keys:['primary','secondary']},
 accessories:{catalog:ACCESSORIES,keys:['primaryAccessory','secondaryAccessory']}
});
const operatives=['Vega','Echo'];
const validRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const validCount=n=>Number.isSafeInteger(n)&&n>0;
export function assignedUnits(choices,group,id,except=null){
 if(!Object.hasOwn(groups,group)||!groups[group].catalog.some(item=>item.id===id))return 0;
 let n=0;
 for(const name of operatives)for(const slot of groups[group].keys){
  if(except?.name===name&&except?.slot===slot)continue;
  const held=choices?.[name]?.[slot];if(group==='accessories'?fittedParts(held).includes(id):held===id)n++;
 }
 return n;
}
export function normalizeEquipmentUnits(wallet,choices={}){
 const legacyWeapons=normalizeWeaponLicenses(wallet?.ownedWeapons,choices);
 const legacyAccessories=normalizeAccessoryLicenses(wallet?.ownedAccessories);
 const result={weapons:{},accessories:{}};
 for(const [group,config] of Object.entries(groups)){
  const explicit=wallet?.equipmentUnits?.[group];
  const owned=group==='weapons'?legacyWeapons:legacyAccessories;
  for(const item of config.catalog){
   const id=item.id;
   const quantity=group==='weapons'&&id===STARTER_WEAPON.id?STARTER_WEAPON_QUANTITY-starterUnitsSold(wallet?.starterUnitsSold):
    validRecord(explicit)?(Object.hasOwn(explicit,id)&&validCount(explicit[id])?explicit[id]:0):
    owned.includes(id)?Math.max(1,assignedUnits(choices,group,id)):0;
   if(quantity>0)result[group][id]=quantity;
  }
 }
 return result;
}
export function equipmentAvailability(units,choices,group,id,except=null){
 const owned=Object.hasOwn(groups,group)&&groups[group].catalog.some(item=>item.id===id)&&Object.hasOwn(units?.[group]??{},id)&&validCount(units[group][id])?units[group][id]:0;
 const assigned=assignedUnits(choices,group,id,except);
 return {owned,assigned,available:Math.max(0,owned-assigned)};
}
export function canAllocateEquipment(units,choices,group,id,name,slot){
 if(!operatives.includes(name)||!Object.hasOwn(groups,group)||!groups[group].keys.includes(slot))return false;
 const ids=group==='accessories'?fittedParts(id):[id];
 return ids.length>0&&ids.every(one=>equipmentAvailability(units,choices,group,one,{name,slot}).available>0);
}

// Report discrepancies without changing either the finite ledger or a saved
// deployment. Unknown or absent assignments do not create inventory.
export function deploymentStockIssues(units,choices){
 const issues=[];
 for(const [group,config] of Object.entries(groups)){
  for(const item of config.catalog){
   const {owned,assigned}=equipmentAvailability(units,choices,group,item.id);
   if(assigned>owned)issues.push({group,id:item.id,name:item.name,owned,assigned,missing:assigned-owned});
  }
 }
 return issues;
}

// Shared briefing display and launch guard; never alters a saved mission or ledger.
export function deploymentStockStatus(units,choices){
 const issues=deploymentStockIssues(units,choices);
 return {ok:issues.length===0,issues,message:issues.length?'Revisa el inventario antes de desplegar: '+issues.map(i=>i.name+' ('+i.assigned+' asignadas / '+i.owned+' en propiedad)').join(' · '):''};
}
