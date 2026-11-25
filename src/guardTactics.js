import {attackProtection} from './cover.js';
// Small deterministic arcade decision: only wounded enemies reposition,
// and only to nearby walkable points with a strictly better cover exchange.
export const GUARD_TACTICS=Object.freeze({healthThreshold:50,speed:1.15,maxStep:1});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function chooseGuardStep(geometry,guard,target,{range=5,occupied=()=>false,maxStep=GUARD_TACTICS.maxStep}={}){
 if(guard.hp<=0||guard.hp>GUARD_TACTICS.healthThreshold||target.hp<=0||distance(guard,target)>range||!geometry.sight(guard,target))return null;
 const own=attackProtection(geometry,target,guard).multiplier,other=attackProtection(geometry,guard,target).multiplier;
 let best=null,bestScore=.25;
 for(const radius of [.7,1]){
  if(radius>maxStep+1e-8)continue;
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,p={x:guard.x+radius*Math.cos(angle),y:guard.y+radius*Math.sin(angle)};
   if(occupied(p)||!geometry.clearTravel(guard,p)||distance(p,target)>range||!geometry.sight(p,target))continue;
   const nextOwn=attackProtection(geometry,target,p).multiplier,nextOther=attackProtection(geometry,p,target).multiplier;
   if(nextOwn>own||nextOther<other)continue;
   const score=2*(own-nextOwn)+(nextOther-other)-radius*.1;
   if(score>bestScore){bestScore=score;best={...p,kind:nextOwn<own?'cover':'reposition'};}
  }
 }
 return best;
}
