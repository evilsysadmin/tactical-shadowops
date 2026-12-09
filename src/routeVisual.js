// Visual hierarchy only; never modifies orders or agent state.
const active=Object.freeze({color:0x89e5d6,width:2,alpha:.9,marker:5});
const inactive=Object.freeze({color:0x7898a5,width:1,alpha:.4,marker:4});
const waiting=Object.freeze({color:0xf2cb76,width:2,alpha:.95});
export const routeVisual=selected=>selected?active:inactive;

// Direction marks follow the committed polyline. Skip corners and endpoints
// rather than extrapolating beyond the path or drawing a guessed shortcut.
export function routeChevrons(agent,scale){
 const marks=[],spacing=scale*1.1,inset=scale*.24,arm=scale*.10;
 let prev=agent;
 for(const p of agent.route){
  const x=prev.x*scale,y=prev.y*scale,dx=(p.x-prev.x)*scale,dy=(p.y-prev.y)*scale,d=Math.hypot(dx,dy);
  prev=p;
  if(!Number.isFinite(d)||d<inset*2||marks.length>=32)continue;
  const ux=dx/d,uy=dy/d,count=Math.min(32-marks.length,Math.max(1,Math.floor(d/spacing)));
  for(let i=1;i<=count;i++){
   const at=d*i/(count+1);if(at<inset||d-at<inset)continue;
   const tip=[x+ux*at,y+uy*at],back=[tip[0]-ux*arm,tip[1]-uy*arm];
   marks.push({tip,left:[back[0]-uy*arm,back[1]+ux*arm],right:[back[0]+uy*arm,back[1]-ux*arm]});
  }
 }
 return marks;
}
function drawPolyline(gfx,agent,scale){
 let p=agent;
 for(const t of agent.route){gfx.lineBetween(p.x*scale,p.y*scale,t.x*scale,t.y*scale);p=t;}
}
export function drawAgentRoute(gfx,agent,selected,scale){
 const style=routeVisual(selected);
 if(selected&&agent.route.length){
  gfx.lineStyle(5,0x101a20,.8);
  drawPolyline(gfx,agent,scale);
 }
 gfx.lineStyle(style.width,style.color,style.alpha);
 drawPolyline(gfx,agent,scale);
 if(selected&&agent.route.length){
  gfx.lineStyle(1.5,style.color,.9);
  for(const m of routeChevrons(agent,scale)){
   gfx.lineBetween(...m.left,...m.tip);
   gfx.lineBetween(...m.tip,...m.right);
  }
  gfx.lineStyle(style.width,style.color,style.alpha);
 }
 for(const point of agent.waypoints){
  gfx.strokeCircle(point.x*scale,point.y*scale,style.marker);
 }
 // Mark the actual final destination, not a guessed target or extended route.
 const end=agent.route.at(-1);
 if(end&&!agent.waypoints.some(w=>Math.hypot(w.x-end.x,w.y-end.y)<.01)&&
  !(agent.holdAt&&Math.hypot(agent.holdAt.x-end.x,agent.holdAt.y-end.y)<.01)){
  gfx.strokeCircle(end.x*scale,end.y*scale,style.marker);
  if(selected){gfx.lineStyle(1,style.color,.65);gfx.strokeCircle(end.x*scale,end.y*scale,style.marker+3);}
 }
 // Synchronization points stay legible even for an unselected operative.
 if(agent.holdAt){
  gfx.lineStyle(waiting.width,waiting.color,waiting.alpha);
  gfx.strokeRect(agent.holdAt.x*scale-7,agent.holdAt.y*scale-7,14,14);
 }
}
