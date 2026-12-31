import {withoutRegion} from './localGuns.js';

// Reuse authored walkable patrol lanes. Start at distinct points farther from
// the entrance, so extra gang members don't materialize on top of the squad.
export function gangFlankerPatrols(patrols,tier,geometry){
 if(!['street','bikers'].includes(withoutRegion(tier))||!patrols.length)return [];
 const occupied=new Set(patrols.map(p=>p[0].join(','))),extra=[];
 const count=patrols.length>=4?2:1;
 for(let k=0;k<patrols.length&&extra.length<count;k++){
  const loop=patrols[k];
  for(let i=1;i<loop.length;i++){
   const [x,y]=loop[i],point={x:x+.5,y:y+.5},key=loop[i].join(',');
   if(occupied.has(key)||Math.hypot(point.x-2.5,point.y-1.5)<2.5||Math.hypot(point.x-3.5,point.y-2.5)<2.5||!geometry.clearTravel(point,point))continue;
   occupied.add(key);extra.push([...loop.slice(i),...loop.slice(0,i)].map(p=>[...p]));break;
  }
 }
 return extra;
}
