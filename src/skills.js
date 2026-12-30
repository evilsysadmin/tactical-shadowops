import {BLEED} from './noise.js';
import {AP_COST} from './turns.js';
import {serviceIdentity} from './operativeIdentity.js';
import {traitChange} from './traits.js';
// Operative skills (0-100). 50 is the neutral baseline: a fresh operative
// plays exactly like the pre-progression prototype. Effects are deterministic
// multipliers so previews and commits stay identical.
export const SKILL_BASE=50,SKILL_CAP=85;
export const SKILLS=Object.freeze([
 {id:'resistance',name:'Resistencia',effect:'Salud máxima'},
 {id:'marksmanship',name:'Puntería',effect:'Probabilidad de impacto'},
 {id:'stealth',name:'Sigilo',effect:'Velocidad de detección y ruido de derribos'},
 {id:'medicine',name:'Medicina',effect:'Salud recuperada con botiquín y al reanimar'},
 {id:'intelligence',name:'Inteligencia',effect:'Puertas y terminales: más rápido y menos AP'}
].map(Object.freeze));
export const TRAINABLE_ATTRIBUTES=Object.freeze([...SKILLS,Object.freeze({id:'strength',name:'Fuerza',effect:'Capacidad de carga y daño a golpes'}),Object.freeze({id:'speed',name:'Velocidad',effect:'Orden de actuación en combate'}),Object.freeze({id:'melee',name:'Cuerpo a cuerpo',effect:'Derribos, golpes y arma blanca'}),Object.freeze({id:'talk',name:'Labia',effect:'Salir hablando de un control'}),Object.freeze({id:'smuggle',name:'Contrabando',effect:'Pasar hierro por la frontera sin que lo vean'}),Object.freeze({id:'gunsmith',name:'Armero',effect:'Reparar armas en vuestro banco'})]);
export const gunsmithFromCareer=entry=>Math.min(SKILL_CAP,SKILL_BASE+(attributeTraining(entry).bonuses.gunsmith??0)+traitChange(entry,'gunsmith'));
// Close quarters: some people had it before signing; the rest learn a point every three takedowns.
const MELEE_APTITUDES=Object.freeze({Echo:6,'merc-brick':10,'merc-sable':4});
export const meleeFromCareer=(entry,operative)=>Math.min(SKILL_CAP,SKILL_BASE+(MELEE_APTITUDES[serviceIdentity(operative)]??0)+Math.floor(practised(entry,'takedowns')/3)+(attributeTraining(entry).bonuses.melee??0)+traitChange(entry,'melee'));
const natural=(id,gifts)=>(entry,operative)=>Math.min(SKILL_CAP,SKILL_BASE+(gifts[serviceIdentity(operative)]??0)+(attributeTraining(entry).bonuses[id]??0)+traitChange(entry,id));
export const talkFromCareer=natural('talk',Object.freeze({Vega:6,'merc-marea':8,'merc-lumen':6}));
export const smuggleFromCareer=natural('smuggle',Object.freeze({Echo:6,'merc-bruma':8,'merc-lince':4}));
// Natural pace of some contracted people; everyone else starts level. The founding pair differ a little,
// so a quick rival can come between them from the first fights.
const SPEED_APTITUDES=Object.freeze({Vega:4,Echo:-2,'merc-lince':8,'merc-sable':4});
export const speedFromCareer=(entry,operative)=>Math.min(SKILL_CAP,SKILL_BASE+(SPEED_APTITUDES[serviceIdentity(operative)]??0)+(attributeTraining(entry).bonuses.speed??0)+traitChange(entry,'speed'));
export const strengthFromCareer=entry=>SKILL_BASE+(attributeTraining(entry).bonuses.strength??0)+traitChange(entry,'strength');
// Modest starting aptitudes are authored for individual contracted people,
// never persisted as earned experience or inferred from reusable seat names.
// Keep HP and load capacity neutral during the first balancing pass.
const APTITUDES=Object.freeze({
 'merc-marea':Object.freeze({medicine:12,intelligence:4}),
 'merc-lince':Object.freeze({stealth:12,marksmanship:4}),
 'merc-bruma':Object.freeze({intelligence:12,medicine:4}),
 'merc-sable':Object.freeze({intelligence:10,stealth:6}),
 'merc-brick':Object.freeze({marksmanship:12,stealth:4}),
 'merc-lumen':Object.freeze({medicine:10,stealth:6})
});
export function operativeAptitudes(operative){
 const id=serviceIdentity(operative);
 return id&&Object.hasOwn(APTITUDES,id)?APTITUDES[id]:{};
}
export const baseSkills=operative=>Object.fromEntries(SKILLS.map(({id})=>[id,SKILL_BASE+(operativeAptitudes(operative)[id]??0)]));
const value=v=>Number.isFinite(v)?Math.max(0,Math.min(100,v)):SKILL_BASE;
// Detection builds 12% slower at 80 Sigilo.
export const detectionFactor=skills=>1-(value(skills?.stealth)-SKILL_BASE)/250;
// Trained stealth reduces the noise of close-quarters takedowns; recruits retain baseline.
export const takedownNoiseFactor=skills=>1-(Math.min(SKILL_CAP,value(skills?.stealth))-SKILL_BASE)/100;
// 30 base healing; +1 for every 5 Medicina above baseline.
export const medkitHealing=skills=>30+Math.floor((value(skills?.medicine)-SKILL_BASE)/5);
// Medical training unlocks an abstract game action economy benefit.
export const reviveAp=skills=>Math.max(1,AP_COST.revive-(value(skills?.medicine)>=65?1:0));
export const reviveHealing=skills=>BLEED.reviveHp+medkitHealing(skills)-medkitHealing();

// 100 HP at baseline; +1 max HP per Resistencia point above it.
export const maxHealth=skills=>100+Math.floor(value(skills?.resistance)-SKILL_BASE);
// Technical interactions (doors now; terminals, alarms and sensors later) run 30% faster at 80 Inteligencia.
export const techFactor=skills=>1+(value(skills?.intelligence)-SKILL_BASE)/100;

// Learn by doing: skills derive from lifetime service totals, so stored data
// stays a plain record and growth is reproducible on any backend.
export const GROWTH={resistance:{per:20},marksmanship:{per:6},stealth:{per:2},medicine:{per:15},intelligence:{per:3}};
// Not everything done teaches: a man taken down by hand says nothing about
// aim, and a job too easy to give experience is no practice either. Those are
// counted apart (`untaught`), so the service record keeps what happened.
const PRACTICE=['damageTaken','successes','shots','neutralizations','clean','takedowns','healing','doors','hacks'];
const amount=(t,k)=>Number.isSafeInteger(t?.[k])&&t[k]>0?t[k]:0;
export function cleanUntaught(entry){
 return Object.fromEntries(PRACTICE.map(k=>[k,Math.min(amount(entry,k),amount(entry?.untaught,k))]).filter(([,n])=>n>0));
}
export function addUntaught(before,after,share){
 const old=cleanUntaught(before),idle=1-Math.max(0,Math.min(1,share)),done=k=>Math.max(0,amount(after,k)-amount(before,k)),out={};
 for(const k of PRACTICE){
  const hands=k==='neutralizations'?Math.min(done(k),done('takedowns')):0,n=(old[k]??0)+hands+Math.floor((done(k)-hands)*idle);
  if(n>0)out[k]=n;
 }
 return out;
}
const practised=(totals,k)=>Math.max(0,amount(totals,k)-amount(totals?.untaught,k));
function points(totals){
 const n=k=>practised(totals,k);
 return {resistance:n('damageTaken')+5*n('successes'),marksmanship:n('shots')+3*n('neutralizations'),stealth:4*n('clean')+n('successes')+2*n('takedowns'),medicine:n('healing'),intelligence:n('doors')+3*n('hacks')};
}
// Paid attribute bonuses extend practice without consuming historical XP.
export function attributeTraining(entry){
 const raw=entry?.attributeTraining,empty={spent:0,bonuses:{}};
 if(!raw||!Number.isSafeInteger(raw.spent)||raw.spent<0||raw.spent>(entry.xp??0)||!raw.bonuses||typeof raw.bonuses!=='object'||Array.isArray(raw.bonuses))return empty;
 const bonuses={};
 for(const [id,n] of Object.entries(raw.bonuses)){
  if(!TRAINABLE_ATTRIBUTES.some(s=>s.id===id)||!Number.isSafeInteger(n)||n<1||n>SKILL_CAP-SKILL_BASE)return empty;
  bonuses[id]=n;
 }
 const points=Object.values(bonuses).reduce((a,b)=>a+b,0);
 if(raw.spent<points*15||raw.spent>points*40)return empty;
 return {spent:raw.spent,bonuses};
}
export function attributeUpgradeQuote(entry,id,operative){
 if(!TRAINABLE_ATTRIBUTES.some(s=>s.id===id))return {ok:false,reason:'unknown',cost:0};
 const value=id==='strength'?strengthFromCareer(entry):id==='speed'?speedFromCareer(entry,operative):id==='melee'?meleeFromCareer(entry,operative):id==='gunsmith'?gunsmithFromCareer(entry):id==='talk'?talkFromCareer(entry,operative):id==='smuggle'?smuggleFromCareer(entry,operative):skillsFromTotals(entry,operative)[id],training=attributeTraining(entry);
 const cost=value<60?15:value<75?25:40;
 if(value>=SKILL_CAP)return {ok:false,reason:'cap',cost:0,value};
 const ok=Number.isSafeInteger(entry?.xp)&&entry.xp-training.spent>=cost;
 return {ok,reason:ok?null:'funds',cost,value};
}
export function skillsFromTotals(totals,operative){
 const p=points(totals),out={},bonuses=attributeTraining(totals).bonuses,baseline=baseSkills(operative);
 for(const {id} of SKILLS)out[id]=Math.min(SKILL_CAP,baseline[id]+Math.floor(p[id]/GROWTH[id].per)+(bonuses[id]??0)+traitChange(totals,id));
 return out;
}

// Progress within the next skill point uses the very same growth totals.
export function skillTrainingProgress(totals,operative){
 const p=points(totals),levels=skillsFromTotals(totals,operative);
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
