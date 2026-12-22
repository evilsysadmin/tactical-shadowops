import {weaponDefinition} from './loadout.js';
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
// A lieutenant without the prize still carries the best hierro of the crew.
export const STREET_LIEUTENANT_HIERRO=Object.freeze({min:40,max:64});
// A lieutenant carries the prize in `hits` out of every `draws` mission draws.
export const STREET_PRIZE_CHANCE=Object.freeze({hits:2,draws:5});
// Stable integer draw per mission seed, guard slot and purpose: no reroll on
// reload, preview or retry of the same deployment.
export function streetDraw(seed,index,salt){
 let n=(Math.imul((seed>>>0)^0x9e3779b9,0x85ebca6b)^Math.imul(index+1,0xc2b2ae35)^Math.imul(salt+1,0x27d4eb2f))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))>>>0;
}
const inBand=(band,draw)=>band.min+draw%(band.max-band.min+1);
export function streetEquipmentCondition(index,profileId,seed=0){
 const band=Object.hasOwn(STREET_CONDITION,profileId)?STREET_CONDITION[profileId]:null;
 if(!Number.isSafeInteger(index)||index<0||!band||!Number.isSafeInteger(seed))return null;
 return inBand(band,streetDraw(seed,index,0));
}
export function streetLieutenantArmed(index,seed=0){
 return Number.isSafeInteger(index)&&index>=0&&Number.isSafeInteger(seed)&&streetDraw(seed,index,1)%STREET_PRIZE_CHANCE.draws<STREET_PRIZE_CHANCE.hits;
}
// Fixed pattern per guard slot: thug, soldier, thug, lieutenant.
const streetCycle=['thug','gang-soldier','thug','lieutenant'];
function streetLoadout(id,index,seed){
 const draw=streetDraw(seed,index,2);
 // Thugs carry whatever cheap old pistol they found; soldiers a revolver,
 // an old Spanish 9 mm or the crew's Škorpion.
 if(id==='thug'){
  // An occasional recovered 92 FS already has the compatible .22 kit.
  if(streetDraw(seed,index,3)%20===0)return 'beretta-92fs-22';
  return ['cobre-9','torque-38','beretta-81','cobre-9'][draw%4];
 }
 if(id==='gang-soldier')return ['rata-9','torque-38','star-bm'][draw%3];
 if(streetLieutenantArmed(index,seed))return draw%2?'glock17':'sidearm';
 return ['rata-9','star-bm','torque-38'][draw%3];
}
// What their rounds are worth: street crews load junk, only a lieutenant
// buys clean service rounds; corporate security issues service rounds, and
// its reinforcements premium.
function createStreetProfile(index,reinforced,seed){
 const id=reinforced?'gang-soldier':streetCycle[index%streetCycle.length];
 const template=streetArchetypes.find(p=>p.id===id);
 // Reinforcements arrive with the crude SMG, never the professional MP5K.
 const model=reinforced?'rata-9':streetLoadout(id,index,seed);
 const lieutenant=id==='lieutenant';
 const condition=lieutenant&&!streetLieutenantArmed(index,seed)?inBand(STREET_LIEUTENANT_HIERRO,streetDraw(seed,index,0)):streetEquipmentCondition(index,id,seed);
 const bodySlots={equipment:{['weapons:'+model]:model==='rata-9'?'hands':'holster'},consumables:{rounds:'vest',keycards:'pockets',medkit:'belt'}};
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment:[{group:'weapons',id:model,quantity:1}],weaponConditions:{[model]:[condition]},rounds:lieutenant?8:id==='thug'?4:6,roundsCaliber:weaponDefinition(model).caliber,roundsQuality:lieutenant?'standard':'surplus',keycards:lieutenant?1:0,medkits:lieutenant?1:0}};
}
export function createEnemyProfile(index,{role='baseline',tier='professional',seed=0}={}){
 if(!Number.isSafeInteger(index)||index<0||!validEncounterTier(tier)||!Number.isSafeInteger(seed))return null;
 if(tier==='street')return createStreetProfile(index,role==='reinforcement',seed);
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
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment,weaponConditions:{[model]:[enemyEquipmentCondition(index)]},rounds:ENEMY_STARTING_ROUNDS,roundsCaliber:weaponDefinition(model).caliber,roundsQuality:reinforced?'premium':'standard',keycards:1,medkits:index%2===0?1:0}};
}
