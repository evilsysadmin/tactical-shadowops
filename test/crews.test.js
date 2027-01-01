import test from 'node:test';
import assert from 'node:assert/strict';
import {CREWS,ALL_ENEMY_PROFILES,createEnemyProfile,isUnderworld} from '../src/enemyProfiles.js';
import {encounterTier,STREET_REPUTATION_LIMIT,BUDGET_REPUTATION_LIMIT} from '../src/encounterTier.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
import {weaponDefinition} from '../src/loadout.js';
import {steelOf,mostlySteel} from '../src/rivalSteel.js';
import {threatAssessment} from '../src/briefingView.js';
import {guardShaken} from '../src/guardMorale.js';
import {crewWording} from '../src/crewWording.js';

test('every crew post is a known profile with a real weapon, stable for one seed',()=>{
 const ids=ALL_ENEMY_PROFILES.map(p=>p.id);
 for(const [tier,pattern] of Object.entries(CREWS))for(const role of ['baseline','reinforcement'])for(let i=0;i<8;i++)for(const seed of [0,7,4821]){
  const e=createEnemyProfile(i,{tier,seed,role});
  assert.ok(ids.includes(e.profile.id));if(e.steel){assert.ok(steelOf(e)&&(role==='baseline'||mostlySteel(e.profile.id))&&!e.inventory.rounds);assert.deepEqual(createEnemyProfile(i,{tier,seed,role}),e);continue;}const {id}=e.inventory.equipment[0];
  if(role==='baseline')assert.equal(e.profile.id,pattern[i%pattern.length]);
  assert.ok(weaponDefinition(id));assert.equal(e.inventory.roundsCaliber,weaponDefinition(id).caliber);
  assert.ok(Number.isInteger(e.inventory.weaponConditions[id][0]));
  assert.deepEqual(createEnemyProfile(i,{tier,seed,role}),e);
 }
});
test('sites bring their own people; the campaign and the lab keep the elite detail',()=>{
 const rep=BUDGET_REPUTATION_LIMIT,street=STREET_REPUTATION_LIMIT-1;
 for(const [scenario,crew] of [['bank-v1','private'],['hotel-v1','hotel'],['consulate-v1','consulate'],['docks-v1','garrison'],['lab-v1','professional'],['black-envelope','professional'],['__proto__','professional']]){
  assert.equal(encounterTier({scenario,reputation:rep}),crew);
  assert.equal(encounterTier({scenario,reputation:street}),'street');
  assert.equal(encounterTier({scenario,reputation:rep-1}),crew+':budget');
  assert.equal(encounterTier({scenario,campaignStage:0,reputation:rep}),'professional');
  assert.equal(encounterTier({scenario,followup:'cipher',reputation:rep}),'professional');
 }
 assert.deepEqual(SIDE_JOBS.filter(j=>j.crew&&!j.odd&&j.crew!=='debut').map(j=>[j.id,encounterTier({sideJob:j})]),[['rook-docks-debt','bikers'],['rook-docks-radio','bikers'],['rook-club-papers','bikers'],['rook-club-lights','bikers'],['rook-den-strongbox','bikers'],['rook-brute-club','bikers'],['rook-brute-docks','bikers'],['rook-brute-last','bikers'],['rook-again-loud','bikers'],['rook-club-locked','bikers'],['rook-gift-drawer','bikers'],['rook-big-brother','bikers'],['rook-other-mess','bikers'],['rook-den-catch','bikers'],['mantis-town-catch','warband'],['mantis-war-town','warband'],['mantis-war-fort','warband'],['mantis-war-mine','warband']]);
 assert.equal(encounterTier({sideJob:SIDE_JOBS.find(j=>j.id==='cipher-bank-intel'),reputation:30}),'private');
});
test('crews deploy on their maps and survive a save; the briefing names them',()=>{
 for(const [id,encounter,expected] of [['bank-v1','private',/seguridad privada/],['consulate-v1','consulate',/soldados/],['docks-v1','bikers',/moteros/]]){
  const make=()=>scenarioById(id).make({mode:'turns',encounterTier:encounter,encounterSeed:5}),sim=make(),other=make();
  assert.ok(sim.state.guards.filter(g=>!g.outside).every((g,i)=>g.profile.id===CREWS[encounter][i%4]));
  assert.ok(other.restore(sim.snapshot()));assert.deepEqual(other.state.guards.map(g=>g.profile),sim.state.guards.map(g=>g.profile));
  assert.match(threatAssessment(sim.state).note,expected);
 }
});
test('site guards break like a patrol, a bodyguard steadies them; only outlaws are a gang',()=>{
 const g=id=>({hp:100,profile:{id}}),fallen={hp:0},all=()=>true;
 assert.equal(guardShaken(g('private-guard'),[fallen],all),true);
 assert.equal(guardShaken(g('private-guard'),[fallen,g('bodyguard')],all),false);
 assert.equal(guardShaken(g('soldier'),[fallen],all),false);
 assert.equal(guardShaken(g('bodyguard'),[fallen,fallen,{hp:0}],all),false);
 assert.ok(isUnderworld('biker'));assert.ok(!isUnderworld('soldier'));
 assert.equal(crewWording('Un vigilante.',[g('biker')]),'Un pandillero.');
 assert.equal(crewWording('Un vigilante.',[g('private-guard')]),'Un vigilante.');
});
