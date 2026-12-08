import test from 'node:test';
import assert from 'node:assert/strict';
import {roomRegion,tacticalRoomBounds,beginRoomTransition,stepRoomTransition,ROOM_TRANSITION_MS} from '../src/roomCamera.js';
import {makeCamera} from '../src/camera.js';
import {BLACK_ENVELOPE} from '../src/levels.js';
const grid=BLACK_ENVELOPE.grid,cell=(x,y)=>grid[y]?.[x]??'#',w=BLACK_ENVELOPE.w,h=BLACK_ENVELOPE.h;
test('authored room uses real walls and door partitions, including furniture and both allies in room',()=>{
 const room=roomRegion(cell,w,h,{x:2.5,y:2.5});
 assert.deepEqual([room.left,room.top,room.right,room.bottom],[1,1,10,6]);
 assert.ok(room.contains({x:1.5,y:5.5}));assert.ok(!room.contains({x:10.5,y:4.5}));assert.ok(!room.contains({x:11.5,y:4.5}));
 const bounds=tacticalRoomBounds(cell,w,h,{x:2.5,y:2.5});
 assert.deepEqual(bounds,{left:0,top:0,right:11,bottom:7});
 assert.deepEqual(tacticalRoomBounds(cell,w,h,{x:8.5,y:4.5}),bounds);
 const camera=makeCamera(w*48,h*48),view=camera.fitBounds(Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,v*48])));
 assert.ok(view.zoom>1&&view.zoom<=2.5);
 const tl=camera.world(view,0,0),br=camera.world(view,w*48,h*48);
 assert.ok(tl.x<=bounds.left*48+1e-8&&tl.y<=bounds.top*48+1e-8&&br.x>=bounds.right*48-1e-8&&br.y>=bounds.bottom*48-1e-8);
});
test('door thresholds use a local fallback; narrow corridors do not require a full map',()=>{
 const threshold=tacticalRoomBounds(cell,w,h,{x:10.5,y:4.5});
 assert.ok(threshold.left<10.5&&threshold.right>10.5&&threshold.right-threshold.left<w);
 const corridor=['############','#..........#','############','############','############'];
 const b=tacticalRoomBounds((x,y)=>corridor[y]?.[x]??'#',12,5,{x:5.5,y:1.5});
 assert.ok(b.right-b.left<12);
 assert.equal(tacticalRoomBounds(cell,w,h,null),null);
});
test('fitBounds clamps zoom and keeps world coordinates reversible at edges',()=>{
 const c=makeCamera(960,624);
 const v=c.fitBounds({left:0,top:0,right:96,bottom:96});
 assert.equal(v.zoom,2.5);assert.deepEqual(c.world(v,0,0),{x:0,y:0});
 assert.deepEqual(c.fitBounds({left:0,top:0,right:960,bottom:624}),c.fit());
 assert.deepEqual(c.fitBounds(null),c.fit());
});

test('room animation freezes during gestures, retargets from live view and honors reduced motion',()=>{
 const from={x:100,y:100,zoom:1.5},to={x:300,y:200,zoom:2};
 let transition=beginRoomTransition(from,to);
 assert.equal(stepRoomTransition(transition,1000,{locked:true}),null);
 let step=stepRoomTransition(transition,50);
 assert.ok(step.view.x>from.x&&step.view.x<to.x);
 assert.equal(step.transition.elapsed,50);
 const redirect={x:50,y:80,zoom:1.25};
 transition=beginRoomTransition(step.view,redirect);
 assert.deepEqual(stepRoomTransition(transition,0).view,step.view);
 assert.equal(stepRoomTransition(transition,1000).transition.elapsed,50,'long frame is bounded');
 assert.equal(stepRoomTransition(transition,50,{locked:true,reduced:true}),null);
 assert.deepEqual(stepRoomTransition(transition,0,{reduced:true}),{view:redirect,transition:null});
 for(let elapsed=0;elapsed<ROOM_TRANSITION_MS;elapsed+=50){step=stepRoomTransition(transition,50);transition=step.transition;}
 assert.deepEqual(step.view,redirect);assert.equal(transition,null);
});
