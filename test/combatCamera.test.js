import test from 'node:test';
import assert from 'node:assert/strict';
import {combatRoomFrame,makeCombatCamera,CONTACT_GRACE_MS} from '../src/combatCamera.js';

const map=['############','#....#.....#','#....+.....#','#....#.....#','############'];
const cell=(x,y)=>map[y]?.[x]??'#';
const a={x:3.5,y:2.5,hp:100};
test('combat framing uses selected living operative and only supplied visible contacts',()=>{
 assert.equal(combatRoomFrame(cell,12,5,[a],[]),null);
 assert.equal(combatRoomFrame(cell,12,5,[{...a,downed:true}],[{x:4,y:2}]),null);
 const room=combatRoomFrame(cell,12,5,[a],[{x:4,y:2}]);
 const across=combatRoomFrame(cell,12,5,[a],[{x:7,y:2}]);
 assert.ok(room.right<across.right);
 assert.deepEqual(combatRoomFrame(cell,12,5,[a],[{x:4,y:2},{x:11,y:3}]),room);
});
const overview={x:100,y:100,zoom:1},target={x:160,y:120,zoom:2};
test('combat camera eases in, holds through brief contact loss and restores previous view',()=>{
 const c=makeCombatCamera();
 let view=overview;
 for(let i=0;i<4;i++)view=c.step({view,target,ms:50})??view;
 assert.deepEqual(view,target);
 for(let i=0;i<CONTACT_GRACE_MS/50-1;i++)assert.equal(c.step({view,target:null,ms:50}),null);
 for(let i=0;i<4;i++)view=c.step({view,target:null,ms:50})??view;
 assert.deepEqual(view,overview);
});
test('manual zoom wins for the current contact and reduced motion snaps',()=>{
 const c=makeCombatCamera();
 assert.deepEqual(c.step({view:overview,target,ms:0,reduced:true}),target);
 c.manual();
 const manual={x:90,y:90,zoom:1.5};
 assert.equal(c.step({view:manual,target,ms:50}),null);
 for(let i=0;i<CONTACT_GRACE_MS/50;i++)assert.equal(c.step({view:manual,target:null,ms:50}),null);
 assert.deepEqual(c.step({view:manual,target,ms:0,reduced:true}),target);
 c.reset();
 assert.equal(c.step({view:manual,target:null,ms:50}),null);
});
