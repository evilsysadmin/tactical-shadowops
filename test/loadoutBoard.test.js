import test from 'node:test';
import assert from 'node:assert/strict';
import {pocketsFor} from '../src/loadoutBoard.js';
const gun=model=>({type:'weapon',id:1,model});
test('what is in hand only lights up the places that take it',()=>{
 const long={primary:'mp5',secondary:null,takes:key=>key==='primary'},short={primary:'usp',secondary:null,takes:()=>true};
 assert.deepEqual(pocketsFor(gun('glock17'),long),['primary','secondary']);assert.deepEqual(pocketsFor(gun('glock17'),short),['primary']);
 assert.deepEqual(pocketsFor(gun('ak47'),long),['primary']);assert.deepEqual(pocketsFor({type:'vest',id:2},long),['vest']);
 assert.deepEqual(pocketsFor({type:'accessory',id:'optic'},{...long,secondary:'usp'}),['primary-sight']);assert.deepEqual(pocketsFor(null,long),[]);
 assert.deepEqual(pocketsFor({type:'magazine',id:'mp5'},long),['primary']);assert.deepEqual(pocketsFor({type:'magazine',id:'tt33'},long),[]);
});
