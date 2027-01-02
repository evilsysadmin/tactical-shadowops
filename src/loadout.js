import {handlingWithRecoil,recoilOf,reachWithRecoil} from './recoil.js';
import {reloadSlotRounds} from './ammoJam.js';
import {applyWeaponTraits} from './weaponTraits.js';
import {fittedDefinition,effectiveAccessoryStats} from './accessoryCatalog.js';
// Game-only loadout state. Each operative owns independent ammunition.
// Recognizable model names; ALL numerical values and capabilities below are
// fictional game balancing, not real-world specifications.
// Chosen chamberings for the in-game variants; saved weapon IDs stay stable.
const caliberByWeapon=Object.freeze({service:'9 × 19 mm',sidearm:'9 × 19 mm',kyonshang:'.25 ACP',glock17:'9 × 19 mm',p226:'9 × 19 mm',usp:'9 × 19 mm',mp5:'9 × 19 mm',uzi:'9 × 19 mm',p90:'5,7 × 28 mm',mp7:'4,6 × 30 mm','veil-4':'9 × 19 mm',
 'cobre-9':'.22 LR','torque-38':'.38 Special','rata-9':'.32 ACP','star-bm':'9 × 19 mm','beretta-81':'.32 ACP','beretta-92fs-22':'.22 LR','glock17-22':'.22 LR','zabala-12':'Cal. 12',r870:'Cal. 12',ak47:'7,62 × 39 mm','scar-l':'5,56 × 45 mm','five-seven':'5,7 × 28 mm',tt33:'7,62 × 25 mm',makarov:'9 × 18 mm',
 'beretta-950':'.25 ACP','baby-25':'.25 ACP',ppk:'.32 ACP','sw-10':'.38 Special',detective:'.38 Special',cz82:'9 × 18 mm',aps:'9 × 18 mm',cz52:'7,62 × 25 mm',ppsh:'7,62 × 25 mm','ruger-57':'5,7 × 28 mm',
 ucp:'4,6 × 30 mm',cpw:'4,6 × 30 mm',m4a1:'5,56 × 45 mm',g36c:'5,56 × 45 mm',sks:'7,62 × 39 mm',vz58:'7,62 × 39 mm',spas12:'Cal. 12',
 'mustang-380':'.380 ACP','bersa-380':'.380 ACP','beretta-84':'.380 ACP',m1911:'.45 ACP',p220:'.45 ACP',glock21:'.45 ACP','python-357':'.357 Magnum',gp100:'.357 Magnum','sw-19':'.357 Magnum','sw-29':'.44 Magnum',redhawk:'.44 Magnum','deagle-44':'.44 Magnum',p38:'9 × 19 mm',luger:'9 × 19 mm',hipower:'9 × 19 mm','mark-2':'.22 LR',
 c96:'7,62 × 25 mm',webley:'.38 Special',saa:'.357 Magnum',fn1910:'.380 ACP','astra-600':'9 × 19 mm','sw-36':'.38 Special',glock19:'9 × 19 mm',p320:'9 × 19 mm',hk45:'.45 ACP',cz75:'9 × 19 mm',p22:'.22 LR','lcp-380':'.380 ACP',
 'star-s':'.380 ACP','astra-cub':'.25 ACP','mab-d':'.32 ACP','beretta-70':'.32 ACP','zastava-70':'.32 ACP','ballester':'.45 ACP','llama-38':'.38 Special','taurus-82':'.38 Special',
 'p99':'9 × 19 mm','usp-compact':'9 × 19 mm','px4':'9 × 19 mm','fn509':'9 × 19 mm','cz-p10':'9 × 19 mm','p365':'9 × 19 mm'});
// How each one sits in the hand before its recoil counts (recoil.js).
// Provisional gameplay estimates, not measured manufacturer specifications.
const handlingByWeapon=Object.freeze({service:60,sidearm:62,kyonshang:48,glock17:65,p226:62,usp:58,mp5:70,uzi:52,p90:68,mp7:70,'veil-4':55,'cobre-9':45,'torque-38':55,'rata-9':50,'star-bm':56,'beretta-81':58,'beretta-92fs-22':62,'glock17-22':65,'zabala-12':42,r870:56,ak47:46,'scar-l':66,'five-seven':68,tt33:50,makarov:60,'beretta-950':52,'baby-25':46,ppk:64,'sw-10':60,detective:58,cz82:62,aps:52,cz52:46,ppsh:44,'ruger-57':66,ucp:66,cpw:64,m4a1:64,g36c:70,sks:50,vz58:50,spas12:48,
 'mustang-380':50,'bersa-380':58,'beretta-84':62,m1911:60,p220:64,glock21:62,'python-357':62,gp100:64,'sw-19':50,'sw-29':54,redhawk:54,'deagle-44':44,p38:60,luger:58,hipower:64,'mark-2':70,
 c96:46,webley:58,saa:50,fn1910:56,'astra-600':52,'sw-36':60,glock19:68,p320:68,hk45:66,cz75:68,p22:66,'lcp-380':54,
 'star-s':56,'astra-cub':48,'mab-d':56,'beretta-70':60,'zastava-70':54,'ballester':54,'llama-38':56,'taurus-82':56,
 'p99':70,'usp-compact':64,'px4':66,'fn509':69,'cz-p10':71,'p365':62});
// Game balance, not ballistics: caliber and weapon profile both affect play.
// A smaller round always hurts less:
// .22 < .25 < .32 < .380 < 9 × 18 < 9 × 19 < .38 < .45 < .357 < .44.
export const CALIBER_BALANCE=Object.freeze({
 '.22 LR':Object.freeze({damage:.6,range:.85}),
 '.25 ACP':Object.freeze({damage:.78,range:.85}),
 '.32 ACP':Object.freeze({damage:.83,range:.85}),
 '.380 ACP':Object.freeze({damage:.88,range:.85}),
 '.38 Special':Object.freeze({damage:1.1,range:.9}),
 '.45 ACP':Object.freeze({damage:1.15,range:.9}),
 '.357 Magnum':Object.freeze({damage:1.3,range:1.05}),
 '.44 Magnum':Object.freeze({damage:1.5,range:1.05}),
 '9 × 18 mm':Object.freeze({damage:.92,range:.9}),
 '7,62 × 25 mm':Object.freeze({damage:1.1,range:1.1}),
 '9 × 19 mm':Object.freeze({damage:1,range:1}),
 '5,7 × 28 mm':Object.freeze({damage:.9,range:1.1}),
 '4,6 × 30 mm':Object.freeze({damage:.9,range:1.1}),
 '5,56 × 45 mm':Object.freeze({damage:1,range:1}),
 '7,62 × 39 mm':Object.freeze({damage:1.12,range:1}),
 'Cal. 12':Object.freeze({damage:1,range:1})
});
const profile=(category,id,name,capacity,initialReserve,damage,range,modes)=>{
 const caliber=caliberByWeapon[id],balance=CALIBER_BALANCE[caliber];
 return Object.freeze({id,name,category,caliber,recoil:recoilOf(id),handling:handlingWithRecoil(handlingByWeapon[id]??50,recoilOf(id)),capacity,initialReserve,damage:Math.round(damage*balance.damage),range:Math.round(reachWithRecoil(category,recoilOf(id),range*balance.range)*100)/100,modes:Object.freeze(modes)});
};
const pistol=(id,name,capacity,initialReserve,damage,range,modes=['single'])=>profile('pistols',id,name,capacity,initialReserve,damage,range,modes);
const smg=(id,name,capacity,initialReserve,damage,range,modes=['single','burst','auto'])=>profile('smgs',id,name,capacity,initialReserve,damage,range,modes);
const shotgun=(id,name,capacity,initialReserve,damage,range)=>profile('shotguns',id,name,capacity,initialReserve,damage,range,['single']);
const rifle=(id,name,capacity,initialReserve,damage,range,modes=['single','burst','auto'])=>profile('rifles',id,name,capacity,initialReserve,damage,range,modes);
export const isScatter=weapon=>weapon?.category==='shotguns';
export const WEAPON_CATEGORIES=Object.freeze([{id:'pistols',label:'Pistolas'},{id:'smgs',label:'Subfusiles'},{id:'shotguns',label:'Escopetas'},{id:'rifles',label:'Fusiles'}].map(Object.freeze));
export function fitsWeaponSlot(weapon,key){return !!weapon&&(['primary','secondary'].includes(key))&&(key==='primary'||weapon.category==='pistols');}
export const STANDARD_WEAPON=pistol('service','Glock 18',12,36,50,5,['single','burst','auto']);
// The game's existing 92 slot represents the 92 FS with slide-mounted safety.
export const SECONDARY_WEAPON=pistol('sidearm','Beretta 92',8,16,30,3.5);
// Stable legacy ID keeps existing saves compatible; stats are game balance.
// New squads receive two fictional magazine-equivalents: loaded + one reserve.
export const STARTER_WEAPON=pistol('kyonshang','Raven Arms MP-25',7,7,26,3);
export const ARMORY=Object.freeze([STANDARD_WEAPON,SECONDARY_WEAPON,STARTER_WEAPON,
 pistol('glock17','Glock 17',10,30,42,4.5),
 pistol('p226','SIG Sauer P226',8,24,48,4.5),
 pistol('usp','HK USP',7,21,55,4),
 smg('mp5','HK MP5',18,36,45,6),
 smg('uzi','Uzi',20,40,39,4.5),
 smg('p90','FN P90',24,48,35,5.5),
 smg('mp7','HK MP7',16,32,43,5),
 // Legacy ID preserved for recovered weapons and existing saves.
 smg('veil-4','HK MP5K',16,24,45,5),
 // "Hierro": cheap street guns decades old, carried by underworld rivals and
 // always worn. Legacy IDs stay stable for saves. Base values before the
 // caliber modifier; the results keep the street balance.
 pistol('cobre-9','Jennings J-22',6,6,28,2.94),
 pistol('torque-38','Rossi 68',5,10,29,3.33),
 smg('rata-9','Škorpion vz. 61',10,20,34,4.12,['single','auto']),
 pistol('star-bm','Star BM',8,8,30,3),
 pistol('beretta-81','Beretta 81',12,12,30,3.5),
 // The converted game variant remains the same serial in the inventory.
 pistol('beretta-92fs-22','Beretta 92 FS · .22 LR',10,10,30,3.5),
 pistol('glock17-22','Glock 17 Gen5 · .22 LR',10,20,30,4.5),
 // Shotguns: devastating at arm's length, nearly useless across a room.
 shotgun('zabala-12','Zabala recortada',2,6,64,2.2),
 shotgun('r870','Remington 870',5,10,72,3),
 // The P90's round in a pistol: light hits that ignore armor.
 pistol('five-seven','FN Five-seveN',14,14,40,4.5),
 // Eastern army leftovers. The Tokarev's bottleneck round goes through vests;
 // the Makarov is the honest first pistol Joaquim can find.
 pistol('tt33','Tokarev TT-33',8,8,33,3.4),
 pistol('makarov','Makarov PM',8,8,31,3.5),
 // Pocket guns: small rounds, small promises.
 pistol('beretta-950','Beretta 950 Jetfire',8,8,24,2.8),
 pistol('baby-25','Baby Browning',6,6,28,2.7),
 pistol('ppk','Walther PPK',7,14,33,3.6),
 // Revolvers: six heavy rounds, fed loose. The long one aims, the short one hides.
 pistol('sw-10','S&W Model 10',6,12,31,3.9),
 pistol('detective','Colt Detective Special',6,12,29,2.8),
 // More from the East: magazines twice as deep, one that never stops, and the
 // two that share the Tokarev's vest-piercing round.
 pistol('cz82','CZ 82',12,12,30,3.4),
 pistol('aps','Stechkin APS',20,20,32,4.2,['single','auto']),
 pistol('cz52','CZ 52',8,8,35,3.7),
 smg('ppsh','PPSh-41',35,35,33,4.3,['single','auto']),
 pistol('ruger-57','Ruger-57',16,16,38,4.3),
 // The .380s: a little more than a pocket gun, a little less than a 9 mm.
 pistol('mustang-380','Colt Mustang',6,12,29,2.9),
 pistol('bersa-380','Bersa Thunder 380',7,14,32,3.6),
 pistol('beretta-84','Beretta 84 Cheetah',13,13,33,3.8),
 // Fat, slow rounds that put people on the floor.
 pistol('m1911','Colt M1911',7,14,44,4.2),
 pistol('p220','SIG Sauer P220',8,16,43,4.6),
 pistol('glock21','Glock 21',13,13,41,4.5),
 // Magnums: six or eight chances, each one worth two of anybody else's.
 pistol('python-357','Colt Python',6,12,42,4.6),
 pistol('gp100','Ruger GP100',6,12,41,4.2),
 pistol('sw-19','S&W Model 19',6,12,39,3.2),
 pistol('sw-29','S&W Model 29',6,12,43,4.9),
 pistol('redhawk','Ruger Redhawk',6,12,42,4.5),
 pistol('deagle-44','Desert Eagle .44',8,8,44,4.2),
 // Old service pistols that never quite retired.
 pistol('p38','Walther P38',8,16,35,3.9),
 pistol('luger','Luger P08',8,16,34,4.1),
 pistol('hipower','Browning Hi-Power',13,13,36,4),
 // A target .22: it barely hurts, but it goes exactly where it looks.
 pistol('mark-2','Ruger Mark II',10,20,30,5),
 // More old iron, each with a story and a quirk.
 pistol('c96','Mauser C96',10,10,34,4.3),
 pistol('webley','Webley Mk IV',6,12,30,3.6),
 pistol('saa','Colt Single Action',6,12,40,4.3),
 pistol('fn1910','FN 1910',7,14,30,3.1),
 pistol('astra-600','Astra 600',8,16,35,3.8),
 pistol('sw-36','S&W Model 36',5,10,29,2.7),
 // And what the shops sell today.
 pistol('glock19','Glock 19',12,24,42,4.2),
 pistol('p320','SIG Sauer P320',14,28,45,4.5),
 pistol('hk45','HK45',10,20,45,4.5),
 pistol('cz75','CZ 75',13,26,43,4.5),
 pistol('p22','Walther P22',10,20,30,3.8),
 pistol('lcp-380','Ruger LCP',6,12,31,2.8),
 // The new polymer school: only for crews somebody already trusts.
 pistol('cz-p10','CZ P-10 C',13,26,43,4.4),
 pistol('p99','Walther P99',13,26,43,4.6),
 pistol('usp-compact','HK USP Compact',12,24,43,4.1),
 pistol('px4','Beretta Px4 Storm',15,30,42,4.3),
 pistol('fn509','FN 509',15,30,45,4.8),
 pistol('p365','SIG Sauer P365',9,18,38,3.3),
 // What people carry where they live (localGuns.js).
 pistol('star-s','Star Model S',8,16,31,3.6),
 pistol('astra-cub','Astra Cub',6,12,27,2.4),
 pistol('mab-d','MAB Model D',9,18,30,3.5),
 pistol('beretta-70','Beretta 70',8,16,30,3.7),
 pistol('zastava-70','Zastava M70',8,16,31,3.4),
 pistol('ballester','Ballester-Molina',7,14,37,3.9),
 pistol('llama-38','Llama Martial',6,12,31,3.8),
 pistol('taurus-82','Taurus 82',6,12,31,3.7),
 // Rifles: they reach across the map and through armor, and everybody hears it.
 // Joaquim never has one; they come from war zones and army surplus.
 rifle('ak47','AK-47',15,15,51,7),
 rifle('scar-l','FN SCAR-L',15,15,52,7.5),
 rifle('m4a1','M4A1',20,20,48,7.2),
 rifle('g36c','HK G36C',20,20,46,6.4),
 // The SKS is the poor man's rifle: ten rounds fed loose, one at a time.
 rifle('sks','SKS',10,10,53,7.4,['single']),
 rifle('vz58','vz. 58',15,15,49,7),
 // MP7 rounds in a sidearm and in a compact submachine gun.
 pistol('ucp','HK UCP',15,15,40,4.2),
 smg('cpw','CPW',24,24,41,4.6),
 shotgun('spas12','SPAS-12',7,7,74,3.1)]);
export const STREET_WEAPON_IDS=Object.freeze(['cobre-9','torque-38','rata-9','star-bm','beretta-81','zabala-12','tt33','beretta-950','baby-25','sw-10','detective','cz52','mustang-380','bersa-380','mark-2','webley','fn1910','sw-36','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82']);
export const isStreetWeapon=id=>STREET_WEAPON_IDS.includes(id);
const definitions=Object.freeze(Object.fromEntries(ARMORY.map(w=>[w.id,w])));
export function armoryAssignmentReason(loadout,key,id){
 const weapon=weaponDefinition(id);
 if(!fitsWeaponSlot(weapon,key))return 'slot';
 if(loadout.slots[key].weapon===id)return 'equipped';
 if(key==='secondary'&&weaponDefinition(loadout.slots.primary.weapon)?.category==='pistols')return 'one-pistol';
 return null;
}
export function configureWeapon(loadout,key,id){
 if(armoryAssignmentReason(loadout,key,id)!==null)return false;
 const weapon=weaponDefinition(id),previous=loadout.slots.primary;
 if(key==='primary'){
  // One handgun per operative. A newly assigned long weapon keeps the previous handgun.
  if(weapon.category==='pistols'){loadout.slots.secondary=emptySlot();loadout.activeSlot='primary';}
  else if(weaponDefinition(previous.weapon)?.category==='pistols')loadout.slots.secondary=previous;
 }
 loadout.slots[key]=slot(weapon);return true;
}
const slot=weapon=>({weapon:weapon.id,magazine:weapon.capacity,reserve:weapon.initialReserve});
const emptySlot=()=>({weapon:null,magazine:0,reserve:0});
export function weaponDefinition(id){return typeof id==='string'&&Object.hasOwn(definitions,id)?definitions[id]:null;}
// Nothing in the hands: no rounds, no reach, no way to fire.
export const BARE_HANDS=Object.freeze({id:'bare-hands',name:'Manos vacías',category:'none',caliber:null,damage:0,range:0,capacity:0,initialReserve:0,handling:50,recoil:0,modes:Object.freeze([])});
export function activeWeapon(loadout){if(!weaponDefinition(loadout?.weapon))return BARE_HANDS;const weapon=weaponDefinition(loadout.weapon),slot=loadout.slots?.[loadout.activeSlot],id=slot?.accessory;const base=weapon&&fittedDefinition(id)?effectiveAccessoryStats(weapon,id):weapon;if(!slot||slot.weapon!==loadout.weapon)return base;return applyWeaponTraits(base,slot.lootWeapon?slot.lootWeapon.traits:slot.traits);}
// Fictional turn-mode balance. These are game abstractions, not firearm specifications.
export const FIRE_MODES=Object.freeze({
 single:Object.freeze({id:'single',label:'Individual',rounds:1,ap:2,damageScale:1}),
 burst:Object.freeze({id:'burst',label:'Ráfaga',rounds:3,ap:3,damageScale:.44}),
 auto:Object.freeze({id:'auto',label:'Automático',rounds:5,ap:4,damageScale:.30})
});
// A shotgun hits like a truck and takes its time between shells: two a turn, not three.
export const SHELL_AP=1;
const SHELL_MODE=Object.freeze({...FIRE_MODES.single,ap:FIRE_MODES.single.ap+SHELL_AP});
export const modeOf=(weapon,id)=>weapon?.modes.includes(id)?(isScatter(weapon)?SHELL_MODE:FIRE_MODES[id]):null;
export const fireMode=(loadout,id='single')=>modeOf(activeWeapon(loadout),id);
export function makeLoadout(){
 return {medkits:1,activeSlot:'primary',slots:{primary:slot(STANDARD_WEAPON),secondary:emptySlot()},
  get weapon(){return this.slots[this.activeSlot].weapon;},
  get magazine(){return this.slots[this.activeSlot].magazine;},
  set magazine(value){this.slots[this.activeSlot].magazine=value;},
  get reserve(){return this.slots[this.activeSlot].reserve;},
  set reserve(value){this.slots[this.activeSlot].reserve=value;}
 };
}
export function switchWeapon(loadout,next){if(!['primary','secondary'].includes(next)||next===loadout.activeSlot||!weaponDefinition(loadout.slots[next].weapon))return false;loadout.activeSlot=next;return true;}
// Reloading also clears a jammed weapon, even with a full magazine or no reserve.
export function reloadPlan(loadout){
 const missing=activeWeapon(loadout).capacity-loadout.magazine;
 const rounds=Math.max(0,Math.min(missing,loadout.reserve)),jammed=loadout.slots?.[loadout.activeSlot]?.jammed===true;
 return {ok:rounds>0||jammed,rounds,jammed,reason:jammed?null:!weaponDefinition(loadout.weapon)?'reserve':missing<=0?'full':loadout.reserve<=0?'reserve':null};
}
export function reloadMagazine(loadout){const plan=reloadPlan(loadout);if(!plan.ok)return false;reloadSlotRounds(loadout.slots?.[loadout.activeSlot],plan.rounds);loadout.magazine+=plan.rounds;loadout.reserve-=plan.rounds;if(plan.jammed)delete loadout.slots[loadout.activeSlot].jammed;return true;}
export const weaponJammed=loadout=>loadout?.slots?.[loadout.activeSlot]?.jammed===true;
export function spendRound(loadout){if(loadout.magazine<=0)return false;loadout.magazine--;return true;}
