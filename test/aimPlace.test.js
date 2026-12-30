import test from 'node:test';
import assert from 'node:assert/strict';
import {aimPlace} from '../src/aimView.js';
const size={width:420,height:360,foot:104},win={width:1340,height:655};
test('the figure stands on the rival and never leaves the window',()=>{
 assert.deepEqual(aimPlace({x:700,y:400},size,win),{left:490,top:144,above:false});
 const low=aimPlace({x:700,y:620},size,win);assert.equal(low.above,true);assert.equal(low.top+size.height,620);
 for(const window of [win,{width:1280,height:620},{width:1915,height:922}])for(const x of [0,window.width/2,window.width])for(const y of [0,90,window.height/2,window.height]){
  const p=aimPlace({x,y},size,window);assert.ok(p.left>=8&&p.left+size.width<=window.width-8,x+' '+y);assert.ok(p.top>=8&&p.top+size.height<=window.height-8,x+' '+y);
 }
});
