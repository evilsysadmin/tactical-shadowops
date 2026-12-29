import {worthSearching} from './civilians.js';
import {squadObservesGuard} from './guardKnowledge.js';
// Shared cursor arbitration for game sprites. Select the nearest visible
// actor, rather than letting an overlapping friendly hitbox swallow a guard.
export function fieldActorTarget(sim,x,y){
 const candidates=[];
 for(const [index,g] of sim.state.guards.entries()){
  const distance=Math.hypot(g.x-x,g.y-y);
  if(g.hp>0&&distance<.4&&squadObservesGuard(sim,g))candidates.push({kind:'enemy',index,distance});
 }
 for(const [index,a] of sim.state.agents.entries()){
  const distance=Math.hypot(a.x-x,a.y-y);
  if(distance<.4)candidates.push({kind:'ally',index,distance});
 }
 for(const [index,c] of (sim.state.civilians??[]).entries()){
  const distance=Math.hypot(c.x-x,c.y-y);
  if(distance<.5&&!(c.mode==='subdued'&&!worthSearching(c))&&squadObservesGuard(sim,c))candidates.push({kind:'civilian',index,distance});
 }
 return candidates.sort((a,b)=>a.distance-b.distance)[0]??null;
}
