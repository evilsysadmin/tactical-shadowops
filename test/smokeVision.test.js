import test from 'node:test';
import assert from 'node:assert/strict';
import {smokeClippedGeometry} from '../src/smokeVision.js';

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
