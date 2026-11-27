import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {SMOKE} from '../src/noise.js';
function scene(){
 const s=makeSim(MAP,{mode:'realtime'});s.sealDeployment();s.state.paused=false;
 for(const a of s.state.agents){a.x=1.5;a.y=1.5;}
 const [g,...rest]=s.state.guards;for(const o of rest){o.hp=0;o.mode='down';o.discovered=true;o.x=18.5;o.y=11.5;o.route=[];o.points=[[18,11]];}
 Object.assign(g,{x:7.5,y:4.5,angle:Math.PI,points:[[7,4],[7,4]],index:0,route:[],mode:'patrol'});
 return {s,g};
}
test('a patrolling guard that sees a smoke cloud goes to check it',()=>{
 const {s,g}=scene();s.state.smokes.push({x:4.5,y:4.5,r:SMOKE.radius,left:20,total:20,born:0});
 s.tick(.05);assert.equal(g.mode,'investigate');assert.deepEqual(g.lastSeen,{x:4.5,y:4.5});assert.equal(s.state.smokes[0].noticed,true);
 assert.match(s.state.message,/humo/);
});
test('a cloud behind the guard goes unnoticed',()=>{
 const {s,g}=scene();g.angle=0;s.state.smokes.push({x:4.5,y:4.5,r:SMOKE.radius,left:20,total:20,born:0});
 s.tick(.05);assert.equal(g.mode,'patrol');assert.equal(s.state.smokes[0].noticed,undefined);
});
