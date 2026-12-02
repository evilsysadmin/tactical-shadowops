import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {guardSalvage,collectedSalvage,addExtractedSalvage} from '../src/missionSalvage.js';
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
