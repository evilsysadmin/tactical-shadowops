import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel} from '../src/levels.js';
const make=()=>makeLevel(levelById('warehouse-v1'),makeSim,{mode:'turns',encounterTier:'street',encounterSeed:5});
test('a wounded operative can still be given another weapon before deploying',()=>{
 const s=make(),echo=s.state.agents[1];echo.hp=echo.maxHp-11;
 assert.ok(s.canConfigureArmory());assert.ok(s.armoryEquip(0,'primary','torque-38'));assert.ok(s.armoryEquip(1,'primary','beretta-81'));
 assert.equal(echo.loadout.slots.primary.weapon,'beretta-81');assert.equal(echo.hp,echo.maxHp-11,'and stays wounded');
});
test('the armory closes once the operation starts, wounded or not',()=>{
 for(const hurt of [0,11]){const s=make();s.state.agents[1].hp-=hurt;s.sealDeployment();assert.ok(!s.canConfigureArmory());assert.ok(!s.armoryEquip(0,'primary','torque-38'));}
 const moved=make();moved.state.agents[1].hp-=11;moved.endTurn();moved.tick(.1);assert.ok(!moved.canConfigureArmory());
});
