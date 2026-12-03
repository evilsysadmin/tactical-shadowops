import {accessoryAssignmentPlan} from './accessoryLoadout.js';
import {salvageDefinition,ownedRecoveredEntries} from './missionSalvage.js';
import {weaponDefinition,fitsWeaponSlot} from './loadout.js';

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
export function carriedAccessoryPlan(state,agent,id){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 const key=agent.loadout?.activeSlot,slot=agent.loadout?.slots?.[key];
 if(!slot||slot.accessory)return reject('occupied');
 const guard=carriedAccessorySource(state,agent,id);
 if(guard===null)return reject('not-owned');
 const plan=accessoryAssignmentPlan(agent.loadout,key,id,[id]);
 if(!plan.ok)return plan;
 // Preserve current game resources. Equipping is not a free reload.
 return {ok:true,reason:null,key,guard,slot:{...plan.slot,magazine:Math.min(slot.magazine,plan.stats.capacity),reserve:slot.reserve+Math.max(0,slot.magazine-plan.stats.capacity),lootAccessory:{guard,id}}};
}

/* First field-swap slice: retain the original deployment slot intact (except
 * the transferred generic game reserve), and never mint loaded rounds. */
export function carriedWeaponPlan(state,agent,id){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 const key=agent.loadout?.activeSlot,slot=agent.loadout?.slots?.[key],weapon=salvageDefinition('weapons',id);
 if(!slot||!weapon||!fitsWeaponSlot(weapon,key))return reject('slot');
 if(slot.lootWeapon)return reject('already-loot');
 if(slot.lootAccessory)return reject('loot-accessory');
 if(slot.weapon===id)return reject('equipped');
 const other=agent.loadout.slots[key==='primary'?'secondary':'primary'];
 if(weapon.category==='pistols'&&weaponDefinition(other?.weapon)?.category==='pistols')return reject('one-pistol');
 const owner=agent.serviceId??agent.name;
 if(!owner)return reject('not-owned');
 const used=Object.values(agent.loadout.slots).map(s=>s.lootWeapon).filter(Boolean);
 for(const [guard,g] of (state.guards??[]).entries()){
  const quantity=ownedRecoveredEntries(g,owner).filter(e=>e.group==='weapons'&&e.id===id&&Number.isSafeInteger(e.quantity)&&e.quantity>0).reduce((n,e)=>n+e.quantity,0);
  if(quantity<=used.filter(s=>s.guard===guard&&s.id===id).length)continue;
  return {ok:true,reason:null,key,guard,slot:{weapon:id,magazine:0,reserve:slot.reserve,lootWeapon:{guard,id,original:{...slot,reserve:0}}}};
 }
 return reject('not-owned');
}

// Restore the retained deployment object, not a new catalog item. Recovered
// equipment remains in its ownership ledger and becomes loose again.
export function stowedEquipment(agent){
 return ['primary','secondary'].flatMap(key=>{
  const slot=agent?.loadout?.slots?.[key],original=slot?.lootWeapon?.original;
  const def=weaponDefinition(original?.weapon);
  return def?[{key,id:def.id,name:def.name,accessory:original.accessory??null}]:[];
 });
}
export function restoreStowedPlan(state,agent,key){
 const reject=reason=>({ok:false,reason});
 if(state?.phase!=='active'||!agent||agent.hp<=0)return reject('inactive');
 if(!['primary','secondary'].includes(key))return reject('slot');
 const slot=agent.loadout?.slots?.[key],original=slot?.lootWeapon?.original;
 if(!fitsWeaponSlot(weaponDefinition(original?.weapon),key)||original.lootWeapon||original.lootAccessory)return reject('not-owned');
 const other=agent.loadout.slots[key==='primary'?'secondary':'primary'];
 if(weaponDefinition(original.weapon).category==='pistols'&&weaponDefinition(other?.weapon)?.category==='pistols')return reject('one-pistol');
 const counts=[original.magazine,original.reserve,slot.magazine,slot.reserve];
 if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0))return reject('invalid');
 const reserve=original.reserve+slot.magazine+slot.reserve;
 if(!Number.isSafeInteger(reserve))return reject('invalid');
 return {ok:true,reason:null,key,slot:{...original,reserve}};
}
