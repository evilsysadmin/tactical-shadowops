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
