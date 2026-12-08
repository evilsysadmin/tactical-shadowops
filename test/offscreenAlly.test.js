import test from 'node:test';
import assert from 'node:assert/strict';
import {offscreenAlly} from '../src/offscreenAlly.js';
const view={x:480,y:312,zoom:2},a={name:'Vega',x:10,y:6.5,hp:100},b={name:'Echo',x:17,y:6.5,hp:100};
const find=(agents=[a,b],selected=0,v=view)=>offscreenAlly(agents,selected,v,960,624,48);
test('offscreen companion only, with direction in actual zoomed view',()=>{
 assert.deepEqual(find(),{index:1,name:'Echo',arrow:'→',distance:672});
 assert.equal(find([a,{...b,x:14}]),null);
 assert.equal(find([a,{...b,x:15}]),null,'exact viewport edge is visible');
 assert.equal(find([a,{...b,x:16,y:12}]).arrow,'↘');
 assert.equal(find([a,{...b,x:3}]).arrow,'←');
 assert.equal(find([a,{...b,x:10,y:1}]).arrow,'↑');
});
test('no marker for overview, dead units or selected actor',()=>{
 assert.equal(find([a,b],0,{...view,zoom:1}),null);
 assert.equal(find([a,{...b,hp:0}]),null);
 assert.equal(find([a,b],1),null);
 assert.equal(find([a,{...b,x:NaN}]),null);
});
