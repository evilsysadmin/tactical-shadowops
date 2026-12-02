import test from 'node:test';
import assert from 'node:assert/strict';
import {RANKS} from '../src/career.js';
import {PERKS} from '../src/perks.js';
import {promotionPreview,promotionPreviewLabel} from '../src/promotionPreview.js';
test('each rank previews only the next actual unlock, including threshold boundaries',()=>{
 for(let i=0;i<RANKS.length-1;i++){
  const next=RANKS[i+1],perk=PERKS.find(p=>p.rank===i+1);
  assert.deepEqual(promotionPreview(RANKS[i].xp),{remaining:next.xp-RANKS[i].xp,rank:next.name,perk:perk.name,effect:perk.effect});
  assert.equal(promotionPreview(next.xp-1).remaining,1);
 }
 assert.equal(promotionPreview(RANKS.at(-1).xp),null);
 assert.equal(promotionPreviewLabel(900),'Rango máximo');
 assert.equal(promotionPreview(-1).remaining,100);
 assert.equal(promotionPreview(NaN).remaining,100);
});
