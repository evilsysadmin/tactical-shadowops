// Game presentation only. The squad shares current observations; a downloaded
// patrol plan is not a live location feed. Never mutate the simulation.
import {sensorSees} from './security.js';
export const OBSERVATION_RANGE=5;
export function squadObservesGuard(sim,guard){
 if(!guard||guard.stashed)return false;
 return sim.state.agents.some(a=>a.hp>0&&!a.downed&&a.hidden==null&&Math.hypot(a.x-guard.x,a.y-guard.y)<=OBSERVATION_RANGE&&sim.sight(a,guard)&&!sim.smokeBlocks(a,guard));
}
export function observedGuards(sim){return sim.state.guards.filter(g=>squadObservesGuard(sim,g));}
// Test a projected destination against the same detection rule as a real agent.
// The carrier flag is keyed by agent identity, so preserve its disguise effect
// explicitly when projecting a copy without changing the simulation state.
function projectedAgentAtDestination(sim,destination){
 const state=sim.state;
 if(!state.turn||state.phase!=='active'||state.turn.stage!=='player'||!Number.isFinite(destination?.x)||!Number.isFinite(destination?.y))return null;
 const index=state.selected,agent=state.agents[index];
 if(!agent||agent.hp<=0)return null;
 return {...agent,x:destination.x,y:destination.y,hidden:null,disguised:!!agent.disguised&&state.carrier!==index};
}
export function guardSightAtDestination(sim,destination,knownGuards){
 const projected=projectedAgentAtDestination(sim,destination);
 if(!projected)return null;
 return knownGuards.filter(guard=>sim.sees(guard,projected)).length;
}
export function cameraSightAtDestination(sim,destination){
 const projected=projectedAgentAtDestination(sim,destination);
 if(!projected)return null;
 // Cameras ignore a convincing uniform unless the operative is carrying,
 // dragging, hacking, or holding the dossier, as in sensorContacts().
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
 return {...plan,ok:false,reason:'blocked',route:[],obstacles:[]};
}
