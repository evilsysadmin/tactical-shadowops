import test from 'node:test';
import assert from 'node:assert/strict';
import {squadServiceStats} from '../src/squadServiceStats.js';
test('team outcomes are counted once, personal actions are aggregated',()=>{
 const s=squadServiceStats({Vega:{missions:8,successes:6,clean:4,ghostExtractions:2,xp:120,neutralizations:3,hacks:2},Echo:{missions:8,successes:6,clean:4,ghostExtractions:2,xp:50,neutralizations:2,revives:1}});
 assert.equal(s.missions,8);assert.equal(s.successes,6);assert.equal(s.successRate,75);
 assert.equal(s.clean,4);assert.equal(s.ghost,2);assert.equal(s.actions.neutralizations,5);
 assert.equal(s.actions.hacks,2);assert.equal(s.actions.revives,1);
 assert.equal(s.operatives[0].rank,'Agente');assert.equal(s.operatives[1].rank,'Recluta');
});
test('fresh and inconsistent histories never invent squad totals',()=>{
 const empty=squadServiceStats({});assert.equal(empty.missions,0);assert.equal(empty.successRate,null);
 const mismatch=squadServiceStats({Vega:{missions:3,successes:2},Echo:{missions:2,successes:1}});
 assert.equal(mismatch.missions,null);assert.equal(mismatch.successes,null);assert.equal(mismatch.successRate,null);
 const invalid=squadServiceStats({Vega:{missions:1,successes:2},Echo:{missions:1,successes:2}});
 assert.equal(invalid.missions,null);
});

test('squad stats use active roster identity rather than archived callsign career',()=>{
 const s=squadServiceStats({Vega:{missions:50,xp:900},Echo:{missions:5,xp:100},'op-new':{missions:1,xp:10}},[{name:'Vega',serviceId:'op-new'},{name:'Echo',serviceId:'Echo'}]);
 assert.equal(s.operatives[0].xp,10);assert.equal(s.operatives[0].rank,'Recluta');assert.equal(s.missions,null);
});
