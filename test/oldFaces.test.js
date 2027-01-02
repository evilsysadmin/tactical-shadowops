import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,bindSideJob,normalizeMercenary,settleSideJob} from '../src/mercenarySideJobs.js';
import {FACES,FACE_FROM,FACE_REST,HUNTER_STARTS,faceById,faceLine,faceOutcome,faceTonight,hunterDue,normalizeFaces,plantFace} from '../src/oldFaces.js';
import {encounterTier} from '../src/encounterTier.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {lastNight,pressStory} from '../src/lastNight.js';
import {weaponDefinition} from '../src/loadout.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),street=job('rook-docks'),paid=job('cipher-bank-intel');
const record=(reputation,more={},settled=0)=>({issued:settled,settled,mercenary:{reputation,...more}});
const make=j=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,rescue:j.rescue,encounterTier:encounterTier({sideJob:j,reputation:40}),encounterSeed:7});
const runs=[...Array(400).keys()].map(i=>i+1);
test('now and then somebody with a name is there, never for beginners, errands or wars',()=>{
 for(const j of [street,paid]){
  const met=runs.map(r=>faceTonight(record(40),j,r)).filter(Boolean);assert.ok(met.length>70&&met.length<160,j.id+' '+met.length);
  assert.ok(met.every(m=>faceById(m.id).side===(j===street?'street':'paid')));assert.equal(new Set(met.map(m=>m.id)).size,3);
 }
 assert.ok(runs.every(r=>!faceTonight(record(FACE_FROM-1),street,r)&&!faceTonight(record(40),job('odd-papers'),r)&&!faceTonight(record(40),job('mantis-war-town'),r)&&!faceTonight(record(40),null,r)));
 assert.deepEqual(faceTonight(record(40),paid,9),faceTonight(record(40),paid,9));
});
test('hunters only go where the crew is being looked for',()=>{
 const count=hunt=>runs.filter(r=>faceById(faceTonight(record(40,{heat:{Londres:90},...(hunt?{hunt}:{})}),paid,r)?.id)?.side==='hunter').length;
 assert.equal(count(null),0);assert.ok(count({id:'recibo',near:2,since:1,city:'Londres'})>100);
});
test('the dead stay dead, and nobody turns up twice in a row',()=>{
 const faces=Object.fromEntries(FACES.filter(f=>f.side==='paid').map((f,i)=>[f.id,{run:20,end:i?'dead':'up'}])),w=record(40,{faces},20);
 const met=runs.filter(r=>r>20).map(r=>[r,faceTonight(w,paid,r)]).filter(([,m])=>m);assert.ok(met.length);
 assert.ok(met.every(([r,m])=>m.id===FACES.find(f=>f.side==='paid').id&&m.last==='up'&&r-20>=FACE_REST));
});
test('he takes a post with his own gun, never the one of the man the job is about, and a save keeps him',()=>{
 for(const f of FACES)for(const j of [street,paid,job('rook-den-catch'),job('mantis-mall-catch')]){
  const s=make(j),g=plantFace(s.state,{id:f.id,last:'down'});assert.ok(g,j.id);assert.ok(weaponDefinition(f.gun));assert.equal(g.inventory.equipment[0].id,f.gun);assert.equal(g.profile.name,f.name);assert.equal(faceLine(g),f.down);
  if(j.plan)assert.notEqual(s.state.guards.indexOf(g),j.plan.guard);
  const copy=make(j);assert.equal(copy.restore(s.snapshot()),true);assert.deepEqual(copy.state.guards[s.state.guards.indexOf(g)].face,g.face);
 }
});
test('a hunter leaves his post and comes looking',()=>{
 const s=make(paid),g=plantFace(s.state,{id:'perdiguera',last:null});s.state.guards.forEach(o=>{if(o!==g){o.hp=0;o.mode='down';o.discovered=true;}});
 const start={x:g.x,y:g.y},near=()=>Math.min(...s.state.agents.map(a=>s.path(g,a)?.length??99)),before=near();let best=before;
 for(let n=0;n<9&&s.state.phase==='active'&&!g.engaged;n++){s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);best=Math.min(best,near());}
 assert.equal(g.face.started,true);assert.ok(best<before||g.engaged,before+' '+best+' '+start.x);assert.equal(hunterDue({...g,hp:0},4),false);
});
test('how it ended is remembered, told once he is dead, and never said of somebody the crew did not meet',()=>{
 const s=make(street),g=plantFace(s.state,{id:'lejia',last:null});assert.equal(faceOutcome(s.state),null);
 g.alerted=true;assert.equal(faceOutcome(s.state).end,'up');g.hp=0;assert.equal(faceOutcome(s.state).end,'down');g.dead=true;s.state.phase='won';
 const report=missionReport(s.state);assert.deepEqual(report.face,{id:'lejia',end:'dead'});
 const w=record(40),bound=bindSideJob(w,{id:street.id,scenario:street.scenario},1),r=settleSideJob({...w,issued:1,mercenary:bound.state},1,{...report,success:true,funding:'salvage'},{id:street.id,scenario:street.scenario});
 assert.ok(r.ok);assert.deepEqual(normalizeMercenary(JSON.parse(JSON.stringify(r.state)),1,1).faces,{lejia:{run:1,end:'dead'}});
 assert.match(pressStory(lastNight({...report,shots:3,neutralized:1},{scenario:street.scenario,job:street,run:1}),street).story.join(' '),/«Lejía»/);
 assert.deepEqual(normalizeFaces({lejia:{run:9,end:'dead'},otro:{run:1,end:'up'},nena:{run:1,end:'x'}},3),{});
});
test('a gang that went down for the crew sends one of its own, likelier each time, and nobody else does',()=>{
 const from=(blamed,faces={})=>runs.map(r=>faceTonight(record(40,{blamed,faces},1),paid,r)).filter(m=>m&&faceById(m.id).side.startsWith('of-')).map(m=>m.id);
 assert.equal(from({}).length,0);const once=from({bikers:1}),often=from({bikers:3});assert.ok(once.length>20&&often.length>once.length*1.7,once.length+' '+often.length);
 assert.deepEqual([...new Set(often)],['tornillo']);assert.deepEqual([...new Set(from({east:2,street:2}))].sort(),['corto','tata']);
 assert.equal(from({bikers:3},{tornillo:{run:1,end:'dead'}}).length,0,'the dead do not come back');
 for(const id of ['tornillo','corto','tata']){const s=make(paid),g=plantFace(s.state,{id,last:null});assert.equal(g.face.hunter,true);assert.ok(hunterDue(g,HUNTER_STARTS));}
});
