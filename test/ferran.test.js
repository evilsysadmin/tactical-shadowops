import test from 'node:test';
import assert from 'node:assert/strict';
import {FERRAN_JOBS,FERRAN_PHOTO,ferranHeat,ferranNeighbour,ferranPrint,patrolsLate} from '../src/ferran.js';
import {SIDE_JOBS,sideJobOffers} from '../src/mercenarySideJobs.js';
import {contractFulfilled,unmetContractRequirements} from '../src/mercenaryContractRequirements.js';
import {looseEnd,settleLooseEnd,LOOSE_ENDS} from '../src/looseEnds.js';
import {pressStory} from '../src/lastNight.js';
import {clientMemoryVoice} from '../src/clientMemoryVoice.js';
import {scenarioById} from '../src/scenarios.js';
import {sanitizeEconomy} from '../src/economy.js';
const ids=FERRAN_JOBS.map(j=>j.id);
const after=(n,extra={})=>({...sanitizeEconomy(null),issued:n,settled:n,balance:100,mercenary:{reputation:40,clients:n?{Ferran:{attempts:n,completed:n,recent:[]}}:{},closed:Object.fromEntries(ids.slice(0,n).map((id,i)=>[id,{id,run:i+1,success:true,paid:100}]))},...extra});
const his=w=>sideJobOffers(w).filter(j=>j.client==='Ferran').map(j=>j.id);
test('he calls one job at a time and stops calling when somebody dies',()=>{
 for(let n=0;n<4;n++)assert.deepEqual(his(after(n)),[ids[n]]);
 const w=after(2);w.mercenary.closed[ids[1]]={id:ids[1],run:2,success:false,paid:0};assert.deepEqual(his(w),[]);
 const job=SIDE_JOBS.find(j=>j.id===ids[0]);assert.ok(contractFulfilled(job,{success:true,dead:0}));assert.deepEqual(unmetContractRequirements(job,{success:true,dead:1}),['ha muerto gente']);
});
test('nothing on screen says what he is before the photograph',()=>{
 for(const j of FERRAN_JOBS)assert.doesNotMatch(j.title+' '+j.brief,/polic|inspector|agente|comisar/i,j.id);
 for(let n=0;n<4;n++)assert.doesNotMatch(clientMemoryVoice(after(n),'Ferran').message,/polic|inspector|comisar/i);
 assert.equal(ferranNeighbour(after(4)),null);assert.match(LOOSE_ENDS[FERRAN_PHOTO].find,/Comisaría/);
});
test('the photograph turns up once, and each answer has its price',()=>{
 const w=after(4);w.mercenary.heat={Barcelona:30};assert.equal(looseEnd(w).id,FERRAN_PHOTO);
 const [back,keep,squeeze]=['back','keep','squeeze'].map(c=>settleLooseEnd(w,FERRAN_PHOTO,c));
 assert.equal(back.record.mercenary.heat.Barcelona,10);assert.equal(keep.record.mercenary.heat.Barcelona,75);assert.equal(keep.record.balance,1500);assert.equal(squeeze.record.mercenary.heat.Barcelona,30);
 assert.deepEqual(his(back.record),['ferran-report']);assert.deepEqual(his(keep.record),[]);assert.deepEqual(his(squeeze.record),[]);assert.deepEqual(his(w),[]);assert.ok(ferranNeighbour(back.record));
});
test('kept quiet he cools the city; squeezed he may lose patience once',()=>{
 const w=c=>({...after(4),looseEnds:{[FERRAN_PHOTO]:c}}),job=FERRAN_JOBS[4];
 assert.deepEqual(ferranHeat({Barcelona:30},{job,record:w('back'),run:5,success:true}),{Barcelona:10});assert.deepEqual(ferranHeat({Barcelona:15},{job,record:w('back'),run:5,success:true}),{});
 assert.deepEqual(ferranHeat({},{job:SIDE_JOBS[0],record:w('squeeze'),run:6,success:true}),{Barcelona:35});assert.deepEqual(ferranHeat({},{job:SIDE_JOBS[0],record:w('squeeze'),run:7,success:true}),{});
});
test('the paper prints an arrest that fits too well, unless somebody died',()=>{
 for(const job of FERRAN_JOBS){const night={version:1,run:3,scenario:job.scenario,job:job.id,success:true,down:0,shots:0};assert.equal(pressStory(night,job).note.from,'Tribunales');assert.equal(ferranPrint(job,{...night,dead:1}),null);}
});
test('patrols take longer on his jobs, and the mission still resumes',()=>{
 const make=late=>scenarioById('hotel-v1').make({mode:'turns',patrolsLate:late}),job=FERRAN_JOBS[3];assert.equal(patrolsLate(job),3);assert.equal(patrolsLate(SIDE_JOBS[0]),0);assert.equal(patrolsLate(null),0);
 const a=make(3);assert.equal(a.state.police.rounds,make(0).state.police.rounds+3);assert.ok(make(3).restore(a.snapshot()));
});
