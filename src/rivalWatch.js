// Seasoned rivals who keep their gun on a place instead of wasting the shot:
// whoever moves through it draws fire in the squad's own turn. One shot, a bit
// hurried. Smoke, a hit on him, another way round or going low and far beat it.
import {attackProtection} from './cover.js';
import {steelOf} from './rivalSteel.js';
export const WATCH=Object.freeze({arc:.46,reach:6,travel:.4,penalty:10,rest:2});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const turned=(g,p)=>{const d=Math.atan2(p.y-g.y,p.x-g.x)-g.watch.angle;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));};
export const canWatch=g=>g?.hp>0&&!g.dog&&!g.outside&&!g.surrendered&&['veteran','elite'].includes(g.rank)&&g.profile?.id!=='zealot'&&!steelOf(g);
export const watching=g=>!!g?.watch&&canWatch(g);
export const rememberedWatches=(guards,observed)=>{const seen=new Set(observed);return guards.filter(g=>watching(g)&&g.watch.known&&!seen.has(g));};
export const watchReach=(g,reach)=>Math.min(WATCH.reach,reach);
// `known`: the squad saw him take the place, so they remember where it points.
export function startWatch(g,toward,round,known=false){
 if(!canWatch(g)||!toward||distance(g,toward)<.05)return false;
 g.angle=Math.atan2(toward.y-g.y,toward.x-g.x);g.watch={round,angle:g.angle,walked:{},...(known?{known:true}:{})};g.watched=round;return true;
}
// A poor shot at somebody behind cover is worth less than waiting for him to
// come out, as long as a colleague keeps the pressure on.
export function holdsFire(geometry,g,target,mates,round,range){
 if(!canWatch(g)||round-(g.watched??-9)<WATCH.rest||mates.some(m=>m!==g&&watching(m)))return false;
 if(!mates.some(m=>m!==g&&m.hp>0&&m.engaged&&!m.surrendered&&!m.dog))return false;
 return attackProtection(geometry,g,target).kind==='partial'&&distance(g,target)>range*.55;
}
// The last bit of the way to them that he can see from where he waits.
export function cornerOf(g,route,sight){
 let spot=null;for(const p of route??[])if(distance(g,p)>.6&&sight(g,p))spot=p;else if(spot)break;
 return spot;
}
export const covers=(g,p,reach,sight)=>watching(g)&&distance(g,p)<=watchReach(g,reach)&&turned(g,p)<=WATCH.arc&&sight(g,p);
// Counts what each one walks under the gun. True when it is time to fire.
export function crosses(g,index,step){
 if(!(step>0))return false;
 const walked=g.watch.walked??={};walked[index]=(walked[index]??0)+step;return walked[index]>=WATCH.travel;
}
// Which of the known watchers a planned walk would wake up.
export function watchedRoute(from,route,guards,{reach,sight,sees=()=>true}){
 const hit=new Set();let at=from;
 for(const end of route??[]){
  const length=distance(at,end),steps=Math.max(1,Math.ceil(length/.25));
  for(let i=1;i<=steps;i++){const p={x:at.x+(end.x-at.x)*i/steps,y:at.y+(end.y-at.y)*i/steps};for(const g of guards)if(covers(g,p,reach(g),sight)&&sees(g,p))hit.add(g);}
  at=end;
 }
 return [...hit];
}
