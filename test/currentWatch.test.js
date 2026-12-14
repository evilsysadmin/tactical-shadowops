import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';

test('current sight warning follows guard, camera, smoke and disguise rules',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});
 Object.assign(sim.state.agents[1],{x:1.5,y:1.5});
 Object.assign(g,{x:5.5,y:4.5,angle:Math.PI});
 sim.state.guards=[g];
 const camera={id:'test',x:1.5,y:4.5,angle:0,sweep:0,period:6,range:4,arc:.4,active:true};
 sim.state.security.sensors=[camera];
 assert.deepEqual(sim.currentWatch(),[{guards:1,cameras:1},{guards:0,cameras:0}]);
 sim.state.smokes.push({x:4,y:4.5,r:.8,left:3,total:3,born:0});
 assert.deepEqual(sim.currentWatch()[0],{guards:0,cameras:1});
 a.disguised=true;
 assert.deepEqual(sim.currentWatch()[0],{guards:0,cameras:0});
 a.disguised=false;camera.active=false;
 assert.deepEqual(sim.currentWatch()[0],{guards:0,cameras:0});
});
