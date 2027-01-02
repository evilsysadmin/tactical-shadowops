// Nobody has to come in through the front. Besides the door they will leave
// by, the crew may pick a window on the far side: closer to some things, and
// with the whole building between them and the way out. Worked out from the
// plan itself, so every place has its own, and the same one every time.
import {OPEN_COUNTRY} from './raisedView.js';
// A quiet corner if there is one; failing that, one that is quiet enough.
export const ENTRY_RULES=Object.freeze([{home:7,guard:4.5,seen:6.5,objective:6,walk:8},{home:6,guard:3.2,seen:4.9,objective:4.5,walk:6}].map(Object.freeze)),ENTRY_MOST=2,ENTRY_APART=7;
// Through the glass overhead: next door to what they came for and a long way
// from the exit. It is heard, and the rope eats into the first round.
export const NO_ROOF=new Set([...OPEN_COUNTRY,'garage-v1','night-train-v1']);
export const ROOF_RULE=Object.freeze({home:8,guard:3.4,seen:5.2,objective:2.5,walk:[4,11]}),ROOF_NOISE=5.5,ROOF_AP=3;
const homes=new WeakMap(),chosen=new WeakMap(),found=new WeakMap();
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),spot=(x,y)=>({x:x+.5,y:y+.5});
// Some nights begin where they begin.
export const entriesAllowed=sim=>{const s=sim?.state;return !!s&&s.mode==='turns'&&!s.plan&&!s.raid&&!s.siege&&!s.rescue&&!s.eliminateAll&&s.agents.length===2;};
function reachable(sim,from){
 const seen=new Set([Math.floor(from.x)+','+Math.floor(from.y)]),line=[[Math.floor(from.x),Math.floor(from.y),0]],steps=new Map([[[...seen][0],0]]);
 for(let i=0;i<line.length;i++){const [x,y,n]=line[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const u=x+dx,v=y+dy,key=u+','+v;if(seen.has(key)||u<0||v<0||u>=sim.w||v>=sim.h||sim.cell(u,v)==='#')continue;
  const door=sim.doorAt(u,v);if(door?.locked&&!door.open||!door&&!sim.clearTravel(spot(u,v),spot(u,v)))continue;
  seen.add(key);steps.set(key,n+1);line.push([u,v,n+1]);
 }}
 return steps;
}
const roomName=text=>String(text??'').replace(/^\d+\s*\/\s*/,'');
export function entryPoints(sim,rooms=[]){
 if(!entriesAllowed(sim))return [];
 if(found.has(sim))return found.get(sim);
 const home=sim.state.agents.map(a=>({x:a.x,y:a.y}));homes.set(sim,home);
 const near=reachable(sim,home[0]),walk=reachable(sim,sim.objective),people=[...sim.state.guards.filter(g=>g.hp>0&&!g.outside),...(sim.state.civilians??[])],eyes=sim.state.security?.sensors??[];
 const search=rule=>{
 const clear=(x,y)=>sim.cell(x,y)!=='#'&&!sim.doorAt(x,y)&&near.has(x+','+y)&&sim.clearTravel(spot(x,y),spot(x,y))&&people.every(p=>dist(p,spot(x,y))>=rule.guard&&(dist(p,spot(x,y))>rule.seen||!sim.sight(p,spot(x,y))))&&eyes.every(c=>dist(c,spot(x,y))>(c.range??4)+.5||!sim.sight(c,spot(x,y)));
 const out=[];
 for(let y=1;y<sim.h-1;y++)for(let x=1;x<sim.w-1;x++){
  const side=x===1?[-1,0]:x===sim.w-2?[1,0]:y===1?[0,-1]:y===sim.h-2?[0,1]:null,p=spot(x,y);
  if(!side||sim.cell(x+side[0],y+side[1])!=='#'||!clear(x,y)||dist(p,home[0])<rule.home||dist(p,sim.objective)<rule.objective||(walk.get(x+','+y)??99)<rule.walk)continue;
  const inward=[-side[0],-side[1]],mate=[inward,[side[1],side[0]],[-side[1],-side[0]]].map(([u,v])=>[x+u,y+v]).find(([u,v])=>clear(u,v)&&sim.clearTravel(p,spot(u,v)));if(!mate)continue;
  const calm=Math.min(9,...people.map(q=>dist(q,p)));
  const room=rooms.filter(r=>sim.sight(p,r)||dist(p,r)<2).sort((a,b)=>dist(a,p)-dist(b,p))[0]??[...rooms].sort((a,b)=>dist(a,p)-dist(b,p))[0];
  out.push({id:x+'-'+y,x:p.x,y:p.y,spots:[p,spot(...mate)],room:roomName(room?.text),score:calm+Math.min(14,dist(p,home[0]))*.5-(room?dist(p,room)*.15:0)});
 }
 return out.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 };
 const picked=[],front=roomName([...rooms].sort((a,b)=>dist(a,home[0])-dist(b,home[0]))[0]?.text);
 for(const rule of ENTRY_RULES)for(const e of search(rule))if(picked.length<ENTRY_MOST&&picked.every(o=>dist(o,e)>=ENTRY_APART&&o.room!==e.room)&&e.room!==front)picked.push(Object.freeze(e));
 const roof=skylight({sim,home,near,walk,people,eyes,rooms,picked});if(roof)picked.push(roof);
 found.set(sim,Object.freeze(picked));return found.get(sim);
}
function skylight({sim,home,near,walk,people,eyes,rooms,picked}){
 if(NO_ROOF.has(sim.scenario))return null;
 // No use climbing for what a window already gives.
 const r=ROOF_RULE,most=Math.min(r.walk[1],...picked.map(e=>(walk.get(Math.floor(e.x)+','+Math.floor(e.y))??99)-1)),out=[],clear=(x,y)=>sim.cell(x,y)!=='#'&&!sim.doorAt(x,y)&&near.has(x+','+y)&&!sim.openAt?.(x,y)&&sim.clearTravel(spot(x,y),spot(x,y))&&people.every(p=>dist(p,spot(x,y))>=r.guard&&(dist(p,spot(x,y))>r.seen||!sim.sight(p,spot(x,y))))&&eyes.every(c=>dist(c,spot(x,y))>(c.range??4)+.5||!sim.sight(c,spot(x,y)));
 for(let y=1;y<sim.h-1;y++)for(let x=1;x<sim.w-1;x++){
  const p=spot(x,y),far=walk.get(x+','+y)??99;if(far<r.walk[0]||far>most||dist(p,home[0])<r.home||dist(p,sim.objective)<r.objective||picked.some(e=>dist(e,p)<3)||!clear(x,y))continue;
  const mate=[[1,0],[0,1],[-1,0],[0,-1]].map(([u,v])=>[x+u,y+v]).find(([u,v])=>clear(u,v)&&sim.clearTravel(p,spot(u,v)));if(!mate)continue;
  const room=[...rooms].filter(q=>sim.sight(p,q)||dist(p,q)<2).sort((a,b)=>dist(a,p)-dist(b,p))[0]??[...rooms].sort((a,b)=>dist(a,p)-dist(b,p))[0];
  out.push({id:'roof-'+x+'-'+y,roof:true,x:p.x,y:p.y,spots:[p,spot(...mate)],room:roomName(room?.text),score:Math.min(8,dist(p,home[0]))*.4-far+Math.min(6,...people.map(q=>dist(q,p)))*.5});
 }
 return out.length?Object.freeze(out.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))[0]):null;
}
export const entryOf=sim=>chosen.get(sim)??null;
export const entryWord=sim=>OPEN_COUNTRY.has(sim.scenario)?'Campo a través':sim.scenario==='night-train-v1'?'Ventanilla':'Ventana';
// null is the front door. Only while the night has not begun.
export function chooseEntry(sim,id,rooms=[]){
 const list=entryPoints(sim,rooms),entry=id===null?null:list.find(e=>e.id===id);if(entry===undefined||!homes.has(sim)||!sim.canConfigureArmory())return false;
 const spots=entry?.spots??homes.get(sim);sim.state.agents.forEach((a,i)=>{Object.assign(a,spots[i]);delete a.plannedWaypoint;a.route=[];});
 if(entry?.roof)sim.state.roof={noise:ROOF_NOISE,ap:ROOF_AP};else delete sim.state.roof;
 if(entry)chosen.set(sim,entry);else chosen.delete(sim);return true;
}
