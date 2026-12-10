import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveSideJobSelection,sideJobLaunchUrl,sideJobSaveMatches,sideJobSettlement} from '../src/mercenaryMissionContext.js';
const job={id:'rook-warehouse',scenario:'warehouse-v1'},catalog=[job];
const select=q=>resolveSideJobSelection(new URLSearchParams(q),job.scenario,catalog);
test('paid selection requires matching scenario and cannot overlap main campaign',()=>{
 assert.deepEqual(select(''),{requested:false,job:null});
 assert.deepEqual(select('sidejob=rook-warehouse'),{requested:true,job});
 for(const query of ['sidejob=bad','sidejob=rook-warehouse&stage=1','sidejob=rook-warehouse&followup=iris','sidejob=rook-warehouse&campaign=black-ledger','sidejob=rook-warehouse&sidejob=rook-warehouse'])
  assert.deepEqual(select(query),{requested:true,job:null});
 assert.equal(resolveSideJobSelection(new URLSearchParams('sidejob=rook-warehouse'),'lab-v1',catalog).job,null);
});
test('launch drops stale campaign, difficulty and operation parameters',()=>{
 const url=new URL(sideJobLaunchUrl('https://example.test/game?campaign=black-ledger&stage=1&followup=iris&op=1234&ex=alt&sec=high&difficulty=hard&keep=yes',job));
 assert.deepEqual(Object.fromEntries(url.searchParams),{keep:'yes',scenario:job.scenario,sidejob:job.id});
});
test('resume requires a live matching canonical wallet run',()=>{
 const saved={scenario:job.scenario,sideJobId:job.id,economyRun:3};
 const wallet={issued:3,settled:2,mercenary:{active:{id:job.id,run:3}}};
 assert.equal(sideJobSaveMatches(saved,select('sidejob=rook-warehouse'),wallet),true);
 assert.equal(sideJobSaveMatches(saved,select(''),wallet),false);
 assert.equal(sideJobSaveMatches(saved,select('sidejob=bad'),wallet),false);
 assert.equal(sideJobSaveMatches({...saved,sideJobId:undefined},select('sidejob=rook-warehouse'),wallet),false);
 assert.equal(sideJobSaveMatches({...saved,sideJobId:undefined},select(''),wallet),false);
 assert.equal(sideJobSaveMatches(saved,select('sidejob=rook-warehouse'),{...wallet,settled:3}),false);
 assert.equal(sideJobSaveMatches(saved,select('sidejob=rook-warehouse'),{...wallet,issued:4}),false);
 assert.equal(sideJobSaveMatches({scenario:job.scenario,economyRun:2},select(''),wallet),true);
});
test('defeat before collecting the objective retains patron context without inventing success',()=>{
 const report={success:false,aborted:true};
 assert.deepEqual(sideJobSettlement(report,job),{report:{...report,funding:'salvage'},context:{id:job.id,scenario:job.scenario}});
 assert.deepEqual(report,{success:false,aborted:true});
 assert.deepEqual(sideJobSettlement(report,null),{report,context:undefined});
});
