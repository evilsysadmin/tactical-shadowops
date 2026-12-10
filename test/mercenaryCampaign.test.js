import test from 'node:test';
import assert from 'node:assert/strict';
import {CONTRACTS,newCampaign,availableContracts,acceptContract,settleContract} from '../src/mercenaryCampaign.js';

const ids = s => availableContracts(s).map(c=>c.id);
const finish = (s,extracted=true,objectiveComplete=true) =>
  settleContract(s,{runId:s.active.runId,extracted,objectiveComplete});

test('new company has tight funds, no reputation and simple main/side work',()=>{
  const s=newCampaign();
  assert.equal(s.credits,180);
  assert.equal(s.reputation,0);
  assert.deepEqual(ids(s),['ledger-01','side-warehouse']);
  assert.throws(()=>acceptContract(s,'ledger-03'));
});
test('main storyline advances without side-job grinding',()=>{
  let s=newCampaign();
  for(const id of ['ledger-01','ledger-02','ledger-03']){
    assert.ok(ids(s).includes(id));
    s=finish(acceptContract(s,id));
    assert.ok(!ids(s).includes(id));
  }
  assert.deepEqual(s.completedMain,['ledger-01','ledger-02','ledger-03']);
  assert.ok(ids(s).includes('side-docks'));
});
test('side jobs can repeat and cannot unlock story by themselves',()=>{
  let s=newCampaign();
  for(let i=0;i<4;i++) s=finish(acceptContract(s,'side-warehouse'));
  assert.equal(s.reputation,12);
  assert.equal(s.credits,540);
  assert.deepEqual(s.completedMain,[]);
  assert.deepEqual(ids(s),['ledger-01','side-warehouse','side-docks']);
});
test('objective and successful extraction are both needed for payment',()=>{
  for(const [extracted,objective] of [[false,false],[false,true],[true,false]]){
    const s=finish(acceptContract(newCampaign(),'ledger-01'),extracted,objective);
    assert.equal(s.credits,180);
    assert.equal(s.reputation,0);
    assert.deepEqual(s.completedMain,[]);
    assert.ok(ids(s).includes('ledger-01'));
  }
});
test('a single active run, stale/replayed settlements rejected even after serialization',()=>{
  const original=newCampaign();
  const active=acceptContract(original,'ledger-01');
  assert.equal(original.active,null);
  assert.deepEqual(availableContracts(active),[]);
  assert.throws(()=>acceptContract(active,'side-warehouse'));
  assert.throws(()=>settleContract(active,{runId:2,extracted:true,objectiveComplete:true}));
  assert.throws(()=>settleContract(active,{runId:1,extracted:1,objectiveComplete:true}));
  const settled=JSON.parse(JSON.stringify(finish(active)));
  assert.equal(settled.credits,320);
  assert.throws(()=>settleContract(settled,{runId:1,extracted:true,objectiveComplete:true}));
  const next=acceptContract(settled,'ledger-02');
  assert.throws(()=>settleContract(next,{runId:1,extracted:true,objectiveComplete:true}));
});
test('contract definitions have unique IDs and valid prerequisites',()=>{
  const set=new Set(CONTRACTS.map(c=>c.id));
  assert.equal(set.size,CONTRACTS.length);
  for(const c of CONTRACTS){
    assert.ok(!c.requires || set.has(c.requires));
    assert.ok(Number.isSafeInteger(c.pay) && c.pay>0);
    assert.ok(c.intelConfidence>=0 && c.intelConfidence<=100);
  }
});
