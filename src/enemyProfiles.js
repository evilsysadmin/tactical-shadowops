import {weaponDefinition} from './loadout.js';
import {armorFor} from './armor.js';
import {LOCAL_CHANCE,REGIONS,regionOf,withoutRegion} from './localGuns.js';
import {rollRank} from './enemyRanks.js';
import {mostlySteel,steelFor} from './rivalSteel.js';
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
// Rivals tied to a place rather than to the elite detail: site security, close
// protection, garrison troops and a dockside biker club. Game balance only.
export const CREW_ENEMY_PROFILES=Object.freeze([
 {id:'private-guard',name:'Vigilante de seguridad',level:1,attributes:{resistance:48,marksmanship:42,stealth:40,medicine:45,intelligence:45}},
 {id:'bodyguard',name:'Escolta',level:3,attributes:{resistance:55,marksmanship:62,stealth:50,medicine:55,intelligence:55}},
 {id:'soldier',name:'Soldado',level:3,attributes:{resistance:60,marksmanship:58,stealth:50,medicine:50,intelligence:48}},
 // Comes when somebody calls: trained, issued with a good pistol and a vest.
 {id:'police',name:'Policía',level:2,attributes:{resistance:54,marksmanship:55,stealth:45,medicine:50,intelligence:52}},
 {id:'biker',name:'Motero',level:2,attributes:{resistance:58,marksmanship:44,stealth:35,medicine:35,intelligence:38}},
 // Combat zones: an irregular force, numerous and badly equipped, and its boss.
 {id:'militia',name:'Miliciano',level:1,attributes:{resistance:48,marksmanship:42,stealth:42,medicine:35,intelligence:38}},
 {id:'zealot',name:'Fanático',level:2,attributes:{resistance:56,marksmanship:38,stealth:35,medicine:30,intelligence:35}},
 {id:'warlord',name:'Señor de la guerra',level:3,attributes:{resistance:64,marksmanship:56,stealth:40,medicine:45,intelligence:52}}
].map(p=>Object.freeze({...p,attributes:Object.freeze(p.attributes)})));
export const ALL_ENEMY_PROFILES=Object.freeze([...archetypes,...streetArchetypes,...CREW_ENEMY_PROFILES]);
// Underworld people talk, are described and are searched as a gang.
const UNDERWORLD=Object.freeze([...streetArchetypes.map(p=>p.id),'biker']);
export const isUnderworld=id=>UNDERWORLD.includes(id);
// Repeating post pattern per site. Ids outside CREW_ENEMY_PROFILES come from
// the elite or street rosters with their usual equipment.
export const CREWS=Object.freeze({
 private:Object.freeze(['private-guard','private-guard','bodyguard','private-guard']),
 hotel:Object.freeze(['bodyguard','private-guard','bodyguard','private-guard']),
 consulate:Object.freeze(['bodyguard','soldier','bodyguard','soldier']),
 garrison:Object.freeze(['soldier','soldier','specialist','soldier']),
 police:Object.freeze(['police','police']),
 // Neighbourhood kids: whoever was free that night, and none of them any good.
 odd:Object.freeze(['thug','thug','gang-soldier','thug']),
 // The first night out: a gang as green as the squad, and a boss with a gun worth taking.
 debut:Object.freeze(['thug','gang-soldier','lieutenant']),
 bikers:Object.freeze(['biker','biker','lieutenant','biker']),
 warband:Object.freeze(['warlord','militia','zealot','militia','militia','zealot','militia','militia'])
});
const CREW_WEAPONS=Object.freeze({police:['glock17','p226','cz75','usp'],'private-guard':['sw-10','beretta-81','makarov','ppk','cz82','beretta-84','gp100','sw-36'],bodyguard:['p226','usp','glock17','p220','glock19','cz75','p99','px4'],soldier:['mp5','glock17','uzi'],biker:['tt33','rata-9','zabala-12','cz52','detective','bersa-380'],militia:['uzi','tt33','ak47','ppsh','sks','m1911','p38','c96'],zealot:['uzi','rata-9','uzi'],warlord:['ak47','vz58','aps','deagle-44']});
const IRREGULARS=Object.freeze(['militia','zealot']);
// Who the squad is hired against. Professional is the original encounter.
export const ENCOUNTER_TIERS=Object.freeze(['street','professional',...Object.keys(CREWS)]);
// A ':budget' tier is the same posts with the cheapest guns of their employer.
const BUDGET=/:budget$/;
export const ODD_CREW=3;
export const isOddCrew=tier=>typeof tier==='string'&&['odd','debut'].includes(withoutRegion(tier));
export const validEncounterTier=tier=>typeof tier==='string'&&ENCOUNTER_TIERS.includes(withoutRegion(tier).replace(BUDGET,''));
export const BUDGET_WEAPONS=Object.freeze({pistols:Object.freeze(['makarov','star-bm','sidearm','glock17']),long:Object.freeze(['uzi','rata-9'])});
export const BUDGET_CONDITION=Object.freeze({min:22,max:55});
export const BOSS_PRIZES=Object.freeze(['beretta-81','tt33','makarov']);
export const ENEMY_STARTING_ROUNDS=12;
const weapons=['sidearm','glock17','sidearm','mp5'];
const accessories=['optic','extended-mag','obsidian-9'];
// Arbitrary fictional RPG condition values, stable across reload/undo.
// Keep condition separate from the public loot projection.
export function enemyEquipmentCondition(index){
 if(!Number.isSafeInteger(index)||index<0)return null;
 return 18+((Math.imul(index+1,37)>>>0)%78);
}
// Street condition bands. Thugs and bikers neglect their hierro; only a boss
// keeps his in good shape, as the reward for taking him down.
export const STREET_CONDITION=Object.freeze({
 thug:Object.freeze({min:8,max:44}),
 'gang-soldier':Object.freeze({min:20,max:58}),
 lieutenant:Object.freeze({min:68,max:80})
});
// People paid to carry a gun look after it better the better they are; nobody
// but the picked detail keeps one close to new.
export const PAID_CONDITION=Object.freeze({
 'private-guard':Object.freeze({min:30,max:65}),
 patrol:Object.freeze({min:40,max:75}),
 security:Object.freeze({min:45,max:80}),
 specialist:Object.freeze({min:60,max:88}),
 soldier:Object.freeze({min:55,max:85}),
 police:Object.freeze({min:60,max:85}),
 bodyguard:Object.freeze({min:65,max:92}),
 veteran:Object.freeze({min:78,max:97})
});
// A lieutenant without the prize still carries the best hierro of the crew.
export const STREET_LIEUTENANT_HIERRO=Object.freeze({min:40,max:60});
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
// Encounters without a seed are authored or older: they keep their figures.
const paidCondition=(id,index,seed)=>seed&&PAID_CONDITION[id]?inBand(PAID_CONDITION[id],streetDraw(seed,index,0)):enemyEquipmentCondition(index);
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
 // Some below the boss carry one (rivalSteel.js); his right
 // hand carries whatever old iron turned up: a pocket pistol, a revolver,
 // a surplus Tokarev or the crew's Škorpion. Nobody here can afford 9 × 19 mm; the
 // lieutenant's prize is iron too, but well kept.
 if(id==='thug'){
  return ['cobre-9','torque-38','beretta-81','cobre-9','beretta-950','baby-25','detective','mustang-380','fn1910','bersa-380','sw-36','mark-2'][draw%12];
 }
 if(id==='gang-soldier')return ['rata-9','torque-38','tt33','sw-10','cz52','webley','cobre-9','beretta-950','baby-25','detective','mustang-380','fn1910','bersa-380','sw-36','mark-2'][draw%15];
 if(streetLieutenantArmed(index,seed))return BOSS_PRIZES[streetDraw(seed,index,3)%BOSS_PRIZES.length];
 return ['rata-9','cobre-9','torque-38'][draw%3];
}
// What their rounds are worth: street crews load junk, only a lieutenant
// buys clean service rounds; corporate security issues service rounds, and
// its reinforcements premium.
function createStreetProfile(index,reinforced,seed,role=null,prize=false){
 const id=role??(reinforced?'gang-soldier':streetCycle[index%streetCycle.length]);
 const template=streetArchetypes.find(p=>p.id===id);
 // Reinforcements arrive with the crude SMG, never the professional MP5K.
 const lieutenant=id==='lieutenant',armed=lieutenant&&(prize||streetLieutenantArmed(index,seed));
 const model=reinforced?'rata-9':armed?BOSS_PRIZES[streetDraw(seed,index,3)%BOSS_PRIZES.length]:streetLoadout(id,index,seed);
 const condition=lieutenant&&!armed?inBand(STREET_LIEUTENANT_HIERRO,streetDraw(seed,index,0)):streetEquipmentCondition(index,id,seed);
 const bodySlots={equipment:{['weapons:'+model]:model==='rata-9'?'hands':'holster'},consumables:{rounds:'vest',keycards:'pockets',medkit:'belt'}};
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment:[{group:'weapons',id:model,quantity:1}],weaponConditions:{[model]:[condition]},rounds:lieutenant?8:id==='thug'?4:6,roundsCaliber:weaponDefinition(model).caliber,roundsQuality:lieutenant?'standard':'surplus',keycards:lieutenant?1:0,medkits:lieutenant?1:0}};
}
function createCrewProfile(crew,index,reinforced,seed){
 const pattern=CREWS[crew],post=reinforced?pattern[1]:pattern[index%pattern.length];
 // A large warband repeats its pattern, but it only has one boss.
 const id=post==='warlord'&&index>0?'militia':post;
 if(id==='lieutenant'||crew==='odd'||crew==='debut')return createStreetProfile(index,false,seed,id,crew==='debut');
 const template=CREW_ENEMY_PROFILES.find(p=>p.id===id);
 // The elite roster keeps its own loadout for that post.
 if(!template)return buildEnemyProfile(archetypes.findIndex(p=>p.id===id),{seed});
 const models=CREW_WEAPONS[id],model=models[streetDraw(seed,index,2)%models.length];
 const long=weaponDefinition(model).category!=='pistols',outlaw=isUnderworld(id)||IRREGULARS.includes(id);
 const condition=id==='warlord'?inBand(STREET_CONDITION.lieutenant,streetDraw(seed,index,0)):outlaw?inBand(STREET_CONDITION['gang-soldier'],streetDraw(seed,index,0)):paidCondition(id,index,seed);
 const bodySlots={equipment:{['weapons:'+model]:long?'hands':'holster'},consumables:{rounds:'vest',keycards:'pockets',medkit:'belt'}};
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment:[{group:'weapons',id:model,quantity:1}],weaponConditions:{[model]:[condition]},rounds:id==='soldier'||id==='warlord'?ENEMY_STARTING_ROUNDS:outlaw&&!isUnderworld(id)?8:id==='bodyguard'||id==='police'?10:6,roundsCaliber:weaponDefinition(model).caliber,roundsQuality:outlaw?'surplus':id==='bodyguard'?'premium':'standard',keycards:outlaw?0:1,medkits:id==='warlord'||id==='soldier'&&index%2===1||id==='militia'&&index%4===3?1:0}};
}
// A seeded encounter also decides how good each individual is. The tactical
// detail is picked people: few of them are new to the job.
const rearm=(made,model,condition,extra={})=>{
 const old=made.inventory.equipment.find(e=>e.group==='weapons'),slots={...made.bodySlots.equipment},place=slots['weapons:'+old.id];delete slots['weapons:'+old.id];slots['weapons:'+model]=place;
 return {...made,bodySlots:{...made.bodySlots,equipment:slots},inventory:{...made.inventory,equipment:made.inventory.equipment.map(e=>e===old?{...e,id:model}:e),weaponConditions:{[model]:[condition]},roundsCaliber:weaponDefinition(model).caliber,...extra}};
};
function underArmed(made,index,seed){
 const old=made.inventory.equipment.find(e=>e.group==='weapons');
 const pool=weaponDefinition(old.id).category==='pistols'?BUDGET_WEAPONS.pistols:BUDGET_WEAPONS.long;
 return rearm(made,pool[streetDraw(seed,index,4)%pool.length],inBand(BUDGET_CONDITION,streetDraw(seed,index,0)),{roundsQuality:'surplus'});
}
// The gun of the country, in the same state as the one it replaces. A boss
// keeps his prize, and well paid people keep what they were issued.
function localArmed(made,index,seed,name,budget){
 const old=made.inventory.equipment.find(e=>e.group==='weapons'),id=made.profile.id,street=isUnderworld(id);
 if(!old||weaponDefinition(old.id).category!=='pistols'||!(street||id==='private-guard'||budget)||id==='lieutenant'&&BOSS_PRIZES.includes(old.id))return made;
 if(streetDraw(seed,index,40)%LOCAL_CHANCE.draws>=LOCAL_CHANCE.hits)return made;
 const pool=REGIONS[name][street?'street':'guard'],model=pool[streetDraw(seed,index,41)%pool.length];
 return model===old.id?made:rearm(made,model,made.inventory.weaponConditions[old.id][0]);
}
// No gun, so nothing to load either.
function gunless(made,steel){
 const equipment=Object.fromEntries(Object.entries(made.bodySlots.equipment).filter(([k])=>!k.startsWith('weapons:'))),{weaponConditions,roundsCaliber,roundsQuality,...rest}=made.inventory;
 return {...made,steel,bodySlots:{...made.bodySlots,equipment},inventory:{...rest,equipment:made.inventory.equipment.filter(e=>e.group!=='weapons'),rounds:0}};
}
export function createEnemyProfile(index,request={}){
 const region=regionOf(request.tier),named=region?{...request,tier:withoutRegion(request.tier)}:request;
 const budget=BUDGET.test(named.tier??''),options=budget?{...named,tier:named.tier.replace(BUDGET,'')}:named;
 const seed=options.seed??0,built=buildEnemyProfile(index,options),issued=built&&budget?underArmed(built,index,seed):built,armed=issued&&region&&seed?localArmed(issued,index,seed,region,budget):issued,steel=armed&&seed&&(options.role!=='reinforcement'||mostlySteel(armed.profile.id))?steelFor(armed.profile.id,options.forceSteel?Math.floor(streetDraw(seed,index,60)/100)*100:streetDraw(seed,index,60),options.tier):null,made=steel?gunless(armed,steel):armed;
 return made&&seed?{...made,...(armorFor(made.profile.id)?{armor:armorFor(made.profile.id)}:{}),...rollRank((options.tier??'professional')==='professional'?{...made.profile,level:Math.max(3,made.profile.level)}:made.profile,salt=>['odd','debut'].includes(options.tier)&&!salt?0:streetDraw(seed,index,20+salt))}:made;
}
function buildEnemyProfile(index,{role='baseline',tier='professional',seed=0}={}){
 if(!Number.isSafeInteger(index)||index<0||!validEncounterTier(tier)||!Number.isSafeInteger(seed))return null;
 if(Object.hasOwn(CREWS,tier))return createCrewProfile(tier,index,role==='reinforcement',seed);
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
 return {bodySlots,profile:{...template,attributes:{...template.attributes}},inventory:{equipment,weaponConditions:{[model]:[paidCondition(template.id,index,seed)]},rounds:ENEMY_STARTING_ROUNDS,roundsCaliber:weaponDefinition(model).caliber,roundsQuality:reinforced?'premium':'standard',keycards:1,medkits:index%2===0?1:0}};
}
