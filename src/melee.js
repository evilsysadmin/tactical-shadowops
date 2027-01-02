import {NOISE} from './noise.js';
import {gameShotRoll} from './aimedShot.js';
import {bladeOf} from './blades.js';
// Taking somebody down by hand: a contest, not a certainty. Game balance only.
// Rivals without a rolled rank are fixtures or old saves: those never resist.
export const MELEE=Object.freeze({base:50,behind:20,margin:15,min:10,max:95,blow:[8,16],scuffle:NOISE.lure});
const RANK=Object.freeze({rookie:12,veteran:-4,elite:-18});
const RANK_NAME=Object.freeze({rookie:'Novato',veteran:'Veterano',elite:'Élite'});
const skillOf=a=>Number.isFinite(a?.melee)?Math.max(0,Math.min(100,a.melee)):50;
// The back is the half circle the rival is not facing, minus the shoulders.
export function behind(guard,from){
 const turn=Math.atan2(from.y-guard.y,from.x-guard.x)-guard.angle;
 return Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))>=Math.PI*.62;
}
// Nobody surprises much somebody who sent the invitation.
export const WAITING=25;
export function meleeOdds(agent,guard,from=agent){
 if(guard?.dog)return {chance:Math.max(MELEE.min,Math.min(MELEE.max,MELEE.base-15+Math.round((skillOf(agent)-50)*.8))),factors:[['Reflejos del perro',-15]]};
 if(!Object.hasOwn(RANK,guard?.rank??''))return {chance:100,factors:[]};
 const back=behind(guard,from),skill=Math.round((skillOf(agent)-50)*.8),build=-Math.round(((guard.profile?.attributes?.resistance??50)-50)*.4);
 const blade=bladeOf(agent),factors=[[back?'Por la espalda':'De costado',back?MELEE.behind:0],[RANK_NAME[guard.rank],RANK[guard.rank]],['Cuerpo a cuerpo',skill],[blade?.name??'',blade?.takedown??0],[build<0?'Corpulento':'Flojo',build],['Os esperaba',guard.face?.duel?-WAITING:0]].filter(([,n],i)=>i===0||n);
 return {chance:Math.max(MELEE.min,Math.min(MELEE.max,MELEE.base+factors.reduce((sum,[,n])=>sum+n,0))),factors};
}
export const oddsText=odds=>odds.factors.map(([label,n])=>label+(n?' '+(n>0?'+':'−')+Math.abs(n):'')).join(' · ');
// clean: down in silence. scuffle: down, but heard. fail: hit back and seen.
export function resolveMelee(chance,seed,ordinal){
 const roll=gameShotRoll(seed,ordinal,7);
 const result=roll<chance?'clean':roll<Math.min(99,chance+MELEE.margin)?'scuffle':'fail',[lo,hi]=MELEE.blow;
 return {result,blow:result==='fail'?lo+Math.floor(gameShotRoll(seed,ordinal,8)/100*(hi-lo+1)):0};
}
// Once the rival knows, there is no takedown: it is a fist fight. Skill lands
// the blow, strength makes it hurt, and what they wear softens it: each blade
// has its own way with a vest or with plates. Cheaper than a gun in noise, not in time.
export const BRAWL=Object.freeze({ap:2,base:55,min:10,max:95,damage:14,spread:4,padded:.6});
const strengthOf=a=>Number.isFinite(a?.strength)?Math.max(0,Math.min(100,a.strength)):50;
export function brawlOdds(agent,guard,armor=null){
 const padded=!!armor;
 const skill=Math.round((skillOf(agent)-50)*.8),dodge=-Math.round(((guard?.ability?.reflexes??50)-50)*.6);
 const blade=bladeOf(agent),mean=BRAWL.damage+(strengthOf(agent)-50)*.3+(skillOf(agent)-50)*.2+(blade?blade.damage+Math.max(0,skillOf(agent)-50)*blade.skill:0),factor=padded?blade?.[armor?.id]??BRAWL.padded:1,at=n=>Math.max(1,Math.round(n*factor));
 return {chance:Math.max(BRAWL.min,Math.min(BRAWL.max,BRAWL.base+skill+dodge+(blade?.handling??0))),low:at(mean-BRAWL.spread),high:at(mean+BRAWL.spread),padded,...(blade?{blade:blade.name.toLowerCase()}:{})};
}
export function resolveBrawl(odds,seed,ordinal){
 if(gameShotRoll(seed,ordinal,9)>=odds.chance)return {hit:false,damage:0};
 return {hit:true,damage:odds.low+Math.floor(gameShotRoll(seed,ordinal,10)/100*(odds.high-odds.low+1))};
}
export const brawlText=odds=>odds.low+'–'+odds.high+' de daño'+(odds.blade?' · con '+odds.blade:'')+(odds.padded?' · su blindaje amortigua':'');
