import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {BLEED} from '../src/noise.js';
const toPlayer=s=>{for(let i=0;i<400&&s.state.turn.stage!=='player';i++)s.tick(.05);};
function shot(s,a){a.hp=0;s.state.agents.indexOf(a);}
function downed(mode='turns'){
 const s=makeSim(MAP,{mode});s.state.combatRollSeed=11848;s.sealDeployment();const [a,b]=s.state.agents;
 for(const g of s.state.guards){g.hp=0;g.mode='down';g.discovered=true;g.missed=true;}
 a.x=2.5;a.y=4.5;b.x=3.3;b.y=4.5;
 // Down Echo the way hostile fire does.
 const t=s.state.guards[0];Object.assign(t,{hp:100,mode:'combat',engaged:true,x:6.5,y:4.5,cooldown:0});
 b.hp=1;return {s,a,b,t};
}
test('an operative at 0 HP is downed, not lost, and can be revived',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const [a,b]=s.state.agents;a.x=2.5;a.y=4.5;b.x=3.3;b.y=4.5;
 s.restore({...s.snapshot(),state:{...s.snapshot().state,agents:s.snapshot().state.agents.map((o,i)=>i===1?{...o,hp:0,downed:true,bleed:BLEED.rounds}:o)}});
 const [va,vb]=s.state.agents;assert.equal(s.state.phase,'active');
 const plan=s.previewRevive(0);assert.equal(plan.ok,true);assert.equal(plan.ap,2);assert.equal(plan.target,1);
 assert.equal(s.revive(0),true);assert.equal(vb.hp,BLEED.reviveHp);assert.equal(vb.downed,false);assert.equal(va.loadout.medkits,0);assert.equal(va.ap,4);
 assert.equal(s.previewRevive(0).reason,'none');
});
test('hostile fire downs the operative and drops the dossier where it fell',()=>{
 const {s,b,t}=downed('realtime');s.state.carrier=1;s.state.paused=false;
 for(let i=0;i<40&&b.hp>0;i++)s.tick(.1);
 assert.equal(b.hp,0);assert.equal(b.downed,true);assert.equal(s.state.phase,'active');assert.equal(s.state.carrier,null);
 assert.ok(Math.hypot(s.objective.x-b.x,s.objective.y-b.y)<1e-9);
});
test('a downed operative bleeds out after its rounds',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();for(const g of s.state.guards){g.hp=0;g.mode='down';g.discovered=true;g.missed=true;}
 const b=s.state.agents[1];b.hp=0;b.downed=true;b.bleed=BLEED.rounds;
 for(let r=0;r<BLEED.rounds;r++){assert.equal(s.state.phase,'active','round '+r);s.endTurn();toPlayer(s);}
 assert.equal(s.state.phase,'failed');
});
test('no revive without a medkit or out of reach',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const [a,b]=s.state.agents;a.x=2.5;a.y=4.5;b.x=3.3;b.y=4.5;b.hp=0;b.downed=true;b.bleed=3;
 a.loadout.medkits=0;assert.equal(s.previewRevive(0).reason,'empty');a.loadout.medkits=1;b.x=6.5;assert.equal(s.previewRevive(0).reason,'none');
});
