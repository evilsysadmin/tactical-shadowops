import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {LEVELS,makeLevel,levelById} from '../src/levels.js';
import {siteCivilians,pocketedCash,pocketedValuables,MAX_CIVILIAN_CASH,CIVILIAN_EXTRAS} from '../src/civilians.js';
import {brawlOdds,brawlText} from '../src/melee.js';
import {crewArtKey} from '../src/directionalIdle.js';
const ROOM=['################','#E.............#','#..............#','#..............#','#..............#','#.............D#','################'];
const make=(list=[{role:'office-worker',points:[[8,3]],item:'keycard'}],alarms=[])=>{
 const sim=makeSim(ROOM,{mode:'turns',thinWalls:[],furniture:[],vents:[],objectiveTile:{x:14,y:5},exitTile:{x:1,y:1},patrols:[[[14,1]]],security:{sensors:[],terminals:[],computers:[],alarms,breakers:[],locks:[]},civilians:list});
 sim.state.guards[0].angle=0;return sim;
};
const enemyTurn=sim=>{const round=sim.state.turn.round;assert.ok(sim.endTurn()!==false);for(let i=0;i<400&&sim.state.turn.round===round&&sim.state.phase==='active';i++)sim.tick(.05);};
const place=(sim,x,y)=>{const a=sim.state.agents[0];a.x=x;a.y=y;sim.state.agents[1].x=1.5;sim.state.agents[1].y=5.5;sim.state.selected=0;return a;};
const panel=[{id:'p',x:12.5,y:3.5,room:'x'}];
test('only turn missions that ask for bystanders have them',()=>{
 assert.equal(make([]).state.civilians,undefined);assert.equal(make().state.civilians.length,1);
 assert.deepEqual(siteCivilians('lab-v1'),[]);assert.deepEqual(siteCivilians('__proto__'),[]);
});
test('a bystander who sees the squad gives it one full turn, then runs to the alarm',()=>{
 const sim=make(undefined,panel),c=sim.state.civilians[0];place(sim,6.5,3.5);c.angle=Math.PI;
 enemyTurn(sim);assert.equal(c.mode,'scared');assert.equal(sim.state.lockdown,false);
 for(let i=0;i<5&&c.mode!=='informed';i++)enemyTurn(sim);
 assert.equal(c.mode,'informed');assert.equal(sim.state.lockdown,true);
});
test('subduing a frightened bystander is harmless, stops the alarm and allows a search',()=>{
 const sim=make(undefined,panel),c=sim.state.civilians[0];place(sim,7.6,3.5);c.angle=Math.PI;
 enemyTurn(sim);assert.equal(c.mode,'scared');
 assert.equal(sim.previewFrisk().ok,false);assert.equal(sim.subdue(),true);assert.equal(c.mode,'subdued');assert.equal(c.hp,100);
 for(let i=0;i<40;i++)sim.tick(.05);
 const cards=sim.state.keycards;assert.equal(sim.frisk(),true);assert.equal(sim.state.keycards,cards+1);assert.equal(sim.frisk(),false);
 for(let i=0;i<4;i++)enemyTurn(sim);assert.equal(sim.state.lockdown,false);
});
test('a pendrive reveals the patrol routes',()=>{
 const sim=make([{role:'office-worker',points:[[8,3]],item:'pendrive'}]);place(sim,7.6,3.5);
 assert.ok(sim.subdue());for(let i=0;i<40;i++)sim.tick(.05);assert.ok(sim.frisk());assert.equal(sim.state.security.patrolsRevealed,true);
});
test('civilians survive a save, and a save from before them still loads',()=>{
 const sim=make();place(sim,7.6,3.5);assert.ok(sim.subdue());for(let i=0;i<40;i++)sim.tick(.05);
 const snap=JSON.parse(JSON.stringify(sim.snapshot())),copy=make();assert.equal(copy.restore(snap),true);assert.equal(copy.state.civilians[0].mode,'subdued');
 const old=structuredClone(snap);delete old.state.civilians;const later=make();assert.equal(later.restore(old),true);assert.deepEqual(later.state.civilians,[]);
 const bad=structuredClone(snap);bad.state.civilians[0].mode='flying';assert.equal(make().restore(bad),false);
});
test('every authored bystander stands on reachable floor and never on a guard',()=>{
 let seen=0;
 for(const level of LEVELS){
  const list=siteCivilians(level.id);if(!list.length)continue;seen++;
  const sim=makeLevel(level,makeSim,{mode:'turns',civilians:list});
  for(const c of sim.state.civilians){
   assert.ok(crewArtKey(c.profile.id),c.profile.id+' has its own art');
   for(const p of c.points){const at={x:p[0]+.5,y:p[1]+.5};assert.equal(sim.cell(p[0],p[1]),'.',level.id+' '+p);assert.ok(sim.path(sim.exit,at),level.id+' reachable '+p);}
   assert.ok(sim.state.guards.every(g=>Math.hypot(g.x-c.x,g.y-c.y)>=.6),level.id+' overlaps a guard');
  }
 }
 assert.equal(seen,9);assert.ok(levelById('mall-v1').w>20);
});
test('a contract can put its evidence on a civilian, who can always still be searched',()=>{
 const list=siteCivilians('mall-v1',{carrier:true});assert.equal(list[0].item,'intel');assert.equal(siteCivilians('mall-v1')[0].item,'pendrive');
 const sim=makeLevel(levelById('mall-v1'),makeSim,{mode:'turns',civilians:list}),c=sim.state.civilians[0];
 assert.equal(sim.state.intel.carried,true);const a=place(sim,c.x+.8,c.y);
 c.mode='informed';assert.ok(sim.subdue());for(let i=0;i<40;i++)sim.tick(.05);assert.equal(sim.state.intel.collected,false);
 assert.ok(sim.frisk());assert.equal(sim.state.intel.collected,true);assert.ok(a);
});
test('what a bystander saw or carried cannot be taken back',()=>{
 const sim=make();place(sim,7.6,3.5);assert.ok(sim.subdue());for(let i=0;i<40;i++)sim.tick(.05);
 assert.equal(sim.previewUndo().ok,false);assert.equal(sim.undo(),false);assert.equal(sim.state.civilians[0].mode,'subdued');
});
test('bystanders speak only when their mood changes, and a calm building earns a medal',async()=>{
 const {civilianBark,CIVILIAN_BARKS}=await import('../src/barks.js'),{MEDALS}=await import('../src/report.js');
 assert.ok(CIVILIAN_BARKS.scared.includes(civilianBark('calm','scared',2)));assert.equal(civilianBark('scared','scared'),null);assert.equal(civilianBark(undefined,'scared'),null);assert.equal(civilianBark('fleeing','subdued'),null);
 const medal=MEDALS.find(m=>m.id==='unnoticed');assert.ok(medal.test({civilians:[{mode:'calm'}]}));assert.ok(!medal.test({civilians:[{mode:'subdued'}]}));assert.ok(!medal.test({}));
});

test('one order walks up to a bystander and holds them down, and another searches them',()=>{
 const sim=make(),c=sim.state.civilians[0];place(sim,5.5,3.5);sim.state.agents[0].ap=6;c.angle=0;
 const plan=sim.previewCivilianOrder(0);assert.ok(plan.ok);assert.ok(plan.moveAp>0);assert.equal(plan.action,'subdue');
 assert.ok(sim.orderCivilian(0));for(let i=0;i<200&&c.mode!=='subdued';i++)sim.tick(.05);assert.equal(c.mode,'subdued');
 for(let i=0;i<40;i++)sim.tick(.05);
 if(!sim.previewCivilianOrder(0).ok)enemyTurn(sim);
 assert.equal(sim.previewCivilianOrder(0).action,'frisk');assert.ok(sim.orderCivilian(0));for(let i=0;i<40;i++)sim.tick(.05);
 assert.equal(c.searched,true);assert.equal(sim.previewCivilianOrder(0),null);
});
test('after giving word a bystander runs from the squad instead of standing still',()=>{
 const sim=make([{role:'office-worker',points:[[8,3],[13,2]]}]),c=sim.state.civilians[0];place(sim,6.5,3.5);c.mode='informed';
 const gap=()=>Math.hypot(c.x-sim.state.agents[0].x,c.y-sim.state.agents[0].y),before=gap();
 enemyTurn(sim);enemyTurn(sim);assert.ok(gap()>before+1,'gap '+gap());assert.equal(c.mode,'informed');
});

test('pockets hold the same money for the same operation, and only a search counts it',()=>{
 const one=siteCivilians('docks-v1',{seed:7});assert.deepEqual(one,siteCivilians('docks-v1',{seed:7}));
 const cash=[...Array(200).keys()].flatMap(seed=>siteCivilians('docks-v1',{seed}).map(c=>c.cash));
 assert.ok(cash.every(n=>n>=0&&n<=MAX_CIVILIAN_CASH));assert.ok(cash.includes(0));assert.ok(new Set(cash).size>20);
 const sim=make([{role:'office-worker',points:[[8,3]],cash:24}]);place(sim,7.6,3.5);assert.equal(pocketedCash(sim.state),0);
 assert.ok(sim.subdue());for(let i=0;i<40;i++)sim.tick(.05);assert.equal(pocketedCash(sim.state),0);assert.ok(sim.frisk());assert.equal(pocketedCash(sim.state),24);
 const snap=JSON.parse(JSON.stringify(sim.snapshot())),same=make([{role:'office-worker',points:[[8,3]],cash:24}]);assert.equal(same.restore(snap),true);assert.equal(pocketedCash(same.state),24);
 // Reopened after deploying, the page deals other wallets: the mission must still come back.
 const other=make([{role:'office-worker',points:[[8,3]],cash:51}]);assert.equal(other.restore(snap),true);assert.equal(pocketedCash(other.state),24);
 for(const cash of [MAX_CIVILIAN_CASH+1,-5,2.5,null]){snap.state.civilians[0].cash=cash;assert.equal(make([{role:'office-worker',points:[[8,3]],cash:24}]).restore(snap),false,String(cash));}
});
test('phones, keys and a rare knife, the same for one operation and never a gun',()=>{
 const count={},people=[...Array(500).keys()].flatMap(seed=>siteCivilians('docks-v1',{seed}));
 assert.deepEqual(siteCivilians('docks-v1',{seed:9}),siteCivilians('docks-v1',{seed:9}));
 for(const c of people)for(const e of c.extras??[]){assert.ok(CIVILIAN_EXTRAS[e]);count[e]=(count[e]??0)+1;}
 const share=e=>count[e]/people.length;assert.ok(share('phone')>.3&&share('phone')<.5);assert.ok(share('keys')>.08&&share('keys')<.2);assert.ok(share('knife')>.03&&share('knife')<.12);
 assert.ok(siteCivilians('docks-v1').every(c=>!c.extras));
});
test('a search hands over the lot: phone, keys and a knife that makes blows hurt, and it survives a save',()=>{
 const list=[{role:'office-worker',points:[[8,3]],cash:10,extras:['phone','keys','knife']}],sim=make(list),a=place(sim,7.6,3.5),g=sim.state.guards[0];
 assert.ok(sim.subdue());for(let i=0;i<40;i++)sim.tick(.05);const cards=sim.state.keycards;assert.ok(sim.frisk());
 assert.equal(sim.state.keycards,cards+1);assert.equal(pocketedCash(sim.state),10);assert.deepEqual(pocketedValuables(sim.state),['phone']);assert.equal(a.blade,'navaja');assert.equal(sim.state.agents[1].blade,undefined);
 const back=make(list),snap=JSON.parse(JSON.stringify(sim.snapshot()));assert.equal(back.restore(snap),true);assert.equal(back.state.agents[0].blade,'navaja');assert.equal(pocketedCash(back.state),10);
 const other=make([{role:'office-worker',points:[[8,3]]}]);assert.equal(other.restore(snap),true);
 snap.state.civilians[0].extras=['ak47'];assert.equal(make(list).restore(snap),false);
 const bare=brawlOdds({},g),armed=brawlOdds({knife:true},g);assert.ok(armed.low>bare.low&&armed.high>bare.high);assert.ok(armed.chance>bare.chance,'a light blade is quick');assert.match(brawlText(armed),/navaja/);
});
