import {SCENARIOS,BLACK_ENVELOPE_ID} from '../src/scenarios.js';
import {squadObservesGuard} from '../src/guardKnowledge.js';
export const PLAYTEST_SCENARIOS=[BLACK_ENVELOPE_ID,'warehouse-v1','desert-town-v1'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const tile=p=>Math.floor(p.x)+':'+Math.floor(p.y);
const offsets=[0,1,-1,2,-2,3,-3];
const finiteActor=a=>[a.x,a.y,a.hp].every(Number.isFinite)&&a.hp>=0;
function checkState(sim){
 const s=sim.state;
 if(!['active','won','failed'].includes(s.phase)||!['player','action','enemy'].includes(s.turn.stage))throw Error('invalid phase');
 if(!s.agents.every(a=>finiteActor(a)&&Number.isFinite(a.ap)&&a.ap>=0)||!s.guards.every(finiteActor))throw Error('invalid actor state');
}
function settle(sim,limit=600){
 for(let ticks=0;sim.state.phase==='active'&&sim.state.turn.stage!=='player';ticks++){
  if(ticks>=limit)throw Error('simulation phase did not settle');
  sim.tick(.05);
 }
 checkState(sim);
}
// A deliberately simple game policy. It only targets guards observed by the
// squad and commits through the same preview/order interfaces as the game.
function choose(sim,visits){
 const s=sim.state;
 for(const [i,a] of s.agents.entries()){
  if(a.hp<=0||a.downed||a.carriedBy!=null||a.ap<=0)continue;
  sim.select(i);
  const known=s.guards.map((g,index)=>({g,index})).filter(({g})=>g.hp>0&&squadObservesGuard(sim,g));
  const options=known.map(({index})=>sim.previewAttack(index,'single')).filter(p=>p?.ok).sort((a,b)=>b.hitChance*b.damage-a.hitChance*a.damage||a.index-b.index);
  if(options.length)return {kind:'attack',i,index:options[0].index};
  const reload=sim.previewReload(i);
  if(reload?.ok&&(a.loadout.magazine<=2||reload.jammed))return {kind:'reload',i};
  const goal=s.eliminateAll?(s.zoneCleared?sim.exit:null):s.carrier!==null?sim.exit:sim.objective;
  if(goal===sim.exit&&distance(a,goal)<1.6)continue;
  const nearby=offsets.flatMap(dx=>offsets.map(dy=>({x:Math.floor(a.x)+.5+dx,y:Math.floor(a.y)+.5+dy}))).filter(p=>distance(a,p)>.5&&p.x>=0&&p.y>=0&&p.x<sim.w&&p.y<sim.h&&sim.cell(Math.floor(p.x),Math.floor(p.y))!== '#');
  const candidates=goal?[goal,...nearby]:nearby;
  const rank=p=>(goal?distance(p,goal):0)+3*(visits.get(i+':'+tile(p))??0)-.12*distance(a,p);
  candidates.sort((a,b)=>rank(a)-rank(b));
  for(const p of candidates.slice(0,16)){
   const plan=sim.previewMove(p.x,p.y,true);
   if(plan?.ok&&distance(a,plan.destination)>.5)return {kind:'move',i,x:p.x,y:p.y};
  }
 }
 return {kind:'end'};
}
export function runPlaytest({scenario=BLACK_ENVELOPE_ID,seed=1,maxRounds=16,maxActions=160}={}){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('invalid seed');
 if(!Number.isSafeInteger(maxRounds)||maxRounds<1||maxRounds>100||!Number.isSafeInteger(maxActions)||maxActions<1||maxActions>1000)throw Error('invalid limits');
 const entry=SCENARIOS.find(s=>s.id===scenario);
 if(!entry)throw Error('unknown scenario: '+scenario);
 const sim=entry.make({mode:'turns',code:0,encounterSeed:seed});
 // The only fixture mutation is an explicit random seed, before any actions.
 sim.state.combatRollSeed=seed;sim.sealDeployment();
 const visits=new Map(),trace=[],s=sim.state;
 for(const [i,a] of s.agents.entries())visits.set(i+':'+tile(a),1);
 let issue=null;
 try{
  checkState(sim);
  while(s.phase==='active'&&s.turn.round<=maxRounds&&trace.length<maxActions){
   settle(sim);if(s.phase!=='active')break;
   const action=choose(sim,visits);
   const item={round:s.turn.round,...action};
   trace.push(item);
   let accepted=false;
   if(action.kind==='attack')accepted=sim.attack(action.index,'single');
   else if(action.kind==='reload')accepted=sim.reload(action.i);
   else if(action.kind==='move')accepted=sim.order(action.x,action.y,false,true);
   else accepted=sim.endTurn();
   if(!accepted)throw Error('legal planned action rejected: '+action.kind);
   settle(sim);
   if(action.kind==='move'){
    const key=action.i+':'+tile(s.agents[action.i]);visits.set(key,(visits.get(key)??0)+1);
   }
  }
 }catch(error){issue=String(error.message??error);}
 const counts=Object.fromEntries(['move','attack','reload','end'].map(k=>[k,trace.filter(t=>t.kind===k).length]));
 return {scenario,seed,outcome:issue?'error':s.phase==='active'?'budget':s.phase,issue,round:s.turn.round,actions:trace.length,counts,shots:s.playerShots,health:s.agents.map(a=>a.hp),neutralized:s.neutralized,objectiveRecovered:s.carrier!==null,trace};
}
export function summarizePlaytests(results){
 const outcomes=Object.fromEntries(['won','failed','budget','error'].map(k=>[k,results.filter(r=>r.outcome===k).length]));
 return {runs:results.length,outcomes,actions:results.reduce((n,r)=>n+r.actions,0),shots:results.reduce((n,r)=>n+r.shots,0)};
}
