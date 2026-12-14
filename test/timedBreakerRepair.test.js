import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';

function setup(profile='specialist'){
 const s=makeSim(MAP,{mode:'realtime',patrols:[[[6,10]]]});
 const g=s.state.guards[0],b=s.state.security.breakers[0];
 Object.assign(g,{x:6.5,y:10.5,mode:'investigate',lastSeen:{x:b.x,y:b.y},route:[],searchTime:6});
 g.profile.id=profile;b.hacked=true;s.state.paused=false;
 return {s,g,b};
}
function steps(s,n){for(let i=0;i<n;i++)s.tick(.1);}
test('technical specialist restores power sooner than an ordinary patrol',()=>{
 for(const [profile,n] of [['specialist',8],['patrol',20]]){
  const {s,b}=setup(profile);
  steps(s,n-1);assert.equal(b.hacked,true,profile);
  steps(s,1);assert.equal(b.hacked,false,profile);
 }
});
test('interrupting the assigned investigation resets repair progress',()=>{
 const {s,g,b}=setup();steps(s,4);assert.equal(b.hacked,true);
 g.lastSeen={x:7.5,y:10.5};steps(s,1);assert.equal(g.breakerRepair,undefined);
 Object.assign(g,{x:6.5,y:10.5,mode:'investigate',lastSeen:{x:b.x,y:b.y},route:[],searchTime:6});
 steps(s,7);assert.equal(b.hacked,true);
 steps(s,1);assert.equal(b.hacked,false);
});
test('an unrelated investigation nearby does not magically restore a breaker',()=>{
 const {s,g,b}=setup();g.lastSeen={x:7.5,y:10.5};
 steps(s,25);assert.equal(b.hacked,true);
});
