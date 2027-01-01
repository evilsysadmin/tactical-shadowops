import {sensorSees} from './security.js';
import {FOG_EYES} from './openSky.js';
// Game presentation only. The squad shares current observations; a downloaded
// patrol plan is not a live location feed. Never mutate the simulation.
export const OBSERVATION_RANGE=5;
export function squadObservesGuard(sim,guard){
 if(!guard||guard.stashed)return false;
 return sim.state.agents.some(a=>a.hp>0&&!a.downed&&a.hidden==null&&Math.hypot(a.x-guard.x,a.y-guard.y)<=OBSERVATION_RANGE*(sim.inFog?.(a,guard)?FOG_EYES:1)&&sim.sight(a,guard)&&!sim.smokeBlocks(a,guard));
}
export function observedGuards(sim){return sim.state.guards.filter(g=>squadObservesGuard(sim,g));}
// Test only guards already observed by the squad; this is a snapshot of
// current sight, not a forecast of the enemy turn.
function projectedAgentAtDestination(sim,destination){
 const state=sim.state;
 if(!state.turn||state.phase!=='active'||state.turn.stage!=='player'||!Number.isFinite(destination?.x)||!Number.isFinite(destination?.y))return null;
 const index=state.selected,agent=state.agents[index];
 if(!agent||agent.hp<=0||agent.downed)return null;
 return {...agent,x:destination.x,y:destination.y,hidden:null,disguised:!!agent.disguised&&state.carrier!==index};
}
export function guardSightAtDestination(sim,destination,knownGuards){
 const projected=projectedAgentAtDestination(sim,destination);
 return projected?knownGuards.filter(guard=>sim.sees(guard,projected)).length:null;
}
export function cameraSightAtDestination(sim,destination){
 const projected=projectedAgentAtDestination(sim,destination);
 if(!projected)return null;
 // Match the live disguise and camera detection rules; no prediction of sweep.
 if(projected.disguised&&projected.dragging==null&&projected.carrying==null&&!projected.hack)return 0;
 const clearSight=(from,to)=>sim.sight(from,to)&&!sim.smokeBlocks(from,to);
 return sim.state.security.sensors.filter(camera=>sim.cameraPowered(camera)&&sensorSees(camera,projected,sim.state.time,clearSight)).length;
}
// A blocked route still cannot be committed, but its preview must not reveal
// the exact location or identity of an unobserved occupant.
export function publicMovePreview(plan,guards,observed){
 if(!plan)return plan;
 const visible=new Set(observed);
 const hiddenObstacle=plan.obstacles?.some(o=>['unit','guard'].includes(o.kind)&&guards.some(g=>!visible.has(g)&&Math.hypot(g.x-o.x,g.y-o.y)<.01));
 if(!hiddenObstacle)return plan;
 return {...plan,ok:false,reason:'blocked',route:[],...(plan.requestedRoute?{requestedRoute:[]}:{}),obstacles:[]};
}

// Sample the actually affordable route against current observations. Guards or
// cameras outside the squad's observation range never contribute to this hint.
export function routeSightRisk(sim,route,knownGuards){
 const agent=sim.state.agents[sim.state.selected];
 if(!agent||!Array.isArray(route)||!route.length)return null;
 const guards=knownGuards.filter(g=>g.hp>0&&!g.outside);
 const cameras=sim.state.security.sensors.filter(c=>sim.cameraPowered(c)&&squadObservesGuard(sim,c));
 const seenGuards=new Set(),seenCameras=new Set(),segments=[];
 const clearSight=(from,to)=>sim.sight(from,to)&&!sim.smokeBlocks(from,to);
 let previous=agent;
 for(const end of route){
  const length=Math.hypot(end.x-previous.x,end.y-previous.y),steps=Math.max(1,Math.ceil(length/.35));
  let from=previous;
  for(let i=1;i<=steps;i++){
   const at={x:previous.x+(end.x-previous.x)*i/steps,y:previous.y+(end.y-previous.y)*i/steps};
   const projected=projectedAgentAtDestination(sim,at);if(!projected)return null;
   const visible=guards.filter(g=>sim.sees(g,projected));
   const underCamera=projected.disguised&&projected.dragging==null&&projected.carrying==null&&!projected.hack?[]:cameras.filter(c=>sensorSees(c,projected,sim.state.time,clearSight));
   visible.forEach(g=>seenGuards.add(g));underCamera.forEach(c=>seenCameras.add(c));
   if(visible.length||underCamera.length)segments.push({from:{x:from.x,y:from.y},to:at});
   from=at;
  }
  previous=end;
 }
 return {guards:seenGuards.size,cameras:seenCameras.size,segments};
}
