import test from 'node:test';
import assert from 'node:assert/strict';
import {missionReport,MEDALS} from '../src/report.js';
const base=over=>({phase:'won',time:90,agents:[{hp:100,maxHp:100,record:{}},{hp:100,maxHp:100,record:{}}],compromised:false,playerShots:0,neutralized:0,alert:0,bodiesFound:0,lockdownEvents:0,bodiesStashed:0,...over});
const ids=r=>r.medals.map(m=>m.id).sort();
test('a quiet run with no takedowns earns ghost and pacifist',()=>{
 assert.deepEqual(ids(missionReport(base())),['ghost','pacifist']);
});
test('tools used during the mission show up as distinctions',()=>{
 const r=missionReport(base({neutralized:2,bodiesStashed:2,disguises:1,ventCrawls:2,blackouts:1,keycardOpens:1,smokesThrown:1}));
 assert.deepEqual(ids(r),['blackout','crawler','ghost','infiltrator','master-key','no-trace','smoke-screen']);
});
test('rescuing a downed teammate earns no one left behind',()=>{
 assert.ok(ids(missionReport(base({rescues:1}))).includes('no-one-left'));
 assert.ok(!ids(missionReport(base({rescues:1,phase:'failed'}))).includes('no-one-left'));
});
test('failed missions and found bodies withhold distinctions',()=>{
 assert.deepEqual(missionReport(base({phase:'failed',ventCrawls:1})).medals,[]);
 assert.ok(!ids(missionReport(base({neutralized:1,bodiesStashed:1,bodiesFound:1}))).includes('no-trace'));
});
test('medal score stays untouched',()=>{
 assert.equal(missionReport(base()).score,missionReport(base({ventCrawls:3,disguises:1})).score);
 assert.equal(new Set(MEDALS.map(m=>m.id)).size,MEDALS.length);
});

test('surgical operation requires secured secondary intelligence and a ghost extraction',()=>{
 const intel={collected:true};
 const has=changes=>ids(missionReport(base(changes))).includes('ghost-intel');
 assert.equal(has({intel}),true);
 for(const changes of [{},{intel:{collected:false}},{intel,compromised:true},{intel,playerShots:1},{intel,bodiesFound:1},{intel,lockdownEvents:1},{intel,phase:'failed'}])assert.equal(has(changes),false);
 assert.equal(missionReport(base({intel})).score,missionReport(base()).score);
});
