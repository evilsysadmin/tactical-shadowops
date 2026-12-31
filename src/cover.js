import {segmentInterval} from './geometry.js';
// Arcade cover: a clear center ray can graze a nearby obstacle at the target's edge.
// Only an obstacle on the attack-facing side can protect the target.
export const COVER=Object.freeze({edge:.35,proximity:.85,partialMultiplier:.5});
export function attackProtection(geometry,source,target){
 if(!geometry.sight(source,target))return {kind:'full',multiplier:0};
 const dx=source.x-target.x,dy=source.y-target.y,length=Math.hypot(dx,dy);
 if(!length)return {kind:'none',multiplier:1};
 for(const o of geometry.obstacles){
  if(o.vision===false)continue;
  const x=Math.max(o.x,Math.min(o.x+o.w,target.x)),y=Math.max(o.y,Math.min(o.y+o.h,target.y));
  const ox=x-target.x,oy=y-target.y;
  if(Math.hypot(ox,oy)>COVER.proximity||(ox*dx+oy*dy)/length<=.01)continue;
  const hit=segmentInterval(source,target,o,COVER.edge);
  if(hit&&hit[1]>0&&hit[0]<1&&(1-hit[1])*length<=COVER.proximity)
   return {kind:'partial',multiplier:COVER.partialMultiplier};
 }
 return {kind:'none',multiplier:1};
}
export function protectedDamage(base,protection){return Math.round(base*protection.multiplier);}

 // Snapshot only: guard positions and doors may change in the next enemy phase.
export function destinationProtection(geometry,target,guards,range){
 const counts={exposed:0,partial:0,full:0,outside:0};
 for(const g of guards){
  if(g.hp<=0||g.outside)continue;
  const reach=typeof range==='function'?range(g):range;
  if(Math.hypot(g.x-target.x,g.y-target.y)>reach){counts.outside++;continue;}
  const {kind}=attackProtection(geometry,g,target);
  counts[kind==='none'?'exposed':kind]++;
 }
 const status=counts.exposed?'exposed':counts.partial?'partial':counts.full?'full':'outside';
 return {...counts,status};
}
