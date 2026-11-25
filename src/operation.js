// Seeded Black Envelope operations: same building, different intel and patrols.
// Pure and deterministic: an operation code always rebuilds the same mission.
import {MAP,makeSim} from './sim.js';

export const CLASSIC=0;
// Dossier sites, one per room except the starting access room.
export const OBJECTIVE_SITES=Object.freeze([
 {x:15,y:2,room:'Dirección'},{x:17,y:4,room:'Dirección'},
 {x:17,y:10,room:'Archivo'},{x:12,y:11,room:'Archivo'},
 {x:7,y:10,room:'Logística'},{x:2,y:11,room:'Logística'}
].map(Object.freeze));
export const CLASSIC_PATROLS=Object.freeze([
 [[5,4],[8,4],[8,2],[5,2]],[[12,4],[17,4],[17,1],[12,1]],
 [[3,8],[8,8],[8,11],[3,11]],[[12,8],[17,8],[17,11],[12,11]]
]);
const DOORS=[[4,6],[10,4],[10,8]];

export function mulberry32(seed){
 let a=seed>>>0;
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
export const isOperationCode=n=>Number.isSafeInteger(n)&&(n===CLASSIC||(n>=1000&&n<=9999));
// Accept the visible operation identifier as well as the numeric URL form.
export function parseOperationCode(value){
 if(typeof value!=='string')return null;
 const text=value.trim();
 if(text==='0')return CLASSIC;
 const match=/^(?:BE-)?([1-9][0-9]{3})$/i.exec(text);
 return match?Number(match[1]):null;
}
export const operationLabel=code=>code===CLASSIC?'Clásica':'BE-'+code;
export function randomOperationCode(random=Math.random){return 1000+Math.floor(random()*9000);}

function classicPlan(){
 return {code:CLASSIC,objective:{x:15,y:2},patrols:CLASSIC_PATROLS.map(p=>p.map(q=>[...q])),openDoors:[]};
}
function candidate(random,code){
 const pick=list=>list[Math.floor(random()*list.length)];
 const site=pick(OBJECTIVE_SITES);
 // Each guard keeps its room loop, but direction and starting corner vary.
 const patrols=CLASSIC_PATROLS.map(loop=>{
  let points=loop.map(p=>[...p]);
  if(random()<.5)points=[points[0],...points.slice(1).reverse()];
  const start=Math.floor(random()*points.length);
  return [...points.slice(start),...points.slice(0,start)];
 });
 const openDoors=DOORS.filter(()=>random()<.3).map(d=>[...d]);
 return {code,objective:{x:site.x,y:site.y},room:site.room,patrols,openDoors};
}
// A fair variant gives the idle team the same 5 s grace as the classic map and keeps the
// dossier and extraction reachable.
export function isFair(plan,{seconds=5}={}){
 const sim=makeSim(MAP,{objectiveTile:plan.objective,patrols:plan.patrols,openDoors:plan.openDoors});
 if(sim.geometry.blocked(sim.objective.x,sim.objective.y,'navigation'))return false;
 if(!sim.path(sim.state.agents[0],sim.objective)?.length||!sim.path(sim.objective,sim.exit)?.length)return false;
 sim.state.paused=false;
 for(let t=0;t<seconds;t+=.1){sim.tick(.1);if(sim.state.agents.some(a=>a.exposure>0))return false;}
 return true;
}
export function operationPlan(code){
 if(!isOperationCode(code))throw new RangeError('Invalid operation code');
 if(code===CLASSIC)return classicPlan();
 const random=mulberry32(code*2654435761);
 for(let attempt=0;attempt<24;attempt++){const plan=candidate(random,code);if(isFair(plan))return plan;}
 return {...classicPlan(),code};
}
// Derive optional intelligence from a separate random stream: never alter
// the existing dossier, patrol or door layout associated with a code.
function secondaryIntel(sim,plan){
 if(plan.code===CLASSIC)return null;
 const candidates=OBJECTIVE_SITES.filter(site=>site.room!==(plan.room||'Dirección')&&!(site.x===plan.objective.x&&site.y===plan.objective.y));
 const random=mulberry32((plan.code^0x1a7e11)>>>0),start=Math.floor(random()*candidates.length);
 for(let i=0;i<candidates.length;i++){
  const site=candidates[(start+i)%candidates.length],p={x:site.x+.5,y:site.y+.5,room:site.room,collected:false};
  if(!sim.geometry.blocked(p.x,p.y,'navigation')&&sim.state.agents.every(a=>sim.path(a,p)?.length)&&sim.path(p,sim.exit)?.length)return p;
 }
 return null;
}
export const EXTRACTION_SITES=Object.freeze([
 {x:18,y:1,room:'Dirección'},{x:18,y:11,room:'Archivo'},{x:1,y:11,room:'Logística'}
].map(Object.freeze));
function alternateExit(sim,code,intel){
 const random=mulberry32((code^0x3e817)>>>0),start=Math.floor(random()*EXTRACTION_SITES.length);
 for(let i=0;i<EXTRACTION_SITES.length;i++){
  const site=EXTRACTION_SITES[(start+i)%EXTRACTION_SITES.length],p={x:site.x+.5,y:site.y+.5};
  if(sim.geometry.blocked(p.x,p.y,'navigation')||!sim.geometry.clearTravel(p,p))continue;
  if(Math.hypot(p.x-sim.objective.x,p.y-sim.objective.y)<2.5||intel&&Math.hypot(p.x-intel.x,p.y-intel.y)<2.5)continue;
  if(sim.state.agents.every(a=>sim.path(a,p)?.length)&&sim.path(sim.objective,p)?.length&&(!intel||sim.path(intel,p)?.length))return site;
 }
 return null;
}
const REINFORCEMENT_LOOPS=[
 [[15,3],[16,3]],[[16,7],[17,7]],[[6,10],[7,10]],[[18,2],[18,3]],[[11,7],[12,7]],[[5,11],[6,11]]
];
// A separate seed stream ensures that the existing mission and exit never change.
function reinforcement(sim,plan,intel,exit){
 const random=mulberry32((plan.code^0x5ec0a1)>>>0),start=Math.floor(random()*REINFORCEMENT_LOOPS.length);
 const occupied=[...sim.state.agents,...sim.state.guards,sim.objective,...(intel?[intel]:[]),exit];
 for(let i=0;i<REINFORCEMENT_LOOPS.length;i++){
  const loop=REINFORCEMENT_LOOPS[(start+i)%REINFORCEMENT_LOOPS.length].map(p=>[...p]);
  if(random()<.5)loop.reverse();
  const points=loop.map(([x,y])=>({x:x+.5,y:y+.5}));
  if(points.some(p=>occupied.some(o=>Math.hypot(p.x-o.x,p.y-o.y)<1.1)))continue;
  if(points.some(p=>!sim.geometry.clearTravel(p,p))||!sim.geometry.clearTravel(points[0],points[1]))continue;
  const patrols=[...plan.patrols,loop];
  if(isFair({...plan,patrols}))return patrols;
 }
 return null;
}
export function makeOperation(code=CLASSIC,{mode='realtime',extraction='standard',security='standard'}={}){
 const plan=operationPlan(code),options={mode,objectiveTile:plan.objective,patrols:plan.patrols,openDoors:plan.openDoors};
 let sim=makeSim(MAP,options);
 const intel=secondaryIntel(sim,plan);
 const site=code!==CLASSIC&&extraction==='alternate'?alternateExit(sim,code,intel):null;
 const exit=site?{x:site.x+.5,y:site.y+.5}:sim.exit;
 const patrols=code!==CLASSIC&&security==='reinforced'?reinforcement(sim,plan,intel,exit):null;
 if(site||patrols)sim=makeSim(MAP,{...options,...(site?{exitTile:site}:{}),...(patrols?{patrols}:{})});
 sim.operation={code,label:operationLabel(code),room:plan.room||'Dirección',openDoors:plan.openDoors.length,extraction:site?'alternate':'standard',exitRoom:site?.room||'Acceso',security:patrols?'reinforced':'standard',guardCount:sim.state.guards.length};
 sim.state.intel=intel;
 return sim;
}
