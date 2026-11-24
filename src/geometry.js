// World coordinates use tile units, but obstacles can have fractional bounds.
// Navigation ignores door state for planning; shortcuts must keep explicit door waypoints.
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
  if(door&&(mode==='shortcut'||(mode==='vision'&&!door.open)))return true;
  return (buckets.get(k)||[]).some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h&&(mode==='vision'?o.vision!==false:o.movement!==false));
 }
 function sight(a,b){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*12);
  for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
  return true;
 }
 function clearTravel(a,b,radius=.28){
  const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*20));
  for(let i=0;i<=steps;i++){
   const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps;
   for(const dx of [-radius,0,radius])for(const dy of [-radius,0,radius])if(blocked(x+dx,y+dy,'shortcut'))return false;
  }
  return true;
 }
 function rayDistance(x,y,angle,range,step=.05){
  const dx=Math.cos(angle),dy=Math.sin(angle);let last=0;
  for(let d=step;d<=range;d+=step){if(blocked(x+dx*d,y+dy*d))break;last=d;}
  return last;
 }
 return {obstacles:Object.freeze(shapes),blocked,sight,clearTravel,rayDistance};
}
// Transitional compiler: preserves every existing wall/furniture footprint.
export function geometryFromMap(map,doors){
 const obstacles=[];
 for(let y=0;y<map.length;y++)for(let x=0;x<map[0].length;x++){
  const c=map[y][x];if(c==='#'||c==='F')obstacles.push({x,y,w:1,h:1,kind:c==='#'?'wall':'furniture'});
 }
 return makeGeometry(map[0].length,map.length,obstacles,doors);
}
