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
export function createEnemyProfile(index){
 if(!Number.isSafeInteger(index)||index<0)return null;
 const template=archetypes[index%archetypes.length];
 const equipment=[{group:'weapons',id:weapons[index%weapons.length],quantity:1}];
 if(index%3===2)equipment.push({group:'accessories',id:accessories[Math.floor(index/3)%accessories.length],quantity:1});
 return {profile:{...template,attributes:{...template.attributes}},inventory:{equipment,weaponConditions:{[weapons[index%weapons.length]]:[enemyEquipmentCondition(index)]},rounds:ENEMY_STARTING_ROUNDS,keycards:1,medkits:index%2===0?1:0}};
}
