import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sharedBelongings} from '../src/fieldKit.js';

test('what is carried without a pocket is listed: access cards and rounds put aside',()=>{
 assert.deepEqual(sharedBelongings(),[]);
 assert.deepEqual(sharedBelongings({keycards:2,aside:[{caliber:'.38 Special',name:'.38 Special',count:12},{caliber:'.22 LR',name:'.22 LR',count:0}]}).map(i=>[i.id,i.count]),[['keycard',2],['rounds-.38 Special',12]]);
});
test('the body search never inherits the operative figure of the field inventory',()=>{
 assert.match(readFileSync(new URL('../src/lootDialog.js',import.meta.url),'utf8'),/\.anatomy-storage-targets,\.anatomy-figure/);
});
