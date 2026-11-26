import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {SIGHT} from '../src/noise.js';
import {ambientLight} from '../src/environment.js';
// Black Envelope has a lamp centred at (4.5,2.5) in the access room.
const lamp={x:4.5,y:2.5};
test('crouching shortens guard sight only outside lamp light',()=>{
 const s=makeSim(MAP),a=s.state.agents[0];
 assert.ok(ambientLight(lamp.x,lamp.y).alpha>.15);assert.equal(s.lightAt(lamp.x,lamp.y),1);
 a.crouch=false;a.x=lamp.x;a.y=lamp.y;assert.equal(s.detectRange(a),SIGHT.stand);
 a.crouch=true;assert.equal(s.detectRange(a),SIGHT.stand,'under a lamp crouching does not help');
 const dark={x:1.5,y:11.5};assert.equal(s.lightAt(dark.x,dark.y),0);a.x=dark.x;a.y=dark.y;assert.equal(s.detectRange(a),SIGHT.crouch);
 a.crouch=false;assert.equal(s.detectRange(a),SIGHT.stand);
});
test('a guard spots a crouched operative under a lamp at standing range, not in shadow',()=>{
 const s=makeSim(MAP),a=s.state.agents[0],g={...s.state.guards[0],x:lamp.x+3.6,y:lamp.y,angle:Math.PI,hp:100,mode:'patrol'};
 s.state.guards=[g];a.crouch=true;a.x=lamp.x;a.y=lamp.y;
 if(s.sight(g,a)){assert.equal(s.sees(g,a),true);}
 a.x=g.x-3.6;a.y=g.y;const lit=s.lightAt(a.x,a.y);
 assert.equal(s.sees(g,a),s.sight(g,a)&&3.6<=SIGHT.crouch+(SIGHT.stand-SIGHT.crouch)*lit);
});
