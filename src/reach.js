import {AP_COST,movementTilesPerAp} from './turns.js';
// Sample actual destinations, never infer an entire continuous reachable area.
// Yield on every candidate so the caller can budget work across frames.
export function* reachSamples({agent,width,height,preview,clear,occupied=()=>false,stance=agent.crouch,shot=AP_COST.shot}){
 const radius=agent.ap*movementTilesPerAp(stance);
 if(radius<=0)return;
 const candidates=[];
 for(let y=Math.max(0,Math.floor(agent.y-radius));y<Math.min(height,Math.ceil(agent.y+radius));y++){
  for(let x=Math.max(0,Math.floor(agent.x-radius));x<Math.min(width,Math.ceil(agent.x+radius));x++){
   const p={x:x+.5,y:y+.5},d=Math.hypot(p.x-agent.x,p.y-agent.y);
   if(d>1e-6&&d<=radius+1e-8)candidates.push({...p,d});
  }
 }
 candidates.sort((a,b)=>a.d-b.d||a.y-b.y||a.x-b.x);
 for(const {x,y} of candidates){
  if(!clear({x,y})||occupied(x,y)){yield null;continue;}
  const plan=preview(x,y);
  if(!plan?.ok||Math.hypot(plan.destination.x-x,plan.destination.y-y)>1e-6){yield null;continue;}
  const remaining=plan.available-plan.ap;
  yield {x,y,ap:plan.ap,remaining,reserve:remaining>=shot};
 }
}
