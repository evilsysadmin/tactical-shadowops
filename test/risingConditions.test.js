import test from 'node:test';
import assert from 'node:assert/strict';
import {CARDS,RISE,makeRises,riseSpot,shotTroubles,troubles} from '../src/risingConditions.js';
import {scenarioById} from '../src/scenarios.js';
import {shotProfile} from '../src/shotModel.js';
const free={kick:0,wear:0},costs=()=>free,who=(more={})=>({hp:100,maxHp:100,apMax:6,loadout:{weapon:'p226',activeSlot:0,slots:[{}]},...more});
test('loading shows nothing; what gets worse is told once, with its figure',()=>{
 const a=who({limbs:{arms:1}}),r=makeRises();assert.deepEqual(r.watch([a],costs,0),[]);
 a.limbs={arms:2,legs:1,bleeding:true};assert.deepEqual(r.watch([a],costs,1).map(l=>l.text),['−18 a dar · brazo herido','−25 % de paso · pierna herida','−6 de vida por turno · sangra']);
 assert.deepEqual(r.watch([a],costs,1.1),[]);a.limbs=null;assert.deepEqual(r.watch([a],costs,2),[]);assert.deepEqual(troubles({...a,hp:0,limbs:{arms:2}}),[]);
 a.hp=20;assert.ok(r.watch([a],costs,3).some(l=>l.text==='−1 AP · malherido'));a.loadout.slots[0].jammed=true;assert.deepEqual(r.watch([a],costs,4).map(l=>l.text),['Encasquillada']);
});
test('each shot adds its kick, and a new turn is not bad news',()=>{
 const a=who(),r=makeRises();r.watch([a],()=>free,0);assert.deepEqual(r.watch([a],()=>({kick:5,wear:0}),1).map(l=>l.text),['−5 a dar · retroceso']);
 assert.equal(r.watch([a],()=>({kick:10,wear:0}),2).length,1);assert.equal(r.watch([a],()=>free,3).length,0);
});
test('taking aim puts the whole pile on show, once per turn and target',()=>{
 const a=who({limbs:{arms:1}}),r=makeRises(),plan={visible:true,distance:8,optimal:4,cover:'partial'},kick={kick:5,wear:3};
 assert.deepEqual(r.aim(a,2,1,kick,plan,0).map(l=>l.text),['−5 a dar · retroceso','−9 a dar · brazo herido','−3 a dar · arma gastada','−14 a dar · lejos','−35 a dar · a cubierto']);
 assert.equal(r.aim(a,2,1,kick,plan,9).length,0);assert.equal(r.aim(a,2,2,kick,plan,9).length,5);assert.deepEqual(shotTroubles({...plan,visible:false}),[]);
 const far={optimal:4,skill:60},lost=shotProfile({...far,distance:4}).hitChance-shotProfile({...far,distance:8}).hitChance;assert.ok(Math.abs(lost-14)<=1,'the figure is the real one');
});
test('they stack upwards, last a few seconds and go',()=>{
 const a=who(),r=makeRises();r.watch([a],costs,0);a.limbs={arms:1,legs:1};r.watch([a],costs,1);
 const f=r.frame(1+RISE.step*2);assert.equal(f.length,2);assert.ok(f[0].up-f[1].up>=RISE.line,'the older one is above');assert.ok(r.frame(2)[0].alpha===1);assert.equal(r.frame(1+RISE.seconds+1).length,0);assert.equal(r.count(),0);
});
test('the engine gives the same costs the shot uses',()=>{
 const sim=scenarioById('warehouse-v1').make({mode:'turns'}),a=sim.state.agents[0];assert.equal(sim.aimCosts(a).kick,0);a.kickRound=sim.state.turn.round;a.kickShots=2;assert.ok(sim.aimCosts(a).kick>0);
});
test('no room above and they fall; never off the edge nor under the cards',()=>{
 const at=o=>riseSpot({x:600,y:400,up:20,width:160,viewWidth:1330,...o});assert.equal(at().down,false);assert.ok(at().y<400);assert.equal(at({y:90}).down,true);assert.ok(at({y:90}).y>90);
 assert.ok(at({x:200,y:60}).x-80>=CARDS.right);assert.ok(at({x:1325}).x+80<=1330);assert.ok(at({x:2}).x-80>=0);
});
