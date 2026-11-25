import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLoadout,reloadPlan,reloadMagazine,spendRound,STANDARD_WEAPON} from '../src/loadout.js';
import {makeSim,MAP} from '../src/sim.js';
function positioned(mode='turns'){const s=makeSim(MAP,{mode});s.state.agents[0].x=2.5;s.state.agents[0].y=4.5;return s;}
test('independent loadouts conserve ammunition and reject impossible actions',()=>{
 const a=makeLoadout(),b=makeLoadout();assert.notEqual(a,b);assert.equal(reloadPlan(a).reason,'full');
 for(let i=0;i<STANDARD_WEAPON.capacity;i++)assert.ok(spendRound(a));assert.equal(spendRound(a),false);assert.equal(b.magazine,12);
 a.reserve=3;assert.equal(reloadPlan(a).rounds,3);assert.ok(reloadMagazine(a));assert.equal(a.magazine,3);assert.equal(a.reserve,0);assert.equal(reloadMagazine(a),false);
});
test('turn attack spends ammunition only after valid commit and reload costs AP',()=>{
 const s=positioned(),a=s.state.agents[0],b=s.state.agents[1];
 assert.equal(s.previewAttack(0).ok,true);assert.equal(a.loadout.magazine,12);
 assert.ok(s.attack(0));assert.equal(a.loadout.magazine,11);assert.equal(a.ap,4);assert.equal(b.loadout.magazine,12);
 for(let i=0;i<4;i++)s.tick(.1);
 assert.equal(s.previewReload().rounds,1);assert.ok(s.reload());assert.equal(a.ap,2);assert.equal(a.loadout.magazine,12);assert.equal(a.loadout.reserve,35);assert.equal(s.reload(),false);
});
test('empty and reserved last round reject attack without spending AP or damaging target',()=>{
 const s=positioned(),a=s.state.agents[0],g=s.state.guards[0];a.loadout.magazine=0;
 assert.equal(s.previewAttack(0).reason,'ammo');assert.equal(s.attack(0),false);assert.equal(s.toggleOverwatch(),false);assert.equal(a.ap,6);assert.equal(g.hp,100);
 a.loadout.magazine=1;assert.ok(s.toggleOverwatch());assert.equal(s.previewAttack(0).reason,'reserved');assert.equal(s.attack(0),false);assert.equal(a.ap,4);assert.ok(s.toggleOverwatch());assert.ok(s.attack(0));assert.equal(a.loadout.magazine,0);
});
test('realtime empty orders reject and manual pause permits reload',()=>{
 const s=positioned('realtime'),a=s.state.agents[0];a.loadout.magazine=0;
 assert.equal(s.attack(0),false);assert.ok(s.reload(0));assert.equal(a.loadout.magazine,12);a.loadout.magazine=1;s.state.paused=false;
 assert.equal(s.previewReload(0).reason,'pause');assert.equal(s.reload(0),false);assert.ok(s.attack(0));s.tick(.1);assert.equal(a.loadout.magazine,0);s.tick(.1);assert.equal(a.target,null);
});
