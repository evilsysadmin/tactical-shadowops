import {isScatter} from './loadout.js';
import {enemyWeaponModel} from './enemyGameDamage.js';
import {attackProtection} from './cover.js';
import {givesUp} from './intimidate.js';
// What each kind of rival tends to do once the shooting starts, on top of the
// shared tactics. Game rules, readable enough to plan around.
export const CHARGE=Object.freeze({step:1.7,stop:1.3,hp:35});
// Bikers and fanatics close in; so does anybody holding a shotgun.
export const charges=guard=>guard?.hp>CHARGE.hp&&(['biker','zealot'].includes(guard.profile?.id)||isScatter(enemyWeaponModel(guard)));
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
