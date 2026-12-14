import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';

function setup({wall=false,patrols=[[[10,4]],[[9,9]],[[16,4]],[[17,4]]]}={}){
 const map=Array.from({length:13},(_,y)=>Array.from({length:22},(_,x)=>x===0||x===21||y===0||y===12||(wall&&x===12)?'#':'.').join(''));
 const sim=makeSim(map,{mode:'realtime',patrols,objectiveTile:{x:19,y:10}});
 const report=()=>{sim.state.radio.next=.01;sim.state.paused=false;sim.tick(.1);};
 const miss=g=>Object.assign(g,{hp:0,mode:'down',downSpot:{x:g.x,y:g.y},discovered:false,missed:false});
 return {sim,report,miss};
}

test('simultaneous missed reports assign separate idle patrols',()=>{
 const {sim,report,miss}=setup();
 const [first,second,bodyA,bodyB]=sim.state.guards;
 miss(bodyA);miss(bodyB);report();
 assert.equal(sim.state.radio.misses,2);
 assert.equal(first.mode,'investigate');
 assert.equal(second.mode,'investigate');
 assert.deepEqual(first.lastSeen,bodyA.downSpot);
 assert.deepEqual(second.lastSeen,bodyB.downSpot);
});

test('radio checks preserve a patrol already investigating another event',()=>{
 const {sim,report,miss}=setup({patrols:[[[10,4]],[[9,9]],[[16,4]]]});
 const [first,second,bodyA]=sim.state.guards;
 const previous={x:10.5,y:2.5};
 Object.assign(first,{mode:'investigate',lastSeen:previous,searchTime:6,route:[previous]});
 miss(bodyA);report();
 assert.deepEqual(first.lastSeen,previous);
 assert.deepEqual(second.lastSeen,bodyA.downSpot);
});

test('radio dispatch skips a nearer patrol with no route to the report',()=>{
 const {sim,report,miss}=setup({wall:true,patrols:[[[11,4]],[[19,9]],[[13,4]]]});
 const [blocked,reachable,body]=sim.state.guards;
 miss(body);
 assert.equal(sim.path(blocked,body.downSpot),null);
 assert.ok(sim.path(reachable,body.downSpot)?.length);
 report();
 assert.equal(blocked.mode,'patrol');
 assert.equal(reachable.mode,'investigate');
 assert.deepEqual(reachable.lastSeen,body.downSpot);
});
