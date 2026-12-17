import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {restoreIssuedPersonnelMission} from '../src/personnelDeployment.js';
const setup=()=>makeSim(MAP,{mode:'turns'});
const wallet={issued:5,settled:4,personnelDeployment:{version:1,run:5,companyRevision:2,positions:[
 {slot:'Vega',serviceId:'merc-marea'},{slot:'Echo',serviceId:'Echo'}
]}};
const saved=()=>{
 const sim=setup();
 sim.state.agents[0].serviceId='merc-marea';
 sim.state.agents[0].hp=63;
 return {economyRun:5,personnelBound:true,sim:sim.snapshot()};
};
test('real simulation restores a mercenary in the issued seat rather than substituting Vega',()=>{
 const sim=setup();
 assert.ok(restoreIssuedPersonnelMission(sim,saved(),wallet));
 assert.equal(sim.state.agents[0].serviceId,'merc-marea');
 assert.equal(sim.state.agents[0].hp,63);
});
test('wrong run, closed wallet, stripped identity or missing binding never restore a bound save',()=>{
 const wrong=saved();
 delete wrong.sim.state.agents[0].serviceId;
 for(const [snap,economy] of [[{...saved(),economyRun:4},wallet],[saved(),{...wallet,settled:5}],[wrong,wallet],[saved(),{issued:5,settled:4}],[saved(),{...wallet,personnelDeployment:null}]]){
  const sim=setup(),before=sim.snapshot();
  assert.equal(restoreIssuedPersonnelMission(sim,snap,economy),false);
  assert.deepEqual(sim.snapshot(),before);
 }
});
test('legacy saves still use the existing roster validator',()=>{
 const sim=setup(),data={economyRun:1,sim:setup().snapshot()};
 assert.ok(restoreIssuedPersonnelMission(sim,data,{issued:1,settled:0}));
});
