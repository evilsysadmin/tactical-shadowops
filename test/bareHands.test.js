import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {activeWeapon,BARE_HANDS,reloadPlan} from '../src/loadout.js';
import {restoreFiniteDeployment,captureDeployment} from '../src/deploymentLoadout.js';
import {deploymentStockStatus} from '../src/equipmentUnits.js';
import {deploymentRoundNeeds,unarmedOperatives} from '../src/deploymentRounds.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun,crossHome,homewardGuns,ECONOMY_KEY} from '../src/economy.js';
const ROOM=['################','#E.............#','#..............#','#..............#','#..............#','#.............D#','################'];
const room=()=>makeSim(ROOM,{mode:'turns',thinWalls:[],furniture:[],vents:[],objectiveTile:{x:14,y:5},exitTile:{x:1,y:1},patrols:[[[14,1]],[[13,3]]],security:{sensors:[{id:'cam',x:9.5,y:1.5,angle:0}],terminals:[],computers:[],alarms:[],breakers:[],locks:[]}});
const storage=w=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,...w})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const job={id:'rook-club-papers',scenario:'biker-club-v1'},ravens={Vega:{primary:'kyonshang',secondary:null},Echo:{primary:'kyonshang',secondary:null}};
const stripped=()=>{const s=storage({version:1,starterWalletRepaired:true,balance:50,issued:3,settled:3,mercenary:{reputation:40}});const go=beginEconomyRunWithStock(s,{},3,ravens,0,undefined,job);assert.ok(go.accepted,go.reason);
 settleEconomyRun(s,go.id,{success:true,compromised:true,shots:14,alarm:true,neutralized:5,takedowns:1,funding:'salvage',equipmentUse:{Vega:{primary:9}}},null,job);
 const r=crossHome(s,go.id,homewardGuns(readEconomy(s)).map(g=>g.serial));assert.ok(r.accepted);return s;};
const bare=(n=0)=>{const sim=room(),w=readEconomy(stripped());if(n)Object.assign(w,{equipmentUnits:{weapons:{tt33:n},accessories:{}},weaponInstances:{version:1,nextSerial:9,items:[{serial:8,model:'tt33',condition:40}]}});restoreFiniteDeployment(sim,ravens,w);return {sim,w};};
test('losing every gun leaves none, and none turns up in a drawer',()=>{
 const w=readEconomy(stripped());assert.deepEqual(w.equipmentUnits.weapons,{});assert.deepEqual(w.weaponInstances.items,[]);assert.deepEqual(readEconomy(storage(w)).equipmentUnits.weapons,{});
});
test('a crew with nothing can still deploy, and is told so; one gun goes to one of them',()=>{
 const {sim,w}=bare(),c=captureDeployment(sim);assert.ok(sim.state.agents.every(a=>!a.loadout.weapon));assert.equal(deploymentStockStatus(w.equipmentUnits,c).ok,true);
 const s=storage(w),go=beginEconomyRunWithStock(s,{},w.issued,c,0,undefined,{id:'rook-warehouse',scenario:'warehouse-v1'});assert.equal(go.accepted,true,go.reason);
 assert.deepEqual(unarmedOperatives(deploymentRoundNeeds(sim.state.agents,sim.state.difficulty),[],sim.state.agents),['Vega','Echo']);
 const one=bare(1).sim;assert.deepEqual(one.state.agents.map(a=>a.loadout.weapon).sort(),['tt33',null].sort());
});
test('empty hands cannot shoot, reload or watch, but they can take a rival down and pick up his gun',()=>{
 const {sim}=bare(),[a]=sim.state.agents,g=sim.state.guards[1];assert.equal(activeWeapon(a.loadout),BARE_HANDS);assert.equal(reloadPlan(a.loadout).ok,false);
 Object.assign(a,{x:12.6,y:3.5});g.angle=0;sim.state.selected=0;assert.ok(!sim.previewAttack(1)?.ok);assert.ok(!sim.attack?.(1));
 for(const name of ['reload','overwatch','toggleOverwatch'])if(typeof sim[name]==='function')assert.ok(!sim[name](0)||!a.overwatch,name);
 assert.equal(sim.takedown(0),true);for(let i=0;i<60;i++)sim.tick(.05);a.ap=6;assert.equal(g.hp,0);
 for(let i=0;i<3;i++){sim.endTurn();for(let k=0;k<200;k++)sim.tick(.05);}
 const snap=JSON.parse(JSON.stringify(sim.snapshot())),back=bare().sim;assert.equal(back.restore(snap),true);assert.equal(back.state.agents[0].loadout.weapon,null);
});
