import test from 'node:test';
import assert from 'node:assert/strict';
import {PROP_CELLS,PROP_CONTENT,PROP_CONTENT_SHEET,propContentFrame,atlasFrame} from '../src/sprites.js';

test('every prop frame hugs its measured content and stays inside its cell',()=>{
 const [W,H]=PROP_CONTENT_SHEET;
 for(const name of Object.keys(PROP_CELLS)){
  const [x,y,w,h]=propContentFrame(name,W,H),[cx,cy,cw,ch]=atlasFrame('props',name,W,H),[ox,oy,ow,oh]=PROP_CONTENT[name];
  assert.ok(x>=cx&&y>=cy&&x+w<=cx+cw&&y+h<=cy+ch,name+' leaves its cell');
  assert.ok(x<=ox&&y<=oy&&x+w>=ox+ow&&y+h>=oy+oh,name+' clips its content');
  assert.ok(w*h<cw*ch,name+' is tighter than the whole cell');
 }
});

test('prop frames scale with a different sheet resolution',()=>{
 const [W,H]=PROP_CONTENT_SHEET;
 for(const name of Object.keys(PROP_CELLS)){
  const a=propContentFrame(name,W,H),b=propContentFrame(name,W*2,H*2);
  for(let i=0;i<4;i++)assert.ok(Math.abs(b[i]-a[i]*2)<=4,name+' coordinate '+i);
 }
 assert.equal(propContentFrame('missing',W,H),null);
});
