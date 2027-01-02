import test from 'node:test';
import assert from 'node:assert/strict';
import {WILD_AIM,wildAim} from '../src/enemyRanks.js';
import {ALL_ENEMY_PROFILES} from '../src/enemyProfiles.js';

test('whoever was never taught shoots at the shape from a distance, not from across a table',()=>{
 const thug={profile:{id:'thug'},rank:'regular'};
 assert.equal(wildAim(thug,5),WILD_AIM.hit);assert.equal(wildAim(thug,2),0);
 assert.equal(wildAim({...thug,rank:'elite'},5),0,'the best of them learned');
});
test('trained people and unknown ones keep their aim',()=>{
 for(const id of ['patrol','security','specialist','veteran','private-guard','bodyguard','soldier','police','lieutenant','warlord'])assert.equal(wildAim({profile:{id}},6),0,id);
 assert.equal(wildAim(null,6),0);assert.equal(wildAim({},6),0);
 const wild=ALL_ENEMY_PROFILES.filter(p=>wildAim({profile:p},6));assert.deepEqual(wild.map(p=>p.id).sort(),['biker','gang-soldier','militia','thug','zealot']);
 assert.ok(wild.every(p=>p.attributes.marksmanship<=45));
});
