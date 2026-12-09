import test from 'node:test';
import assert from 'node:assert/strict';
import {routeChevrons,drawAgentRoute} from '../src/routeVisual.js';
const agent={x:1,y:2,route:[{x:4,y:2},{x:4,y:5}],waypoints:[]};
test('direction marks stay on committed segments and face the destination',()=>{
 const marks=routeChevrons(agent,48);assert.equal(marks.length,4);
 for(const m of marks.slice(0,2)){assert.equal(m.tip[1],96);assert.ok(m.tip[0]>48&&m.tip[0]<192);assert.ok(m.left[0]<m.tip[0]&&m.right[0]<m.tip[0]);}
 for(const m of marks.slice(2)){assert.equal(m.tip[0],192);assert.ok(m.tip[1]>96&&m.tip[1]<240);assert.ok(m.left[1]<m.tip[1]&&m.right[1]<m.tip[1]);}
 assert.deepEqual(routeChevrons({...agent,route:[]},48),[]);
 assert.deepEqual(routeChevrons({...agent,route:[{x:1.01,y:2}]},48),[]);
});
test('selected route gets contrast and direction marks without changing orders',()=>{
 const before=JSON.stringify(agent);
 const trace=selected=>{const calls=[],g=new Proxy({},{get:(_,key)=>(...args)=>{assert.ok(args.every(Number.isFinite));calls.push([key,...args]);}});drawAgentRoute(g,agent,selected,48);return calls;};
 const selected=trace(true),inactive=trace(false);
 assert.ok(selected.length>inactive.length);
 assert.equal(inactive.filter(c=>c[0]==='lineBetween').length,2);
 assert.equal(selected.filter(c=>c[0]==='strokeCircle').length,2);
 assert.equal(JSON.stringify(agent),before);
});
