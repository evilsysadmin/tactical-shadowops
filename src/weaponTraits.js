// Small per-unit quirks of one owned weapon: a swapped spring, a worn barrel.
// Fictional game modifiers, not gunsmithing advice. One trait per part, at
// most two per weapon; ±1 damage, ±0.5 range or −1 capacity at most.
export const WEAPON_TRAITS=Object.freeze({
 'tuned-trigger':Object.freeze({id:'tuned-trigger',part:'trigger',label:'Muelle y gatillo cambiados',effect:'+1 daño',good:true,damage:1}),
 'heavy-trigger':Object.freeze({id:'heavy-trigger',part:'trigger',label:'Gatillo duro',effect:'−1 daño',good:false,damage:-1}),
 'fitted-barrel':Object.freeze({id:'fitted-barrel',part:'barrel',label:'Cañón ajustado',effect:'+0,5 alcance',good:true,range:.5}),
 'worn-barrel':Object.freeze({id:'worn-barrel',part:'barrel',label:'Cañón gastado',effect:'−0,5 alcance',good:false,range:-.5}),
 'loose-magazine':Object.freeze({id:'loose-magazine',part:'magazine',label:'Cargador flojo',effect:'−1 capacidad',good:false,capacity:-1})
});
export const MAX_WEAPON_TRAITS=2;
export function weaponTrait(id){return Object.hasOwn(WEAPON_TRAITS,id)?WEAPON_TRAITS[id]:null;}
export function validWeaponTraits(list){
 if(!Array.isArray(list)||list.length>MAX_WEAPON_TRAITS)return false;
 const parts=new Set();
 for(const id of list){const trait=weaponTrait(id);if(!trait||parts.has(trait.part))return false;parts.add(trait.part);}
 return true;
}
export function traitEffects(list){
 const out={damage:0,range:0,capacity:0};
 if(!validWeaponTraits(list))return out;
 for(const id of list){const t=WEAPON_TRAITS[id];out.damage+=t.damage??0;out.range+=t.range??0;out.capacity+=t.capacity??0;}
 return out;
}
// Effective stats of a weapon definition carrying these traits.
export function applyWeaponTraits(weapon,list){
 if(!weapon||!Array.isArray(list)||!list.length)return weapon;
 const fx=traitEffects(list);
 if(!fx.damage&&!fx.range&&!fx.capacity)return weapon;
 return {...weapon,damage:Math.max(1,weapon.damage+fx.damage),range:Math.max(.5,weapon.range+fx.range),capacity:Math.max(1,weapon.capacity+fx.capacity)};
}
// Deterministic roll for a recovered weapon. Worn street iron mostly brings
// faults; now and then the last owner had the trigger reworked — a prize.
function hash(n){let x=(n>>>0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x85ebca6b);x=Math.imul(x^(x>>>13),0xc2b2ae35);return ((x^(x>>>16))>>>0)/4294967296;}
export function rollSalvageTraits(seed,condition){
 const base=Number.isSafeInteger(seed)?seed:0,c=Number.isSafeInteger(condition)?condition:60;
 const fault=c<50?.45:c<80?.25:.12;
 const rolls=k=>hash(base*7+k*1013+c);
 const out=[];
 if(rolls(1)<.08)out.push('tuned-trigger');else if(rolls(2)<fault)out.push('heavy-trigger');
 if(rolls(3)<fault)out.push('worn-barrel');
 if(out.length<MAX_WEAPON_TRAITS&&rolls(4)<fault*.8)out.push('loose-magazine');
 return out.slice(0,MAX_WEAPON_TRAITS);
}
