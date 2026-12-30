import test from 'node:test';
import assert from 'node:assert/strict';
import {askedPay} from './owed.js';
import {CHANGERS,CUTS,MONEY,changerName,exchangeCut,foreignMoney,inTheirMoney} from '../src/currency.js';
import {LOCAL_BROKERS} from '../src/localBrokers.js';
import {SIDE_JOBS,bindSideJob,settleSideJob} from '../src/mercenarySideJobs.js';
import {jobSite} from '../src/worldMap.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),hold=job('cipher-radio-hold');
test('euro towns pay in euros and nobody takes a slice',()=>{
 for(const j of SIDE_JOBS){const abroad=Object.hasOwn(MONEY,jobSite(j).city);assert.equal(!!foreignMoney(j),abroad,j.id);if(!abroad){assert.equal(inTheirMoney(j,j.pay),null);assert.equal(exchangeCut(j,j.pay),0);}}
 assert.equal(foreignMoney(job('rook-club-papers')),null,'Perpiñán');
});
test('every changer is the contact who keeps the counter in that town',()=>{
 for(const [city,id] of Object.entries(CHANGERS))assert.ok(LOCAL_BROKERS.find(b=>b.id===id).cities.includes(city),city);
});
test('the client pays in local money, rounded like people do',()=>{
 assert.equal(inTheirMoney(hold,740),'86.600 RSD');assert.equal(inTheirMoney({scenario:'mall-v1'},830),'1.410.000 ARS');assert.equal(inTheirMoney({scenario:'sahel-mine-v1'},1150),'1.320 USD');
});
test('the better they know you, the smaller the slice',()=>{
 const cut=trust=>exchangeCut(hold,1000,{brokerTies:{goran:{trust}}});assert.deepEqual([cut(0),cut(3),cut(7)],CUTS.map(c=>c*1000));
 assert.equal(exchangeCut(job('mantis-war-mine'),1000,{brokerTies:{goran:{trust:10}}}),150,'nobody you know there');
});
test('no names before meeting them, and the slice is taken on payment',()=>{
 assert.equal(changerName(hold,{}),null);assert.equal(changerName(hold,{brokerTies:{goran:{trust:1}}}),'Goran');
 const record={issued:0,settled:0,mercenary:{reputation:100},brokerTies:{goran:{trust:3}}},bound=bindSideJob(record,{id:hold.id,scenario:hold.scenario},1,[]);
 assert.equal(bound.state.active.costs.cut,Math.floor(askedPay(record,hold)*.1));
 const lost=settleSideJob({issued:1,settled:0,mercenary:bound.state},1,{success:false,funding:'salvage'},{id:hold.id,scenario:hold.scenario});assert.equal(lost.payment.total,0);
});
