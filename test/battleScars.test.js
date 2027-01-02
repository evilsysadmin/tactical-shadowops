import test from 'node:test';
import assert from 'node:assert/strict';
import {SCARS_MAX,casingSpot,keepScars,scarsOf} from '../src/battleScars.js';
const shot=(id,more)=>({id,from:{x:2,y:5},to:{x:6,y:5},impact:'surface',actualDamage:0,...more});

test('a round that ends in something leaves a hole, one that hurts leaves drops behind',()=>{
 const [hole]=scarsOf([shot(1)]);assert.equal(hole.kind,'hole');assert.ok(Math.hypot(hole.x-6,hole.y-5)<.1);
 const drops=scarsOf([shot(2,{impact:'actor',actualDamage:20})]);assert.equal(drops.length,3);assert.ok(drops.every(d=>d.kind==='drop'&&d.x>6));assert.equal(scarsOf([shot(2,{impact:'actor',actualDamage:60})]).length,5);
 assert.deepEqual(scarsOf([shot(3,{blow:true}),shot(4,{impact:'none'}),null]),[]);assert.deepEqual(scarsOf(null),[]);
});
test('the hole climbs the front of a wall seen from the south, and only then',()=>{
 const north=shot(5,{from:{x:6,y:8},to:{x:6,y:5}}),wall=()=>true;
 assert.ok(scarsOf([north],wall)[0].y<4.8);assert.ok(Math.abs(scarsOf([north])[0].y-5)<.01);assert.ok(Math.abs(scarsOf([shot(5,{from:{x:6,y:2}})],wall)[0].y-5)<.01);
});
test('the oldest are forgotten, and six shots from one place are six cases',()=>{
 const many=keepScars(Array.from({length:SCARS_MAX},(_,i)=>i),['new']);assert.equal(many.length,SCARS_MAX);assert.equal(many.at(-1),'new');assert.equal(many[0],1);
 const spots=[1,2,3,4,5,6].map(id=>casingSpot({id,x:4,y:4}));assert.equal(new Set(spots.map(s=>s.x.toFixed(2)+s.y.toFixed(2))).size,6);assert.deepEqual(casingSpot({id:3,x:4,y:4}),spots[2]);
 assert.ok(spots.every(s=>Math.hypot(s.x-4,s.y-4)<.75));
});
