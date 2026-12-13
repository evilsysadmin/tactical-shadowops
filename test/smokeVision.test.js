import test from 'node:test';
import assert from 'node:assert/strict';
import {smokeClippedGeometry} from '../src/smokeVision.js';
import {makeSim,MAP} from '../src/sim.js';

const open={rayDistance:(_x,_y,_angle,range)=>range};

test('smoke clips a vision ray at its first opaque boundary',()=>{
 const geometry=smokeClippedGeometry(open,[{x:6,y:0,r:1},{x:4,y:0,r:1}]);
 assert.equal(geometry.rayDistance(0,0,0,10),3);
 assert.equal(geometry.rayDistance(0,0,Math.PI,10),10);
 assert.equal(geometry.rayDistance(4,0,0,10),0,'a viewer inside smoke has no visible ray');
 assert.equal(geometry.rayDistance(0,1,0,10),10,'a tangent does not cross the cloud');
});

test('walls stay authoritative and no smoke keeps the original geometry',()=>{
 const wall={rayDistance:()=>2};
 assert.equal(smokeClippedGeometry(wall,[]),wall);
 assert.equal(smokeClippedGeometry(wall,[{x:4,y:0,r:1}]).rayDistance(0,0,0,10),2);
 assert.equal(smokeClippedGeometry(wall,[{x:1.5,y:0,r:.5}]).rayDistance(0,0,0,10),1);
});

test('drawn rays agree with simulation smoke blocking across the mission geometry',()=>{
 const sim=makeSim(MAP,{mode:'turns'});
 sim.state.smokes=[{x:4,y:4.5,r:1.6}];
 const visible=smokeClippedGeometry(sim.geometry,sim.state.smokes);
 for(const p of [{x:2.5,y:4.5},{x:6.5,y:4.5},{x:3.5,y:2.5}])for(let i=0;i<32;i++){
  const angle=i*Math.PI/16,wall=sim.geometry.rayDistance(p.x,p.y,angle,5);
  const end={x:p.x+Math.cos(angle)*wall,y:p.y+Math.sin(angle)*wall};
  assert.equal(visible.rayDistance(p.x,p.y,angle,5)<wall-1e-8,sim.smokeBlocks(p,end),`ray ${i} from ${p.x},${p.y}`);
 }
});
