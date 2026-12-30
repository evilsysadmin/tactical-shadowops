// Body armor against rounds. Fictional balance, not real protection ratings.
// Armor covers the torso only: head, arms and legs are always open, which is
// what an aimed shot is for.
export const ARMORS=Object.freeze({
 vest:Object.freeze({id:'vest',name:'Chaleco',resists:2}),
 plates:Object.freeze({id:'plates',name:'Placas',resists:4})
});
const WORN=Object.freeze({patrol:'vest',security:'vest',specialist:'plates',veteran:'plates',
 'private-guard':'vest',police:'vest',bodyguard:'vest',soldier:'plates',warlord:'vest'});
export const armorFor=profileId=>typeof profileId==='string'&&Object.hasOwn(WORN,profileId)?WORN[profileId]:null;
// Guards without the field (older saves, fixtures) wear nothing.
export const armorOf=guard=>typeof guard?.armor==='string'&&Object.hasOwn(ARMORS,guard.armor)?ARMORS[guard.armor]:null;
const CALIBER=Object.freeze({'.22 LR':0,'.25 ACP':0,'.32 ACP':1,'.380 ACP':1,'.38 Special':1,'.45 ACP':2,'.357 Magnum':3,'.44 Magnum':3,'9 × 18 mm':1,'9 × 19 mm':2,'7,62 × 25 mm':3,'Cal. 12':2,'5,7 × 28 mm':4,'4,6 × 30 mm':4,'7,62 × 39 mm':3,'5,56 × 45 mm':4});
const ROUND=Object.freeze({surplus:-1,hollow:-2,piercing:2,premium:1});
export const penetration=(caliber,quality)=>Math.max(0,(CALIBER[caliber]??0)+(ROUND[quality]??0));
// Share of the damage that gets through to the torso.
const THROUGH=Object.freeze([1,.8,.65,.45]);
export function armorFactor(armor,caliber,quality){
 return armor?THROUGH[Math.max(0,Math.min(THROUGH.length-1,armor.resists-penetration(caliber,quality)))]:1;
}
export const armoredDamage=(damage,armor,caliber,quality)=>damage>0?Math.max(1,Math.round(damage*armorFactor(armor,caliber,quality))):0;
