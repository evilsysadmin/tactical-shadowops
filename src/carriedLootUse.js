import {accessoryPlace,fittedParts,partAt,withPart} from './accessoryCatalog.js';
import {rollSalvageTraits} from './weaponTraits.js';
import {validLootAppearanceSeed} from './lootAppearance.js';
// A picked-up weapon fights with the quirks it will have once recovered.
const lootTraits=source=>{if(!validLootAppearanceSeed(source?.appearanceSeed)||!Number.isSafeInteger(source?.condition))return {};const traits=rollSalvageTraits(source.appearanceSeed,source.condition);return traits.length?{traits}:{};};
import {accessoryAssignmentPlan,equipmentSlotLabel,isUnidentifiedSlot} from './accessoryLoadout.js';
import {salvageDefinition,ownedRecoveredEntries,explicitRecoveredObjects} from './missionSalvage.js';
import {weaponDefinition,fitsWeaponSlot,CALIBER_BALANCE} from './loadout.js';
import {tracksRounds} from './ammoJam.js';
import {qualityPool,slotGivenRounds,depositQualities,takeQualities,mergeGrades} from './roundPool.js';

const ammoPool=value=>{
 if(value===undefined)return {};
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const pool={};
 for(const [key,n] of Object.entries(value)){if(!Object.hasOwn(CALIBER_BALANCE,key)||!Number.isSafeInteger(n)||n<0)return null;if(n)pool[key]=n;}
 return pool;
};
const deposit=(pool,caliber,n)=>{
 if(n===0)return true;
 if(!caliber||!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger((pool[caliber]??0)+n))return false;
 pool[caliber]=(pool[caliber]??0)+n;return true;
};

// Game inventory provenance: the recovered entry remains the only source of
// ownership, including when fitted to an occupied loadout slot.
export function carriedAccessorySource(state,agent,id){
 const owner=agent?.serviceId??agent?.name;
 if(!owner||!salvageDefinition('accessories',id))return null;
 const used=Object.values(agent.loadout?.slots??{}).filter(s=>s.lootAccessory?.id===id).map(s=>s.lootAccessory.guard);
 for(const [index,g] of (state?.guards??[]).entries()){
  const quantity=ownedRecoveredEntries(g,owner).filter(e=>e.group==='accessories'&&e.id===id&&Number.isSafeInteger(e.quantity)&&e.quantity>0).reduce((n,e)=>n+e.quantity,0);
  if(quantity>used.filter(i=>i===index).length)return index;
 }
 return null;
}
export function carriedAccessoryPlan(state,agent,id,key=agent?.loadout?.activeSlot){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 const slot=['primary','secondary'].includes(key)?agent.loadout?.slots?.[key]:null;
 if(!slot?.weapon)return reject('empty-slot');
 if(slot.lootAccessory||partAt(slot.accessory,accessoryPlace(id)))return reject('occupied');
 const guard=carriedAccessorySource(state,agent,id);
 if(guard===null)return reject('not-owned');
 const fitted=withPart(slot.accessory,id),plan=accessoryAssignmentPlan(agent.loadout,key,fitted,fittedParts(fitted));
 if(!plan.ok)return plan;
 // Preserve current game resources. Equipping is not a free reload.
 const magazine=Math.min(slot.magazine,plan.stats.capacity),reserve=slot.reserve+Math.max(0,slot.magazine-plan.stats.capacity);
 // Rounds that no longer fit go to the reserve with their quality.
 const rounds=tracksRounds(slot)?(()=>{const kept=slot.magazineRounds.slice(0,magazine),moved={};for(const q of slot.magazineRounds.slice(magazine,slot.magazine))moved[q]=(moved[q]??0)+1;return {magazineRounds:kept,reserveRounds:mergeGrades(slotGivenRounds(slot),moved)};})():{};
 return {ok:true,reason:null,key,guard,slot:{...plan.slot,magazine,reserve,...rounds,lootAccessory:{guard,id}}};
}

/* First field-swap slice: retain the original deployment slot intact (except
 * the transferred generic game reserve), and never mint loaded rounds. */
export function carriedWeaponPlan(state,agent,id,key=agent?.loadout?.activeSlot){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 const slot=['primary','secondary'].includes(key)?agent.loadout?.slots?.[key]:null,weapon=salvageDefinition('weapons',id);
 if(!slot||!weapon||!fitsWeaponSlot(weapon,key))return reject('slot');
 if(slot.lootAccessory)return reject('loot-accessory');
 if(slot.weapon===id)return reject('equipped');
 const other=agent.loadout.slots[key==='primary'?'secondary':'primary'];
 if(weapon.category==='pistols'&&weaponDefinition(other?.weapon)?.category==='pistols')return reject('one-pistol');
 const owner=agent.serviceId??agent.name;
 if(!owner)return reject('not-owned');
 const used=Object.values(agent.loadout.slots).map(s=>s.lootWeapon).filter(Boolean);
 for(const [guard,g] of (state.guards??[]).entries()){
  const quantity=ownedRecoveredEntries(g,owner).filter(e=>e.group==='weapons'&&e.id===id&&Number.isSafeInteger(e.quantity)&&e.quantity>0).reduce((n,e)=>n+e.quantity,0);
  const reserved=used.filter(s=>s.guard===guard&&s.id===id).length;
  if(quantity<=reserved)continue;
  // Match the same ordered reservation used by the inventory and container
  // projections. Legacy count-only saves have no marking metadata.
  const source=explicitRecoveredObjects(g).filter(o=>o.owner===owner&&o.group==='weapons'&&o.id===id)[reserved];
  const original=slot.lootWeapon?.original??{...slot,reserve:0};
  const pool=ammoPool(slot.lootWeapon?.ammoByCaliber??slot.caliberReserves);if(!pool)return reject('invalid');
  const currentCaliber=weaponDefinition(slot.weapon)?.caliber;
  if(!deposit(pool,currentCaliber,slot.reserve+(slot.lootWeapon?slot.magazine:0)))return reject('invalid');
  // Set-aside rounds keep their quality, so premium rounds do not turn to junk.
  const grades=qualityPool(slot.lootWeapon?.roundQualities??slot.caliberReserveQualities);
  depositQualities(grades,currentCaliber,slotGivenRounds(slot,{magazine:!!slot.lootWeapon}));
  const reserve=pool[weapon.caliber]??0;delete pool[weapon.caliber];
  const taken=takeQualities(grades,weapon.caliber,reserve),tracked=tracksRounds(slot)||tracksRounds(original);
  return {ok:true,reason:null,key,guard,slot:{weapon:id,magazine:0,reserve,...(tracked?{magazineRounds:[],reserveRounds:taken}:{}),...(source?.markingVisibility!==undefined?{markingVisibility:source.markingVisibility}:{}),lootWeapon:{guard,id,...(validLootAppearanceSeed(source?.appearanceSeed)?{appearanceSeed:source.appearanceSeed}:{}),original:tracksRounds(original)?{...original,reserveRounds:{}}:original,ammoByCaliber:pool,roundQualities:grades,...(Number.isSafeInteger(source?.condition)?{condition:source.condition}:{}),...lootTraits(source)}}};
 }
 return reject('not-owned');
}

// Restore the retained deployment object, not a new catalog item. Recovered
// equipment remains in its ownership ledger and becomes loose again.
export function stowedEquipment(agent){
 return ['primary','secondary'].flatMap(key=>{
  const slot=agent?.loadout?.slots?.[key],original=slot?.lootWeapon?.original;
  const def=weaponDefinition(original?.weapon);
  return def?[{key,id:def.id,name:isUnidentifiedSlot(original)?equipmentSlotLabel(original):def.name,accessory:original.accessory??null,...(isUnidentifiedSlot(original)?{unidentified:true,markingVisibility:original.markingVisibility}:{})}]:original?.weapon===null?[{key,id:null,name:'Ranura originalmente vacía',accessory:null}]:[];
 });
}
export function restoreStowedPlan(state,agent,key){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 if(!['primary','secondary'].includes(key))return reject('slot');
 const slot=agent.loadout?.slots?.[key],original=slot?.lootWeapon?.original;
 if(!original||(original.weapon!==null&&!fitsWeaponSlot(weaponDefinition(original.weapon),key))||original.lootWeapon||original.lootAccessory)return reject('not-owned');
 const other=agent.loadout.slots[key==='primary'?'secondary':'primary'];
 if(weaponDefinition(original.weapon)?.category==='pistols'&&weaponDefinition(other?.weapon)?.category==='pistols')return reject('one-pistol');
 const counts=[original.magazine,original.reserve,slot.magazine,slot.reserve];
 if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0))return reject('invalid');
 const pool=ammoPool(slot.lootWeapon?.ammoByCaliber);if(!pool)return reject('invalid');
 if(!deposit(pool,weaponDefinition(slot.weapon)?.caliber,slot.magazine+slot.reserve))return reject('invalid');
 const grades=qualityPool(slot.lootWeapon?.roundQualities);
 depositQualities(grades,weaponDefinition(slot.weapon)?.caliber,slotGivenRounds(slot,{magazine:true}));
 const targetCaliber=weaponDefinition(original.weapon)?.caliber;
 const returned=pool[targetCaliber]??0,reserve=original.reserve+returned;if(targetCaliber)delete pool[targetCaliber];
 const back=takeQualities(grades,targetCaliber,returned);
 // A slot whose rounds are on record gets them back with their quality.
 const withRounds=(target,extra,total)=>tracksRounds(target)?{...target,reserve:total,reserveRounds:mergeGrades(slotGivenRounds(target),extra)}:{...target,reserve:total};
 const leftover=()=>Object.keys(pool).length?{caliberReserves:pool,...(Object.keys(grades).length?{caliberReserveQualities:grades}:{})}:{};
 if(!Number.isSafeInteger(reserve))return reject('invalid');
 if(original.weapon===null){
  const otherKey=key==='primary'?'secondary':'primary';
  if(!weaponDefinition(other?.weapon))return reject('slot');
  const otherCaliber=weaponDefinition(other.weapon)?.caliber;
  const fromPool=pool[otherCaliber]??0,otherReserve=other.reserve+reserve+fromPool;delete pool[otherCaliber];
  if(!Number.isSafeInteger(otherReserve)||otherReserve<0)return reject('invalid');
  const extra=mergeGrades(back,takeQualities(grades,otherCaliber,fromPool));
  return {ok:true,reason:null,key,slot:{...original,reserve:0,...leftover()},otherKey,otherSlot:withRounds(other,extra,otherReserve)};
 }
 return {ok:true,reason:null,key,slot:{...withRounds(original,back,reserve),caliberReserves:pool,...(Object.keys(grades).length?{caliberReserveQualities:grades}:{})}};
}
