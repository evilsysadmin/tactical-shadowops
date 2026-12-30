import test from 'node:test';
import {PUBLISHED_BASE} from '../src/assetUrl.js';
import {REMOTE_ART} from '../src/publishedArt.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RACK_DISPLAY_ART} from '../src/rackWeaponArt.js';
import {weaponDefinition} from '../src/loadout.js';
test('bundled rack cutouts exist, are transparent WebP and fill the shared 480 x 256 frame',()=>{
 const local=Object.entries(RACK_DISPLAY_ART).filter(([,url])=>url.startsWith('/art/'));
 assert.deepEqual(local.map(([id])=>id).sort(),['ak47','aps','baby-25','beretta-950','cpw','cz52','cz82','detective','five-seven','g36c','m4a1','makarov','mp7','p90','ppk','ppsh','r870','ruger-57','scar-l','sks','spas12','sw-10','tt33','ucp','usp','uzi','veil-4','vz58','zabala-12']);
 const bucket=REMOTE_ART.filter(name=>name.includes('/rack/')).map(name=>[name.split('/').pop().replace('-rack-v1.webp',''),'-remote/'+name]);
 for(const [id] of bucket)assert.ok(RACK_DISPLAY_ART[id].startsWith(PUBLISHED_BASE),id);
 for(const [id,url] of [...local,...bucket]){
  assert.ok(weaponDefinition(id),id);
  const file=readFileSync(new URL('../public'+url,import.meta.url));
  assert.equal(file.toString('latin1',8,16),'WEBPVP8X');
  assert.ok(file[20]&0x10,'alpha channel');
  assert.deepEqual([file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1],[480,256]);
 }
 const encoded=RACK_DISPLAY_ART.sidearm;
 assert.equal(encoded,RACK_DISPLAY_ART['beretta-92fs-22']);
 assert.ok(encoded.startsWith('data:image/webp;base64,'));
 assert.deepEqual(Buffer.from(encoded.split(',')[1],'base64'),readFileSync(new URL('../public/art/weapons/rack/beretta92-rack-v1.webp',import.meta.url)));
});
