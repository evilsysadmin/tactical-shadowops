import test from 'node:test';
import assert from 'node:assert/strict';
import {makeCamera} from '../src/camera.js';
import {fieldInsets,followY,mapContent,openingView,NO_INSETS} from '../src/openingView.js';
const S=48,W=20*S,H=13*S,insets={left:216,right:8,top:42,bottom:55},content={left:.75,right:19.25,top:.75,bottom:12.25};
const model=makeCamera(W,H,1287,624,insets),open=y=>openingView(model,1287,624,insets,content,S,{x:3,y});
const screenX=(v,x)=>(x*S-v.x)*v.zoom+1287/2,screenY=(v,y)=>(y*S-v.y)*v.zoom+312;
test('a wide field opens larger, between the cards and the far edge',()=>{
 const v=open(3);assert.ok(v.zoom>1.15);assert.ok(Math.abs(screenX(v,.75)-216)<1);assert.ok(Math.abs(screenX(v,19.25)-1279)<1);
 assert.equal(openingView(makeCamera(W,H,W,H),W,H,NO_INSETS,{left:0,right:20,top:0,bottom:13},S,{x:3,y:3}),null,'nothing to gain');
});
test('it follows up and down only when needed, and never leaves the rooms',()=>{
 const top=open(1.5),low=open(11.5);assert.ok(screenY(top,.75)>=41&&screenY(low,12.25)<=570);assert.ok(low.y>top.y);
 for(const y of [1.5,6,11.5]){const at=screenY(open(y),y);assert.ok(at>42&&at<569,'operative clear of the panels '+y);}
 assert.equal(followY(top,1.6*S,624,insets,content,S),top.y,'a short step moves nothing');
});
test('panels count only where they lie on the field; empty rims do not',()=>{
 const r=(left,top,right,bottom)=>({left,top,right,bottom,width:right-left,height:bottom-top}),field=r(4,4,1336,651);
 const i=fieldInsets(field,{squad:r(12,12,220,167),banner:r(428,9,912,41),bar:r(12,601,491,646)},1);assert.deepEqual(i,{left:224,right:8,top:45,bottom:58});
 assert.equal(fieldInsets(r(300,4,1336,651),{squad:r(12,12,220,167)},1).left,8,'cards beside the field take nothing');
 const map=['#####','##..#','#####'];assert.deepEqual(mapContent((x,y)=>map[y][x],5,3),{left:1.75,right:4.25,top:.75,bottom:2.25});
});
test('margins let the edges out from under the panels only when zoomed',()=>{
 assert.deepEqual(model.fit(),{x:480,y:312,zoom:1});const v=model.pan(model.zoom(model.fit(),2),-9999,-9999);assert.ok(Math.abs(screenX(v,0)-216)<1&&Math.abs(screenY(v,0)-42)<1);
});
