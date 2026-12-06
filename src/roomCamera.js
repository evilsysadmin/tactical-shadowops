// Camera-only geometry: walls and doors partition rooms; furniture belongs
// to the footprint. Read no enemy or undiscovered-object information.
const roomTile=c=>['.','F','E','D'].includes(c);
export function roomRegion(cell,width,height,point){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
 const x=Math.floor(point.x),y=Math.floor(point.y);
 const valid=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&roomTile(cell(x,y));
 if(!valid(x,y))return null;
 const key=(x,y)=>y*width+x,seen=new Set([key(x,y)]),queue=[[x,y]];
 let left=x,right=x+1,top=y,bottom=y+1;
 for(let i=0;i<queue.length;i++){
  const [cx,cy]=queue[i];
  left=Math.min(left,cx);right=Math.max(right,cx+1);top=Math.min(top,cy);bottom=Math.max(bottom,cy+1);
  for(const [nx,ny] of [[cx-1,cy],[cx+1,cy],[cx,cy-1],[cx,cy+1]]){
   const k=key(nx,ny);
   if(!valid(nx,ny)||seen.has(k))continue;
   seen.add(k);queue.push([nx,ny]);
  }
 }
 return {left,right,top,bottom,contains:p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=0&&p.x<width&&p.y>=0&&p.y<height&&seen.has(key(Math.floor(p.x),Math.floor(p.y)))};
}
export function tacticalRoomBounds(cell,width,height,agent){
 if(!agent||!Number.isFinite(agent.x)||!Number.isFinite(agent.y))return null;
 const region=roomRegion(cell,width,height,agent);
 const w=region?region.right-region.left:0,h=region?region.bottom-region.top:0;
 // Doorway, narrow corridor or effectively map-wide open plan: local view.
 const local=!region||Math.min(w,h)<=2&&Math.max(w,h)>=5||w>=width*.8&&h>=height*.8;
 const b=local?{left:agent.x-width/5,right:agent.x+width/5,top:agent.y-height/5,bottom:agent.y+height/5}:region;
 const margin=1;
 return {left:Math.max(0,b.left-margin),right:Math.min(width,b.right+margin),top:Math.max(0,b.top-margin),bottom:Math.min(height,b.bottom+margin)};
}
