import test from 'node:test';
import assert from 'node:assert/strict';
import {GAIT_PHASES,GAIT_CELL,gaitPhase,gaitFrames,legStep,measureFigure,createGaits} from '../src/gaitSheet.js';
test('steps follow the distance walked and the legs take turns',()=>{
 assert.equal(gaitPhase(0),0);assert.equal(gaitPhase(NaN),0);
 assert.deepEqual([...new Set(Array.from({length:80},(_,i)=>gaitPhase(i*.01+.001)))],[0,1,2,3,4,5]);
 for(let p=0;p<GAIT_PHASES;p++){
  const a=legStep(p,0),b=legStep(p,1);assert.ok(Math.abs(a.swing+b.swing)<1e-9);assert.ok(Math.min(a.lift,b.lift)<1e-9,'one foot always on the ground');
 }
 assert.equal(gaitFrames().length,8*GAIT_PHASES);assert.ok(gaitFrames().every(f=>f.x+f.w<=GAIT_CELL*GAIT_PHASES&&f.y+f.h<=GAIT_CELL*8));
});
test('the line between the feet is found in the drawing',()=>{
 const size=40,alpha=new Uint8Array(size*size),fill=(x0,x1,y0,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)alpha[y*size+x]=255;};
 fill(12,28,4,24);fill(12,17,24,38);fill(24,28,24,38);
 const body=measureFigure(alpha,size);assert.equal(body.top,4);assert.equal(body.height,34);assert.ok(body.split>17&&body.split<24);
 assert.equal(measureFigure(new Uint8Array(size*size),size),null);
});
test('a drawing that cannot be painted leaves the figure as it was',()=>{
 const gaits=createGaits(),scene={textures:{get:()=>({getSourceImage:()=>({width:10,height:10})})}},warn=console.warn;console.warn=()=>{};
 try{for(let i=0;i<4;i++){gaits.frame();assert.equal(gaits.pose(scene,'x','e',.3),null);}}finally{console.warn=warn;}
});
