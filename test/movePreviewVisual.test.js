import test from 'node:test';
import assert from 'node:assert/strict';
import {routeRemainder,dashSegments} from '../src/movePreviewVisual.js';
import {MAP,makeSim} from '../src/sim.js';

test('a partial move preview carries the full requested route',()=>{
 const sim=makeSim(MAP,{mode:'turns'});
 sim.state.guards=[];for(let i=0;i<10;i++)sim.tick(.05);
 const a=sim.state.agents[0];
 // Far corner of the map: more than one turn of AP away.
 let partial=null;
 for(let y=sim.h-2;y>0&&!partial;y--)for(let x=sim.w-2;x>0&&!partial;x--){
  const p=sim.previewMove(x+.5,y+.5,true);
  if(p?.partial)partial=p;
 }
 assert.ok(partial,'some far tile needs more than one turn of AP');
 assert.ok(Array.isArray(partial.requestedRoute)&&partial.requestedRoute.length>=partial.route.length-1);
 const rest=routeRemainder(partial);
 assert.deepEqual(rest[0],partial.destination);
 assert.deepEqual(rest.at(-1),partial.requestedRoute.at(-1));
 assert.ok(a);
});

test('routeRemainder continues from the reachable end along the rest of the route',()=>{
 const requestedRoute=[{x:2,y:1},{x:5,y:1},{x:5,y:6}];
 const preview={partial:true,destination:{x:3.4,y:1},route:[{x:2,y:1},{x:3.4,y:1}],requestedRoute};
 assert.deepEqual(routeRemainder(preview),[{x:3.4,y:1},{x:5,y:1},{x:5,y:6}]);
 assert.deepEqual(routeRemainder({...preview,partial:false}),[],'a full move has no remainder');
 assert.deepEqual(routeRemainder({partial:true,destination:{x:1,y:1},route:[]}),[],'older previews without the route draw nothing');
});

test('dashSegments keeps its rhythm across corners and stays on the line',()=>{
 const segs=dashSegments([{x:0,y:0},{x:10,y:0},{x:10,y:10}],6,4);
 const len=s=>Math.hypot(s[2]-s[0],s[3]-s[1]);
 // 20 units, 6 on / 4 off: dashes cover 0-6, 10-16 (split at the corner) and 20.
 const total=segs.reduce((n,s)=>n+len(s),0);
 assert.ok(Math.abs(total-12)<1e-6,'drawn length '+total);
 for(const s of segs)assert.ok((s[1]===0&&s[3]===0)||(s[0]===10&&s[2]===10),'segment off the polyline '+s);
 assert.deepEqual(dashSegments([{x:0,y:0}]),[]);
});

test('a route hidden behind an unseen guard exposes no requested route either',async()=>{
 const {publicMovePreview}=await import('../src/guardKnowledge.js');
 const guard={x:4,y:4},plan={ok:true,partial:true,route:[{x:2,y:2}],requestedRoute:[{x:2,y:2},{x:6,y:6}],obstacles:[{kind:'guard',x:4,y:4}]};
 const shown=publicMovePreview(plan,[guard],[]);
 assert.deepEqual(shown.requestedRoute,[]);assert.deepEqual(routeRemainder(shown),[]);
});
