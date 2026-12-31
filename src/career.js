import {lessonShare} from './lessons.js';
import {operativeCallsign} from './campaignIdentity.js';
import {normalizeCompanions,recordSharedOperation} from './companionHistory.js';
import {serviceIdentity} from './operativeIdentity.js';
import {canonicalDifficulty,difficultyModifiers,modifierLabel} from './difficultyModifiers.js';
import {TRAINABLE_ATTRIBUTES,skillsFromTotals,maxHealth,strengthFromCareer,speedFromCareer,meleeFromCareer,talkFromCareer,smuggleFromCareer,attributeTraining,attributeUpgradeQuote,addUntaught,cleanUntaught,cleanPractised,practisedOn} from './skills.js';
import {traitById,validTraitChoice} from './traits.js';
import {perksForRank,apMaxFor,perkById} from './perks.js';
// Persistent operative service records. Experience is earned only from
// committed mission outcomes (missionReport + per-operative record); it is a
// pure, deterministic function of the finished state. Each rank above Recluta
// unlocks one perk (perks.js); skills (skills.js) grow separately by use.
export const CAREER_KEY='tactical-shadowops:career:v1';
export const XP={deployment:5,success:20,clean:20,neutralization:8,carrier:8,intel:10,hack:5,ghost:15};
export const XP_ACTION_LIMITS=Object.freeze({neutralization:4,hack:3});
export const RANKS=Object.freeze([
 {xp:0,name:'Recluta'},
 {xp:100,name:'Agente'},
 {xp:250,name:'Especialista'},
 {xp:500,name:'Veterano'},
 {xp:900,name:'Élite'}
].map(Object.freeze));
const TOTALS=['withdrawals','withdrawalCasualties','missions','successes','clean','ghostExtractions','standingStreak','bestStandingStreak','xp','shots','damageDealt','damageTaken','neutralizations','healing','doors','hacks','takedowns','revives','carryExtractions','objectiveExtractions'];
export const JOURNAL_LIMIT=20;
export const emptyCareer=()=>({...Object.fromEntries(TOTALS.map(k=>[k,0])),journal:[],difficultyRecords:{}});
// Missing legacy difficulty stays unknown; only explicit, valid settings earn records.
function knownDifficulty(value){
 if(value==='standard')return value;
 if(typeof value!=='string'||!difficultyModifiers(value).length)return null;
 return canonicalDifficulty(value);
}
function cleanDifficultyRecords(records){
 const result={};
 if(!records||typeof records!=='object'||Array.isArray(records))return result;
 const count=value=>Number.isSafeInteger(value)&&value>=0?value:0;
 for(const [id,row] of Object.entries(records)){
  if(knownDifficulty(id)!==id)continue;
  const attempts=count(row?.attempts),successes=Math.min(attempts,count(row?.successes));
  if(attempts)result[id]={attempts,successes,bestScore:successes?count(row?.bestScore):0};
 }
 return result;
}
export function difficultyServiceSummary(entry){
 return Object.entries(cleanDifficultyRecords(entry?.difficultyRecords)).map(([difficulty,row])=>({difficulty,label:modifierLabel(difficulty)||'Normal',modifiers:difficultyModifiers(difficulty).length,...row})).sort((a,b)=>b.modifiers-a.modifiers||a.difficulty.localeCompare(b.difficulty));
}
function cleanJournal(entries){
 if(!Array.isArray(entries))return [];
 return entries.slice(0,JOURNAL_LIMIT).flatMap(e=>{
  if(!e||typeof e.operation!=='string'||!e.operation.trim()||!['turns','realtime'].includes(e.mode)||typeof e.success!=='boolean'||!Number.isSafeInteger(e.mission)||e.mission<1||!Number.isSafeInteger(e.xp)||e.xp<0||!RANKS.some(r=>r.name===e.rank)||typeof e.promoted!=='boolean')return [];
  const decorations=Array.isArray(e.decorations)?SERVICE_DECORATIONS.filter(d=>e.decorations.includes(d.id)).map(d=>d.id):[];
  const difficulty=knownDifficulty(e.difficulty);
  return [{operation:e.operation.trim().slice(0,120),mode:e.mode,mission:e.mission,success:e.success,clean:e.success&&e.clean===true,xp:e.xp,rank:e.rank,promoted:e.promoted,decorations,...(typeof e.standingExtraction==='boolean'?{standingExtraction:e.success&&e.standingExtraction}:{}),...(difficulty?{difficulty}:{}),...(!e.success&&e.aborted===true?{aborted:true,...(typeof e.casualty==='boolean'?{casualty:e.casualty}:{})}:{})}];
 });
}

// Reputation is recent, personal and evidence-based; legacy unknowns are never
// interpreted as failures. Rank and lifetime decorations are unaffected.
export function operativeReputation(entry){
 const recent=cleanJournal(entry?.journal).slice(0,5);
 if(recent.length<5||recent.some(e=>typeof e.standingExtraction!=='boolean'))return null;
 const successes=recent.filter(e=>e.standingExtraction).length;
 return {successes,attempts:5,label:successes>=4?'Fiabilidad alta':successes>=2?'Fiabilidad irregular':'Fiabilidad baja'};
}

export function rankFor(xp){
 const safe=Number.isSafeInteger(xp)&&xp>0?xp:0;
 let index=0;for(let i=0;i<RANKS.length;i++)if(safe>=RANKS[i].xp)index=i;
 const next=RANKS[index+1]||null;
 return {index,name:RANKS[index].name,xp:safe,next:next?.xp??null,nextName:next?.name??null};
}

// Itemized experience for one operative. Only rewards outcomes that actually
// happened: failed operations still credit deployment and real neutralizations.
export function missionExperience(state,index,report,rankIndex=0){
 const a=state.agents[index];if(!a||!report)return null;
 const items=[['deployment',XP.deployment]];
 if(report.success&&a.hp>0)items.push(['success',XP.success]);
 if(report.success&&report.clean)items.push(['clean',XP.clean]);
 if(report.ghost)items.push(['ghost',XP.ghost]);
 const kills=a.record?.neutralizations||0;if(kills>0)items.push(['neutralization',XP.neutralization*Math.min(kills,XP_ACTION_LIMITS.neutralization)]);
 const hacks=a.record?.hacks||0;if(hacks>0)items.push(['hack',XP.hack*Math.min(hacks,XP_ACTION_LIMITS.hack)]);
 if(report.success&&state.carrier===index)items.push(['carrier',XP.carrier]);
 if(report.intelSecured)items.push(['intel',XP.intel]);
 const share=lessonShare(rankIndex,state.guards),full=items.reduce((s,[,v])=>s+v,0),total=Math.floor(full*share);
 if(total<full)items.push(['routine',total-full]);
 return {items,total,share};
}

function sanitize(entry){
 const out=emptyCareer();
 if(entry&&typeof entry==='object'&&!Array.isArray(entry))for(const k of TOTALS){const v=entry[k];if(Number.isSafeInteger(v)&&v>=0)out[k]=v;}
 out.standingStreak=Math.min(out.standingStreak,out.successes);
 out.bestStandingStreak=Math.min(out.successes,Math.max(out.standingStreak,out.bestStandingStreak));
 out.journal=cleanJournal(entry?.journal);
 // Old records only prove the events still present in their bounded journal.
 const withdrawals=out.journal.filter(e=>e.aborted===true);
 out.withdrawals=Math.min(out.missions,Math.max(out.withdrawals,withdrawals.length));
 out.withdrawalCasualties=Math.min(out.withdrawals,Math.max(out.withdrawalCasualties,withdrawals.filter(e=>e.casualty===true).length));
 out.difficultyRecords=cleanDifficultyRecords(entry?.difficultyRecords);
 const companions=normalizeCompanions(entry?.companions);if(companions.length)out.companions=companions;
 const untaught=cleanUntaught({...out,untaught:entry?.untaught});if(Object.keys(untaught).length)out.untaught=untaught;
 for(const k of ['practised','practising']){const list=cleanPractised(entry?.[k]);if(list.length)out[k]=list;}
 if(traitById(entry?.trait))out.trait=entry.trait;
 const training=attributeTraining({...entry,xp:out.xp});if(training.spent)out.attributeTraining=training;
 return out;
}
// Decorations are derived from committed lifetime totals; no duplicate grants or buffs.
export const SERVICE_DECORATIONS=Object.freeze([
 {id:'silent-service',name:'Sombra silenciosa',stat:'takedowns',threshold:10,description:'10 derribos silenciosos registrados'},
 {id:'systems-service',name:'Llave maestra',stat:'hacks',threshold:10,description:'10 hackeos registrados'},
 {id:'medical-service',name:'Mérito sanitario',stat:'revives',threshold:5,description:'5 reanimaciones registradas'},
 {id:'rescue-service',name:'Nadie se queda atrás',stat:'carryExtractions',threshold:5,description:'5 extracciones con un compañero abatido a cuestas'},
 {id:'reliable-service',name:'Agente de confianza',stat:'bestStandingStreak',threshold:3,description:'3 extracciones consecutivas en pie'},
 {id:'objective-service',name:'Custodio del expediente',stat:'objectiveExtractions',threshold:5,description:'5 expedientes extraídos personalmente'},
 {id:'ghost-service',name:'Espectro de operaciones',stat:'ghostExtractions',threshold:5,description:'5 extracciones fantasma registradas'},
 {id:'clean-service',name:'Servicio discreto',stat:'clean',threshold:10,description:'10 operaciones completadas sin comprometer el sigilo'}
].map(Object.freeze));
export function serviceDecorations(entry){
 const totals=sanitize(entry);
 return SERVICE_DECORATIONS.filter(d=>totals[d.stat]>=d.threshold);
}
// Returns a new career object and per-operative gains; never mutates input.
export function applyMission(career,state,report,operation){
 if(!report)return {career,gains:[]};
 const identities=state.agents.map(serviceIdentity);
 if(identities.some(id=>!id)||new Set(identities).size!==identities.length)return {career,gains:[]};
 const next={...career},gains=[];
 state.agents.forEach((a,i)=>{
  const id=identities[i],before=operativeCareer(career,id),xp=missionExperience(state,i,report,rankFor(before.xp).index),r=a.record||{};
  const after={...before,missions:before.missions+1,successes:before.successes+(report.success?1:0),clean:before.clean+(report.success&&report.clean?1:0),ghostExtractions:before.ghostExtractions+(report.success&&report.ghost===true?1:0),xp:before.xp+xp.total};
  if(!report.success&&report.aborted===true){after.withdrawals++;if(a.hp<=0)after.withdrawalCasualties++;}
  const difficulty=knownDifficulty(state.difficulty);
  if(difficulty){const row={...(before.difficultyRecords[difficulty]||{attempts:0,successes:0,bestScore:0})};if(row.attempts<Number.MAX_SAFE_INTEGER){row.attempts++;if(report.success){row.successes++;if(Number.isSafeInteger(report.score)&&report.score>=0)row.bestScore=Math.max(row.bestScore,report.score);}after.difficultyRecords={...before.difficultyRecords,[difficulty]:row};}}
  after.standingStreak=report.success&&a.hp>0&&!a.downed?before.standingStreak+1:0;
  after.bestStandingStreak=Math.max(before.bestStandingStreak,after.standingStreak);
  for(const k of ['shots','damageDealt','damageTaken','neutralizations','healing','doors','hacks','takedowns','revives'])after[k]=before[k]+(Number.isSafeInteger(r[k])&&r[k]>0?r[k]:0);
  const untaught=addUntaught(before,after);if(Object.keys(untaught).length)after.untaught=untaught;
  // Last job's marks go; what they did on the way to this one still counts.
  const practised=cleanPractised([...practisedOn(a,report,xp.share),...(before.practising??[])]);delete after.practising;delete after.practised;if(practised.length)after.practised=practised;
  // Count the actual objective carrier on successful extraction, not the whole squad.
  if(report.success&&state.carrier===i)after.objectiveExtractions++;
  // Credit a carried extraction only at successful mission end, never for repeated pickup/drop.
  const carried=Number.isInteger(a.carrying)?state.agents[a.carrying]:null;
  if(report.success&&carried&&carried!==a&&carried.downed&&carried.carriedBy===i)after.carryExtractions++;
  const companions=recordSharedOperation(before.companions,state,report,i);
  if(companions.length)after.companions=companions;
  next[id]=after;
  const from=rankFor(before.xp),to=rankFor(after.xp),newSkills=skillsFromTotals(after,id);
  const unlocked=perksForRank(to.index).filter(id=>!perksForRank(from.index).includes(id)).map(id=>perkById(id).name);
  const previous=new Set(serviceDecorations(before).map(d=>d.id));
  const decorations=serviceDecorations(after).filter(d=>!previous.has(d.id));
  if(typeof operation==='string'&&operation.trim()){
   after.journal=cleanJournal([{operation,mode:state.mode,mission:after.missions,success:report.success,clean:report.clean,xp:xp.total,rank:to.name,promoted:to.index>from.index,decorations:decorations.map(d=>d.id),standingExtraction:report.success&&a.hp>0&&!a.downed,difficulty,...(!report.success&&report.aborted===true?{aborted:true,casualty:a.hp<=0}:{})},...before.journal]);
  }
  gains.push({name:operativeCallsign(a),xp:xp.total,share:xp.share,items:xp.items,total:after.xp,rank:to.name,promoted:to.index>from.index,skills:newSkills,practised:TRAINABLE_ATTRIBUTES.filter(s=>practised.includes(s.id)).map(s=>s.name),unlocked,decorations});
 });
 return {career:next,gains};
}

export function readCareer(storage){
 try{
  const data=JSON.parse(storage.getItem(CAREER_KEY));
  if(data?.version!==1||!data.operatives||typeof data.operatives!=='object'||Array.isArray(data.operatives))return {};
  return Object.fromEntries(Object.entries(data.operatives).map(([k,v])=>[k,sanitize(v)]));
 }catch{return {};}
}
export function writeCareer(storage,career){
 try{storage.setItem(CAREER_KEY,JSON.stringify({version:1,operatives:career}));return true;}catch{return false;}
}
// Only two people with nothing behind them can still say who they were.
export function startWithTraits(storage,choice){
 const career=readCareer(storage);
 if(!validTraitChoice(choice)||Object.keys(choice).some(id=>career[id]&&(operativeCareer(career,id).missions||career[id].trait)))return {accepted:false,career};
 const next={...career};for(const [id,trait] of Object.entries(choice))next[id]={...(career[id]??emptyCareer()),trait};
 return writeCareer(storage,next)?{accepted:true,career:next}:{accepted:false,career};
}
export function operativeCareer(career,operative){const id=serviceIdentity(operative);return sanitize(id&&career&&Object.hasOwn(career,id)?career[id]:null);}
// Apply lifetime skills to a freshly created mission (before any action).
export function applyCareer(sim,career){for(const a of sim.state.agents){const service=operativeCareer(career,a);a.skills=skillsFromTotals(service,a);a.strength=strengthFromCareer(service);a.speed=speedFromCareer(service,a);a.melee=meleeFromCareer(service,a);a.talk=talkFromCareer(service,a);a.smuggle=smuggleFromCareer(service,a);a.maxHp=maxHealth(a.skills);a.hp=a.maxHp;a.perks=perksForRank(rankFor(service.xp).index);a.apMax=apMaxFor(a);if(sim.state.mode==='turns')a.ap=a.apMax;}}

 // Read latest committed record and reject stale quotes. No mutation on failed save.
 export function spendCareerXp(storage,operative,attribute,expected){
  const id=serviceIdentity(operative),career=readCareer(storage);
  const reject=reason=>({accepted:false,reason,career});
  if(!id||!Object.hasOwn(career,id))return reject('unknown');
  const service=career[id],training=attributeTraining(service),quote=attributeUpgradeQuote(service,attribute,id);
  if(!quote.ok)return reject(quote.reason);
  if(!expected||expected.xp!==service.xp||expected.spent!==training.spent||expected.value!==quote.value)return reject('stale');
  const updated={...service,attributeTraining:{spent:training.spent+quote.cost,bonuses:{...training.bonuses,[attribute]:(training.bonuses[attribute]??0)+quote.gain}}};
  const next={...career,[id]:updated};
  return writeCareer(storage,next)?{accepted:true,career:next}:reject('storage');
 }
// Practice outside a job: at the bench, or talking to a patrol. `next` keeps it
// for when the job they are on its way to is done.
export function markPractised(storage,operatives,id,{next=false}={}){
 const career=readCareer(storage),key=next?'practising':'practised',changed={...career};let any=false;
 for(const o of operatives){const who=serviceIdentity(o),row=who&&Object.hasOwn(career,who)?career[who]:null;if(!row||row[key]?.includes(id))continue;changed[who]={...row,[key]:cleanPractised([...(row[key]??[]),id])};any=true;}
 return any&&writeCareer(storage,changed);
}
