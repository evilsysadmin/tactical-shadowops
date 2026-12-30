import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {SITE_PHOTOS,sitePhotoId} from '../src/siteArt.js';
import {SCENARIOS} from '../src/scenarios.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {formatFacilityReference,formatLabReference,formatWarehouseReference,formatDatacenterReference} from '../src/facilityCatalog.js';
const photo=id=>existsSync(new URL('../public/art/sites/'+id+'.webp',import.meta.url));
test('every location and every contract has its photo on disk',()=>{
 for(const id of SITE_PHOTOS)assert.ok(photo(id),id);
 for(const id of [...SCENARIOS.map(s=>s.id),...SIDE_JOBS.map(j=>j.scenario)])assert.ok(sitePhotoId(id),id);
});
test('generated buildings use the photo of their family',()=>{
 assert.equal(sitePhotoId(formatFacilityReference(42)),'new-facility');
 assert.equal(sitePhotoId(formatFacilityReference(42,4)),'new-dual-facility');
 assert.equal(sitePhotoId(formatWarehouseReference(7)),'new-warehouse');
 assert.equal(sitePhotoId(formatLabReference(7)),'new-lab');
 assert.equal(sitePhotoId(formatDatacenterReference(7)),'new-datacenter');
 assert.equal(sitePhotoId(undefined),null);assert.equal(sitePhotoId('nowhere'),null);
});
