import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,initializeEconomyLicenses,buyWeaponLicense} from '../src/economy.js';
import {DEPLOYMENT_KEY,prepareStarterDeployment,restoreDeployment} from '../src/deploymentLoadout.js';
import {makeLoadout} from '../src/loadout.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
const oldChoices={Vega:{primary:'service',secondary:'sidearm'},Echo:{primary:'service',secondary:'sidearm'}};
const seed=(s,wallet,choices=oldChoices)=>{if(wallet)s.setItem(ECONOMY_KEY,JSON.stringify({version:1,...wallet}));s.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices}));};
test('fresh and default-only legacy saves have only the basic pistol model',()=>{
 for(const wallet of [null,{balance:1000,issued:0,settled:0},{balance:1000,issued:0,settled:0,ownedWeapons:['service','sidearm','kyonshang']}]){
  const s=storage();seed(s,wallet);
  assert.deepEqual(readEconomy(s).ownedWeapons,['kyonshang']);
  assert.equal(initializeEconomyLicenses(s).persisted,true);
  assert.deepEqual(readEconomy(s).ownedWeapons,['kyonshang']);
  const sim={state:{agents:['Vega','Echo'].map(name=>({name,loadout:makeLoadout()}))}};
  prepareStarterDeployment(sim);restoreDeployment(sim,oldChoices,readEconomy(s).ownedWeapons);
  for(const a of sim.state.agents){assert.equal(a.loadout.weapon,'kyonshang');assert.equal(a.loadout.slots.secondary.weapon,null);}
 }
});
test('a legitimate Glock or Beretta purchase is never removed after reload',()=>{
 const s=storage();seed(s,{balance:3000,ownedWeapons:['kyonshang']});
 assert.ok(buyWeaponLicense(s,'service').accepted);
 assert.ok(buyWeaponLicense(s,'sidearm').accepted);
 assert.equal(readEconomy(s).balance,1050);
 assert.deepEqual(readEconomy(s).ownedWeapons,['service','sidearm','kyonshang']);
});
test('progressed and non-default legacy inventories are preserved',()=>{
 for(const wallet of [{balance:1000,issued:2,settled:1,ownedWeapons:['service','sidearm']},{balance:350,ownedWeapons:['service','sidearm']},{balance:1000,ownedWeapons:['service','sidearm','mp5']},{balance:1000,ownedWeapons:['service','sidearm'],ownedAccessories:['optic']}]){
  const s=storage();seed(s,wallet);assert.ok(readEconomy(s).ownedWeapons.includes('service'));assert.ok(readEconomy(s).ownedWeapons.includes('sidearm'));
 }
 const s=storage();seed(s,null,{Vega:{primary:'mp5',secondary:'sidearm'}});
 assert.ok(readEconomy(s).ownedWeapons.includes('mp5'));assert.ok(readEconomy(s).ownedWeapons.includes('sidearm'));
});

test('pristine explicit unit ledger drops obsolete grants but preserves the two starters',()=>{
 const s=storage();seed(s,{balance:1000,issued:0,settled:0,ownedWeapons:['service','sidearm','kyonshang'],equipmentUnits:{weapons:{service:2,sidearm:2,kyonshang:2},accessories:{}}});
 assert.deepEqual(readEconomy(s).equipmentUnits.weapons,{kyonshang:2});
 assert.equal(initializeEconomyLicenses(s).persisted,true);
 assert.deepEqual(readEconomy(s).equipmentUnits.weapons,{kyonshang:2});
});
