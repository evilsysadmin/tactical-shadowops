import {BLEED} from './noise.js';
// Operative skills (0-100). 50 is the neutral baseline: a fresh operative
// plays exactly like the pre-progression prototype. Effects are deterministic
// multipliers so previews and commits stay identical.
export const SKILL_BASE=50,SKILL_CAP=85;
export const SKILLS=Object.freeze([
 {id:'resistance',name:'Resistencia',effect:'Salud máxima'},
 {id:'marksmanship',name:'Puntería',effect:'Daño de tus disparos'},
 {id:'stealth',name:'Sigilo',effect:'Velocidad de detección y ruido de derribos'},
 {id:'medicine',name:'Medicina',effect:'Salud recuperada con botiquín y al reanimar'},
 {id:'intelligence',name:'Inteligencia',effect:'Puertas y terminales: más rápido y menos AP'}
].map(Object.freeze));
export const baseSkills=()=>Object.fromEntries(SKILLS.map(({id})=>[id,SKILL_BASE]));
const value=v=>Number.isFinite(v)?Math.max(0,Math.min(100,v)):SKILL_BASE;
// +12% damage at 80 Puntería.
export const damageFactor=skills=>1+(value(skills?.marksmanship)-SKILL_BASE)/250;
// Detection builds 12% slower at 80 Sigilo.
export const detectionFactor=skills=>1-(value(skills?.stealth)-SKILL_BASE)/250;
// Trained stealth reduces the noise of close-quarters takedowns; recruits retain baseline.
export const takedownNoiseFactor=skills=>1-Math.max(0,Math.min(SKILL_CAP,value(skills?.stealth))-SKILL_BASE)/100;
// 30 base healing; +1 for every 5 Medicina above baseline.
export const medkitHealing=skills=>30+Math.floor((value(skills?.medicine)-SKILL_BASE)/5);
export const reviveHealing=skills=>BLEED.reviveHp+medkitHealing(skills)-medkitHealing();

// 100 HP at baseline; +1 max HP per Resistencia point above it.
export const maxHealth=skills=>100+Math.floor(value(skills?.resistance)-SKILL_BASE);
// Technical interactions (doors now; terminals, alarms and sensors later) run 30% faster at 80 Inteligencia.
export const techFactor=skills=>1+(value(skills?.intelligence)-SKILL_BASE)/100;

// Learn by doing: skills derive from lifetime service totals, so stored data
// stays a plain record and growth is reproducible on any backend.
export const GROWTH={resistance:{per:20},marksmanship:{per:6},stealth:{per:2},medicine:{per:15},intelligence:{per:3}};
function points(totals){
 const t=totals||{};const n=k=>Number.isSafeInteger(t[k])&&t[k]>0?t[k]:0;
 return {resistance:n('damageTaken')+5*n('successes'),marksmanship:n('shots')+3*n('neutralizations'),stealth:4*n('clean')+n('successes')+2*n('takedowns'),medicine:n('healing'),intelligence:n('doors')+3*n('hacks')};
}
export function skillsFromTotals(totals){
 const p=points(totals),out={};
 for(const {id} of SKILLS)out[id]=Math.min(SKILL_CAP,SKILL_BASE+Math.floor(p[id]/GROWTH[id].per));
 return out;
}

// Progress within the next skill point uses the very same growth totals.
export function skillTrainingProgress(totals){
 const p=points(totals),levels=skillsFromTotals(totals);
 return Object.fromEntries(SKILLS.map(({id})=>{
  const required=GROWTH[id].per,maxed=levels[id]>=SKILL_CAP;
  return [id,{earned:maxed?required:p[id]%required,required,next:maxed?null:levels[id]+1,maxed}];
 }));
}

// A descriptive specialization follows the operative's actual training.
// No class locks or additional buffs: ties do not invent a preferred role.
const SPECIALIZATIONS=Object.freeze({resistance:'Vanguardia',marksmanship:'Tirador',stealth:'Infiltrador',medicine:'Sanitario',intelligence:'Técnico'});
export function operativeSpecialization(skills){
 const ranked=SKILLS.map(({id})=>({id,level:value(skills?.[id])})).sort((a,b)=>b.level-a.level);
 const [first,second]=ranked;
 if(first.level<65||first.level===second.level)return null;
 return {id:first.id,name:SPECIALIZATIONS[first.id],level:first.level};
}
