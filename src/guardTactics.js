import {attackProtection} from './cover.js';
// Deterministic local repositioning: trained enemies seek better cover earlier.
// A move must still improve the cover exchange without sacrificing a shot.
export const GUARD_TACTICS=Object.freeze({healthThreshold:50,speed:1.15,maxStep:1});
// Unknown/legacy profiles retain the original wounded-only behaviour.
export function guardCoverThreshold(guard){
 switch(guard?.profile?.id){
  case 'security':return 60;
  case 'specialist':return 75;
  case 'veteran':return 85;
  default:return GUARD_TACTICS.healthThreshold;
 }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function chooseGuardStep(geometry,guard,target,{range=5,occupied=()=>false,maxStep=GUARD_TACTICS.maxStep,knownThreats=[]}={}){
 if(guard.hp<=0||guard.hp>guardCoverThreshold(guard)||target.hp<=0||distance(guard,target)>range||!geometry.sight(guard,target))return null;
 const own=attackProtection(geometry,target,guard).multiplier,other=attackProtection(geometry,guard,target).multiplier;
 // Experienced profiles account for additional contacts they can currently see.
 // Never inspect hidden, fallen or out-of-range operatives.
 const trained=['specialist','veteran'].includes(guard.profile?.id);
 const threats=trained?knownThreats.filter(t=>t!==target&&t.hp>0&&t.hidden==null&&distance(guard,t)<=range&&geometry.sight(guard,t))
  .map(t=>({target:t,protection:attackProtection(geometry,t,guard).multiplier})): [];
 let best=null,bestScore=.25;
 for(const radius of [.7,1]){
  if(radius>maxStep+1e-8)continue;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,p={x:guard.x+radius*Math.cos(angle),y:guard.y+radius*Math.sin(angle)};
   if(occupied(p)||!geometry.clearTravel(guard,p)||distance(p,target)>range||!geometry.sight(p,target))continue;
   const nextOwn=attackProtection(geometry,target,p).multiplier,nextOther=attackProtection(geometry,p,target).multiplier;
   if(nextOwn>own||nextOther<other)continue;
   const secondaryGains=threats.map(t=>t.protection-attackProtection(geometry,t.target,p).multiplier);
   if(secondaryGains.some(gain=>gain<0))continue;
   // Bounded bonus: extra known contacts may justify a defensive step, but
   // cannot outvote the primary exchange or reward worsening another contact.
   const secondaryGain=Math.max(0,...secondaryGains);
   const score=2*(own-nextOwn)+(nextOther-other)+secondaryGain-radius*.1;
   if(score>bestScore){bestScore=score;best={...p,kind:nextOwn<own||secondaryGain>0?'cover':'reposition'};}
  }
 }
 return best;
}
