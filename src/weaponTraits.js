// Small per-unit quirks of one owned weapon: a swapped spring, a worn barrel.
// Fictional game modifiers, not gunsmithing advice. One trait per part, at
// most two per weapon; ±1 damage, ±0.5 range or −1 capacity at most.
// Old iron also takes two real workshop jobs, each with its price in the hand,
// and grows on whoever keeps shooting it (weaponSchool.js).
export const WEAPON_TRAITS=Object.freeze({
 'tuned-trigger':Object.freeze({id:'tuned-trigger',part:'trigger',label:'Muelle y gatillo cambiados',effect:'+1 daño',good:true,damage:1}),
 'heavy-trigger':Object.freeze({id:'heavy-trigger',part:'trigger',label:'Gatillo duro',effect:'−1 daño',good:false,damage:-1}),
 'fitted-barrel':Object.freeze({id:'fitted-barrel',part:'barrel',label:'Cañón ajustado',effect:'+0,5 alcance',good:true,range:.5}),
 'worn-barrel':Object.freeze({id:'worn-barrel',part:'barrel',label:'Cañón gastado',effect:'−0,5 alcance',good:false,range:-.5}),
 'loose-magazine':Object.freeze({id:'loose-magazine',part:'magazine',label:'Cargador flojo',effect:'−1 capacidad',good:false,capacity:-1}),
 'fitted-action':Object.freeze({id:'fitted-action',part:'action',label:'Corredera ajustada',labels:Object.freeze({smgs:'Cerrojo ajustado',rifles:'Cerrojo ajustado'}),effect:'−15 % ruido',good:true,noise:.85}),
 'loose-action':Object.freeze({id:'loose-action',part:'action',label:'Corredera con holgura',labels:Object.freeze({smgs:'Cerrojo con holgura',rifles:'Cerrojo con holgura'}),effect:'+20 % ruido',good:false,noise:1.2}),
 'hot-chamber':Object.freeze({id:'hot-chamber',part:'chamber',kind:'iron',label:'Recámara reforzada',effect:'+8 daño · −8 manejo',good:true,damage:8,handling:-8,recoil:14}),
 'long-barrel':Object.freeze({id:'long-barrel',part:'barrel',kind:'iron',label:'Cañón largo',effect:'+1 alcance · −5 manejo',good:true,range:1,handling:-5}),
 'fitted-grip':Object.freeze({id:'fitted-grip',part:'grip',kind:'iron',label:'Cachas a medida',effect:'+10 manejo · −8 retroceso',good:true,handling:10,recoil:-8}),
 'bond-1':Object.freeze({id:'bond-1',part:'bond',kind:'bond',label:'Le has cogido el aire',effect:'+3 manejo',good:true,handling:3}),
 'bond-2':Object.freeze({id:'bond-2',part:'bond',kind:'bond',label:'Hecha a tu mano',effect:'+6 manejo',good:true,handling:6}),
 'bond-3':Object.freeze({id:'bond-3',part:'bond',kind:'bond',label:'Vieja compañera',effect:'+10 manejo',good:true,handling:10})
});
// Slide on a pistol, bolt on a submachine gun.
export function traitLabel(trait,category){return trait?.labels?.[category]??trait?.label??'';}
export const MAX_WEAPON_TRAITS=2;
export function weaponTrait(id){return Object.hasOwn(WEAPON_TRAITS,id)?WEAPON_TRAITS[id]:null;}
export function validWeaponTraits(list){
 if(!Array.isArray(list))return false;
 const parts=new Set(),kinds={small:0,iron:0,bond:0};
 for(const id of list){const trait=weaponTrait(id);if(!trait||parts.has(trait.part)||++kinds[trait.kind??'small']>MAX_WEAPON_TRAITS)return false;parts.add(trait.part);}
 return true;
}
export function traitEffects(list){
 const out={damage:0,range:0,capacity:0,noise:1,handling:0,recoil:0};
 if(!validWeaponTraits(list))return out;
 for(const id of list){const t=WEAPON_TRAITS[id];out.damage+=t.damage??0;out.range+=t.range??0;out.capacity+=t.capacity??0;out.noise*=t.noise??1;out.handling+=t.handling??0;out.recoil+=t.recoil??0;}
 return out;
}
// Effective stats of a weapon definition carrying these traits.
export function applyWeaponTraits(weapon,list){
 if(!weapon||!Array.isArray(list)||!list.length)return weapon;
 const fx=traitEffects(list);
 if(!fx.damage&&!fx.range&&!fx.capacity&&!fx.handling&&!fx.recoil&&fx.noise===1)return weapon;
 return {...weapon,damage:Math.max(1,weapon.damage+fx.damage),range:Math.max(.5,weapon.range+fx.range),capacity:Math.max(1,weapon.capacity+fx.capacity),...(fx.handling||fx.recoil?{handling:Math.max(5,Math.min(95,(weapon.handling??50)+fx.handling)),recoil:Math.max(0,Math.min(100,(weapon.recoil??40)+fx.recoil))}:{}),...(fx.noise!==1?{noiseScale:+((weapon.noiseScale??1)*fx.noise).toFixed(3)}:{})};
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
 // Slide or bolt, rolled last so earlier results never change.
 if(out.length<MAX_WEAPON_TRAITS){if(rolls(5)<.04)out.push('fitted-action');else if(rolls(6)<fault*.6)out.push('loose-action');}
 return out.slice(0,MAX_WEAPON_TRAITS);
}
