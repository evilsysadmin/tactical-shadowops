import {gameShotRoll} from './aimedShot.js';
import {DOG} from './securityDog.js';
import {BLADES} from './blades.js';
import {weaponDefinition} from './loadout.js';
// Guns are dear and get people locked up: most of a street crew turns up with
// whatever hurts. They have to reach you first. Fictional game balance.
export const STEEL=Object.freeze({
 bite:Object.freeze({id:'bite',name:'Mordedura',look:'Perro de vigilancia',low:12,high:21,handling:12}),
 navaja:Object.freeze({id:'navaja',name:'Navaja',look:'Algo en la mano',low:11,high:18,handling:6,blade:true}),
 cuchillo:Object.freeze({id:'cuchillo',name:'Cuchillo',look:'Arma blanca',low:14,high:22,handling:3,blade:true}),
 machete:Object.freeze({id:'machete',name:'Machete',look:'Arma blanca',low:18,high:29,handling:-6,blade:true}),
 bate:Object.freeze({id:'bate',name:'Bate',look:'Un palo',low:15,high:24,handling:-2}),
 tubo:Object.freeze({id:'tubo',name:'Tubería',look:'Un palo',low:13,high:21,handling:0}),
 nudillos:Object.freeze({id:'nudillos',name:'Puño americano',look:'Los puños',low:10,high:17,handling:9}),
 // Thrown while they last; the final one stays in the hand.
 cuchillos:Object.freeze({id:'cuchillos',name:'Cuchillo',look:'Arma blanca',low:9,high:15,handling:2,blade:true,like:'cuchillo',throws:3}),
 cadena:Object.freeze({id:'cadena',name:'Cadena',look:'Una cadena',low:10,high:18,handling:4})
});
export const STEEL_REACH=1.45,BLUNT_VEST=.55,BLUNT_PLATES=.35;
// Who goes without a gun, out of a hundred, and what they bring instead.
// Nobody at the bottom of a gang is trusted with one; their bosses are, and
// now and then the boss's right hand.
const WITHOUT=Object.freeze({thug:[70,'navaja','bate','tubo','nudillos','cadena','navaja','bate','cuchillos'],'gang-soldier':[55,'cuchillo','cuchillos','bate','machete','nudillos','cuchillos'],biker:[45,'cadena','tubo','cuchillo'],militia:[20,'machete']});
export const BEHIND=15;
export const THROW=Object.freeze({reach:4.2,far:6,cover:25});
// They come the same way when they are called for help.
export const mostlySteel=profileId=>(WITHOUT[profileId]?.[0]??0)>=50;
export function steelFor(profileId,draw,tier='street'){
 const row=Object.hasOwn(WITHOUT,profileId??'')?WITHOUT[profileId]:null;
 const chance=['odd','debut'].includes(tier)?({thug:100,'gang-soldier':88}[profileId]??row?.[0]):row?.[0];
 return row&&Number.isSafeInteger(draw)&&draw>=0&&draw%100<chance?row[1+Math.floor(draw/100)%(row.length-1)]:null;
}
// A gun, wherever it came from, always comes first.
export function steelOf(guard){
 if(typeof guard?.steel!=='string'||!Object.hasOwn(STEEL,guard.steel))return null;
 return (guard.inventory?.equipment??[]).some(e=>e?.group==='weapons'&&e.quantity>0&&weaponDefinition(e.id))?null:STEEL[guard.steel];
}
export const knivesLeft=guard=>Math.max(0,(steelOf(guard)?.throws??0)-(guard?.thrown??0));
export const steelReach=guard=>guard?.dog?DOG.reach:knivesLeft(guard)>0?THROW.reach:STEEL_REACH;
// What is left on him for whoever searches the body.
export const steelLoot=guard=>guard?.dog?null:STEEL[guard?.steel]?.like??guard?.steel;
const RANK=Object.freeze({rookie:-10,veteran:6,elite:14});
export function steelOdds(guard,target,{distance=0,covered=false,back=false}={}){
 const steel=steelOf(guard),skill=Number.isFinite(target?.melee)?target.melee:50;
 // A thrown knife is not fought off, it is dodged: distance and cover count.
 if(distance>STEEL_REACH)return Math.max(10,Math.min(85,62+(RANK[guard?.rank]??0)-Math.round((distance-STEEL_REACH)*THROW.far)-(covered?THROW.cover:0)));
 return Math.max(20,Math.min(back?95:90,68+(RANK[guard?.rank]??0)+steel.handling+(back?BEHIND:0)-Math.round((skill-50)*(back?.2:.5))));
}
export function resolveSteel(guard,target,armor,seed,ordinal,throwing={}){
 const steel=steelOf(guard),hit=gameShotRoll(seed,ordinal,11)<steelOdds(guard,target,throwing);if(!hit)return {hit,damage:0,stopped:0};
 const raw=steel.low+Math.floor(gameShotRoll(seed,ordinal,12)/100*(steel.high-steel.low+1)),heavy=armor==='plates';
 const share=!armor?1:steel.blade?BLADES[steel.like??steel.id][heavy?'plates':'vest']:heavy?BLUNT_PLATES:BLUNT_VEST,damage=Math.max(1,Math.round(raw*share));
 return {hit,damage,stopped:raw-damage};
}
