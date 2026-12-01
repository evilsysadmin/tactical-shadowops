import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,beginEconomyRun,settleEconomyRun,buyWeaponLicense,initializeEconomyLicenses,sellWeaponLicense} from '../src/economy.js';
import {DEPLOYMENT_KEY} from '../src/deploymentLoadout.js';
const store=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
const choices=(s,primary)=>s.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices:{Vega:{primary,secondary:'sidearm'}}}));

test('legacy assignments migrate once without changing credits or issued run',()=>{
 const s=store();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:700,issued:3,settled:2}));
 choices(s,'mp5');const initial=initializeEconomyLicenses(s);
 assert.equal(initial.persisted,true);assert.equal(initial.record.balance,700);assert.equal(initial.record.issued,3);
 assert.deepEqual(initial.record.ownedWeapons,['sidearm','kyonshang','mp5']);
 choices(s,'p90');assert.deepEqual(readEconomy(s).ownedWeapons,initial.record.ownedWeapons);
});
test('purchases and mission settlement preserve one wallet and never duplicate a debit',()=>{
 const s=store();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:1000,ownedWeapons:['kyonshang']}));const id=beginEconomyRun(s);
 const buy=buyWeaponLicense(s,'mp5');assert.equal(buy.accepted,true);assert.equal(buy.record.balance,350);
 assert.equal(buy.record.issued,id);assert.ok(readEconomy(s).ownedWeapons.includes('mp5'));
 assert.equal(buyWeaponLicense(s,'mp5').reason,'owned');assert.equal(buyWeaponLicense(s,'p90').reason,'funds');
 assert.equal(readEconomy(s).balance,350);
 const pay=settleEconomyRun(s,id,{success:true,clean:true});assert.equal(pay.accepted,true);
 assert.equal(pay.record.balance,800);assert.ok(readEconomy(s).ownedWeapons.includes('mp5'));
 assert.equal(settleEconomyRun(s,id,{success:true}).accepted,false);
 assert.equal(buyWeaponLicense(s,'mp7').accepted,true);
 assert.equal(readEconomy(s).balance,50);assert.equal(readEconomy(s).settled,id);
});
test('storage failure cannot grant a purchase or consume credits',()=>{
 const s=store();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:1000,ownedWeapons:['kyonshang']}));initializeEconomyLicenses(s);
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 const failed=buyWeaponLicense(bad,'mp5');assert.equal(failed.accepted,false);assert.equal(failed.reason,'storage');
 assert.equal(readEconomy(s).balance,1000);assert.ok(!readEconomy(s).ownedWeapons.includes('mp5'));
 assert.equal(initializeEconomyLicenses(bad).persisted,false);
 assert.equal(buyWeaponLicense(null,'mp5').reason,'funds');
});

test('liquidation persists once, protects both saved and live assignments, and never remigrates sold licenses',()=>{
 const s=store();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:1000,ownedWeapons:['kyonshang']}));initializeEconomyLicenses(s);assert.ok(buyWeaponLicense(s,'mp5').accepted);
 choices(s,'mp5');assert.equal(sellWeaponLicense(s,'mp5').reason,'equipped');
 choices(s,'service');assert.equal(sellWeaponLicense(s,'mp5',{Echo:{primary:'mp5'}}).reason,'equipped');
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(sellWeaponLicense(bad,'mp5').reason,'storage');assert.equal(readEconomy(s).balance,350);
 const sold=sellWeaponLicense(s,'mp5');assert.equal(sold.accepted,true);assert.equal(sold.refund,390);
 assert.equal(readEconomy(s).balance,740);assert.ok(!readEconomy(s).ownedWeapons.includes('mp5'));
 assert.equal(sellWeaponLicense(s,'mp5').reason,'not-owned');
 const id=beginEconomyRun(s);assert.ok(settleEconomyRun(s,id,{success:true}).accepted);
 assert.equal(readEconomy(s).balance,1040);assert.ok(!readEconomy(s).ownedWeapons.includes('mp5'));
 choices(s,'mp5');assert.ok(!readEconomy(s).ownedWeapons.includes('mp5'));
});
