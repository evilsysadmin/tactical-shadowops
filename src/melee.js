import {NOISE} from './noise.js';
import {gameShotRoll} from './aimedShot.js';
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
export function meleeOdds(agent,guard,from=agent){
 if(!Object.hasOwn(RANK,guard?.rank??''))return {chance:100,factors:[]};
 const back=behind(guard,from),skill=Math.round((skillOf(agent)-50)*.8),build=-Math.round(((guard.profile?.attributes?.resistance??50)-50)*.4);
 const factors=[[back?'Por la espalda':'De costado',back?MELEE.behind:0],[RANK_NAME[guard.rank],RANK[guard.rank]],['Cuerpo a cuerpo',skill],[build<0?'Corpulento':'Flojo',build]].filter(([,n],i)=>i===0||n);
 return {chance:Math.max(MELEE.min,Math.min(MELEE.max,MELEE.base+factors.reduce((sum,[,n])=>sum+n,0))),factors};
}
export const oddsText=odds=>odds.factors.map(([label,n])=>label+(n?' '+(n>0?'+':'−')+Math.abs(n):'')).join(' · ');
// clean: down in silence. scuffle: down, but heard. fail: hit back and seen.
export function resolveMelee(chance,seed,ordinal){
 const roll=gameShotRoll(seed,ordinal,7);
 const result=roll<chance?'clean':roll<Math.min(99,chance+MELEE.margin)?'scuffle':'fail',[lo,hi]=MELEE.blow;
 return {result,blow:result==='fail'?lo+Math.floor(gameShotRoll(seed,ordinal,8)/100*(hi-lo+1)):0};
}
