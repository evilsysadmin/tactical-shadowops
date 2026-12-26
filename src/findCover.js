import {attackProtection} from './cover.js';

// Only caller-supplied observed threats may influence the recommendation.
// This compares all of them and never trades away protection from one for another.
export function chooseCover(geometry,agent,threats,candidates){
 if(!agent||!threats.length)return null;
 const grade=(t,p)=>({none:0,partial:1,full:2})[attackProtection(geometry,t,p).kind];
 const current=threats.map(t=>grade(t,agent));
 let best=null;
 for(const c of candidates){
  if(!c)continue;
  const scores=threats.map(t=>grade(t,c));
  if(scores.some((value,i)=>value<current[i]))continue;
  const improvement=scores.reduce((sum,value,i)=>sum+value-current[i],0);
  if(!improvement)continue;
  const candidate={...c,improvement,cover:scores.every(v=>v===2)?'full':'partial'};
  if(!best||improvement>best.improvement||improvement===best.improvement&&(c.cost<best.cost||c.cost===best.cost&&c.distance<best.distance))best=candidate;
 }
 return best;
}
