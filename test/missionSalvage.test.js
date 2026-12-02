import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {guardSalvage,objectiveSalvage,collectedSalvage,addExtractedSalvage} from '../src/missionSalvage.js';
import {beginEconomyRun,settleEconomyRun,readEconomy} from '../src/economy.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
test('real search records recoverable gear once; save and undo preserve the rule',()=>{
 const sim=makeSim(MAP,{mode:'turns'});
 const a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{x:a.x+.2,y:a.y,hp:0,mode:'down'});
 assert.deepEqual(sim.previewSearch(0).salvage,guardSalvage(0));
 assert.ok(sim.searchBody(0));assert.equal(sim.searchBody(0),false);
 assert.deepEqual(collectedSalvage(sim.state),guardSalvage(0));
 const saved=sim.snapshot(),fresh=makeSim(MAP,{mode:'turns'});
 assert.ok(fresh.restore(saved));assert.deepEqual(collectedSalvage(fresh.state),guardSalvage(0));
 assert.equal(fresh.searchBody(0),false);
 assert.ok(sim.undo());assert.deepEqual(collectedSalvage(sim.state),[]);
 assert.ok(sim.searchBody(0));
 sim.state.phase='won';
 assert.deepEqual(missionReport(sim.state).salvage,guardSalvage(0));
});
test('legacy searched bodies and living guards never generate retroactive loot',()=>{
 assert.deepEqual(collectedSalvage({guards:[{hp:0,searched:true},{hp:10,searched:true,salvageRecovered:true}]}),[]);
});
test('extraction credits finite stock exactly once; failed extraction and failed writes grant nothing',()=>{
 const s=storage(),loot=guardSalvage(2),id=beginEconomyRun(s);
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(settleEconomyRun(bad,id,{success:true,salvage:loot}).accepted,false);
 assert.equal(readEconomy(s).equipmentUnits.weapons.sidearm,undefined);
 const result=settleEconomyRun(s,id,{success:true,salvage:loot});
 assert.equal(result.accepted,true);
 assert.equal(result.record.equipmentUnits.weapons.sidearm,1);
 assert.equal(result.record.equipmentUnits.accessories.optic,1);
 assert.equal(settleEconomyRun(s,id,{success:true,salvage:loot}).accepted,false);
 const next=beginEconomyRun(s);assert.ok(settleEconomyRun(s,next,{success:false,salvage:loot}).accepted);
 assert.equal(readEconomy(s).equipmentUnits.weapons.sidearm,1);
});
test('invalid equipment, basic grant and overflow are rejected without mutation',()=>{
 const units={weapons:{sidearm:Number.MAX_SAFE_INTEGER},accessories:{}};
 for(const entry of [{group:'weapons',id:'unknown',quantity:1},{group:'weapons',id:'kyonshang',quantity:1},{group:'weapons',id:'sidearm',quantity:1},{group:'accessories',id:'optic',quantity:-1}])assert.equal(addExtractedSalvage(units,[entry]),null);
 assert.equal(units.weapons.sidearm,Number.MAX_SAFE_INTEGER);
});

test('noncombat objective recovery survives reload and cannot be collected twice',()=>{
 const sim=makeSim(MAP);
 sim.state.paused=false;
 const agent=sim.state.agents[0];
 Object.assign(agent,sim.objective);
 sim.tick(.01);
 assert.equal(sim.state.carrier,0);
 assert.equal(sim.state.objectiveSalvageRecovered,true);
 assert.deepEqual(collectedSalvage(sim.state),objectiveSalvage('primary'));
 const fresh=makeSim(MAP);
 assert.ok(fresh.restore(sim.snapshot()));
 fresh.state.paused=false;fresh.state.carrier=null;
 Object.assign(fresh.state.agents[0],fresh.objective);
 fresh.tick(.01);
 assert.deepEqual(collectedSalvage(fresh.state),objectiveSalvage('primary'));
 fresh.state.agents.forEach(a=>Object.assign(a,fresh.exit));
 fresh.tick(.01);
 assert.equal(fresh.state.phase,'won');
 const report=missionReport(fresh.state);
 assert.equal(report.neutralized,0);assert.equal(report.shots,0);
 const s=storage(),id=beginEconomyRun(s);
 assert.ok(settleEconomyRun(s,id,report).accepted);
 assert.equal(readEconomy(s).equipmentUnits.accessories.optic,1);
});
test('optional objective material requires actual collection and never grants legacy loot',()=>{
 const state={guards:[],intel:{collected:true}};
 assert.deepEqual(collectedSalvage(state),[]);
 state.intelSalvageRecovered=true;
 assert.deepEqual(collectedSalvage(state),objectiveSalvage('intel'));
 state.intel.collected=false;
 assert.deepEqual(collectedSalvage(state),[]);
});
test('same item recovered from bodies and objective is aggregated into finite stock',()=>{
 const state={guards:[{}, {}, {hp:0,searched:true,salvageRecovered:true}],objectiveSalvageRecovered:true};
 assert.equal(collectedSalvage(state).find(x=>x.id==='optic').quantity,2);
});
