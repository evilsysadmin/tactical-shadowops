import test from 'node:test';
import assert from 'node:assert/strict';
import {guardCoverThreshold,chooseGuardTarget,GUARD_TACTICS} from '../src/guardTactics.js';
const guard=id=>({x:4,y:0,hp:100,profile:{id}});

test('street crews seek cover by rank: matones late, the lieutenant early',()=>{
 assert.equal(guardCoverThreshold(guard('thug')),GUARD_TACTICS.healthThreshold);
 assert.ok(guardCoverThreshold(guard('gang-soldier'))>guardCoverThreshold(guard('thug')));
 assert.ok(guardCoverThreshold(guard('lieutenant'))>guardCoverThreshold(guard('gang-soldier')));
 assert.ok(guardCoverThreshold(guard('lieutenant'))<guardCoverThreshold(guard('veteran')));
});

test('a lieutenant picks the more exposed operative; a matón shoots the nearest',()=>{
 // The nearer operative stands behind a low obstacle; the farther one is in the open.
 const near={x:2,y:0,hp:100},far={x:4,y:3,hp:100};
 const geometry={obstacles:[{x:2.7,y:-.1,w:.2,h:.2}],sight:()=>true,clearTravel:()=>true,
  segmentHits:()=>false};
 const pick=id=>chooseGuardTarget(geometry,guard(id),[near,far],{turnBased:true});
 assert.equal(pick('thug'),near);
 const lieutenant=pick('lieutenant');
 assert.ok(lieutenant===near||lieutenant===far);
 assert.equal(pick('lieutenant'),pick('specialist'),'same cover rule as a specialist');
});
