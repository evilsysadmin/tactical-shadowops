import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {createRescueTarget,rescueAtExit,rescueSpeedFactor,rescueTreatmentPlan} from '../src/rescueTarget.js';

const map=['#########',...Array.from({length:5},()=> '#.......#'),'#########'];
const rescue={id:'witness',name:'Testigo',x:3.5,y:1.5};
const sim=(patrols=[])=>makeSim(map,{mode:'turns',patrols,rescue});
test('health is independent of the operative roster and injury changes movement speed',()=>{
 const game=sim(),target=game.state.rescue;
 assert.equal(game.state.agents.length,2);
 assert.equal(target.hp,100);
 for(const [hp,factor] of [[100,1],[70,1],[69,.75],[35,.75],[34,.5],[1,.5],[0,0]]){
  target.hp=hp;assert.equal(rescueSpeedFactor(target),factor);
 }
 assert.equal(game.previewRescue(0).ok,false);
 assert.equal(rescueAtExit({...target,released:true,leader:0},game.state.agents,target),false);
});
test('treatment requires proximity, AP, supplies and a living released civilian',()=>{
 const game=sim(),target=game.state.rescue,a=game.state.agents[0];
 target.hp=40;
 a.loadout.medkits=2;
 assert.equal(game.previewRescueTreatment(0).ok,false);
 assert.equal(game.escortRescue(0),true);
 a.ap=a.apMax;
 const plan=game.previewRescueTreatment(0),ap=a.ap;
 assert.equal(plan.ok,true);
 assert.equal(game.treatRescue(0),true);
 assert.equal(a.ap,ap-plan.ap);
 assert.equal(a.loadout.medkits,1);
 assert.equal(target.hp,40+plan.healing);
 assert.equal(a.hp,100);
 assert.equal(a.record.healing,0);
 assert.equal(game.treatRescue(0),false);
 const fake={...createRescueTarget(rescue),released:true,hp:99};
 const leader={x:2.5,y:1.5,hp:100,ap:8,loadout:{medkits:1}};
 const options={ready:true,visible:()=>true,ap:2,healing:35};
 assert.equal(rescueTreatmentPlan(fake,[leader],0,options).healing,1);
 assert.equal(rescueTreatmentPlan(fake,[{...leader,ap:0}],0,options).ok,false);
 assert.equal(rescueTreatmentPlan(fake,[{...leader,loadout:{medkits:0}}],0,options).ok,false);
 assert.equal(rescueTreatmentPlan(fake,[{...leader,x:8}],0,options).ok,false);
 assert.equal(rescueTreatmentPlan(fake,[leader],0,{...options,visible:()=>false}).ok,false);
});
test('an engaged guard can injure the released civilian without touching operative records',()=>{
 const game=sim([[[4,1]]]),target=game.state.rescue,g=game.state.guards[0];game.state.combatRollSeed=11848;
 assert.equal(game.escortRescue(0),true);
 game.state.agents[1].x=2.5;game.state.agents[1].y=3.5;
 assert.equal(game.endTurn(),true);g.engaged=true;g.tacticalRound=game.state.turn.round;
 game.tick(.1);
 assert.ok(target.hp<100&&target.hp>0);
 assert.equal(game.state.shots.at(-1).targetKind,'rescue');
 assert.equal(game.state.agents[0].record.damageTaken,0);
 assert.equal(game.state.agents[1].record.damageTaken,0);
});
test('a lethal hit fails the rescue without downing a roster operative',()=>{
 const game=sim([[[4,1]]]),target=game.state.rescue,g=game.state.guards[0];game.state.combatRollSeed=11848;
 assert.equal(game.escortRescue(0),true);target.hp=1;
 game.state.agents[1].x=2.5;game.state.agents[1].y=3.5;
 game.endTurn();g.engaged=true;g.tacticalRound=game.state.turn.round;
 game.tick(.1);
 assert.equal(target.hp,0);assert.equal(target.leader,null);
 assert.equal(game.state.phase,'failed');
 assert.ok(game.state.agents.every(a=>a.hp===100&&!a.downed));
});
test('health persists through snapshots and invalid health is rejected',()=>{
 const game=sim();game.state.rescue.hp=42;
 const saved=game.snapshot(),next=sim();
 assert.equal(next.restore(saved),true);
 assert.equal(next.state.rescue.hp,42);
 for(const hp of [-1,101,null]){
  const invalid=structuredClone(saved);invalid.state.rescue.hp=hp;
  assert.equal(next.restore(invalid),false);
 }
});
