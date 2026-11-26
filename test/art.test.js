import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {PREDEPLOYMENT_ART,predeploymentArtUrl} from '../src/art.js';
test('every configured screen illustration is committed and resolves under the base path',()=>{
 for(const [phase,file] of Object.entries(PREDEPLOYMENT_ART)){assert.ok(existsSync(new URL('../public/'+file,import.meta.url)),file);assert.equal(predeploymentArtUrl(phase),'/'+file);}
 assert.equal(predeploymentArtUrl('deployed'),null);
});
