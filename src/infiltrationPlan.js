const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const point=p=>({x:p.x,y:p.y});
const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
const inMap=(sim,p)=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=0&&p.x<sim.w&&p.y>=0&&p.y<sim.h;

// Only the area immediately around the authored deployment position is available.
// A different entry never teleports the operative past a wall or a closed door.
export function entryPositions(sim,index){
 const origin=sim.state.agents[index];if(!origin)return [];
 const positions=[point(origin)];
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  const p={x:Math.floor(origin.x)+dx+.5,y:Math.floor(origin.y)+dy+.5};
  if(same(p,origin)||!inMap(sim,p)||distance(origin,p)>1.5||sim.doorAt(Math.floor(p.x),Math.floor(p.y))||!sim.clearTravel(origin,p))continue;
  positions.push(p);
 }
 return positions;
}
export function defaultInfiltrationPlan(sim){
 return sim.state.agents.map(a=>({entry:point(a),crouch:!!a.crouch,waypoint:null}));
}
export function routeForInfiltration(sim,entry,waypoint){
 if(!inMap(sim,waypoint)||!sim.clearTravel(waypoint,waypoint)||sim.doorAt(Math.floor(waypoint.x),Math.floor(waypoint.y)))return null;
 const route=sim.path(entry,waypoint);
 return route?.length?route:null;
}
export function validInfiltrationPlan(sim,plan){
 return Array.isArray(plan)&&plan.length===sim.state.agents.length&&plan.every((order,index)=>
  entryPositions(sim,index).some(p=>same(p,order?.entry))&&typeof order.crouch==='boolean'&&
  (order.waypoint===null||routeForInfiltration(sim,order.entry,order.waypoint))&&
  plan.slice(0,index).every(other=>distance(other.entry,order.entry)>=.6));
}
export function infiltrationEntryClear(sim,plan){
 if(!validInfiltrationPlan(sim,plan))return false;
 const occupants=[...sim.state.guards.filter(g=>g.hp>0&&!g.outside),...(sim.state.civilians??[])];
 return plan.every(order=>occupants.every(actor=>distance(actor,order.entry)>=.6));
}
export function applyInfiltrationPlan(sim,plan){
 if(!sim.canConfigureArmory()||!infiltrationEntryClear(sim,plan))return false;
 sim.state.agents.forEach((a,i)=>{
  const order=plan[i];Object.assign(a,order.entry);a.crouch=order.crouch;
  if(order.waypoint){a.plannedWaypoint=point(order.waypoint);a.angle=Math.atan2(order.waypoint.y-a.y,order.waypoint.x-a.x);}else delete a.plannedWaypoint;
 });
 return true;
}
export function pendingPlanWaypoint(sim,index=sim.state.selected){
 const a=sim.state.agents[index];return a?.hp>0&&!a.downed&&inMap(sim,a.plannedWaypoint)&&distance(a,a.plannedWaypoint)>.3?a.plannedWaypoint:null;
}
