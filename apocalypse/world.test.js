import test from 'node:test';
import assert from 'node:assert/strict';
import {rules} from './world.js';
const move=(s,x,y)=>rules.act(s,{type:'move',x,y});
const act=(s,type)=>rules.act(s,{type});
test('refuge gate, real navigation and one-time supplies',()=>{
 let s=rules.initial();
 assert.equal(move(s,9,5).x,1);
 assert.equal(move(s,6,2).x,1);
 s=move(s,3,1); assert.equal(s.x,3); assert.ok(s.steps>0);
 s=act(s,'search'); assert.equal(s.scrap,2);
 assert.equal(act(s,'search').scrap,2);
 s=move(s,3,3);s=act(s,'repair');assert.equal(s.repaired,true);assert.equal(s.scrap,1);
 s=move(s,9,5);assert.equal(s.x,9);assert.ok(s.thirst>0);
 s=act(s,'trade');assert.equal(s.bartered,true);assert.equal(s.scrap,0);
 assert.equal(act(s,'trade').water,s.water);
 s=move(s,9,6);s=act(s,'leave');assert.equal(s.escaped,true);
 assert.equal(move(s,1,3),s);
});
test('supplies and repair require proximity; consumption costs stock',()=>{
 let s=rules.initial();assert.equal(act(s,'search').scrap,0);assert.equal(act(s,'repair').repaired,false);
 s=move(s,2,3);const n=s.water;const t=s.thirst;s=act(s,'drink');assert.equal(s.water,n-1);assert.ok(s.thirst<t);
});
