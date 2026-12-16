import {carriedLoot} from './carriedLoot.js';

// Credit the final recorded carrier, not the original finder. Objective loot
// has no individual carrier contract; never invent one or reveal hidden models.
export function salvageCarrierSummary(state){
 const result=[],seen=new Set();
 for(const agent of state?.agents??[]){
  const identity=agent?.serviceId??agent?.name;
  if(typeof identity!=='string'||!identity||seen.has(identity))continue;
  seen.add(identity);
  const quantity=carriedLoot(state,agent).reduce((sum,item)=>sum+item.quantity,0);
  if(Number.isSafeInteger(quantity)&&quantity>0)result.push({name:agent.name||identity,quantity});
 }
 return result;
}
