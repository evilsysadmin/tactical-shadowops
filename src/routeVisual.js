// Visual hierarchy only; never modifies orders or agent state.
const active=Object.freeze({color:0x89e5d6,width:2,alpha:.9,marker:5});
const inactive=Object.freeze({color:0x7898a5,width:1,alpha:.4,marker:4});
const waiting=Object.freeze({color:0xf2cb76,width:2,alpha:.95});
export const routeVisual=selected=>selected?active:inactive;

export function drawAgentRoute(gfx,agent,selected,scale){
 const style=routeVisual(selected);
 gfx.lineStyle(style.width,style.color,style.alpha);
 let p=agent;
 for(const t of agent.route){
  gfx.lineBetween(p.x*scale,p.y*scale,t.x*scale,t.y*scale);
  p=t;
 }
 for(const point of agent.waypoints){
  gfx.strokeCircle(point.x*scale,point.y*scale,style.marker);
 }
 // Mark the actual final destination, not a guessed target or extended route.
 const end=agent.route.at(-1);
 if(end&&!agent.waypoints.some(w=>Math.hypot(w.x-end.x,w.y-end.y)<.01)&&
  !(agent.holdAt&&Math.hypot(agent.holdAt.x-end.x,agent.holdAt.y-end.y)<.01)){
  gfx.strokeCircle(end.x*scale,end.y*scale,style.marker);
 }
 // Synchronization points stay legible even for an unselected operative.
 if(agent.holdAt){
  gfx.lineStyle(waiting.width,waiting.color,waiting.alpha);
  gfx.strokeRect(agent.holdAt.x*scale-7,agent.holdAt.y*scale-7,14,14);
 }
}
