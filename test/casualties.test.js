import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {canBeFinished,deadCount,deathChance} from '../src/casualties.js';
import {missionReport} from '../src/report.js';
import {heatGain} from '../src/heat.js';
import {missionConduct} from '../src/companyFame.js';
import {missionTouch} from '../src/companyRate.js';
import {contractFulfilled,contractRequirements} from '../src/mercenaryContractRequirements.js';
import {lastNight,pressStory} from '../src/lastNight.js';
import {nightStory} from '../src/nightStory.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
const map=['##########','#........#','#........#','#........#','##########'];
function room(){
 const sim=makeSim(map,{mode:'turns',patrols:[[[4,2]],[[8,1]]],objectiveTile:{x:7,y:3}}),[a]=sim.state.agents,[g]=sim.state.guards;
 g.hp=0;g.mode='down';g.route=[];Object.assign(a,{x:g.x-.9,y:g.y});sim.state.guards[1].hp=0;sim.state.guards[1].mode='down';return {sim,a,g};
}
const abroad=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),bad={success:true,clean:false,compromised:true,shots:12,neutralized:5,takedowns:0};
test('a head shot kills, a limb hardly ever does, and overdoing it makes it worse',()=>{
 assert.equal(deathChance({zone:'head'}),100);assert.ok(deathChance({zone:'legs',over:90})<10);assert.ok(deathChance({zone:'torso',over:30})>deathChance({zone:'torso'}));assert.ok(deathChance({zone:'torso',over:900})<100);
});
test('whoever is down can be finished with a round, loudly, or with a blade, quietly',()=>{
 const {sim,a,g}=room(),rounds=a.loadout.magazine,ap=a.ap,plan=sim.previewFinish(0,0);
 assert.deepEqual([plan.ok,plan.with,plan.ap],[true,'gun',2]);assert.ok(sim.finish(0,0));assert.equal(g.dead,true);assert.equal(a.loadout.magazine,rounds-1);assert.equal(a.ap,ap-2);assert.equal(sim.state.playerShots,1);assert.equal(sim.state.compromised,true);assert.equal(canBeFinished(g),false);
 const quiet=room();quiet.a.blade='navaja';assert.equal(quiet.sim.previewFinish(0,0).with,'blade');assert.ok(quiet.sim.finish(0,0));assert.equal(quiet.sim.state.playerShots,0);assert.ok(!quiet.sim.state.compromised);
 const copy=makeSim(map,{mode:'turns',patrols:[[[4,2]],[[8,1]]],objectiveTile:{x:7,y:3}});assert.equal(copy.restore(quiet.sim.snapshot()),true);assert.equal(deadCount(copy.state.guards),1);
});
test('not from afar, not twice, not with empty hands, and never someone who gave up',()=>{
 const {sim,a,g}=room();assert.equal(sim.previewFinish(0,1).ok,false);a.loadout.magazine=0;assert.equal(sim.previewFinish(0,0).reason,'unarmed');a.loadout.magazine=5;
 g.surrendered=true;assert.equal(sim.finish(0,0),false);g.surrendered=false;assert.ok(sim.finish(0,0));assert.equal(sim.previewFinish(0,0).ok,false);
});
test('the report tells the dead from the wounded',()=>{
 const {sim}=room();sim.finish(0,0);sim.state.phase='won';const r=missionReport(sim.state);assert.equal(r.dead,1);assert.equal(r.finished,1);assert.equal(missionConduct(r),'loud');assert.equal(missionTouch({...r,success:true,ghost:true}),'loud');
});
test('the wounded warm a city up; the dead set it on fire, even in silence',()=>{
 const hurt=heatGain(abroad,{...bad,dead:0}),mixed=heatGain(abroad,{...bad,dead:2}),all=heatGain(abroad,{...bad,dead:5});
 assert.ok(hurt<mixed&&mixed<all);assert.ok(all>=hurt*1.8,hurt+' '+all);assert.ok(all<=100);
 assert.ok(heatGain(abroad,{success:true,clean:true,neutralized:1,takedowns:1,dead:1})>0);assert.equal(heatGain(abroad,{success:true,clean:true,neutralized:1,takedowns:1,dead:0}),0);assert.equal(heatGain(abroad,{...bad,dead:5,combatZone:true}),0);
});
test('a client who wants them dead is not served by the wounded',()=>{
 for(const job of SIDE_JOBS.filter(j=>j.requiresDead)){assert.ok(job.brute,'asked only of a crew known for it');assert.ok(contractRequirements(job).some(t=>/muertos/.test(t)));assert.equal(contractFulfilled(job,{success:true,dead:job.requiresDead}),true);assert.equal(contractFulfilled(job,{success:true,dead:job.requiresDead-1,neutralized:9}),false);}
});
test('the paper and the back of the sheet say who died',()=>{
 const paper=facts=>pressStory(lastNight({success:true,shots:0,neutralized:0,...facts},{scenario:'warehouse-v1',run:3}));
 assert.match(paper({shots:9,neutralized:3,dead:1}).lead,/Un hombre murió y dos más acabaron en el hospital/);assert.match(paper({shots:9,neutralized:2,dead:1}).note.text,/un fallecido y un herido/);assert.match(paper({shots:3,neutralized:1,dead:0}).lead,/hospital/);
 const silent=paper({ghost:true,neutralized:1,dead:1});assert.equal(silent.kind,'murder');assert.match(silent.note.text,/muerte violenta/);
 assert.ok(nightStory({success:true,seconds:60,neutralized:3,dead:1,finished:1}).includes('Uno no se levantará: rematado en el suelo.'));assert.ok(nightStory({success:true,seconds:60,neutralized:2,dead:2}).includes('No se levantará ninguno.'));assert.ok(nightStory({success:true,seconds:60,neutralized:2,dead:0}).includes('Saldrán todos del hospital.'));
});
test('people to bring back stand somewhere they can be reached',()=>{
 for(const job of SIDE_JOBS.filter(j=>j.rescue)){const sim=scenarioById(job.scenario).make({mode:'turns',rescue:job.rescue}),r=sim.state.rescue;assert.ok(sim.geometry.clearWalk(r,r),job.id);assert.match(sim.state.message,new RegExp(job.rescue.name.toLowerCase()));}
});
test('devices asked for exist in the building',()=>{
 for(const job of SIDE_JOBS){const s=scenarioById(job.scenario).make({mode:'turns'}).state.security;if(job.requiresBreaker)assert.ok(s.breakers.some(b=>b.id===job.requiresBreaker.id),job.id);if(job.requiresComputer)assert.ok(s.computers.some(c=>c.id===job.requiresComputer.id),job.id);}
});
