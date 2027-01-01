// Something happens tonight that nobody planned: rain on the roof, a change of
// shift, a guard who has not slept. Dealt by the job and the deployment number,
// so loading the night again deals the same one. Nobody is told beforehand.
import {planWalker} from './missionPlan.js';
export const NIGHT_FROM=3,NIGHT_CHANCE=70,SECOND_CHANCE=30;
export const STORM_HUSH=.6,DOZE_SIGHT=1.3,SMOKE_ROUNDS=4;
const ZONES=Object.freeze({office:'las oficinas',datacenter:'la sala de servidores',archive:'el archivo',cleanroom:'el laboratorio',concrete:'el almacén',service:'la zona de servicio'});
function draw(text,salt){let n=2166136261;for(const ch of salt+'|'+text)n=Math.imul(n^ch.charCodeAt(0),16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return (n^(n>>>13))>>>0;}
const name=g=>g.profile?.name??'Un vigilante';
// Nobody with something better to do tonight is called away from his post.
export const idle=(state,g,i)=>g.hp>0&&!g.dog&&!g.outside&&!g.engaged&&!g.alerted&&!g.surrendered&&g.mode==='patrol'&&!g.face?.hunter&&!g.dozing&&!g.posts&&Array.isArray(g.points)&&planWalker(state.plan)!==i;
const idlers=state=>state.guards.filter((g,i)=>idle(state,g,i));
const start=(g,points)=>{g.points=points;g.index=0;g.route=[];};
// Each one answers whether it could happen; one that could not is forgotten.
const EVENTS=Object.freeze({
 storm:{rounds:6,begin:()=>'Rompe a llover con ganas. Durante un rato, el ruido llega mucho menos lejos.',end:()=>'Deja de llover. Vuelve a oírse todo.'},
 relief:{begin(state,seed){
  const free=idlers(state);if(free.length<2)return null;const a=free[seed%free.length],rest=free.filter(g=>g!==a),b=rest[(seed>>>4)%rest.length],mine=a.points;
  start(a,b.points);start(b,mine);return 'Cambio de turno: dos de ellos se cruzan y se cambian la ronda.';
 }},
 smoke:{rounds:SMOKE_ROUNDS,begin(state,seed,{exit,reach},event){
  const free=idlers(state).filter(g=>reach(g,exit));if(!free.length)return null;const g=free[seed%free.length];
  event.guard=state.guards.indexOf(g);g.posts=g.points;start(g,[[Math.floor(exit.x),Math.floor(exit.y)]]);return name(g)+' deja su puesto y sale a fumar. Está justo en vuestra salida.';
 },end(state,event){
  const g=state.guards[event.guard];if(!g?.posts)return '';start(g,g.posts);delete g.posts;return g.hp>0?name(g)+' apaga el cigarro y vuelve a su ronda.':'';
 }},
 doze:{begin(state,seed){
  const free=idlers(state);if(!free.length)return null;const g=free[seed%free.length];g.dozing=true;g.route=[];return 'Se oye un ronquido. Uno de ellos se ha quedado dormido.';
 }},
 inspection:{begin(state,seed){
  const free=idlers(state);if(free.length<3)return null;const boss=free.reduce((a,b)=>(b.profile?.level??0)>(a.profile?.level??0)?b:a);
  start(boss,free.map(g=>[...g.points[0]]));return name(boss)+' pasa revista: esta noche visita todos los puestos.';
 }},
 blackout:{begin(state,seed,{zones}){
  const known=[...new Set(zones)].filter(z=>Object.hasOwn(ZONES,z));if(state.powerEvent||!known.length)return null;const zone=known[seed%known.length],round=state.turn.round;
  state.powerEvent={startRound:round,endRound:round+3,label:ZONES[zone],zones:[zone]};return 'Se va la luz en '+ZONES[zone]+'. Sacan las linternas.';
 }}
});
export const NIGHT_IDS=Object.freeze(Object.keys(EVENTS));
// What tonight brings, if anything. A siege or a raid is event enough.
export function nightTonight(job,run){
 if(!job?.id||!Number.isSafeInteger(run)||run<NIGHT_FROM)return [];
 const seed=salt=>draw(job.id+'|'+run,salt);if(seed('any')%100>=NIGHT_CHANCE)return [];
 const first=seed('which')%NIGHT_IDS.length,out=[{id:NIGHT_IDS[first],round:3+seed('when')%4}];
 if(seed('more')%100<SECOND_CHANCE)out.push({id:NIGHT_IDS[(first+1+seed('other')%(NIGHT_IDS.length-1))%NIGHT_IDS.length],round:9+seed('later')%4});
 return out;
}
export function plantNight(state,tonight){
 if(state?.mode!=='turns'||!tonight?.length||state.raid||state.siege||state.eliminateAll)return false;
 state.night=tonight.map(({id,round})=>({id,round}));return true;
}
// Once per round: what begins and what is over, in the order it was dealt.
export function advanceNight(state,context){
 const said=[],round=state.turn?.round;
 for(const event of Array.isArray(state.night)?state.night:[]){
  const kind=Object.hasOwn(EVENTS,event?.id??'')?EVENTS[event.id]:null;if(!kind||event.over)continue;
  if(event.began==null){
   if(round<event.round)continue;
   const line=kind.begin(state,draw(event.id,round),context,event);if(!line){event.over=true;continue;}
   event.began=round;said.push(line);if(!kind.rounds)event.over=true;
  }else if(round>=event.began+kind.rounds){event.over=true;const line=kind.end(state,event);if(line)said.push(line);}
 }
 return said;
}
const on=(state,id)=>Array.isArray(state?.night)&&state.night.some(e=>e?.id===id&&e.began!=null&&!e.over);
export const nightHush=state=>on(state,'storm')?STORM_HUSH:1;
// Whatever wakes a guard wakes him for the rest of the night.
export function dozes(g){
 if(!g?.dozing)return false;if(g.hp>0&&g.mode==='patrol'&&!g.engaged&&!g.alerted&&!g.surrendered)return true;
 delete g.dozing;return false;
}
