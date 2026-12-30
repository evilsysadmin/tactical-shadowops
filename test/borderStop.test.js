import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,bindSideJob,normalizeMercenary,settleSideJob} from '../src/mercenarySideJobs.js';
import {MOST_STOP,borderStop,seenLine,stopChance,stopCost} from '../src/borderStop.js';
import {jobRoute,jobExpenses,normalizeExpenses} from '../src/jobExpenses.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),france=job('rook-club-papers'),valencia=job('rook-docks');
const runs=[...Array(400).keys()].map(i=>i+1),light=['kyonshang','kyonshang'],heavy=['ak47','ak47'];
test('nobody stops you inside Spain; across a border the guns decide the risk',()=>{
 for(const j of SIDE_JOBS)if(!jobRoute(j)?.watch){assert.equal(stopChance(j,heavy),0,j.id);assert.ok(runs.every(r=>borderStop(j,heavy,r)===null));}
 assert.equal(stopChance(valencia,heavy),0);assert.ok(stopChance(france,[])>0&&stopChance(france,[])<stopChance(france,light)&&stopChance(france,light)<stopChance(france,heavy));
 const rate=g=>runs.filter(r=>borderStop(france,g,r)).length/runs.length*100;for(const g of [light,heavy])assert.ok(Math.abs(rate(g)-stopChance(france,g))<8,String(rate(g)));
});
test('every guarded place has its own patrol, and it is the same one after a reload',()=>{
 for(const j of SIDE_JOBS.filter(j=>jobRoute(j)?.watch)){const run=runs.find(r=>borderStop(j,heavy,r)),s=borderStop(j,heavy,run);assert.ok(s.who&&s.where&&s.line&&['road','hall','desert'].includes(s.scene),j.id);assert.deepEqual(borderStop(j,heavy,run),s);assert.ok(s.price>0&&s.price<=s.double&&s.double<=j.pay*MOST_STOP);assert.match(seenLine(s),/fusil/);}
});
test('leaving iron at home can let you through, never the other way round',()=>{
 let freed=0;for(const r of runs){const l=borderStop(france,light,r);if(l)assert.ok(borderStop(france,heavy,r));else if(borderStop(france,heavy,r))freed++;}assert.ok(freed>40);
});
test('a sharp crew talks its way out more often; failing costs double',()=>{
 const stops=wit=>runs.map(r=>borderStop(france,heavy,r,{wit})).filter(Boolean),won=wit=>stops(wit).filter(s=>s.talked).length;assert.ok(won(90)>won(20));
 for(const s of stops(50)){assert.equal(stopCost(s,'talk'),s.talked?0:s.double);assert.equal(stopCost(s,'pay'),s.price);}assert.equal(stopCost(null,'pay'),0);
});
test('what the patrol took is written down on departure and comes off the pay',()=>{
 const pick=france,run=runs.find(r=>r>1&&borderStop(pick,light,r)),stop=borderStop(pick,light,run,{fee:pick.pay}),record={issued:run-1,settled:run-1,mercenary:{reputation:100}};
 const bound=bindSideJob(record,{id:pick.id,scenario:pick.scenario,border:{choice:'pay',wit:50}},run,light);assert.equal(bound.state.active.costs.stop,stop.price);
 const state=normalizeMercenary(JSON.parse(JSON.stringify(bound.state)),run,run-1);assert.equal(state.active.costs.stop,stop.price);
 const done=settleSideJob({issued:run,settled:run-1,mercenary:state},run,{success:true,funding:'salvage',clean:true,shots:0,intelSecured:true,computers:['computer-security'],computerIds:['computer-security']},{id:pick.id,scenario:pick.scenario});
 assert.ok(done.payment.items.some(i=>i.label==='Control'&&i.credits===-stop.price));
 assert.equal(normalizeExpenses({travel:30,stop:9999},250),null);assert.equal(normalizeExpenses({stop:-1},250),null);
});
test('the real money is abroad: once the trip is paid it still beats staying in Spain',()=>{
 const net=j=>j.pay-jobExpenses(j,light).total-Math.round(stopChance(j,light)/100*(borderStop(j,light,runs.find(r=>borderStop(j,light,r)))?.price??0));
 const home=SIDE_JOBS.filter(j=>!jobRoute(j)?.watch),away=SIDE_JOBS.filter(j=>jobRoute(j)?.watch);
 for(const far of away)for(const near of home.filter(j=>!!j.brute===!!far.brute&&j.minReputation<=far.minReputation&&!j.encore&&j.client!=='Ferran'&&!j.id.startsWith('helix-')))assert.ok(net(far)>net(near),far.id+' '+net(far)+' vs '+near.id+' '+net(near));
});
