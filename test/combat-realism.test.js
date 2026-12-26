import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {gameShotRoll} from '../src/aimedShot.js';

function setup(){
 const sim=makeSim(MAP,{mode:'turns'}),agent=sim.state.agents[0],guard=sim.state.guards[0];
 Object.assign(agent,{x:2.5,y:4.5});Object.assign(guard,{x:5.5,y:4.5,hp:100});
 sim.state.reliableAmmo=true;return {sim,agent,guard};
}
function seedFor(chance,hit){let seed=0;while((gameShotRoll(seed,0,3)<chance)!==hit)seed++;return seed;}
test('preview is read-only and shows chance and conditional damage; a miss spends ammunition',()=>{
 for(const shouldHit of [true,false]){
  const {sim,agent,guard}=setup();const initial=JSON.stringify(sim.state),plan=sim.previewAttack(0);
  assert.ok(plan.ok&&plan.hitChance>0&&plan.hitChance<100);assert.equal(plan.remainingHp,null);
  assert.equal(JSON.stringify(sim.state),initial);sim.state.combatRollSeed=seedFor(plan.hitChance,shouldHit);
  const ammo=agent.loadout.magazine;assert.ok(sim.attack(0));assert.equal(agent.loadout.magazine,ammo-1);
  assert.equal(guard.hp,shouldHit?100-plan.damage:100);
  const shot=sim.state.shots[0];assert.equal(shot.actualDamage,shouldHit?plan.damage:0);
  if(!shouldHit)assert.notDeepEqual(shot.to,{x:guard.x,y:guard.y});
 }
});
test('restoring before the first shot preserves the random sequence',()=>{
 const {sim}=setup();const snapshot=sim.snapshot(),other=makeSim(MAP,{mode:'turns'});assert.ok(other.restore(snapshot));
 assert.ok(sim.attack(0));assert.ok(other.attack(0));assert.deepEqual(other.state.shots,sim.state.shots);
});
