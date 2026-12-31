import {activeWeapon,weaponJammed} from './loadout.js';
import {steelOf,steelReach} from './rivalSteel.js';
import {temper} from './rivalHabits.js';
// Nobody runs at a pistol with a knife in his hand. Whoever comes without a gun
// goes round: out of sight as far as the walls allow, each by his own side, and
// waits behind the last corner. Against people who carry no gun either, there
// is nothing to hide from and the way is the short one.
export const STALK=Object.freeze({pace:2.1,seen:3,back:1.2,side:2.5,watch:10,room:6,holds:1,rounds:9});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export const armed=agent=>agent?.hp>0&&activeWeapon(agent.loadout).category!=='none'&&agent.loadout.magazine>0&&!weaponJammed(agent.loadout);
// The green and reckless do come straight at you.
export const stalks=guard=>guard?.hp>0&&!!steelOf(guard)&&temper(guard)!=='reckless';
// Behind somebody's back: more than a quarter turn off where they look.
export const behind=(from,target)=>Number.isFinite(target?.angle)&&turn(Math.atan2(from.y-target.y,from.x-target.x),target.angle)>1.9;
const watched=(sight,p,guns)=>{let worst=0;for(const a of guns)if(distance(a,p)<=STALK.watch&&sight(a,p))worst=Math.max(worst,behind(p,a)?STALK.back:STALK.seen);return worst;};
// Cheapest way to a tile he can strike from. `guns` are the armed people he
// knows about; `mates` the others going for the same target.
export function stalkRoute({sight,clearTravel},guard,target,{guns=[],mates=[],occupied=()=>false,reach=steelReach(guard)}={}){
 const start={x:Math.floor(guard.x),y:Math.floor(guard.y)},key=(x,y)=>x+','+y,mid=(x,y)=>({x:x+.5,y:y+.5});
 const lo={x:Math.min(guard.x,target.x)-STALK.room,y:Math.min(guard.y,target.y)-STALK.room},hi={x:Math.max(guard.x,target.x)+STALK.room,y:Math.max(guard.y,target.y)+STALK.room};
 const best=new Map([[key(start.x,start.y),{...start,at:{x:guard.x,y:guard.y},cost:0,from:null}]]),open=[best.values().next().value],shut=new Set(),view=new Map();
 const seen=(x,y,p)=>{const k=key(x,y);if(!view.has(k))view.set(k,watched(sight,p,guns));return view.get(k);};
 const sides=mates.filter(m=>m!==guard&&m.hp>0).map(m=>Math.atan2(m.y-target.y,m.x-target.x));
 let goal=null;
 while(open.length){
  let i=0;for(let j=1;j<open.length;j++)if(open[j].cost<open[i].cost)i=j;
  const n=open.splice(i,1)[0],k=key(n.x,n.y);if(shut.has(k))continue;shut.add(k);
  if(goal&&n.cost>=goal.cost)break;
  if(distance(n.at,target)<=reach-.02&&sight(n.at,target)&&!(n.from&&occupied(n.at))){
   const side=Math.atan2(n.at.y-target.y,n.at.x-target.x),cost=n.cost+(sides.some(a=>turn(a,side)<.9)?STALK.side:0);
   if(!goal||cost<goal.cost)goal={node:n,cost};
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=n.x+dx,y=n.y+dy,p=mid(x,y);if(shut.has(key(x,y))||p.x<lo.x||p.y<lo.y||p.x>hi.x||p.y>hi.y||occupied(p)||!clearTravel(n.at,p))continue;
   const cost=n.cost+distance(n.at,p)*(1+seen(x,y,p)),old=best.get(key(x,y));
   if(!old||cost<old.cost-1e-9){const next={x,y,at:p,cost,from:n};best.set(key(x,y),next);open.push(next);}
  }
 }
 if(!goal)return null;
 const route=[];for(let n=goal.node;n.from;n=n.from)route.unshift({x:n.at.x,y:n.at.y,seen:seen(n.x,n.y,n.at)>0});
 return route;
}
// This round's stretch. He would rather stop at the last hidden spot than be
// caught halfway across the open; after waiting long enough he goes anyway.
export function stalkStretch(guard,route,step,{hidden=false,holds=0}={}){
 const out=[];let left=step,at=guard,arrives=true;
 for(const p of route){const leg=distance(at,p);if(leg>left+1e-6){arrives=false;break;}out.push(p);left-=leg;at=p;}
 if(arrives||holds>=STALK.holds)return {route:partway(guard,route,step),wait:false};
 while(out.length&&out.at(-1).seen)out.pop();
 // A shuffle on the spot is waiting too.
 if(out.length&&(!hidden||distance(guard,out.at(-1))>.8))return {route:out.map(({x,y})=>({x,y})),wait:false};
 return hidden?{route:[],wait:true}:{route:partway(guard,route,step),wait:false};
}
function partway(guard,route,step){
 const out=[];let left=step,at=guard;
 for(const p of route){const leg=distance(at,p);if(left<=.05)break;const go=Math.min(leg,left);out.push(go>=leg-1e-6?{x:p.x,y:p.y}:{x:at.x+(p.x-at.x)*go/leg,y:at.y+(p.y-at.y)*go/leg});left-=go;at=out.at(-1);}
 return out;
}
export const unseen=(sight,p,guns)=>watched(sight,p,guns)===0;
