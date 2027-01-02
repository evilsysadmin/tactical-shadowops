import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,bindSideJob,normalizeMercenary,settleSideJob} from '../src/mercenarySideJobs.js';
import {NEAR_MOST,QUIET,TRICK_ODDS,TRICK_PAPERS,TRICK_PRICE,huntAfter,huntChoice,huntFacts,huntPrice,hunterTonight,normalizeHunt} from '../src/bounty.js';
import {HUNTER_ARRIVES,hunterNotice,faceOutcome,faceTonight,plantFace} from '../src/oldFaces.js';
import {FACE_FROM,HUNTED_AT} from '../src/oldFaces.js';
import {encounterTier} from '../src/encounterTier.js';
import {scenarioById} from '../src/scenarios.js';
const paid=SIDE_JOBS.find(j=>j.id==='cipher-bank-intel'),runs=[...Array(300).keys()].map(i=>i+1);
const loud={success:true,clean:false},base={job:paid,report:loud,heat:{Londres:70},reputation:40,city:'Londres'};
const on=(more={})=>({id:'recibo',near:1,since:3,city:'Londres',...more});
const wallet=(hunt,more={})=>({issued:9,settled:9,balance:2000,mercenary:{reputation:40,heat:{Londres:60},hunt},...more});
test('nobody is sent after a small or a quiet crew',()=>{
 const sent=more=>runs.filter(r=>huntAfter(null,{...base,run:r,...more})).length;
 assert.ok(sent({})>90&&sent({})<180,String(sent({})));assert.equal(sent({reputation:FACE_FROM-1}),0);assert.equal(sent({heat:{Londres:HUNTED_AT-1}}),0);
 assert.equal(sent({report:{...loud,combatZone:true}}),0);assert.equal(sent({job:{...paid,odd:true}}),0);
 assert.deepEqual(new Set(runs.map(r=>huntAfter(null,{...base,run:r})?.id).filter(Boolean)),new Set(['recibo','perdiguera']));
 assert.equal(runs.filter(r=>huntAfter(null,{...base,run:r,faces:{recibo:{end:'dead'},perdiguera:{end:'dead'}}})).length,0);
});
test('noise brings them closer, silence does not, and a cold trail is dropped',()=>{
 const two=huntAfter(on(),{...base,run:10,city:'Marsella'});assert.equal(two.near,2);assert.equal(two.city,'Marsella');
 assert.equal(huntAfter(on({near:NEAR_MOST}),{...base,run:10}).near,NEAR_MOST);assert.equal(huntAfter(on(),{...base,run:10,report:{success:true,clean:true}}).near,1);
 assert.deepEqual(huntAfter(on(),{...base,run:10,heat:{}}),{quiet:10+QUIET.cold});assert.equal(huntAfter({quiet:20},{...base,run:10}).quiet,20);
});
test('dead is the end, down comes back dearer, and standing stays close',()=>{
 const met=end=>huntAfter(on({near:3}),{...base,run:10,report:{...loud,face:{id:'recibo',end}}});
 assert.deepEqual(met('dead'),{quiet:10+QUIET.dead});assert.equal(met('down').near,1);assert.equal(met('up').near,2);
 assert.ok(huntPrice(wallet(met('down')))>huntPrice(wallet(on())));
});
test('the closer, the likelier to walk in tonight',()=>{
 const count=near=>runs.filter(r=>hunterTonight(wallet(on({near})),r)).length;
 assert.ok(count(1)<count(2)&&count(2)<count(3));assert.equal(count(3),runs.length);
 const t=faceTonight(wallet(on({near:3})),paid,10);assert.deepEqual(t,{id:'recibo',last:null,arrives:true});
});
test('paying, fooling and waiting',()=>{
 const w=wallet(on({near:2})),facts=huntFacts(w);assert.equal(facts.news,true);assert.match(facts.words,/Londres/);
 const pay=huntChoice(w,'pay');assert.equal(pay.record.balance,2000-facts.price);assert.deepEqual(pay.record.mercenary.hunt,{quiet:9+QUIET.paid});assert.equal(huntFacts(pay.record),null);
 assert.equal(huntChoice({...w,balance:10},'pay').reason,'funds');assert.equal(huntChoice({...w,balance:10},'trick').reason,'funds');
 const wait=huntChoice(w,'wait');assert.equal(huntFacts(wait.record).news,false);assert.equal(wait.record.balance,2000);
 const tried=runs.map(r=>huntChoice({...w,issued:r+9,settled:r+9},'trick')),ok=tried.filter(t=>t.outcome==='fooled');assert.ok(ok.length>110&&ok.length<190,String(ok.length));
 const bad=tried.find(t=>t.outcome==='caught');assert.equal(bad.record.mercenary.hunt.near,NEAR_MOST);assert.equal(bad.record.balance,2000-TRICK_PRICE);assert.equal(huntFacts(bad.record).trick,null);assert.equal(huntChoice(bad.record,'trick').accepted,false);
 const papers={next:2,items:[{id:1,kind:'businessman',burn:0}],worn:1};if(huntFacts({...w,papers}).trick.papers){assert.equal(huntFacts({...w,papers}).trick.odds,TRICK_PAPERS);assert.ok(huntChoice({...w,papers},'trick').record.papers.items[0].burn>0);}assert.equal(facts.trick.odds,TRICK_ODDS);
});
test('a save keeps the trail and throws away nonsense',()=>{
 assert.deepEqual(normalizeHunt(on({near:2,told:2}),9),on({near:2,told:2}));
 for(const bad of [null,{},on({id:'lejia'}),on({near:9}),on({since:99}),on({city:'<b>'}),{quiet:900}])assert.equal(normalizeHunt(bad,9),null);
 const w={issued:0,settled:0,mercenary:{reputation:40,heat:{Londres:80}}};let seen=0;
 for(let run=1;run<30;run++){const r={...w,issued:run-1,settled:run-1},b=bindSideJob(r,{id:paid.id,scenario:paid.scenario},run),s=settleSideJob({...r,issued:run,mercenary:b.state},run,{success:true,clean:false,shots:4,alert:1,funding:'salvage'},{id:paid.id,scenario:paid.scenario});if(s.state?.hunt){seen++;assert.deepEqual(normalizeMercenary(JSON.parse(JSON.stringify(s.state)),run,run).hunt,s.state.hunt);}}
 assert.ok(seen>0);
});
test('he walks in from the street halfway through, and a save in between keeps him outside',()=>{
 const make=()=>scenarioById(paid.scenario).make({mode:'turns',plan:paid.plan,encounterTier:encounterTier({sideJob:paid,reputation:40}),encounterSeed:7});
 const s=make(),g=plantFace(s.state,{id:'recibo',last:null,arrives:true});s.state.guards.forEach(o=>{if(o!==g){o.hp=0;o.mode='down';o.discovered=true;}});
 assert.equal(g.outside,true);assert.equal(faceOutcome(s.state),null);
 const turn=()=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
 while(s.state.turn.round<HUNTER_ARRIVES-1)turn();assert.equal(g.outside,true);assert.match(hunterNotice(s.state),/COCHE/);
 const copy=make();assert.equal(copy.restore(s.snapshot()),true);assert.equal(copy.state.guards[s.state.guards.indexOf(g)].outside,true);
 turn();assert.ok(!g.outside);assert.match(hunterNotice(s.state),/RECIBO/);assert.ok(Math.hypot(g.x-s.exit.x,g.y-s.exit.y)<7);const near=()=>Math.min(...s.state.agents.map(a=>s.path(g,a)?.length??99));let best=near();
 for(let n=0;n<5&&!g.engaged;n++){turn();best=Math.min(best,near());}assert.ok(g.engaged||best<=3,String(best));
});
