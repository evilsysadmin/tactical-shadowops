// Fictional RPG archetypes. Level describes the encounter profile, not
// a player XP level. These attributes are metadata until wired to the engine.
const archetypes=Object.freeze([
 {id:'patrol',name:'Patrulla',level:1,attributes:{resistance:50,marksmanship:50,stealth:50,medicine:50,intelligence:50}},
 {id:'security',name:'Seguridad',level:2,attributes:{resistance:55,marksmanship:55,stealth:50,medicine:50,intelligence:55}},
 {id:'specialist',name:'Especialista',level:3,attributes:{resistance:55,marksmanship:60,stealth:55,medicine:50,intelligence:60}},
 {id:'veteran',name:'Veterano',level:4,attributes:{resistance:60,marksmanship:65,stealth:60,medicine:50,intelligence:55}}
].map(p=>Object.freeze({...p,attributes:Object.freeze(p.attributes)})));
export const ENEMY_PROFILES=archetypes;
export const ENEMY_STARTING_ROUNDS=12;
const weapons=['sidearm','glock17','sidearm','mp5'];
const accessories=['optic','extended-mag','suppressor'];
// Arbitrary fictional RPG condition values, stable across reload/undo.
// Keep condition separate from the public loot projection.
export function enemyEquipmentCondition(index){
 if(!Number.isSafeInteger(index)||index<0)return null;
 return 18+((Math.imul(index+1,37)>>>0)%78);
}
export function createEnemyProfile(index,{role='baseline'}={}){
 if(!Number.isSafeInteger(index)||index<0)return null;
 // A real reinforcement assignment overrides the baseline patrol cycle.
 // Existing authored/legacy encounters retain their exact prior inventory.
 const reinforced=role==='reinforcement';
 const template=reinforced?archetypes[3]:archetypes[index%archetypes.length];
 const model=reinforced?'veil-4':weapons[index%weapons.length];
 const equipment=[{group:'weapons',id:model,quantity:1}];
 if(!reinforced&&index%3===2)equipment.push({group:'accessories',id:accessories[Math.floor(index/3)%accessories.length],quantity:1});
 // Actual encounter loadout locations, independent of recovered stock counts.
 // Keep on the guard even when its inventory counters are rewritten after search.
 const bodySlots={equipment:Object.fromEntries(equipment.map(e=>[e.group+':'+e.id,e.group==='accessories'?'vest':(model==='mp5'||reinforced?'hands':'holster')])),consumables:{rounds:'vest',keycards:'pockets',medkit:'belt',...(template.id==='specialist'?{jammer:'belt'}:{})}};
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment,weaponConditions:{[model]:[enemyEquipmentCondition(index)]},rounds:ENEMY_STARTING_ROUNDS,keycards:1,medkits:index%2===0?1:0}};
}
