import {isScatter} from './loadout.js';
import {enemyWeaponModel} from './enemyGameDamage.js';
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
