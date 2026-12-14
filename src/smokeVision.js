// Give the drawn sight fan the same opaque smoke boundary as the simulation.
// The first circle intersection along each ray is enough; wall casts still use
// the map geometry and never pass through a nearer wall.
export function smokeClippedGeometry(geometry,smokes){
 if(!smokes.length)return geometry;
 return {rayDistance(x,y,angle,range){
  let visible=geometry.rayDistance(x,y,angle,range);
  const ux=Math.cos(angle),uy=Math.sin(angle);
  for(const cloud of smokes){
   const dx=cloud.x-x,dy=cloud.y-y,along=dx*ux+dy*uy;
   const perpendicular=dx*dx+dy*dy-along*along,radius=cloud.r*cloud.r;
   if(perpendicular>=radius)continue;
   const half=Math.sqrt(Math.max(0,radius-perpendicular));
   const near=along-half,far=along+half;
   if(far<=0||near>=visible)continue;
   visible=Math.max(0,near);
  }
  return visible;
 }};
}
