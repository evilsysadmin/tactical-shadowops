import {isScatter} from './loadout.js';
import {steelOf} from './rivalSteel.js';
import {enemyWeaponModel} from './enemyGameDamage.js';
import {attackProtection} from './cover.js';
import {givesUp} from './intimidate.js';
// What each kind of rival tends to do once the shooting starts, on top of the
// shared tactics. Game rules, readable enough to plan around.
export const CHARGE=Object.freeze({step:1.7,stop:1.3,hp:35});
// Bikers and fanatics close in; so does anybody holding a shotgun.
export const charges=guard=>guard?.hp>CHARGE.hp&&(['biker','zealot'].includes(guard.profile?.id)||isScatter(enemyWeaponModel(guard))||!!steelOf(guard));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Cut a walking route to what fits in this phase, short of the target itself.
export function chargeRoute(guard,target,route,{maxStep=CHARGE.step,occupied=()=>false}={}){
 if(!charges(guard)||distance(guard,target)<=CHARGE.stop+.3||!route?.length)return null;
 const out=[];let left=Math.min(maxStep,CHARGE.step),at=guard;
 for(const p of route){
  const leg=distance(at,p),room=distance(at,target)-CHARGE.stop;if(left<=.05||room<=.05)break;
  const go=Math.min(leg,left,room),q=go>=leg-1e-6?{x:p.x,y:p.y}:{x:at.x+(p.x-at.x)*go/leg,y:at.y+(p.y-at.y)*go/leg};
  if(occupied(q))break;out.push(q);left-=go;at=q;if(go<leg-1e-6)break;
 }
 return out.length&&distance(guard,out.at(-1))>.3?out:null;
}
// A site guard is paid to ring the bell, not to win a gunfight.
export function alarmRun(guard,guards,security,lockdown){
 if(guard?.profile?.id!=='private-guard'||!(guard.hp>0)||guard.alarmTried||lockdown||guards.some(g=>g!==guard&&g.hp>0&&g.alarmRun))return null;
 return security.alarms.filter(p=>!p.hacked).sort((a,b)=>distance(guard,a)-distance(guard,b))[0]??null;
}
// Close protection ignores the gunfire and goes to what it was hired to keep.
export const guardsObjective=(guard,carrier)=>guard?.profile?.id==='bodyguard'&&carrier===null;
// A rookie left on their own, hurt or scared, is done fighting: hands up when the
// squad is close, a run for the nearest colleague when it is not.
export const BREAK=Object.freeze({hp:40,surrender:3.5,help:1.8});
export const loseNerve=(guard,{shaken=false,alone=false}={})=>guard?.rank==='rookie'&&guard.hp>0&&givesUp(guard)&&!guard.defiant&&alone&&(shaken||guard.hp<=BREAK.hp);
// Experienced people do not shoot at a crate all day. They give up their shot to walk
// where the target's cover is no use: two rounds at most, then they fight and rest.
export const FLANK=Object.freeze({step:2.4,reach:4.5,walks:2,rest:3,pace:1.9,hp:45});
export function mayFlank(guard,round){
 if(!(guard?.hp>0)||(!['veteran','elite'].includes(guard.rank)&&guard.profile?.id!=='veteran')||charges(guard))return false;
 const last=guard.flank;if(!last)return true;
 return round-last.round===1&&last.walks<FLANK.walks&&!last.done||round-last.round>=FLANK.rest;
}
export function flankRoute(geometry,guard,target,path,{range=5,maxStep=FLANK.step,reach=FLANK.reach,occupied=()=>false}={}){
 if(attackProtection(geometry,guard,target).kind!=='partial')return null;
 const spots=[];
 for(let radius=1;radius<=reach+1e-8;radius+=.7)for(let i=0;i<16;i++){
  const p={x:guard.x+radius*Math.cos(i*Math.PI/8),y:guard.y+radius*Math.sin(i*Math.PI/8)};
  if(distance(p,target)>range||distance(p,target)<1.3||occupied(p)||!geometry.clearTravel(p,p)||!geometry.sight(p,target)||attackProtection(geometry,p,target).kind!=='none')continue;
  spots.push({p,cost:radius+attackProtection(geometry,target,p).multiplier*.8});
 }
 for(const {p} of spots.sort((a,b)=>a.cost-b.cost).slice(0,6)){
  const route=path(p);if(!route?.length)continue;
  let length=0,at=guard;for(const q of route){length+=distance(at,q);at=q;}
  if(length>reach+.5||distance(at,p)>=.3)continue;
  // Only this round's stretch, and never ending on top of somebody.
  const out=[];let left=Math.min(maxStep,FLANK.step);at=guard;
  for(const q of route){const leg=distance(at,q);if(left<=.05)break;const go=Math.min(leg,left);out.push(go>=leg-1e-6?{x:q.x,y:q.y}:{x:at.x+(q.x-at.x)*go/leg,y:at.y+(q.y-at.y)*go/leg});left-=go;at=out.at(-1);}
  if(occupied(at))continue;
  return {route:out,done:length<=Math.min(maxStep,FLANK.step)+1e-6};
 }
 return null;
}

// Rookies are all different, and each stays the same all fight long: some use
// cover like anybody sensible, some stand there, some run at the first scare.
const mix=values=>{let n=2166136261;for(const v of values)n=Math.imul(n^v,16777619);return (n^(n>>>13))>>>0;};
export function temper(guard){
 if(guard?.rank!=='rookie')return null;
 const a=guard.ability??{},n=mix([a.marksmanship|0,a.reflexes|0,a.mobility|0,a.nerve|0])%100;
 return n<38?'careful':n<70?'reckless':'jumpy';
}
const scared=(guard,shaken)=>shaken||guard.hp<(guard.maxHp??100);
export const bolts=(guard,{shaken=false}={})=>guard?.hp>0&&temper(guard)==='jumpy'&&!guard.fled&&givesUp(guard)&&!guard.defiant&&scared(guard,shaken);
// Seasoned people caught in the open run to the nearest thing that covers them
// and still lets them shoot, and only then open fire.
export const DIVE=Object.freeze({step:2.4,reach:3.6,pace:1.9,rest:2});
export function mayDive(guard,round){
 if(!(guard?.hp>0)||!(['veteran','elite'].includes(guard.rank)||temper(guard)==='careful')||guard.profile?.id==='zealot'||charges(guard))return false;
 return !guard.dive||round-guard.dive>=DIVE.rest||round===guard.dive+1&&guard.diving===true;
}
export function diveRoute(geometry,guard,target,path,{range=5,occupied=()=>false}={}){
 if(attackProtection(geometry,target,guard).kind!=='none')return null;
 const spots=[];
 for(let radius=.4;radius<=DIVE.reach+1e-8;radius+=.4)for(let i=0;i<16;i++){
  const p={x:guard.x+radius*Math.cos(i*Math.PI/8),y:guard.y+radius*Math.sin(i*Math.PI/8)};
  if(distance(p,target)>range||distance(p,target)<1.6||occupied(p)||!geometry.clearTravel(p,p)||!geometry.sight(p,target)||attackProtection(geometry,target,p).kind!=='partial')continue;
  spots.push({p,cost:radius+attackProtection(geometry,p,target).multiplier*-.4});
 }
 for(const {p} of spots.sort((a,b)=>a.cost-b.cost).slice(0,10)){
  let route=path(p);if(!route?.length)continue;
  // Walking routes end mid-tile; the last step presses against the cover.
  const last=route.at(-1);
  if(distance(last,p)>=.05){if(!geometry.clearTravel(last,p))continue;route=[...route,{x:p.x,y:p.y}];}
  let length=0,at=guard;for(const q of route){length+=distance(at,q);at=q;}
  if(length>DIVE.reach+1)continue;
  const out=[];let left=DIVE.step;at=guard;
  for(const q of route){const leg=distance(at,q);if(left<=.05)break;const go=Math.min(leg,left);out.push(go>=leg-1e-6?{x:q.x,y:q.y}:{x:at.x+(q.x-at.x)*go/leg,y:at.y+(q.y-at.y)*go/leg});left-=go;at=out.at(-1);}
  if(occupied(at))continue;
  return {route:out,done:length<=DIVE.step+1e-6};
 }
 return null;
}
// A rookie who has just been hit, or seen a colleague fall, may freeze: one
// lost turn, once per fight. Steadier nerves make it less likely.
export function freezes(guard,index,round,{shaken=false}={}){
 if(guard?.rank!=='rookie'||temper(guard)==='careful'||!(guard.hp>0)||guard.froze!=null||['zealot','warlord','lieutenant'].includes(guard.profile?.id)||!scared(guard,shaken))return false;
 const nerve=Number.isFinite(guard.ability?.nerve)?guard.ability.nerve:50,chance=Math.max(15,Math.min(75,95-nerve));
 return mix([index+1,round,nerve])%100<chance;
}
// People who have lived through a few of these do not die for the wage. They
// shout for the others as soon as it starts, and once hurt they get out of
// sight and wait for you to come round the corner.
const seasoned=guard=>guard?.hp>0&&['veteran','elite'].includes(guard.rank)&&!['zealot','warlord'].includes(guard.profile?.id);
export const SHOUT=Object.freeze({reach:11,most:2});
export const shouts=guard=>seasoned(guard)&&guard.shouted!==true;
export const BACK=Object.freeze({share:.5,reach:4.2,pace:1.9,holds:2,step:3.2});
export const pullsBack=guard=>seasoned(guard)&&guard.backed==null&&!guard.steel&&guard.hp<=(guard.maxHp??100)*BACK.share;
export function backRoute(geometry,guard,threats,path,{occupied=()=>false}={}){
 const spots=[];
 for(let radius=.8;radius<=BACK.reach+1e-8;radius+=.6)for(let i=0;i<16;i++){
  const p={x:guard.x+radius*Math.cos(i*Math.PI/8),y:guard.y+radius*Math.sin(i*Math.PI/8)};
  if(occupied(p)||!geometry.clearTravel(p,p)||threats.some(t=>geometry.sight(p,t)||distance(p,t)<2))continue;
  spots.push({p,cost:radius});
 }
 for(const {p} of spots.sort((a,b)=>a.cost-b.cost).slice(0,10)){
  const route=path(p);if(!route?.length)continue;
  let length=0,at=guard;for(const q of route){length+=distance(at,q);at=q;}
  if(length<=BACK.step+.6&&distance(at,p)<.35)return route;
 }
 return null;
}
