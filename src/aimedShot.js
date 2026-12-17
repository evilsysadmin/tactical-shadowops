import {AP_COST} from './turns.js';
// Fictional tabletop-style game probabilities. No real-world ballistics,
// anatomy or weapon accuracy data; all values are abstract balance knobs.
export const AIM_ZONES=Object.freeze([
 {id:'torso',label:'Torso',chance:0,critical:8},
 {id:'head',label:'Cabeza',chance:-24,critical:28},
 {id:'arms',label:'Brazos',chance:-14,critical:18},
 {id:'legs',label:'Piernas',chance:-10,critical:16}
].map(Object.freeze));
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const aimedActionAp=skill=>Math.max(AP_COST.shot,AP_COST.aimedShot-(Number.isFinite(skill)&&skill>=65?1:0));
export function aimedShotQuote(id,{skill=50,distance,range,cover,damage}={}){
 const zone=AIM_ZONES.find(z=>z.id===id);
 if(!zone||!Number.isFinite(distance)||distance<0||!Number.isFinite(range)||range<=0||!Number.isFinite(damage)||damage<0)return null;
 const trained=Number.isFinite(skill)?clamp(skill,0,100):50;
 const chance=clamp(Math.round(84+(trained-50)*.5-25*distance/range+zone.chance-(cover==='partial'?12:0)),5,95);
 return {zone:id,label:zone.label,ap:aimedActionAp(trained),hitChance:cover==='full'||distance>range?0:chance,criticalChance:clamp(Math.round(zone.critical+(trained-50)*.2),0,50),normalDamage:damage,criticalDamage:Math.round(damage*1.5)};
}
// A saved seed and shot ordinal make the roll reproducible after restore.
export function gameShotRoll(seed,ordinal,stream=0){
 let n=(seed^Math.imul(ordinal+1,0x9e3779b1)^Math.imul(stream+1,0x85ebca6b))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296*100;
}
export function basicHitZone(roll){
 return roll<72?'torso':roll<80?'head':roll<90?'arms':'legs';
}
export function resolveAimedShot(plan,hitRoll,criticalRoll){
 const hit=hitRoll<plan.hitChance,critical=hit&&criticalRoll<plan.criticalChance;
 return {hit,critical,zone:hit?plan.zone:null,label:plan.label,damage:hit?(critical?plan.criticalDamage:plan.normalDamage):0};
}
