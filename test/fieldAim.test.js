import test from 'node:test';
import assert from 'node:assert/strict';
import {LEAN,glide,leanIn,targetTag} from '../src/fieldAim.js';
test('the camera leans in until the rival fills the reticle and says where he will be',()=>{
 const viewport={w:1287,h:624},box={x:440,y:390,w:13,h:41},to=leanIn(box,viewport);
 assert.ok(to.view.zoom>1&&to.view.zoom<=LEAN.most);
 // The same point through the camera formula of the field lands on the box promised.
 const sx=(box.x-to.view.x)*to.view.zoom+viewport.w/2,sy=(box.y-to.view.y)*to.view.zoom+viewport.h/2;
 assert.ok(Math.abs(sx-to.box.x)<1e-6&&Math.abs(sy-to.box.y)<1e-6);
 assert.ok(Math.abs(to.box.h-box.h*to.view.zoom)<1e-6);
 assert.ok(leanIn(box,viewport,1,120).box.h<to.box.h,'a low window asks for a smaller figure');
});
test('the camera arrives exactly and at once without motion',()=>{
 const from={x:0,y:0,zoom:1},to={x:100,y:50,zoom:4};
 assert.deepEqual(glide(from,to,LEAN.ms).view,to);assert.deepEqual(glide(from,to,0,true),{done:true,view:to});
 const mid=glide(from,to,LEAN.ms/2);assert.equal(mid.done,false);assert.ok(mid.view.zoom>1&&mid.view.zoom<4);
});
test('the tag over a rival tells odds, damage and cover, and keeps quiet about unknown guns',()=>{
 const plan={ok:true,visible:true,hitChance:78,damage:18,ap:2,cover:'partial',hp:100};
 const tag=targetTag(plan);assert.equal(tag.chance,'78 %');assert.equal(tag.tone,'good');assert.equal(tag.cover,'half');assert.equal(tag.after,82);assert.equal(tag.kills,false);
 assert.equal(targetTag({...plan,hp:10}).kills,true);
 const blind=targetTag({...plan,hp:10},{unknown:true});assert.equal(blind.kills,false);assert.equal(blind.after,10);assert.doesNotMatch(blind.line,/18/);
 assert.equal(targetTag({...plan,ok:false,visible:false}).chance,'—');assert.equal(targetTag(null),null);
});
