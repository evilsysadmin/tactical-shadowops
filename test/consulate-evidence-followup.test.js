import test from 'node:test';
import assert from 'node:assert/strict';
import {jobExpenses} from '../src/jobExpenses.js';
import {sideJobOffers,bindSideJob,settleSideJob,sideJobClosure,normalizeMercenary} from '../src/mercenarySideJobs.js';

const source={id:'iris-consulate',scenario:'consulate-v1'};
const next={id:'iris-docks-communications',scenario:'docks-v1'};
const initial={issued:0,settled:0,mercenary:{reputation:30}};
const available=r=>sideJobOffers(r).some(j=>j.id===next.id);
const prepare=()=>{
 const bound=bindSideJob(initial,source,1);assert.ok(bound.ok);
 return {...initial,issued:1,mercenary:bound.state};
};
const complete=(outcome)=>{
 const r=prepare(),s=settleSideJob(r,1,{funding:'salvage',...outcome},source);
 assert.ok(s.ok);
 return {...r,settled:1,mercenary:s.state};
};
test('only clean successful Consulate delivery with secured intel unlocks the one-shot follow-up',()=>{
 assert.equal(available(initial),false);
 assert.equal(available(prepare()),false);
 for(const outcome of [
  {success:true,clean:true},
  {success:true,clean:true,intelSecured:false},
  {success:true,clean:false,intelSecured:true},
  {success:false,clean:true,intelSecured:true}
 ])assert.equal(available(complete(outcome)),false);
 const r=complete({success:true,clean:true,intelSecured:true});
 assert.equal(sideJobClosure(r,source.id).intelSecured,true);
 assert.ok(available(r));
 const bound=bindSideJob(r,next,2);assert.ok(bound.ok);
 const settled=settleSideJob({...r,issued:2,mercenary:bound.state},2,{success:true,clean:true,intelSecured:true,funding:'salvage'},next);
 assert.ok(settled.ok);assert.equal(settled.payment.total,350-jobExpenses({scenario:'docks-v1',pay:350}).total);
 assert.equal(available({...r,issued:2,settled:2,mercenary:settled.state}),false);
});
test('legacy closures never infer extra evidence from success, and true evidence survives normalization',()=>{
 const r=complete({success:true,clean:true,intelSecured:true});
 const raw=JSON.parse(JSON.stringify(r.mercenary));
 const normalized=normalizeMercenary(raw,1,1);
 assert.equal(normalized.closed[source.id].intelSecured,true);
 assert.ok(available({...r,mercenary:normalized}));
 delete raw.closed[source.id].intelSecured;
 assert.equal(available({...r,mercenary:raw}),false);
 delete raw.closed;
 assert.equal(available({...r,mercenary:raw}),false);
});
