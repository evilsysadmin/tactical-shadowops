import {SHELL_AP} from './loadout.js';
import {AP_COST} from './turns.js';
import {shotProfile} from './shotModel.js';
// Fictional tabletop-style game probabilities. No real-world ballistics,
// anatomy or weapon accuracy data; all values are abstract balance knobs.
export const AIM_ZONES=Object.freeze([
 {id:'torso',label:'Torso',chance:0,critical:8,damage:1},
 {id:'head',label:'Cabeza',chance:-24,critical:28,damage:1.6},
 {id:'arms',label:'Brazos',chance:-14,critical:18,damage:1},
 {id:'legs',label:'Piernas',chance:-10,critical:16,damage:1}
].map(Object.freeze));
// A plain shot is not aimed, but one that lands on the head is a critical, and
// so is one lucky round in twenty-five anywhere else.
export const CRITICAL=Object.freeze({aimed:1.5,basic:1.6,luck:4});
export const basicCritical=(zone,roll,luck=0)=>zone==='head'||roll<CRITICAL.luck+luck;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const aimedActionAp=skill=>Math.max(AP_COST.shot,AP_COST.aimedShot-(Number.isFinite(skill)&&skill>=65?1:0));
export function aimedShotQuote(id,{skill=50,handling=50,crouched=false,distance,range,cover,damage,scatter=false,modifier=0,critical=0}={}){
 const zone=AIM_ZONES.find(z=>z.id===id);
 if(!zone||!Number.isFinite(distance)||distance<0||!Number.isFinite(range)||range<=0||!Number.isFinite(damage)||damage<0)return null;
 const trained=Number.isFinite(skill)?clamp(skill,0,100):50;
 const chance=shotProfile({distance,optimal:range,handling,skill:trained,cover,crouched,aimed:true,modifier:zone.chance+modifier,scatter}).hitChance;
 return {zone:id,label:zone.label,ap:aimedActionAp(trained)+(scatter?SHELL_AP:0),hitChance:cover==='full'?0:chance,criticalChance:clamp(Math.round(zone.critical+(trained-50)*.2+critical),0,50),normalDamage:Math.round(damage*zone.damage),criticalDamage:Math.round(damage*zone.damage*CRITICAL.aimed)};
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
