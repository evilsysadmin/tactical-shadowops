import test from 'node:test';
import assert from 'node:assert/strict';
import {combatShadeBands,stepShadeOpacity} from '../src/combatShade.js';
import {makeCombatCamera} from '../src/combatCamera.js';
test('shade covers only the outside of the frame, never compounds or exceeds .20',()=>{
 const b={left:0,top:2,right:6,bottom:8},w=20,h=13,rects=combatShadeBands(b,w,h);
 assert.ok(rects.length>0);
 let area=0;
 for(const [i,r] of rects.entries()){
  assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=w&&r.y+r.h<=h&&r.alpha<=.20);
  assert.ok(r.x+r.w<=b.left||r.x>=b.right||r.y+r.h<=b.top||r.y>=b.bottom);
  for(const s of rects.slice(i+1))assert.ok(r.x+r.w<=s.x+1e-9||s.x+s.w<=r.x+1e-9||r.y+r.h<=s.y+1e-9||s.y+s.h<=r.y+1e-9);
  area+=r.w*r.h;
 }
 assert.ok(Math.abs(area-(w*h-36))<1e-8);
 assert.deepEqual(combatShadeBands({left:0,top:0,right:w,bottom:h},w,h),[]);
 assert.deepEqual(combatShadeBands(null,w,h),[]);
});
test('shade eases in/out, caps long frames and honors reduced motion',()=>{
 assert.equal(stepShadeOpacity(0,true,500),.25);
 assert.equal(stepShadeOpacity(1,false,50),.75);
 assert.equal(stepShadeOpacity(.25,false,50),0);
 assert.equal(stepShadeOpacity(0,true,0,true),1);
 assert.equal(stepShadeOpacity(1,false,0,true),0);
});
test('focus persists during brief contact loss and manual override clears it',()=>{
 const c=makeCombatCamera(),view={x:100,y:100,zoom:1},target={x:150,y:120,zoom:2};
 assert.equal(c.focused(),false);
 c.step({view,target,ms:50});assert.equal(c.focused(),true);
 c.step({view,target:null,ms:50});assert.equal(c.focused(),true);
 c.manual();assert.equal(c.focused(),false);
 c.step({view,target,ms:50});assert.equal(c.focused(),false);
 c.reset();assert.equal(c.focused(),false);
});
