// Game presentation only. The squad shares current observations; a downloaded
// patrol plan is not a live location feed. Never mutate the simulation.
export const OBSERVATION_RANGE=5;
export function squadObservesGuard(sim,guard){
 if(!guard||guard.stashed)return false;
 return sim.state.agents.some(a=>a.hp>0&&!a.downed&&a.hidden==null&&Math.hypot(a.x-guard.x,a.y-guard.y)<=OBSERVATION_RANGE&&sim.sight(a,guard)&&!sim.smokeBlocks(a,guard));
}
export function observedGuards(sim){return sim.state.guards.filter(g=>squadObservesGuard(sim,g));}
// A blocked route still cannot be committed, but its preview must not reveal
// the exact location or identity of an unobserved occupant.
export function publicMovePreview(plan,guards,observed){
 if(!plan)return plan;
 const visible=new Set(observed);
 const hiddenObstacle=plan.obstacles?.some(o=>['unit','guard'].includes(o.kind)&&guards.some(g=>!visible.has(g)&&Math.hypot(g.x-o.x,g.y-o.y)<.01));
 if(!hiddenObstacle)return plan;
 return {...plan,ok:false,reason:'blocked',route:[],obstacles:[]};
}
