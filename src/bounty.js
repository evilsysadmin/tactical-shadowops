import {FACES,FACE_FROM,HUNTED_AT,faceById} from './oldFaces.js';
import {normalizeHeat} from './heat.js';
import {BURN,papersWorn,usePapers} from './passports.js';
// Somebody has put a price on the crew and one person wants to collect. Once
// on the trail they follow it from town to town and come closer after every
// job that makes noise, until one night they walk in halfway through. They can
// be stopped there, paid off, or sent after a trail that leads nowhere.
export const NEAR_MOST=3,HUNT_CHANCE=45,COLD_AT=20;
export const TURNS_UP=Object.freeze([0,15,50,100]);
// Jobs of peace after each way of getting rid of them.
export const QUIET=Object.freeze({dead:8,paid:6,fooled:5,cold:2});
export const TRICK_PRICE=60,TRICK_ODDS=50,TRICK_PAPERS=80;
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max,TOWN=/^[\p{L} .'-]{2,40}$/u;
// Asked for late: who is who is decided next door (oldFaces.js).
const hunters=()=>FACES.filter(f=>f.side==='hunter');
const draw=(run,salt)=>{let n=(Math.imul(run+3,0x9e3779b1)^Math.imul(salt+11,0x85ebca6b))>>>0;n=Math.imul(n^(n>>>15),0x5bd1e995);n=Math.imul(n^(n>>>13),0x27d4eb2f);return (n^(n>>>16))>>>0;};
const hottest=heat=>Math.max(0,...Object.values(normalizeHeat(heat)));
export function normalizeHunt(raw,settled){
 if(!raw||typeof raw!=='object'||!(settled>0))return null;
 if(whole(raw.quiet,1,settled+Math.max(...Object.values(QUIET))))return {quiet:raw.quiet};
 if(!hunters().some(f=>f.id===raw.id)||!whole(raw.near,1,NEAR_MOST)||!whole(raw.since,1,settled)||typeof raw.city!=='string'||!TOWN.test(raw.city))return null;
 return {id:raw.id,near:raw.near,since:raw.since,city:raw.city,...(whole(raw.times,1,20)?{times:raw.times}:{}),...(raw.wise===true?{wise:true}:{}),...(whole(raw.told,1,NEAR_MOST)?{told:raw.told}:{})};
}
// After every job that leaves a trace of its own: errands and wars do not count.
export function huntAfter(hunt,{job,report,run,heat,faces={},reputation=0,city}){
 if(job?.odd||report?.combatZone===true||report?.siege===true||!city)return hunt??null;
 const top=hottest(heat);
 if(hunt?.id){
  const end=report?.face?.id===hunt.id?report.face.end:null;
  if(end==='dead')return {quiet:run+QUIET.dead};
  if(end==='down')return {...hunt,near:1,city,times:(hunt.times??0)+1,told:undefined};
  if(end==='up')return {...hunt,near:2,city,told:undefined};
  if(top<COLD_AT&&hunt.near===1)return {quiet:run+QUIET.cold};
  return {...hunt,city,near:Math.min(NEAR_MOST,hunt.near+(report?.success===true&&report.clean===true?0:1))};
 }
 if(hunt?.quiet>run||reputation<FACE_FROM||top<HUNTED_AT||draw(run,1)%100>=HUNT_CHANCE)return hunt?.quiet>run?hunt:null;
 const free=hunters().filter(f=>faces[f.id]?.end!=='dead');
 return free.length?{id:free[draw(run,2)%free.length].id,near:1,since:run,city}:null;
}
// Whether they walk in tonight.
export function hunterTonight(record,run){
 const hunt=record?.mercenary?.hunt;return hunt?.id&&draw(run,5)%100<TURNS_UP[hunt.near]?hunt.id:null;
}
export const huntPrice=record=>{const hunt=record?.mercenary?.hunt;return hunt?.id?Math.round((180+hottest(record.mercenary.heat)*4+(hunt.times??0)*120)/10)*10:0;};
const WORDS=Object.freeze({1:'Alguien enseña vuestra foto en ',2:'Ya sabe cómo os llamáis. Ayer preguntaba en ',3:'Os ha encontrado. Su coche es ese de ahí abajo. Viene de '});
export function huntFacts(record){
 const hunt=record?.mercenary?.hunt;if(!hunt?.id||record.issued!==record.settled)return null;
 const face=faceById(hunt.id),cover=papersWorn(record);
 return {id:hunt.id,name:face.name,near:hunt.near,city:hunt.city,words:WORDS[hunt.near]+hunt.city+'.',price:huntPrice(record),
  trick:hunt.wise?null:{price:TRICK_PRICE,odds:cover?TRICK_PAPERS:TRICK_ODDS,papers:!!cover},news:hunt.near>=2&&hunt.told!==hunt.near};
}
// One decision, one wallet: money, a false trail, or nothing at all.
export function huntChoice(record,choice){
 const facts=huntFacts(record);if(!facts)return {accepted:false,reason:'stale',record};
 const {hunt,...rest}=record.mercenary,done=(next,more={},out={})=>({accepted:true,record:{...record,...more,mercenary:{...rest,hunt:next}},...out});
 if(choice==='wait')return done({...hunt,told:hunt.near},{},{outcome:'wait'});
 if(choice==='pay')return record.balance<facts.price?{accepted:false,reason:'funds',record}:done({quiet:record.settled+QUIET.paid},{balance:record.balance-facts.price},{outcome:'paid',paid:facts.price});
 if(choice!=='trick'||!facts.trick)return {accepted:false,reason:'unknown',record};
 if(record.balance<TRICK_PRICE)return {accepted:false,reason:'funds',record};
 const fooled=draw(hunt.since*31+record.settled,9)%100<facts.trick.odds,more={balance:record.balance-TRICK_PRICE,...(facts.trick.papers?{papers:usePapers(record.papers,BURN.refused)}:{})};
 return fooled?done({quiet:record.settled+QUIET.fooled},more,{outcome:'fooled',paid:TRICK_PRICE}):done({...hunt,near:NEAR_MOST,told:NEAR_MOST,wise:true},more,{outcome:'caught',paid:TRICK_PRICE});
}
