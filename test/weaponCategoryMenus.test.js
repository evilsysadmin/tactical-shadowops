import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WEAPON_CATEGORIES} from '../src/loadout.js';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('every kind of weapon can be chosen for an operative and at the market',()=>{
 const options=id=>[...html.match(new RegExp('<select id="'+id+'"[^>]*>(.*?)</select>','s'))[1].matchAll(/value="([a-z]+)"/g)].map(m=>m[1]);
 const ids=WEAPON_CATEGORIES.map(c=>c.id);
 assert.deepEqual(options('armory-category'),ids);
 assert.deepEqual(options('market-category'),ids);
 assert.deepEqual([...html.matchAll(/data-market-category="([a-z]+)"/g)].map(m=>m[1]),ids);
});
