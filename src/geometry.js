import {furnitureBounds} from './furniture.js';
// World coordinates use tile units, but obstacles can have fractional bounds.
// Navigation ignores door state for planning; shortcuts must keep explicit door waypoints.
// Slab intersection in normalized segment time. Expand the rectangle by the
// agent clearance for a conservative swept square rather than point sampling.
export function segmentInterval(a,b,o,radius=0){
 let enter=0,exit=1;
 for(const [p,d,lo,hi] of [[a.x,b.x-a.x,o.x-radius,o.x+o.w+radius],[a.y,b.y-a.y,o.y-radius,o.y+o.h+radius]]){
  if(d===0){if(p<lo||p>hi)return null;continue;}
  let t0=(lo-p)/d,t1=(hi-p)/d;if(t0>t1)[t0,t1]=[t1,t0];
  enter=Math.max(enter,t0);exit=Math.min(exit,t1);if(enter>exit)return null;
 }
 return [enter,exit];
}
export function makeGeometry(width,height,obstacles,doors=new Map()){
 const buckets=new Map(),key=(x,y)=>x+','+y;
 const shapes=obstacles.map(o=>{
  if(![o.x,o.y,o.w,o.h].every(Number.isFinite)||o.w<=0||o.h<=0||o.x<0||o.y<0||o.x+o.w>width||o.y+o.h>height)throw new RangeError('Invalid obstacle bounds');
  return Object.freeze({...o});
 });
 for(const o of shapes)for(let y=Math.floor(o.y);y<Math.ceil(o.y+o.h);y++)for(let x=Math.floor(o.x);x<Math.ceil(o.x+o.w);x++){
  const k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);
 }
 function blocked(x,y,mode='vision'){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=width||y>=height)return true;
  const k=key(Math.floor(x),Math.floor(y)),door=doors.get(k);
  if(door&&(mode==='shortcut'||((mode==='vision'||mode==='walk')&&!door.open)))return true;
  return (buckets.get(k)||[]).some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h&&(mode==='vision'?o.vision!==false:o.movement!==false));
 }
 // Query only buckets touched by the segment bounding box, with padding.
 function candidates(a,b,radius,mode){
  const found=new Set(),result=[];
  const minX=Math.max(0,Math.floor(Math.min(a.x,b.x)-radius)-1),maxX=Math.min(Math.ceil(width)-1,Math.floor(Math.max(a.x,b.x)+radius));
  const minY=Math.max(0,Math.floor(Math.min(a.y,b.y)-radius)-1),maxY=Math.min(Math.ceil(height)-1,Math.floor(Math.max(a.y,b.y)+radius));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const k=key(x,y);
   for(const o of buckets.get(k)||[]){
    if(found.has(o))continue;found.add(o);
    if(mode==='vision'?o.vision!==false:o.movement!==false)result.push(o);
   }
   const door=doors.get(k);
   if(door&&(mode==='shortcut'||((mode==='vision'||mode==='walk')&&!door.open)))result.push({x,y,w:1,h:1});
  }
  return result;
 }
 const finite=p=>Number.isFinite(p.x)&&Number.isFinite(p.y);
 const inside=(p,r=0)=>finite(p)&&p.x-r>=0&&p.y-r>=0&&p.x+r<width&&p.y+r<height;
 function sight(a,b){
  if(!inside(a)||!inside(b))return false;
  if(a.x===b.x&&a.y===b.y)return !blocked(a.x,a.y);
  for(const o of candidates(a,b,0,'vision')){
   const hit=segmentInterval(a,b,o);
   // An intersection solely at an endpoint is not a crossing. This also
   // permits interacting with a door from the outside of its threshold.
   if(hit&&hit[1]>0&&hit[0]<1)return false;
  }
  return true;
 }
 // How sound travels from a to b: 'clear', past low 'furniture' only, or through a
 // 'wall' (walls, partitions and closed doors). Furniture muffles less than walls.
 function soundPath(a,b){
  if(!inside(a)||!inside(b))return 'wall';
  let path='clear';
  for(const o of candidates(a,b,0,'vision')){
   const hit=segmentInterval(a,b,o);
   if(!(hit&&hit[1]>0&&hit[0]<1))continue;
   if(o.kind!=='furniture')return 'wall';
   path='furniture';
  }
  return path;
 }
 function clearTravel(a,b,radius=.28){
  if(!Number.isFinite(radius)||radius<0||!inside(a,radius)||!inside(b,radius))return false;
  return !candidates(a,b,radius,'shortcut').some(o=>segmentInterval(a,b,o,radius)!==null);
 }
 // Physical walking differs from shortcuts: an open door is traversable.
 function clearWalk(a,b,radius=.28){
  if(!Number.isFinite(radius)||radius<0||!inside(a,radius)||!inside(b,radius))return false;
  return !candidates(a,b,radius,'walk').some(o=>segmentInterval(a,b,o,radius)!==null);
 }
 function rayDistance(x,y,angle,range){
  const a={x,y};
  if(!inside(a)||!Number.isFinite(angle)||!Number.isFinite(range)||range<=0||blocked(x,y))return 0;
  const dx=Math.cos(angle),dy=Math.sin(angle),b={x:x+dx*range,y:y+dy*range};
  let hit=range;
  if(dx>0)hit=Math.min(hit,(width-x)/dx);else if(dx<0)hit=Math.min(hit,-x/dx);
  if(dy>0)hit=Math.min(hit,(height-y)/dy);else if(dy<0)hit=Math.min(hit,-y/dy);
  for(const o of candidates(a,b,0,'vision')){
   const interval=segmentInterval(a,b,o);
   if(interval&&interval[1]>0)hit=Math.min(hit,interval[0]*range);
  }
  return Math.max(0,hit);
 }
 return {obstacles:Object.freeze(shapes),blocked,sight,soundPath,clearTravel,clearWalk,rayDistance};
}
// Transitional compiler: preserves every existing wall/furniture footprint.
export function geometryFromMap(map,doors,{thinWalls=[],furniture=[]}={}){
 const partitions=new Map(thinWalls.map(p=>[p.x+','+p.y,p.axis||'vertical']));
 const fitted=new Map(furniture.map(p=>[p.x+','+p.y,p]));
 const obstacles=[];
 for(let y=0;y<map.length;y++)for(let x=0;x<map[0].length;x++){
  const c=map[y][x],axis=partitions.get(x+','+y);
  if(c==='#'&&axis)obstacles.push(axis==='horizontal'?{x,y:y+.375,w:1,h:.25,kind:'partition'}:{x:x+.375,y,w:.25,h:1,kind:'partition'});
  else if(c==='F'&&fitted.has(x+','+y))obstacles.push(furnitureBounds(fitted.get(x+','+y)));
  else if(c==='#'||c==='F')obstacles.push({x,y,w:1,h:1,kind:c==='#'?'wall':'furniture'});
 }
 return makeGeometry(map[0].length,map.length,obstacles,doors);
}
