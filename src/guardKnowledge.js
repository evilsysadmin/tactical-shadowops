// Game presentation only. The squad shares current observations; a downloaded
// patrol plan is not a live location feed. Never mutate the simulation.
export const OBSERVATION_RANGE=5;
export function squadObservesGuard(sim,guard){
 if(!guard||guard.stashed)return false;
 return sim.state.agents.some(a=>a.hp>0&&!a.downed&&a.hidden==null&&Math.hypot(a.x-guard.x,a.y-guard.y)<=OBSERVATION_RANGE&&sim.sight(a,guard)&&!sim.smokeBlocks(a,guard));
}
export function observedGuards(sim){return sim.state.guards.filter(g=>squadObservesGuard(sim,g));}
// Test a projected destination against the same detection rule as a real agent.
// The carrier flag is keyed by agent identity, so preserve its disguise effect
// explicitly when projecting a copy without changing the simulation state.
export function guardSightAtDestination(sim,destination,knownGuards){
 const state=sim.state;
 if(!state.turn||state.phase!=='active'||state.turn.stage!=='player'||!Number.isFinite(destination?.x)||!Number.isFinite(destination?.y))return null;
 const index=state.selected,agent=state.agents[index];
 if(!agent||agent.hp<=0)return null;
 const projected={...agent,x:destination.x,y:destination.y,hidden:null,disguised:!!agent.disguised&&state.carrier!==index};
 return knownGuards.filter(guard=>sim.sees(guard,projected)).length;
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
