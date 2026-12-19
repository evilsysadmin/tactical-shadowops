// Fictional RPG archetypes. Level describes the encounter profile, not
// a player XP level. These attributes are metadata until wired to the engine.
const archetypes=Object.freeze([
 {id:'patrol',name:'Patrulla',level:1,attributes:{resistance:50,marksmanship:50,stealth:50,medicine:50,intelligence:50}},
 {id:'security',name:'Seguridad',level:2,attributes:{resistance:55,marksmanship:55,stealth:50,medicine:50,intelligence:55}},
 {id:'specialist',name:'Especialista',level:3,attributes:{resistance:55,marksmanship:60,stealth:55,medicine:50,intelligence:60}},
 {id:'veteran',name:'Veterano',level:4,attributes:{resistance:60,marksmanship:65,stealth:60,medicine:50,intelligence:55}}
].map(p=>Object.freeze({...p,attributes:Object.freeze(p.attributes)})));
export const ENEMY_PROFILES=archetypes;
// Underworld rivals for street-tier work: poorly trained, poorly equipped.
const streetArchetypes=Object.freeze([
 {id:'thug',name:'Matón',level:1,attributes:{resistance:45,marksmanship:40,stealth:40,medicine:35,intelligence:35}},
 {id:'gang-soldier',name:'Soldado de banda',level:1,attributes:{resistance:48,marksmanship:45,stealth:45,medicine:40,intelligence:40}},
 {id:'lieutenant',name:'Lugarteniente',level:2,attributes:{resistance:55,marksmanship:55,stealth:50,medicine:45,intelligence:50}}
].map(p=>Object.freeze({...p,attributes:Object.freeze(p.attributes)})));
export const STREET_ENEMY_PROFILES=streetArchetypes;
// Who the squad is hired against. Professional is the original encounter.
export const ENCOUNTER_TIERS=Object.freeze(['street','professional']);
export const validEncounterTier=tier=>ENCOUNTER_TIERS.includes(tier);
export const ENEMY_STARTING_ROUNDS=12;
const weapons=['sidearm','glock17','sidearm','mp5'];
const accessories=['optic','extended-mag','suppressor'];
// Arbitrary fictional RPG condition values, stable across reload/undo.
// Keep condition separate from the public loot projection.
export function enemyEquipmentCondition(index){
 if(!Number.isSafeInteger(index)||index<0)return null;
 return 18+((Math.imul(index+1,37)>>>0)%78);
}
// Street condition bands. Hierro is at best "Usado"; only a lieutenant's
// professional sidearm arrives "Operativo", as the reward for taking him down.
export const STREET_CONDITION=Object.freeze({
 thug:Object.freeze({min:8,max:44}),
 'gang-soldier':Object.freeze({min:20,max:64}),
 lieutenant:Object.freeze({min:80,max:92})
});
export function streetEquipmentCondition(index,profileId){
 const band=Object.hasOwn(STREET_CONDITION,profileId)?STREET_CONDITION[profileId]:null;
 if(!Number.isSafeInteger(index)||index<0||!band)return null;
 return band.min+((Math.imul(index+1,37)>>>0)%(band.max-band.min+1));
}
// Fixed pattern per guard slot: thug, soldier, thug, lieutenant.
const streetCycle=['thug','gang-soldier','thug','lieutenant'];
const streetLoadouts=Object.freeze({
 thug:i=>i%4===0?'cobre-9':'torque-38',
 'gang-soldier':i=>i%8===1?'rata-9':'torque-38',
 lieutenant:i=>i%8===3?'glock17':'sidearm'
});
function createStreetProfile(index,reinforced){
 const id=reinforced?'gang-soldier':streetCycle[index%streetCycle.length];
 const template=streetArchetypes.find(p=>p.id===id);
 // Reinforcements arrive with the crude SMG, never the professional Veil-4.
 const model=reinforced?'rata-9':streetLoadouts[id](index);
 const lieutenant=id==='lieutenant';
 const bodySlots={equipment:{['weapons:'+model]:model==='rata-9'?'hands':'holster'},consumables:{rounds:'vest',keycards:'pockets',medkit:'belt'}};
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment:[{group:'weapons',id:model,quantity:1}],weaponConditions:{[model]:[streetEquipmentCondition(index,id)]},rounds:lieutenant?8:id==='thug'?4:6,keycards:lieutenant?1:0,medkits:lieutenant?1:0}};
}
export function createEnemyProfile(index,{role='baseline',tier='professional'}={}){
 if(!Number.isSafeInteger(index)||index<0||!validEncounterTier(tier))return null;
 if(tier==='street')return createStreetProfile(index,role==='reinforcement');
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
