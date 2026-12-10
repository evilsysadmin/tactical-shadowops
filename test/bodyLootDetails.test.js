import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyLootConnector} from '../src/bodyLootDetails.js';
const layout={left:10,top:20,width:600,height:300};
const marker={left:300,right:310,top:100,width:10,height:10};
test('connector follows real left and right compartments in local coordinates',()=>{
 assert.equal(bodyLootConnector(layout,marker,{left:10,right:200,top:50,width:190,height:60}),'M 295 85 H 242.5 V 48 H 190');
 assert.equal(bodyLootConnector(layout,marker,{left:400,right:600,top:120,width:200,height:60}),'M 295 85 H 342.5 V 118 H 390');
});
test('stacked or hidden compartments do not receive misleading links',()=>{
 assert.equal(bodyLootConnector(layout,marker,{left:200,right:400,top:200,width:200,height:60}),null);
 assert.equal(bodyLootConnector({...layout,width:0},marker,{left:400,right:600,top:120,width:200,height:60}),null);
});
