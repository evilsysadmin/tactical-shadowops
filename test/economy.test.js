import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,STARTING_CREDITS,readEconomy,buyWeaponLicense,beginEconomyRun,missionPayment,settleEconomyRun} from '../src/economy.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
test('payments reward actual mission outcomes, not kills, score or failure',()=>{
 assert.equal(missionPayment({success:false,ghost:true,intelSecured:true},{fulfilled:true}).total,0);
 assert.equal(missionPayment({success:true,score:9999,neutralized:100}).total,300);
 const p=missionPayment({success:true,clean:true,ghost:true,intelSecured:true},{fulfilled:true});
 assert.equal(p.total,800);assert.equal(p.items.reduce((s,i)=>s+i.credits,0),p.total);
});
test('persistent wallet credits each deployed run exactly once and rejects superseded or absent IDs',()=>{
 const s=storage();assert.equal(readEconomy(s).balance,STARTING_CREDITS);
 const a=beginEconomyRun(s),b=beginEconomyRun(s);
 assert.equal(settleEconomyRun(s,a,{success:true}).accepted,false);
 assert.equal(settleEconomyRun(s,null,{success:true}).accepted,false);
 const paid=settleEconomyRun(s,b,{success:true,clean:true});
 assert.equal(paid.accepted,true);assert.equal(paid.record.balance,STARTING_CREDITS+450);
 assert.equal(settleEconomyRun(s,b,{success:true}).accepted,false);
 assert.equal(readEconomy(s).balance,STARTING_CREDITS+450);
 const c=beginEconomyRun(s);assert.equal(settleEconomyRun(s,c,{success:false}).payment.total,0);
 assert.equal(settleEconomyRun(s,c,{success:true}).accepted,false);
 assert.equal(readEconomy(s).balance,STARTING_CREDITS+450);
});
test('failed writes cannot grant an unpersisted payment',()=>{
 const s=storage(),id=beginEconomyRun(s),bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(beginEconomyRun(bad),null);assert.equal(settleEconomyRun(bad,id,{success:true}).accepted,false);
 assert.equal(readEconomy(s).balance,STARTING_CREDITS);
 assert.equal(settleEconomyRun(s,id,{success:true}).accepted,true);
 s.setItem(ECONOMY_KEY,'{broken');assert.equal(readEconomy(s).balance,STARTING_CREDITS);
});

test('a new squad cannot buy its way to a modern pistol: Joaquim offers no Glock to a nobody',()=>{
 const s=storage();assert.equal(STARTING_CREDITS,100);assert.equal(readEconomy(s).balance,100);
 assert.deepEqual(readEconomy(s).equipmentUnits.weapons,{kyonshang:2});
 for(const id of ['service','sidearm','glock17','p226','usp','mp5','uzi','p90','mp7'])assert.equal(buyWeaponLicense(s,id).reason,'funds');
 const run=beginEconomyRun(s);assert.equal(settleEconomyRun(s,run,{success:true}).record.balance,400);
 assert.equal(readEconomy(s).vendorStock.weapons.glock17,0,'after one job the crew is still nobody to Joaquim');
 assert.notEqual(buyWeaponLicense(s,'glock17').accepted,true);
 const old=storage();old.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:1000,ownedWeapons:['kyonshang']}));assert.equal(readEconomy(old).balance,1000);
});
