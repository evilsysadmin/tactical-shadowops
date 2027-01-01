import {FILMED,FILMED_MOST} from './balaclava.js';
import {coverFactor,heatUnder} from './passports.js';
import {printHeat} from './gloves.js';
import {policeResponse} from './police.js';
import {deadIn} from './casualties.js';
import {concealmentOf,hidden} from './concealment.js';
import {jobRoute} from './jobExpenses.js';
import {weaponDefinition} from './loadout.js';
import {HOME,jobSite} from './worldMap.js';
import {countryOf,linkedTowns,patternHeat,trailAfter} from './linkedCases.js';
// Noise stays in its city as heat. In Spain it builds slower, and enough of it
// at home brings the police to the door. Noise made abroad stays in that city as heat, and somebody waits for the
// crew on the road home. A gun fired there left its cases behind: whoever is
// caught with it answers for them.
export const HEAT_MOST=100,HEAT_COOLS=15,CLEAN_COOLS=28,HOME_COOLS=6,HOME_SHARE=.45,ODD_SHARE=.2,WANTED_AT=20,TRACED_MOST=64;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),n=v=>Number.isFinite(v)&&v>0?v:0;
const CITY=/^[\p{L} ]{2,24}$/u;
export function normalizeHeat(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 return Object.fromEntries(Object.entries(raw).filter(([city,v])=>CITY.test(city)&&Number.isSafeInteger(v)&&v>0&&v<=HEAT_MOST).slice(0,24));
}
export const heatIn=(state,job)=>{const city=jobSite(job)?.city;return city?normalizeHeat(state?.heat)[city]??0:0;};
// What is read off it: nought to ten, like everything people say out loud.
export const heatLevel=v=>Math.min(10,Math.ceil(n(v)/10));
export const heatWords=level=>level>=9?'Van a por vosotros':level>=7?'Os pisan los talones':level>=5?'Preguntan por vosotros':level>=3?'Se habla de vosotros':'';
// Nobody investigates a war. In Spain only part of the noise is taken seriously.
export function heatGain(job,report){
 const full=loudness(job,report),abroad=jobRoute(job)?.watch>0;return abroad?full:Math.round(full*(job?.odd?ODD_SHARE:HOME_SHARE));
}
// The wounded are a bad night; the dead are an investigation, however quiet.
export const PER_WOUNDED=3,PER_DEAD=15;
function loudness(job,report){
 if(!jobSite(job)||report?.combatZone===true||report?.siege===true)return 0;
 const dead=deadIn(report),killed=Math.min(60,(dead??0)*PER_DEAD);// Nobody dusts a bikers' bar for prints, unless somebody died there.
 const touched=dead>0||policeResponse(job?.scenario)!==null?printHeat(report?.prints):0,filmed=Math.min(FILMED_MOST,n(report?.filmed)*FILMED)+touched;if(report?.clean===true)return killed+filmed;
 // Shots traded with the police are not forgotten.
 if(report?.police==='arrived')return HEAT_MOST;
 const down=Math.max(0,n(report?.neutralized)-n(report?.takedowns)),people=dead===null?Math.min(24,down*6):Math.min(18,Math.max(0,down-dead)*PER_WOUNDED)+killed;
 return Math.min(dead?95:80,longHeat(job,report)+(report?.police==='called'?16:0)+(report?.compromised===true?8:0)+Math.min(24,Math.round(n(report?.shots)*2))+(report?.alarm===true?18:0)+people+Math.min(12,n(report?.bodiesFound)*4)+filmed);
}
// In a town with neighbours a pistol is a quarrel; anything longer is a manhunt.
// What counts is what was fired, never what stayed in the bag.
export const LONG_SHOT=3,LONG_BASE=8,LONG_MOST=30;
export const longShots=report=>(report?.casingEvidence??[]).reduce((sum,row)=>{const gun=weaponDefinition(row?.model);return gun&&gun.category!=='pistols'&&gun.category!=='none'?sum+n(row.fired):sum;},0);
export const longHeat=(job,report)=>{const shots=longShots(report);return shots&&policeResponse(job?.scenario)!==null?Math.min(LONG_MOST,LONG_BASE+shots*LONG_SHOT):0;};
// A night nobody noticed is the best way to be forgotten.
// With the trail of the last jobs, a town that sees the crew too often heats up.
export const trailFor=(trail,job,report,run)=>trailAfter(trail,{run,city:report?.combatZone===true||report?.siege===true?null:jobSite(job)?.city,noise:loudness(job,report),errand:!!job?.odd});
export function settleHeat(raw,job,report,{trail=[],run=0}={}){
 const city=jobSite(job)?.city,own=heatGain(job,report),pattern=city&&trail.length?patternHeat(trail,run,city,own):{here:0,elsewhere:{}},gain=own+pattern.here,abroad=jobRoute(job)?.watch>0,next={};
 for(const [place,v] of Object.entries(normalizeHeat(raw))){const left=v-(place===city&&gain?abroad?0:HOME_COOLS:report?.success===true&&report.clean===true?CLEAN_COOLS:HEAT_COOLS);if(left>0)next[place]=left;}
 if(gain)next[city]=Math.min(HEAT_MOST,(next[city]??0)+gain);
 for(const [town,v] of Object.entries(pattern.elsewhere))next[town]=Math.min(HEAT_MOST,(next[town]??0)+v);
 return next;
}
const serials=list=>Array.isArray(list)?[...new Set(list.filter(s=>Number.isSafeInteger(s)&&s>0))].slice(0,TRACED_MOST):[];
export const normalizeTraced=serials;
// Numbers the crooked policeman has already looked up.
export const normalizeChecked=serials;
export function normalizeHomeward(raw,issued,settled){
 if(!raw||issued!==settled||raw.run!==settled||typeof raw.city!=='string'||!CITY.test(raw.city)||!Number.isSafeInteger(raw.heat)||raw.heat<0||raw.heat>HEAT_MOST||!Number.isSafeInteger(raw.watch)||raw.watch<0||raw.watch>3)return null;
 const guns=serials(raw.serials);return guns.length?{run:raw.run,city:raw.city,heat:raw.heat,watch:raw.watch,serials:guns}:null;
}
// What is known once a job abroad is over: who fired what, and what travels back.
export function homewardAfter(job,state,run,{carried=[],fired=[]}={}){
 const heat=heatIn(state,job),watch=jobRoute(job)?.watch??0,traced=serials([...fired,...serials(state?.traced)]);
 const city=jobRoute(job)?.city;const home=city&&city!==HOME.city?normalizeHomeward({run,city,heat,watch,serials:carried},run,run):null;
 return {...(traced.length?{traced}:{}),...(home?{homeward:home}:{})};
}
// The odds of being searched on the way home. Empty hands have nothing to fear.
export function crossingRisk(home,models,craft=50,cover=null){
 return home&&home.watch>0&&home.heat>=WANTED_AT&&models.length?clamp(Math.round((home.watch*5+heatUnder(cover,home.heat)*.55+models.reduce((sum,id)=>sum+(100-concealmentOf(id))/10,0)*1.2)*hidden(craft)*coverFactor(cover)),5,90):0;
}
function draw(home){let h=2166136261;for(const ch of 'home|'+home.city+'|'+home.run)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return ((h^(h>>>13))>>>0)%100;}
export const LAWYER=90,CLEAN_FINE=20,TRACED_HEAT=20,TRACED_REPUTATION=4;
// The same luck whatever is thrown away, so letting go of iron never hurts.
export function crossing(home,guns,craft=50,cover=null){
 const risk=crossingRisk(home,guns.map(g=>g.model),craft,cover),caught=risk>0&&draw(home)<risk,hot=caught?guns.filter(g=>g.hot??g.traced).length:0;
 return {risk,caught,hot,fine:caught?CLEAN_FINE*home.watch+hot*LAWYER:0};
}
// Knocking at home. The night decides, once, so opening the page again changes nothing.
export const RAID_AT=71,RAID_TAKES=3;
export const raidChance=heat=>heat>=RAID_AT?Math.min(80,20+Math.round((heat-RAID_AT)*2)):0;
export function raidDue(record){
 const state=record?.mercenary,run=record?.settled;if(!state||record.away||state.active||state.homeward||!(run>0)||record.issued!==run||state.raided===run)return false;
 const heat=normalizeHeat(state.heat)[HOME.city]??0;return draw({city:'redada',run})<raidChance(heat);
}
// What can be seen from the window before it happens.
export function raidWatch(record){
 if(!record||record.away)return null;const heat=normalizeHeat(record.mercenary?.heat)[HOME.city]??0,chance=raidChance(heat);
 return chance?{stage:'parked',chance,words:'Un coche sin distintivos lleva horas enfrente. Redada tras el próximo trabajo: '+chance+' %.'}:heat>=RAID_AT-20?{stage:'passing',chance:0,words:'Un coche patrulla ha pasado dos veces por la calle.'}:null;
}
export const raidPrice=heat=>Math.round((80+heat*1.6)/10)*10;
export const RAID_PAID=45,RAID_FLED=40;
// What stays on the rack is what they carry off: never what is being worn.
export const raidLeaves=(record,worn)=>(record?.weaponInstances?.items??[]).filter(i=>!worn.has(i.serial)).sort((a,b)=>b.condition-a.condition||a.serial-b.serial).slice(0,RAID_TAKES);
// What the crooked policeman charges, and what his copy of the file says.
// Once they are coming for the crew he does not pick up the phone.
export const HUSH_AT=81,copAnswers=record=>(normalizeHeat(record?.mercenary?.heat)[HOME.city]??0)<HUSH_AT;
export const CHECK_PRICE=35,TIP_PRICE=60,ROAD_PRICE=40;
// Every number he types in leaves his own name in a log. Three a night, no more.
export const LOOKUPS=3;
export const normalizeLookups=(raw,settled)=>raw&&settled>0&&raw.run===settled&&Number.isSafeInteger(raw.count)&&raw.count>0?{run:settled,count:Math.min(LOOKUPS,raw.count)}:null;
export const lookupsLeft=record=>LOOKUPS-(normalizeLookups(record?.mercenary?.lookups,record?.settled)?.count??0);
// The civil guard sees what happened in the rest of the country.
export function roadFile(record){
 const heat=normalizeHeat(record?.mercenary?.heat),towns=Object.entries(heat).filter(([c])=>c!==HOME.city&&countryOf(c)===countryOf(HOME.city)).sort((a,b)=>b[1]-a[1]).map(([city,v])=>({city,level:heatLevel(v)}));
 const trail=record?.mercenary?.trail??[],joined=towns.find(t=>linkedTowns(trail,t.city).length);
 return towns.length?{towns,...(joined?{linked:[joined.city,...linkedTowns(trail,joined.city)]}:{})}:null;
}
export function policeFile(record){
 const heat=normalizeHeat(record?.mercenary?.heat)[HOME.city]??0,traced=new Set(record?.mercenary?.traced??[]);
 const linked=linkedTowns(record?.mercenary?.trail,HOME.city);
 return {heat,level:heatLevel(heat),...(linked.length?{linked}:{}),raid:raidChance(heat),quiet:Math.ceil(heat/CLEAN_COOLS),cases:(record?.weaponInstances?.items??[]).filter(g=>traced.has(g.serial)).map(g=>({serial:g.serial,model:g.model,...(g.nickname?{nickname:g.nickname}:{})}))};
}
