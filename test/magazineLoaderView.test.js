import test from 'node:test';
import assert from 'node:assert/strict';
import {loadStatus} from '../src/magazineLoaderView.js';
const say=o=>loadStatus({capacity:7,caliber:'.25 ACP',free:0,reserve:0,...o});
test('the ammo panel says in words what the weapon goes in with',()=>{
 assert.deepEqual(say({magazine:0}),{tone:'empty',text:'Sin balas: no podrá disparar · no hay .25 ACP en el almacén'});
 assert.equal(say({magazine:4}).tone,'low');assert.match(say({magazine:4}).text,/no podrá recargar · no quedan más/);
 assert.equal(say({magazine:7}).tone,'low');assert.deepEqual(say({magazine:7,reserve:7,free:1}),{tone:'ready',text:'7 de repuesto para recargar · 1 bala más en el almacén'});
 assert.match(say({magazine:0,reserve:3}).text,/tendrá que recargar/);
});

test('every caliber has its own cartridge size for the magazine picture',async()=>{
 const {CARTRIDGE_SIZE,CALIBER_NOTES}=await import('../src/caliberGuide.js');
 assert.deepEqual(Object.keys(CARTRIDGE_SIZE).sort(),Object.keys(CALIBER_NOTES).sort());
 assert.ok(CARTRIDGE_SIZE['7,62 × 39 mm'][0]>2*CARTRIDGE_SIZE['.25 ACP'][0]);
});
