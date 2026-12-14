import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {visibleRescue,rescueAtPoint,rescueFieldOrders,drawRescueTarget} from '../src/rescueField.js';
const map=['#########',...Array.from({length:5},()=> '#.......#'),'#########'];
const rescue={id:'witness',name:'Testigo',x:3.5,y:1.5};
const sim=()=>makeSim(map,{mode:'turns',patrols:[],rescue});
test('civilian orders only appear at an actually observed target',()=>{
 const game=sim(),target=game.state.rescue;
 assert.equal(visibleRescue(game),target);
 assert.equal(rescueAtPoint(game,3.5,1.5),target);
 assert.equal(rescueAtPoint(game,6,5),null);
 assert.deepEqual(rescueFieldOrders(game,0,6,5),[]);
 for(const a of game.state.agents){a.x=7.5;a.y=5.5;}
 assert.equal(visibleRescue(game),null);
 assert.deepEqual(rescueFieldOrders(game,0,3.5,1.5),[]);
});
test('civilian behind a wall or smoke does not reveal location or commands',()=>{
 const game=sim();
 const hidden={...game,sight:()=>false};
 assert.equal(visibleRescue(hidden),null);
 assert.deepEqual(rescueFieldOrders(hidden,0,3.5,1.5),[]);
 const smoke={...game,smokeBlocks:()=>true};
 assert.equal(visibleRescue(smoke),null);
});
test('escort and treatment commands reflect live simulation eligibility and commit through it',()=>{
 const game=sim(),a=game.state.agents[0],target=game.state.rescue;
 const orders=()=>rescueFieldOrders(game,0,target.x,target.y);
 assert.equal(orders()[0].label,'Liberar y escoltar');
 assert.equal(orders()[0].ok,true);
 assert.equal(orders()[1].ok,false);
 assert.equal(orders()[0].run(),true);
 assert.equal(target.leader,0);
 assert.equal(orders()[0].label,'Escolta activa');
 assert.equal(orders()[0].ok,false);
 const other=rescueFieldOrders(game,1,target.x,target.y)[0];
 assert.equal(other.label,'Asumir escolta');
 assert.equal(other.ok,true);
 assert.equal(other.run(),true);
 assert.equal(target.leader,1);
 target.hp=40;a.ap=a.apMax;a.loadout.medkits=1;
 const treatment=orders()[1];
 assert.equal(treatment.ok,true);
 assert.equal(treatment.run(),true);
 assert.equal(a.loadout.medkits,0);
 assert.ok(target.hp>40);
});
test('failed or unavailable actions cannot commit and ordinary missions remain unchanged',()=>{
 const game=sim(),target=game.state.rescue;
 game.state.agents[0].ap=0;
 const order=rescueFieldOrders(game,0,target.x,target.y)[0];
 assert.equal(order.ok,false);assert.equal(order.run(),false);
 target.hp=0;assert.deepEqual(rescueFieldOrders(game,0,target.x,target.y),[]);
 const ordinary=makeSim(map,{mode:'turns',patrols:[]});
 assert.equal(visibleRescue(ordinary),null);
 assert.deepEqual(rescueFieldOrders(ordinary,0,3.5,1.5),[]);
});
test('distinct civilian marker paints both health and dead-state representations',()=>{
 const game=sim(),calls=[];
 const gfx=new Proxy({}, {get:(_,key)=>(...args)=>calls.push([key,...args])});
 drawRescueTarget(gfx,game.state.rescue,48);
 assert.ok(calls.some(c=>c[0]==='strokeCircle'));
 assert.ok(calls.some(c=>c[0]==='fillRect'&&c[3]===32));
 calls.length=0;game.state.rescue.hp=0;
 drawRescueTarget(gfx,game.state.rescue,48);
 assert.ok(calls.some(c=>c[0]==='lineBetween'));
 assert.ok(!calls.some(c=>c[0]==='strokeCircle'));
});
