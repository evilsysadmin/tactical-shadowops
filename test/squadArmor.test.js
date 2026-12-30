import {buyFromBroker} from './atCounter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {normalizeArmor,addArmor,wearArmor,repairArmor,armorRepairCost,applySquadArmor,settleArmor,wornArmor,damageArmor,recoverableArmor,storeRecoveredArmor,armorPrice,MAX_ARMOR} from '../src/squadArmor.js';
import {readEconomy,changeArmor,beginEconomyRunWithStock,settleEconomyRun,ECONOMY_KEY} from '../src/economy.js';
import {brokerOffers} from '../src/brokers.js';
const store=(record={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,ownedWeapons:['kyonshang'],ammoWarehouse:1,ammoStock:{'25acp-standard':40},...record})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const vest=addArmor(addArmor(null,'vest',90),'plates',60);
test('one piece per operative; junk records are dropped',()=>{
 let a=wearArmor(vest,1,0);a=wearArmor(a,2,0);assert.deepEqual(a.items.map(i=>i.seat),[null,0]);a=wearArmor(a,2,1);assert.deepEqual(a.items.map(i=>i.seat),[null,1]);
 a=wearArmor(a,null,1);assert.deepEqual(a.items.map(i=>i.seat),[null,null]);assert.equal(wearArmor(a,99,0),null);
 assert.deepEqual(normalizeArmor({next:'x',items:[{id:1,kind:'toString',condition:5},{id:2,kind:'vest',condition:101},{id:3,kind:'vest',condition:5,seat:0},{id:3,kind:'vest',condition:5},{id:4,kind:'vest',condition:5,seat:0}]}),{next:5,items:[{id:3,kind:'vest',condition:5,seat:0},{id:4,kind:'vest',condition:5,seat:null}]});
 let full=null;for(let i=0;i<MAX_ARMOR;i++)full=addArmor(full,'vest');assert.equal(addArmor(full,'vest'),null);
});
test('wearing it costs speed, worn cloth stops less and a ruined one nothing',()=>{
 const agents=[{speed:54},{speed:48}];applySquadArmor(agents,wearArmor(wearArmor(vest,1,1),2,0));
 assert.deepEqual(agents.map(a=>[a.armor,a.armorCondition,a.speed]),[['plates',60,42],['vest',90,44]]);
 const whole=wornArmor(agents[1]).resists;damageArmor(agents[1],30);assert.equal(agents[1].armorCondition,45);assert.ok(wornArmor(agents[1]).resists<whole);
 damageArmor(agents[1],90);assert.equal(agents[1].armorCondition,0);assert.equal(wornArmor(agents[1]),null);assert.equal(wornArmor({armor:'vest'}),null);
});
test('the wallet keeps it through a mission, with its holes, and the bench repairs it',()=>{
 const s=store({armor:vest});assert.ok(changeArmor(s,'wear',1,0).accepted);
 const run=beginEconomyRunWithStock(s,{},3);assert.ok(run.accepted,run.reason);assert.equal(changeArmor(s,'wear',1,1).reason,'deployed');
 const agents=[{name:'Vega',speed:50},{name:'Echo',speed:50}];applySquadArmor(agents,run.record.armor);agents[0].armorCondition=40;
 const done=settleEconomyRun(s,run.id,{success:true,recoveredArmor:[{kind:'vest',condition:35}]},null,undefined,agents);assert.ok(done.accepted);
 assert.deepEqual(readEconomy(s).armor.items.map(i=>[i.kind,i.condition,i.seat]),[['vest',40,0],['plates',60,null],['vest',35,null]]);
 const item=readEconomy(s).armor.items[0],cost=armorRepairCost(item),before=readEconomy(s).balance;
 assert.equal(changeArmor(s,'repair',1,cost+1).reason,'stale');assert.ok(changeArmor(s,'repair',1,cost).accepted);
 assert.equal(readEconomy(s).armor.items[0].condition,100);assert.equal(readEconomy(s).balance,before-cost);assert.equal(repairArmor(readEconomy(s),1,0).reason,'sound');
 assert.equal(readEconomy(store()).armor,undefined,'crews without armor keep their record as it was');
});
test('only searched bodies give up armor, one piece per operative walking out',()=>{
 const g=(armor,extra={})=>({hp:0,searched:true,armor,...extra}),agents=[{hp:50},{hp:0}];
 assert.deepEqual(recoverableArmor({agents,guards:[g('vest'),g('plates',{armorAbsorbed:20}),g('plates',{searched:false}),g(undefined),{hp:50,armor:'plates',searched:true}]}),[{kind:'plates',condition:50}]);
 assert.equal(storeRecoveredArmor(null,[{kind:'bogus',condition:5},{kind:'vest',condition:20}]).items.length,1);
});
test('contacts sell it at a price that follows its condition',()=>{
 assert.ok(armorPrice('vest',50)<armorPrice('vest',100)&&armorPrice('vest',100)<armorPrice('plates',60));
 let sold=0;
 for(let settled=1;settled<20;settled++){
  const w=readEconomy(store({balance:5000,issued:settled,settled,mercenary:{reputation:40,clients:{Rook:{attempts:3,completed:3}}}})),offer=brokerOffers(w,'chata').find(o=>o.kind==='armor');if(!offer)continue;
  sold++;const r=buyFromBroker(w,'chata',offer.id,offer.price);assert.ok(r.accepted,r.reason);assert.equal(r.record.armor.items.at(-1).condition,offer.condition);assert.ok(!brokerOffers(r.record,'chata').some(o=>o.id===offer.id));
 }
 assert.ok(sold>5,'stock seen '+sold);
});
test('a torso hit on a vest hurts less, wears it and says so; other hits do not',()=>{
 let less=0,same=0;
 for(let seed=1;seed<60;seed++){
  const fight=armor=>{const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];s.state.guards.forEach((x,i)=>{if(i){x.hp=0;x.discovered=true;}});
   Object.assign(a,{x:2.5,y:1.5},armor?{armor:'plates',armorId:1,armorCondition:100}:{});Object.assign(g,{x:4.5,y:1.5,angle:Math.PI,mode:'combat',engaged:true,alerted:true,route:[],lastSeen:{x:2.5,y:1.5}});
   s.state.agents[1].x=1.5;s.state.agents[1].y=9.5;s.state.compromised=true;s.state.combatRollSeed=seed;s.state.paused=false;s.endTurn();for(let i=0;i<200&&!s.state.shots.some(x=>x.hostile)&&s.state.turn.stage!=='player';i++)s.tick(.05);return {hp:a.hp,condition:a.armorCondition,shot:s.state.shots.find(x=>x.hostile)};};
  const bare=fight(false),worn=fight(true);if(!bare.shot?.actualDamage||bare.shot.targetIndex!==0||worn.shot?.targetIndex!==0)continue;
  if(worn.shot.actualDamage<bare.shot.actualDamage){less++;assert.ok(worn.condition<100);}else{same++;assert.equal(worn.condition,100);}
 }
 assert.ok(less>0&&less>same,less+' / '+same);
});
