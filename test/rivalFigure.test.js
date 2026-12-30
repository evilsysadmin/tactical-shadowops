import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {crewArtKeys,crewFigure} from '../src/directionalIdle.js';
test('every painted rival look has its own full-length figure',()=>{
 for(const id of ['thug','gang-soldier','lieutenant','biker','private-guard','bodyguard','soldier','militia','warlord','zealot'])for(const [look,key] of crewArtKeys(id).entries()){
  const file=crewFigure(id,look);assert.equal(file,key+'_figure.webp');assert.ok(existsSync(new URL('../public/art/enemies/'+file,import.meta.url)),file);
 }
});
test('looks wrap round and unknown rivals keep the older body',()=>{
 const n=crewArtKeys('thug').length;assert.ok(n>1);assert.equal(crewFigure('thug',n),crewFigure('thug',0));assert.equal(crewFigure('nobody'),null);
});
