import test from 'node:test';
import assert from 'node:assert/strict';
import {DUEL,duelReady,duelWon,rivalMessages,rivalsLeft,whoElse} from '../src/rivalCrew.js';
import {SIDE_JOBS,bindSideJob,deskJobs,normalizeMercenary,rushable,settleSideJob,sideJobOffers} from '../src/mercenarySideJobs.js';
import {duelOutcome,facesTonight,plantFace} from '../src/oldFaces.js';
import {contractTally,unmetContractRequirements} from '../src/mercenaryContractRequirements.js';
import {turncoatTonight} from '../src/loyalty.js';
import {scenarioById} from '../src/scenarios.js';
import {encounterTier} from '../src/encounterTier.js';
import {missionReport} from '../src/report.js';
const job=SIDE_JOBS.find(j=>j.id===DUEL.id),met=(reputation=60,faces={mirlo:{run:5,end:'up'}},more={})=>({version:1,issued:9,settled:9,mercenary:{reputation,faces},...more});
const night=(record=met())=>{const s=scenarioById(job.scenario).make({mode:'turns',encounterTier:encounterTier({sideJob:job,reputation:60,scenario:job.scenario}),encounterSeed:4});return {s,planted:facesTonight(record,job,10).map(w=>plantFace(s.state,w))};};
test('it is only on the table for a crew with a name that has met them',()=>{
 assert.ok(job.showdown&&job.minReputation===DUEL.from);
 for(const w of [met(60,{}),met(DUEL.from-1)]){assert.equal(duelReady(w),false);assert.ok(!sideJobOffers(w).some(j=>j.showdown));assert.ok(!rivalMessages(w).some(m=>/Sed puntuales/.test(m.text)));}
 const w=met();assert.ok(deskJobs(w).some(j=>j.showdown));assert.ok(rivalMessages(w).some(m=>/Sed puntuales/.test(m.text)));assert.ok(!rushable(w).some(j=>j.showdown),'nobody else can take it');
 const brute=met(60,{mirlo:{run:5,end:'up'}});brute.mercenary.conduct=['loud','loud','loud','loud'];assert.ok(sideJobOffers(brute).some(j=>j.showdown));
 assert.ok(!sideJobOffers(met(60,{mirlo:{run:5,end:'dead'},salitre:{run:6,end:'dead'}})).some(j=>j.showdown));
});
test('both wait inside, with whoever left the crew for them; other nights bring one at most',()=>{
 const {s,planted}=night();assert.deepEqual(planted.map(g=>g.face.id),['mirlo','salitre']);assert.equal(new Set(planted).size,2);assert.ok(planted.every(g=>g.armor==='plates'));assert.equal(duelOutcome(s.state).up,2);assert.match(contractTally(job,s.state),/Los Puntuales 0\/2/);
 const ex=met(60,undefined,{loyalty:{'merc-brick':{trust:0,gone:4,rival:true}}});assert.deepEqual(facesTonight(ex,job,10).map(f=>f.id),['mirlo','salitre','ex-brick']);
 assert.deepEqual(facesTonight(met(60,{mirlo:{run:5,end:'dead'}}),job,10).map(f=>f.id),['salitre']);
 const other=SIDE_JOBS.find(j=>j.id==='rook-warehouse-mark');for(let run=10;run<40;run++)assert.ok(facesTonight(met(),other,run).length<2);
});
test('the notebook is not enough while one of them stands',()=>{
 const {s,planted}=night(),[a,b]=planted;Object.assign(a,{hp:0,mode:'down'});assert.match(unmetContractRequirements(job,{success:true,duel:duelOutcome(s.state)}).join(),/siguen en pie/);
 Object.assign(b,{hp:0,mode:'down',dead:true});const duel=duelOutcome(s.state);assert.equal(duel.up,0);assert.deepEqual(Object.fromEntries(duel.faces.map(f=>[f.id,f.end])),{mirlo:"down",salitre:"dead"});assert.deepEqual(unmetContractRequirements(job,{success:true,duel}),[]);assert.ok(unmetContractRequirements(job,{success:true}).length);
 s.state.phase='success';assert.deepEqual(missionReport(s.state).duel,duel);
});
test('won, they stop taking work; lost, they will name another night',()=>{
 const play=up=>{const w=met(),bound=bindSideJob(w,{id:job.id,scenario:job.scenario},10);assert.ok(bound.ok);const duel={up,of:2,faces:[{id:'mirlo',end:'down'},{id:'salitre',end:up?'up':'down'}]};
  const r=settleSideJob({...w,issued:10,mercenary:bound.state},10,{success:true,funding:'salvage',clean:false,shots:6,neutralized:5,duel},{id:job.id,scenario:job.scenario});assert.ok(r.ok);return {...w,issued:10,settled:10,mercenary:normalizeMercenary(JSON.parse(JSON.stringify(r.state)),10,10)};};
 const won=play(0);assert.ok(duelWon(won));assert.deepEqual(rivalsLeft(won),[]);assert.equal(whoElse(won),'otra gente');assert.ok(!sideJobOffers(won).some(j=>j.showdown));assert.match(rivalMessages(won).at(-1).text,/despertador/);assert.equal(won.mercenary.faces.salitre.end,'down');
 for(let run=11;run<60;run++)assert.equal(turncoatTonight({...won,loyalty:{'merc-brick':{trust:0,gone:4,rival:true}}},run),null);
 const lost=play(1);assert.ok(!duelWon(lost));assert.ok(sideJobOffers(lost).some(j=>j.showdown));
});
test('they named the place, so they come looking, both at once',()=>{
 const {s,planted}=night();s.state.turn.round=1;for(const a of s.state.agents)Object.assign(a,{x:1.5,y:1.5,route:[]});
 for(let n=0;n<2&&!planted[0].face.started;n++){s.endTurn();for(let i=0;i<900&&s.state.turn.stage!=='player';i++)s.tick(.05);}
 assert.ok(planted.every(g=>g.face.started&&g.alerted&&g.mode!=='patrol'),planted.map(g=>g.mode).join());
});
test('whoever sent the invitation is not easily surprised',async()=>{
 const {WAITING,meleeOdds}=await import('../src/melee.js'),{s,planted}=night(),g=planted[0],a=s.state.agents[0],odds=meleeOdds(a,g),{duel,...face}=g.face,plain=meleeOdds(a,{...g,face});
 assert.ok(duel&&odds.chance<plain.chance&&plain.chance-odds.chance<=WAITING);assert.ok(odds.factors.some(([label])=>label==='Os esperaba'));assert.ok(!plain.factors.some(([label])=>label==='Os esperaba'));
});
