import test from 'node:test';
import assert from 'node:assert/strict';
import {wearTier,wearFilter,wearFilterMarkup,WORN_AS} from '../src/weaponWear.js';
import {conditionImpression} from '../src/weaponConditionEffects.js';
const fakeDoc=()=>{const made=[],node=()=>{const n={style:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;},append(c){made.push(c);}};return n;};return {made,createElementNS:node,getElementById:id=>made.find(n=>n.id===id)??null,body:{append:c=>made.push(c)}};};
test('a picture shows no more than the eye can tell apart',()=>{
 const seen={};for(let c=0;c<=100;c++){const look=conditionImpression(c),tier=wearTier(c);assert.equal(seen[look]??tier,tier,look);seen[look]=tier;}
 assert.equal(wearTier(100),0);assert.equal(wearTier(8),3);assert.equal(wearTier(null),0);assert.equal(wearTier(undefined),0);
 WORN_AS.forEach((c,tier)=>assert.equal(wearTier(c),tier));
});
test('sound and unread guns stay clean; each worn look is painted once and always inside the gun',()=>{
 const doc=fakeDoc();assert.equal(wearFilter(doc,95,3),'');assert.equal(wearFilter(doc,null,3),'');assert.equal(doc.made.length,0);
 const a=wearFilter(doc,12,3);assert.equal(wearFilter(doc,12,3),a);assert.equal(doc.made.length,2);assert.notEqual(wearFilter(doc,12,4),a);assert.notEqual(wearFilter(doc,40,3),a);
 for(const t of [1,2,3])assert.match(wearFilterMarkup(t,0),/in2="SourceAlpha" operator="in"\/>$/);
 assert.equal(wearFilter({},12,3),'');
});
