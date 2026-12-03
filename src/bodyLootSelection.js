import {visibleWeaponMarking} from './equipmentMarkings.js';
import {guardInventory,recoveredWeaponConditions,makeRecoveredObjects,salvageDefinition,salvageDisplayName} from './missionSalvage.js';
import {itemLoad} from './carriedLoad.js';
import {inventoryTransferPlan} from './inventoryTransfer.js';

// Pure game inventory partition. Once opened, remaining identities are
// authoritative; a previously emptied source cannot regenerate its contents.
export function bodyLootObjects(index,guard){
 if(Object.hasOwn(guard,'remainingLoot'))return Array.isArray(guard.remainingLoot)?guard.remainingLoot:[];
 if(guard.searched)return [];
 return makeRecoveredObjects(index,'source',guardInventory(index,guard).equipment,recoveredWeaponConditions(index,guard))??[];
}
export function bodyLootChoices(objects){
 return objects.map(o=>({uid:o.uid,name:salvageDisplayName(o.group,o.id)||'Objeto sin identificar',load:itemLoad(o.group,o.id),group:o.group,artId:o.group==='accessories'||(o.group==='weapons'&&visibleWeaponMarking(o.id))?o.id:null}));
}
export function bodyLootPartition(objects,ids,freeLoad,owner){
 const source=objects.map(o=>({id:o.uid,load:itemLoad(o.group,o.id),object:o}));
 if(!source.every(o=>salvageDefinition(o.object.group,o.object.id)))return {ok:false,reason:'invalid'};
 if(ids===null&&!source.length)return {ok:true,taken:[],remaining:[]};
 const plan=inventoryTransferPlan(source,ids??source.map(o=>o.id),Math.max(0,freeLoad));
 if(!plan.ok)return plan;
 return {ok:true,taken:plan.taken.map(({object})=>({...object,owner})),remaining:plan.remaining.map(({object})=>({...object}))};
}
export function lootEntries(objects){
 const totals=new Map();
 for(const {group,id} of objects){const key=group+':'+id,prev=totals.get(key);totals.set(key,{group,id,quantity:(prev?.quantity??0)+1});}
 return [...totals.values()];
}
