import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
const setup=()=>{const s=makeSim(MAP,{mode:'turns'});s.state.agents[0].x=2.5;s.state.agents[0].y=4.5;return s;};
const settle=s=>{for(let i=0;i<4;i++)s.tick(.1);};
test('records actual committed damage and neutralization once, independently per operative',()=>{const s=setup(),a=s.state.agents[0],b=s.state.agents[1];s.state.guards[0].hp=40;assert.ok(s.previewAttack(0,'burst').ok);assert.equal(a.record.shots,0);assert.ok(s.attack(0,'burst'));assert.equal(a.record.shots,2);assert.equal(a.record.damageDealt,40);assert.equal(a.record.neutralizations,1);assert.equal(b.record.shots,0);settle(s);assert.equal(s.attack(0),false);assert.equal(a.record.neutralizations,1);assert.equal(a.record.damageDealt,40);});
test('records only actual healing and committed reloads, new missions start clean',()=>{const s=setup(),a=s.state.agents[0];assert.equal(s.useMedkit(),false);a.hp=85;assert.ok(s.useMedkit());assert.equal(a.record.healing,15);settle(s);assert.equal(s.reload(),false);a.loadout.magazine=9;assert.ok(s.reload());assert.equal(a.record.reloads,1);assert.equal(s.state.agents[1].record.healing,0);assert.deepEqual(makeSim(MAP,{mode:'turns'}).state.agents[0].record,{shots:0,damageDealt:0,damageTaken:0,neutralizations:0,healing:0,reloads:0,doors:0,hacks:0});});
