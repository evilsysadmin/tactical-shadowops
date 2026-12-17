import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {captureDeployment,restoreDeployment,restoreFiniteDeployment,readDeployment,writeDeployment,DEPLOYMENT_KEY,applyReservedIdentification,chooseDeploymentSerial,deploymentSerialOptions,planReservedGameProfiles} from '../src/deploymentLoadout.js';
test('fresh mission preserves chosen equipment per operative but not combat state',()=>{const old=makeSim(MAP,{mode:'turns'});assert.ok(old.armoryEquip(0,'primary','mp5'));assert.ok(old.armoryEquip(0,'secondary','p226'));assert.ok(old.armoryEquip(1,'primary','usp'));const a=old.state.agents[0];a.hp=34;a.ap=0;a.loadout.magazine=2;a.loadout.medkits=0;a.loadout.activeSlot='secondary';const next=makeSim(MAP,{mode:'realtime'});restoreDeployment(next,captureDeployment(old));const n=next.state.agents[0],b=next.state.agents[1];assert.equal(n.loadout.weapon,'mp5');assert.equal(n.loadout.slots.secondary.weapon,'p226');assert.equal(n.loadout.magazine,18);assert.equal(n.hp,100);assert.equal(n.loadout.medkits,1);assert.equal(b.loadout.weapon,'usp');assert.equal(b.loadout.slots.secondary.weapon,null);});
test('invalid choices keep valid defaults and cannot assign a duplicate pistol',()=>{const s=makeSim(MAP,{mode:'turns'});restoreDeployment(s,{Vega:{primary:'bad',secondary:'usp'},Echo:{primary:'p226',secondary:'usp'}});assert.equal(s.state.agents[0].loadout.weapon,'service');assert.equal(s.state.agents[1].loadout.weapon,'p226');assert.equal(s.state.agents[1].loadout.slots.secondary.weapon,null);});

test('browser preference stores only equipment IDs and safely handles malformed or blocked storage',()=>{const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},s=makeSim(MAP,{mode:'turns'});assert.ok(s.armoryEquip(0,'primary','mp5'));s.state.agents[0].loadout.magazine=1;assert.ok(writeDeployment(storage,s));const raw=JSON.parse(data.get(DEPLOYMENT_KEY));assert.deepEqual(raw,{version:1,choices:captureDeployment(s)});const next=makeSim(MAP,{mode:'turns'});restoreDeployment(next,readDeployment(storage));assert.equal(next.state.agents[0].loadout.magazine,18);for(const bad of ['not json','null','{"version":2,"choices":{}}','{"version":1,"choices":[]}']){data.set(DEPLOYMENT_KEY,bad);assert.deepEqual(readDeployment(storage),{});}const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};assert.deepEqual(readDeployment(blocked),{});assert.equal(writeDeployment(blocked,s),false);});

test('finite restoration reconciles duplicate weapon and accessory choices without minting stock',()=>{
 const s=makeSim(MAP,{mode:'turns'}),choices={Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic'}};
 const wallet={equipmentUnits:{weapons:{mp5:1},accessories:{optic:1}}},before=JSON.stringify([wallet,choices]);
 const restored=restoreFiniteDeployment(s,choices,wallet);
 assert.equal(restored.Vega.primary,'mp5');assert.equal(restored.Vega.primaryAccessory,'optic');
 assert.equal(restored.Echo.primary,'kyonshang');assert.equal(restored.Echo.primaryAccessory,undefined);
 assert.equal(restored.Vega.secondary,'kyonshang');assert.equal(JSON.stringify([wallet,choices]),before);
});
test('finite restoration preserves legitimate duplicate choices when stock permits',()=>{
 const s=makeSim(MAP,{mode:'turns'}),choices={Vega:{primary:'mp5',secondary:'kyonshang',primaryAccessory:'optic'},Echo:{primary:'mp5',secondary:'kyonshang',primaryAccessory:'optic'}};
 const wallet={equipmentUnits:{weapons:{mp5:2},accessories:{optic:2}}};
 assert.deepEqual(restoreFiniteDeployment(s,choices,wallet),choices);
});
test('finite restoration never applies accessories onto fallback weapons or creates unowned gear',()=>{
 const s=makeSim(MAP,{mode:'turns'}),choices={Vega:{primary:'missing',primaryAccessory:'optic'},Echo:{primary:'usp',primaryAccessory:'optic'}};
 const wallet={ownedWeapons:['usp'],equipmentUnits:{weapons:{},accessories:{optic:1}}};
 const restored=restoreFiniteDeployment(s,choices,wallet);
 for(const a of Object.values(restored)){assert.equal(a.primary,'kyonshang');assert.equal(a.secondary,null);assert.equal(a.primaryAccessory,undefined);}
});

test('reserved serial identification stays distinct for two copies of the same model and survives snapshot restore',()=>{
 const s=makeSim(MAP,{mode:'turns'}),choices={Vega:{primary:'veil-4',secondary:'kyonshang'},Echo:{primary:'veil-4',secondary:'kyonshang'}};
 const wallet={issued:1,equipmentUnits:{weapons:{kyonshang:2,'veil-4':2},accessories:{}},weaponInstances:{version:1,nextSerial:5,items:[{serial:1,model:'kyonshang',condition:100},{serial:2,model:'kyonshang',condition:100},{serial:3,model:'veil-4',condition:23,identified:false,markingVisibility:'none'},{serial:4,model:'veil-4',condition:71,identified:true}]},weaponDeployment:{run:1,assignments:{Vega:{primary:3,secondary:1},Echo:{primary:4,secondary:2}}}};
 restoreFiniteDeployment(s,choices,wallet);
 assert.equal(applyReservedIdentification(s,{...wallet,weaponDeployment:{...wallet.weaponDeployment,assignments:{Vega:{primary:3,secondary:1},Echo:{primary:3,secondary:2}}}}),false);
 assert.equal(s.state.agents[0].loadout.slots.primary.identified,undefined);
 const before=JSON.stringify(wallet);assert.equal(applyReservedIdentification(s,wallet),true);
 assert.deepEqual(s.state.agents.map(a=>a.loadout.slots.primary.identified),[false,true]);
 assert.ok(s.state.agents.every(a=>a.loadout.slots.secondary.identified===true));
 assert.deepEqual(captureDeployment(s),choices);assert.equal(JSON.stringify(wallet),before);
 s.sealDeployment();const resumed=makeSim(MAP,{mode:'turns'});assert.equal(resumed.restore(s.snapshot()),true);
 assert.deepEqual(resumed.state.agents.map(a=>a.loadout.slots.primary.identified),[false,true]);assert.deepEqual(resumed.state.agents.map(a=>a.loadout.slots.primary.markingVisibility),['none',undefined]);
});

test('briefing serial preference survives saved deployment without carrying combat state',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),wallet={equipmentUnits:{weapons:{kyonshang:2},accessories:{}},weaponInstances:{version:1,nextSerial:3,items:[{serial:1,model:'kyonshang',condition:55},{serial:2,model:'kyonshang',condition:92}]}};
 restoreFiniteDeployment(sim,{},wallet);
 assert.equal(chooseDeploymentSerial(sim,wallet,0,'primary',2),true);
 assert.equal(captureDeployment(sim).Vega.primarySerial,2);
 assert.equal(chooseDeploymentSerial(sim,wallet,1,'primary',2),false);
 assert.equal(deploymentSerialOptions(sim,wallet,1,'primary').find(u=>u.serial===2).available,false);
 const next=makeSim(MAP,{mode:'turns'});
 assert.equal(restoreFiniteDeployment(next,captureDeployment(sim),wallet).Vega.primarySerial,2);
 assert.equal(chooseDeploymentSerial(next,wallet,0,'primary',null),true);
 assert.equal(captureDeployment(next).Vega.primarySerial,undefined);
});

test('briefing projects configuration by exact known serial without changing the saved ledger or loadout',()=>{
 const sim=makeSim(MAP,{mode:'turns'});
 const custom={version:1,caliber:'light',magazine:'compact'};
 const wallet={equipmentUnits:{weapons:{kyonshang:3},accessories:{}},weaponInstances:{version:1,nextSerial:4,items:[
  {serial:1,model:'kyonshang',condition:55,configuration:custom},
  {serial:2,model:'kyonshang',condition:92},
  {serial:3,model:'kyonshang',condition:70,identified:false,configuration:{...custom}}
 ]}};
 restoreFiniteDeployment(sim,{},wallet);
 const before=JSON.stringify(wallet),choices=captureDeployment(sim);
 const options=deploymentSerialOptions(sim,wallet,0,'primary');
 assert.equal(options.length,3);
 assert.deepEqual(options.find(u=>u.serial===1).configuration,custom);
 assert.deepEqual(options.find(u=>u.serial===2).configuration,{version:1,caliber:'factory',magazine:'factory'});
 assert.equal(Object.hasOwn(options.find(u=>u.serial===3),'configuration'),false);
 options[0].configuration.magazine='extended';
 assert.equal(JSON.stringify(wallet),before);
 assert.deepEqual(captureDeployment(sim),choices);
});

test('reserved game profile plan is atomic, serial-specific and does not alter current play',()=>{
 const sim=makeSim(MAP,{mode:'turns'});
 const custom={version:1,caliber:'light',magazine:'compact'};
 const wallet={issued:1,settled:0,equipmentUnits:{weapons:{kyonshang:2},accessories:{}},weaponInstances:{version:1,nextSerial:3,items:[
  {serial:1,model:'kyonshang',condition:81,configuration:custom},{serial:2,model:'kyonshang',condition:90}
 ]},weaponDeployment:{run:1,assignments:{Vega:{primary:1},Echo:{primary:2}}}};
 restoreFiniteDeployment(sim,{},wallet);
 const before=JSON.stringify(wallet),snapshot=JSON.stringify(sim.snapshot());
 const plan=planReservedGameProfiles(sim,wallet);
 assert.equal(plan.ok,true);
 assert.equal(plan.profiles.Vega.primary.serial,1);
 assert.deepEqual(plan.profiles.Vega.primary.configuration,custom);
 assert.equal(plan.profiles.Echo.primary.serial,2);
 assert.equal(plan.profiles.Echo.primary.configuration.caliber,'factory');
 assert.equal(plan.profiles.Vega.secondary,null);
 assert.equal(JSON.stringify(wallet),before);assert.equal(JSON.stringify(sim.snapshot()),snapshot);
 assert.equal(planReservedGameProfiles(sim,{...wallet,settled:1}).ok,false);
 assert.equal(planReservedGameProfiles(sim,{...wallet,weaponDeployment:{run:1,assignments:{Vega:{primary:1},Echo:{primary:1}}}}).profiles,null);
 const slot=sim.state.agents[0].loadout.slots.primary;
 slot.accessory='extended-mag';
 assert.deepEqual(planReservedGameProfiles(sim,wallet),{ok:false,reason:'unsupported-profile',profiles:null});
 delete slot.accessory;
 const unknown={...wallet,weaponInstances:{...wallet.weaponInstances,items:wallet.weaponInstances.items.map(i=>i.serial===1?{...i,identified:false}:i)}};
 assert.equal(planReservedGameProfiles(sim,unknown).profiles.Vega.primary,null);
 sim.sealDeployment();
 assert.equal(planReservedGameProfiles(sim,wallet).ok,false);
});
