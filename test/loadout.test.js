import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLoadout,reloadPlan,reloadMagazine,spendRound,STANDARD_WEAPON,ARMORY,FIRE_MODES} from '../src/loadout.js';
import {makeSim,MAP} from '../src/sim.js';
function positioned(mode='turns'){const s=makeSim(MAP,{mode});s.state.agents[0].x=2.5;s.state.agents[0].y=4.5;return s;}
function paired(mode='turns'){const s=positioned(mode);assert.ok(s.armoryEquip(0,'primary','mp5'));assert.ok(s.armoryEquip(0,'secondary','sidearm'));return s;}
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

test('weapon slots conserve their own ammo and swap changes actual attack damage',()=>{
 const s=paired(),a=s.state.agents[0];a.loadout.magazine=3;
 assert.ok(s.equip('secondary'));assert.equal(a.ap,5);assert.equal(a.loadout.magazine,8);assert.equal(a.loadout.slots.primary.magazine,3);assert.equal(s.equip('primary'),false);
 for(let i=0;i<4;i++)s.tick(.1);assert.equal(s.previewAttack(0).damage,30);assert.ok(s.attack(0));assert.equal(a.loadout.magazine,7);assert.equal(a.loadout.slots.primary.magazine,3);
 for(let i=0;i<4;i++)s.tick(.1);assert.ok(s.equip('primary'));assert.equal(a.loadout.magazine,3);assert.equal(a.loadout.slots.secondary.magazine,7);assert.equal(a.ap,2);
});
test('weapon changes respect reaction reservation and realtime pause',()=>{
 const s=paired();assert.ok(s.toggleOverwatch());assert.equal(s.previewEquip('secondary').reason,'reserved');assert.equal(s.equip('secondary'),false);assert.ok(s.toggleOverwatch());assert.ok(s.equip('secondary'));
 const r=paired('realtime');r.state.paused=false;assert.equal(r.equip('secondary'),false);r.state.paused=true;assert.ok(r.equip('secondary'));assert.equal(r.state.agents[0].loadout.magazine,8);
});

test('medkit heals actual damage once, spends AP and is independent per operative',()=>{
 const s=positioned(),a=s.state.agents[0],b=s.state.agents[1];assert.equal(s.previewMedkit().reason,'healthy');assert.equal(s.useMedkit(),false);a.hp=85;
 assert.equal(s.previewMedkit().healing,15);assert.ok(s.useMedkit());assert.equal(a.hp,100);assert.equal(a.ap,4);assert.equal(a.loadout.medkits,0);assert.equal(b.loadout.medkits,1);for(let i=0;i<4;i++)s.tick(.1);a.hp=40;assert.equal(s.previewMedkit().reason,'empty');assert.equal(s.useMedkit(),false);assert.equal(a.hp,40);
});
test('medkits respect budget, death, mission phase and realtime pause',()=>{
 const s=positioned(),a=s.state.agents[0];a.hp=40;a.ap=1;assert.equal(s.previewMedkit().reason,'budget');assert.equal(s.useMedkit(),false);a.ap=6;a.hp=0;assert.equal(s.useMedkit(),false);a.hp=40;s.state.phase='failed';assert.equal(s.useMedkit(),false);assert.equal(a.loadout.medkits,1);
 const r=positioned('realtime'),b=r.state.agents[1];b.hp=30;r.state.paused=false;assert.equal(r.previewMedkit(1).reason,'pause');assert.equal(r.useMedkit(1),false);r.state.paused=true;assert.ok(r.useMedkit(1));assert.equal(b.hp,60);assert.equal(b.loadout.medkits,0);assert.equal(r.state.agents[0].loadout.medkits,1);
});

test('turn fire modes preview maximum rounds and commit ammunition and AP',()=>{
 for(const [mode,rounds,ap] of [['single',1,2],['burst',3,3],['auto',5,4]]){
  const s=positioned(),a=s.state.agents[0],g=s.state.guards[0];s.state.combatRollSeed=11848;g.hp=1000;const before=JSON.stringify(s.state);
  const plan=s.previewAttack(0,mode);assert.ok(plan.ok);assert.equal(plan.rounds,rounds);assert.equal(plan.damage,Math.round(50*FIRE_MODES[mode].damageScale)*rounds);assert.equal(plan.ap,ap);assert.equal(JSON.stringify(s.state),before);
  assert.ok(s.attack(0,mode));assert.equal(a.loadout.magazine,12-rounds);assert.equal(a.ap,6-ap);assert.equal(g.hp,1000-plan.damage);assert.equal(s.state.shots.length,rounds);assert.equal(s.state.playerShots,rounds);
 }
});
test('volleys stop on neutralization, reject insufficient ammo and preserve overwatch',()=>{
 const s=positioned(),a=s.state.agents[0],g=s.state.guards[0];s.state.combatRollSeed=11848;a.loadout.magazine=2;
 assert.equal(s.previewAttack(0,'burst').reason,'ammo');assert.equal(s.attack(0,'burst'),false);assert.equal(a.ap,6);
 g.hp=40;a.loadout.magazine=3;assert.equal(s.previewAttack(0,'burst').rounds,3);assert.ok(s.toggleOverwatch());assert.equal(s.previewAttack(0,'burst').reason,'reserved');assert.equal(s.attack(0,'burst'),false);assert.ok(s.toggleOverwatch());assert.ok(s.attack(0,'burst'));assert.equal(g.hp,0);assert.equal(s.state.neutralized,1);assert.equal(s.state.shots.length,2);assert.equal(a.loadout.magazine,1);
});
test('unsupported modes never spend resources',()=>{
 const s=paired();assert.equal(s.previewAttack(0,'invalid'),null);assert.equal(s.attack(0,'invalid'),false);assert.ok(s.equip('secondary'));for(let i=0;i<4;i++)s.tick(.1);assert.equal(s.previewAttack(0,'auto'),null);assert.equal(s.attack(0,'burst'),false);assert.equal(s.state.agents[0].loadout.magazine,8);
 const r=paired('realtime');assert.ok(r.armoryEquip(0,'primary','rata-9'));assert.equal(r.attack(0,'burst'),false);assert.equal(r.state.agents[0].target,null);
});
test('deployed Skorpion supports individual and automatic fire in both modes',()=>{
 const turn=paired();turn.state.combatRollSeed=11848;turn.state.guards[0].hp=1000;assert.ok(turn.armoryEquip(0,'primary','rata-9'));
 assert.ok(turn.previewAttack(0,'single'));assert.ok(turn.previewAttack(0,'auto'));assert.equal(turn.previewAttack(0,'burst'),null);
 const before=turn.state.agents[0].loadout.magazine,plan=turn.previewAttack(0,'auto');
 assert.ok(turn.attack(0,'auto'));assert.equal(turn.state.agents[0].loadout.magazine,before-plan.rounds);
 for(const [mode,expected] of [['single',1],['auto',2]]){
  const sim=paired('realtime'),agent=sim.state.agents[0];assert.ok(sim.armoryEquip(0,'primary','rata-9'));
  sim.state.guards[0].hp=1000;sim.state.paused=false;assert.ok(sim.attack(0,mode));
  for(let i=0;i<8;i++)sim.tick(.1);
  assert.equal(agent.record.shots,expected);assert.equal(agent.loadout.magazine,10-expected);
  if(mode==='single')assert.equal(agent.target,null);else assert.equal(agent.target,0);
 }
});

test('default secondary is empty and cannot consume AP or become active',()=>{const s=positioned(),a=s.state.agents[0];assert.equal(a.loadout.slots.secondary.weapon,null);assert.equal(s.previewEquip('secondary').reason,'empty');assert.equal(s.equip('secondary'),false);assert.equal(a.ap,6);assert.equal(a.loadout.activeSlot,'primary');});
test('smaller handgun rounds always hurt less than bigger ones',()=>{
 const by=c=>ARMORY.filter(w=>w.category==='pistols'&&w.caliber===c).map(w=>w.damage),steps=['.22 LR','.25 ACP','.32 ACP','9 × 19 mm'].map(by),magnums=['.45 ACP','.357 Magnum','.44 Magnum'].map(by);
 for(let i=1;i<steps.length;i++)assert.ok(Math.max(...steps[i-1])<Math.min(...steps[i]),JSON.stringify(steps));
 const mean=d=>d.reduce((a,b)=>a+b)/d.length;for(let i=1;i<magnums.length;i++)assert.ok(mean(magnums[i-1])<mean(magnums[i]));
 assert.ok(Math.min(...magnums[2])>Math.max(...steps[3]),'nothing in a holster hits like a .44');
 assert.ok(Math.min(...by('.38 Special'))>Math.max(...by('.32 ACP')));
});
