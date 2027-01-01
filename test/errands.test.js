import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,GIFT_WAITS,bindSideJob,jobKind,normalizeMercenary,settleSideJob} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {DEEDS,deedOf} from '../src/errands.js';
import {planDone,planObjective,planPlaces,planResult,validPlan} from '../src/missionPlan.js';
import {contractFulfilled,contractRequirements,unmetContractRequirements} from '../src/mercenaryContractRequirements.js';
import {pickContextDevice} from '../src/contextTarget.js';
import {lastNight,keepLastNight,pressStory,readEditions} from '../src/lastNight.js';
const jobs=SIDE_JOBS.filter(j=>j.plan?.kind==='errand'),job=id=>jobs.find(j=>j.id===id);
const make=j=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:j.crew??(j.tier==='street'?'street':'private'),encounterSeed:7});
const at=(a,p)=>Object.assign(a,{x:p.x,y:p.y,route:[]});
const settle=s=>{for(let i=0;i<20&&s.state.phase==='active';i++){s.tick(.05);if(s.state.turn.stage==='player')break;}};
const calm=s=>s.state.guards.forEach(g=>{g.hp=0;g.mode='down';g.discovered=true;g.missed=true;});
const act=(s,target,kind='charge')=>{const a=s.state.agents[0],p=(kind==='charge'?s.state.security.charges:s.state.security.computers).find(c=>c.id===target);at(a,p);a.ap=a.apMax;const ok=s.hack(0,{kind,target});settle(s);return ok;};
const leave=s=>{s.state.agents.forEach((a,i)=>at(a,{x:s.exit.x+i*.6,y:s.exit.y}));s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('one job for every deed, each asking for clean hands, and each its own kind of night',()=>{
 assert.deepEqual(jobs.map(j=>j.plan.deed).sort(),Object.keys(DEEDS).sort());assert.equal(new Set(jobs.map(jobKind)).size,jobs.length);
 for(const j of jobs){assert.ok(validPlan(j.plan),j.id);assert.ok(j.requiresClean&&j.requiresUntouched,j.id);assert.ok(contractRequirements(j).includes('No tocar a nadie'));}
 assert.equal(validPlan({kind:'errand',deed:'toString',charges:[{id:'a',x:1,y:1,room:'x'}]}),false);assert.equal(validPlan({...job('mantis-last-coffee').plan,right:'nobody'}),false);
});
test('every deed can be done by hand, nobody leaves before, and then the way out is open',()=>{
 for(const j of jobs.filter(j=>!j.plan.right)){
  const s=make(j);calm(s);leave(s);assert.equal(s.state.phase,'active',j.id);
  const spot=s.state.security.charges[0];assert.equal(pickContextDevice(s,spot.x,spot.y).label,deedOf(j.plan).act);
  for(const c of s.state.security.charges)for(let k=0;k<(c.steps??1);k++)assert.ok(act(s,c.id),j.id+' '+c.id);
  assert.ok(planDone(s.state));assert.equal(planObjective(s.state),'HECHO · SALID SIN RUIDO');leave(s);assert.equal(s.state.phase,'won',j.id);
  const report=missionReport(s.state);assert.equal(report.deed,j.plan.deed);assert.equal(report.wrongCup,undefined);
 }
});
test('there is one dose: the house says whose cup it is, and the wrong one loses the job',()=>{
 const j=job('mantis-last-coffee'),s=make(j);assert.equal(planPlaces(s).length,3);assert.ok(act(s,'computer-library','computer'));assert.equal(planPlaces(s).length,1);assert.equal(planPlaces(s)[0].label,'SU TAZA');
 const t=make(j);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));assert.equal(t.state.plan.known,true);
 assert.ok(act(s,'cup-dressing'));assert.equal(act(s,'cup-kitchen'),false,'nothing left in the bottle');
 calm(s);leave(s);assert.equal(s.state.phase,'won');const good={...missionReport(s.state),success:true,clean:true,neutralized:0,dead:0};assert.deepEqual(unmetContractRequirements(j,good),[]);assert.ok(contractFulfilled(j,good));assert.match(planResult(s.state,true)[1],/infarto/);
 assert.deepEqual(unmetContractRequirements(j,{...good,neutralized:1}),['alguien despertó en el suelo']);
 const w=make(j);assert.ok(act(w,'cup-kitchen'));calm(w);leave(w);const bad={...missionReport(w.state),success:true,clean:true,neutralized:0,dead:0};assert.deepEqual(unmetContractRequirements(j,bad),['no era su taza']);
});
test('a deed nobody noticed is not news, and the heart attack comes in the small print later',()=>{
 const s=store(),j=job('mantis-last-coffee'),quiet={success:true,ghost:true,clean:true,plan:'errand',deed:'poison'};
 const first=lastNight(quiet,{scenario:'villa-v1',job:j,run:3}),told=pressStory(first,j);assert.equal(told.kind,'nothing');assert.doesNotMatch(JSON.stringify(told),/expediente|chalé|infarto/);keepLastNight(s,first);
 keepLastNight(s,lastNight({success:true,ghost:true,clean:true},{scenario:'lab-v1',run:4}));assert.match(pressStory(readEditions(s,4)[0]).briefs[0],/infarto/);
 assert.notEqual(pressStory(lastNight({...quiet,ghost:false,alarm:true},{scenario:'villa-v1',job:j,run:3}),j).kind,'nothing');
});
// Both nights through the real books: what is said about the crew afterwards.
const nights=(...list)=>{
 let record={issued:0,settled:0,mercenary:{reputation:20,conduct:['loud','loud'],heat:{}}};
 for(const [id,report] of list){const run=record.issued+1,j=SIDE_JOBS.find(x=>x.id===id),bound=bindSideJob(record,{id,scenario:j.scenario},run);assert.ok(bound.ok,id);
  const r=settleSideJob({...record,issued:run,mercenary:bound.state},run,{funding:'salvage',success:true,shots:0,neutralized:0,dead:0,...report},{id,scenario:j.scenario});assert.ok(r.ok,id);record={issued:run,settled:run,mercenary:r.state};}
 return record;
};
const NOISE=['rook-gift-noise',{shots:30,neutralized:6,alarm:true,compromised:true}],drawer=extra=>['rook-gift-drawer',{clean:true,ghost:true,plan:'errand',deed:'plant',...extra}];
test('the loud half of the gift waits, and a clean second night wipes it',()=>{
 const one=nights(NOISE);assert.deepEqual(one.mercenary.conduct,['loud','loud'],'not counted yet');assert.equal(one.mercenary.gift.run,1);assert.deepEqual(normalizeMercenary(one.mercenary,1,1).gift,one.mercenary.gift);
 const two=nights(NOISE,drawer());assert.equal(two.mercenary.gift,undefined);assert.deepEqual(two.mercenary.conduct,['quiet','loud','loud']);assert.ok(!Object.keys(two.mercenary.heat??{}).includes(one.mercenary.gift.city),'the police have their man');
});
test('a botched second night, or never going, puts the noise on the crew',()=>{
 const bad=nights(NOISE,drawer({clean:false,neutralized:1}));assert.equal(bad.mercenary.conduct.filter(c=>c==='loud').length,3);assert.equal(bad.mercenary.gift,undefined);
 const others=SIDE_JOBS.filter(j=>j.minReputation<=20&&!j.plan&&!j.odd&&!j.brute&&!j.gentle&&!j.message&&!j.encore&&!j.combat&&!j.rescue&&!j.requiresCompletedJob&&!j.conflictGroup&&j.tier==='street'&&j.chain===undefined).slice(0,GIFT_WAITS);
 const late=nights(NOISE,...others.map(j=>[j.id,{clean:true,ghost:true}]));assert.equal(late.mercenary.gift,undefined);assert.ok(late.mercenary.conduct.length);
});
