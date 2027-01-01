import test from 'node:test';
import assert from 'node:assert/strict';
import {missionConduct,normalizeConduct,recordConduct,isBrute,redemptionDue,fameNote,encoreAfter} from '../src/companyFame.js';
import {SIDE_JOBS,sideJobOffers,bindSideJob,settleSideJob,normalizeMercenary} from '../src/mercenarySideJobs.js';
import {unmetContractRequirements} from '../src/mercenaryContractRequirements.js';
const LOUD={success:true,clean:false,shots:14,neutralized:4,takedowns:0,funding:'salvage'},CLEAN={success:true,clean:true,shots:0,neutralized:0,takedowns:0,funding:'salvage'};
const brute=(settled,reputation=16,extra={})=>({issued:settled,settled,mercenary:{reputation,conduct:['loud','loud','loud'],...extra}});
test('noise is judged by shots and people hurt, never by silent takedowns',()=>{
 assert.equal(missionConduct(LOUD),'loud');assert.equal(missionConduct(CLEAN),'quiet');
 assert.equal(missionConduct({clean:false,shots:2,neutralized:4,takedowns:4}),'plain');assert.equal(missionConduct(undefined),'plain');
});
test('a tidy company has no record, three noisy jobs of five make a brute, and it wears off',()=>{
 assert.deepEqual(recordConduct([],CLEAN),[]);let c=[];
 for(let i=0;i<2;i++)c=recordConduct(c,LOUD);assert.equal(isBrute(c),false);c=recordConduct(c,LOUD);assert.equal(isBrute(c),true);
 for(let i=0;i<5;i++)c=recordConduct(c,CLEAN);assert.deepEqual(c,[]);
 assert.deepEqual(normalizeConduct(['loud','x',null,'quiet']),['loud','quiet']);assert.deepEqual(normalizeConduct('loud'),[]);
});
test('rough contracts are hidden from everyone else and are all a brute gets',()=>{
 const normal=sideJobOffers({issued:3,settled:3,mercenary:{reputation:100}});assert.ok(normal.length&&normal.every(j=>!j.brute));
 const offers=sideJobOffers(brute(3)).filter(j=>!j.odd);assert.ok(offers.length&&offers.every(j=>j.brute||j.combat||j.plan));
 for(const j of offers.filter(j=>j.brute))assert.equal(fameNote(brute(3),j).kind,'loud');
 for(let n=0;n<6;n++){const rook=SIDE_JOBS.filter(j=>j.brute&&j.client==='Rook').map(j=>fameNote(brute(n),j).text);assert.equal(new Set(rook).size,rook.length);}
 assert.equal(fameNote({settled:3,mercenary:{reputation:100}},normal[0]),null);
});
test('every third operation offers exactly one way back, with its own note',()=>{
 assert.equal(redemptionDue(5),true);const record=brute(5),calm=sideJobOffers(record).filter(j=>!j.brute&&!j.combat&&!j.plan&&!j.odd);
 assert.equal(calm.length,1);assert.ok(['redemption','gentle'].includes(fameNote(record,calm[0]).kind));
});
test('running out of rough work never leaves a brute without offers',()=>{
 const closed=Object.fromEntries(SIDE_JOBS.filter(j=>j.brute||j.combat||j.plan).map((j,i)=>[j.id,{id:j.id,run:i+1,success:true,paid:1}]));
 const offers=sideJobOffers(brute(Object.keys(closed).length,16,{closed})).filter(j=>!j.odd);assert.equal(offers.length,1);assert.ok(!offers[0].brute);
});
const play=(record,id,report)=>{const job=SIDE_JOBS.find(j=>j.id===id),run=record.issued+1,bound=bindSideJob(record,{id,scenario:job.scenario},run);assert.ok(bound.ok);
 return settleSideJob({...record,issued:run,mercenary:bound.state},run,report,{id,scenario:job.scenario});};
test('a clean redemption changes the reputation; a noisy one does not',()=>{
 const record=brute(5),id=sideJobOffers(record).find(j=>!j.brute&&!j.combat).id;
 const good=play(record,id,CLEAN);assert.ok(good.ok);assert.equal(isBrute(good.state.conduct),false);
 assert.equal(isBrute(play(record,id,LOUD).state.conduct),true);
});
test('free operations count too, and the record survives a save',()=>{
 let record={issued:0,settled:0};
 for(let i=1;i<=3;i++){const r=settleSideJob({...record,issued:i},i,LOUD);assert.equal(r.talked,true);record={issued:i,settled:i,mercenary:r.state};}
 assert.equal(isBrute(normalizeMercenary(JSON.parse(JSON.stringify(record.mercenary)),3,3).conduct),true);
 assert.deepEqual(settleSideJob({issued:1,settled:0},1,CLEAN).state.touch,['quiet'],'a tidy night is talked about too');
});
test('a rough contract needs its rivals down as well as the dossier',()=>{
 const job=SIDE_JOBS.find(j=>j.id==='rook-brute-club');
 assert.equal(unmetContractRequirements(job,{success:true,neutralized:2}).length,1);assert.equal(unmetContractRequirements(job,LOUD).length,0);
});

test('a brute is asked to behave: only quiet work pays, and it clears the name',()=>{
 const record=brute(5,0),job=sideJobOffers(record).find(j=>j.gentle);assert.equal(job.id,'rook-gentle-papers');
 assert.match(fameNote(record,job).text,/bestias/);
 const good=play(record,job.id,CLEAN);assert.equal(good.contractSuccess,true);assert.equal(isBrute(good.state.conduct),false);
 assert.equal(play(record,job.id,LOUD).contractSuccess,false);
 assert.ok(!sideJobOffers({issued:5,settled:5,mercenary:{reputation:100}}).some(j=>j.gentle||j.message),'nobody else hears of either');
});
test('ghosts are asked to be heard, and it does not stain their name',()=>{
 const ghosts={issued:4,settled:4,mercenary:{reputation:20,touch:['ghost','quiet','ghost']}},job=sideJobOffers(ghosts).find(j=>j.message);
 assert.ok(job);assert.equal(fameNote(ghosts,job).kind,'message');
 const said=play(ghosts,job.id,{...LOUD,headshots:2});assert.equal(said.contractSuccess,true);assert.deepEqual(said.state.touch,['ghost','quiet','ghost']);assert.equal(said.state.conduct,undefined);
 assert.equal(play(ghosts,job.id,{...LOUD,headshots:1}).contractSuccess,false);assert.equal(play(ghosts,job.id,CLEAN).contractSuccess,false);
});
test('a surprise brings more of the same from the same client, while it is fresh',()=>{
 const clean={success:true,clean:true,shots:0,neutralized:0,takedowns:0},mess={success:true,clean:false,shots:20,neutralized:5,takedowns:0};
 assert.deepEqual(encoreAfter({brute:true,job:{client:'Iris'},report:clean,success:true,run:4}),{kind:'gentle',client:'Iris',run:4});assert.equal(encoreAfter({brute:true,job:{client:'Iris'},report:mess,success:true,run:4}),null);
 assert.equal(encoreAfter({ghosts:true,job:{client:'Iris'},report:mess,success:true,run:4}).client,'Rook');assert.equal(encoreAfter({ghosts:true,asked:true,job:{client:'Rook'},report:mess,success:true,run:4}),null);
 const at=(settled,encore)=>sideJobOffers({issued:settled,settled,mercenary:{reputation:9,encore}}).filter(j=>j.encore);
 const [job]=at(5,{kind:'gentle',client:'Rook',run:5});assert.equal(job.id,'rook-again-gentle');assert.equal(fameNote({settled:5,mercenary:{}},job).kind,'again-gentle');assert.equal(at(7,{kind:'loud',client:'Rook',run:5})[0].id,'rook-again-loud');assert.deepEqual(at(8,{kind:'loud',client:'Rook',run:5}),[]);assert.deepEqual(at(5),[]);
});

test('two fine nights are enough to stop being brutes, seen for a moment or not',()=>{
 const seen={success:true,clean:false,shots:0,neutralized:3,takedowns:3,alarm:false,dead:0};let c=Array(5).fill('loud');
 c=recordConduct(c,seen);assert.equal(isBrute(c),true);assert.equal(isBrute(recordConduct(c,CLEAN)),false);
 for(const not of [{shots:1},{alarm:true},{dead:1},{success:false},{finished:1}])assert.notEqual(missionConduct({...seen,...not}),'quiet');
});
