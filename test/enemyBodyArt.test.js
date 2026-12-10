import test from 'node:test';
import assert from 'node:assert/strict';
import {enemyBodyArt,enemyBodyMarker,ENEMY_BODY_ART_BASE} from '../src/enemyBodyArt.js';
import {bodyLootZone} from '../src/bodyLootPresentation.js';
test('each canonical enemy profile resolves its own versioned art, unknown profiles fall back',()=>{
 for(const id of ['patrol','security','specialist','veteran']){
  assert.equal(enemyBodyArt(id).url,ENEMY_BODY_ART_BASE+'/'+id+'.webp');
  assert.equal(enemyBodyArt(id,'https://assets.example.test/v1/').url,'https://assets.example.test/v1/'+id+'.webp');
 }
 for(const id of [undefined,'unknown','constructor','__proto__'])assert.equal(enemyBodyArt(id),null);
});
test('premium portraits have calibrated body markers and fallback retains schematic coordinates',()=>{
 const vest=bodyLootZone('vest');
 assert.deepEqual(enemyBodyMarker('security',vest),{x:90,y:98});
 assert.notDeepEqual(enemyBodyMarker('patrol',vest),enemyBodyMarker('security',vest));
 assert.deepEqual(enemyBodyMarker(null,vest),{x:vest.x,y:vest.y});
});
