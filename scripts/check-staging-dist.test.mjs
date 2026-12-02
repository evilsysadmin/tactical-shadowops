import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {checkDistribution} from './check-staging-dist.mjs';
test('allow static Vite build and reject unowned worker, hidden files or nested assets',async t=>{
 const root=await mkdtemp(join(tmpdir(),'tactical-dist-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await mkdir(join(root,'assets'));
 await writeFile(join(root,'index.html'),'html');
 await writeFile(join(root,'assets/app.js'),'js');
 assert.equal((await checkDistribution(root)).files,2);
 for(const name of ['_worker.js','release.json','.env']){
  await writeFile(join(root,name),'unexpected');
  await assert.rejects(checkDistribution(root),/Unexpected/);
  await rm(join(root,name));
 }
 await symlink('index.html',join(root,'alias'));
 await assert.rejects(checkDistribution(root),/Unsafe/);
 await rm(join(root,'alias'));
 await mkdir(join(root,'assets/nested'));
 await assert.rejects(checkDistribution(root),/Unexpected/);
});

test('static raster artwork may be nested but not active content',async t=>{
 const root=await mkdtemp(join(tmpdir(),'tactical-art-dist-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await mkdir(join(root,'assets'));
 await mkdir(join(root,'art/briefing/v1'),{recursive:true});
 await writeFile(join(root,'index.html'),'html');
 await writeFile(join(root,'assets/app.js'),'js');
 await writeFile(join(root,'art/briefing/v1/background.webp'),'image');
 assert.equal((await checkDistribution(root)).files,3);
 await writeFile(join(root,'art/worker.js'),'js');
 await assert.rejects(checkDistribution(root),/Unexpected/);
});

test('runtime audio has an exact static SFX directory contract',async t=>{
 const root=await mkdtemp(join(tmpdir(),'tactical-audio-dist-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 await mkdir(join(root,'assets'));
 await mkdir(join(root,'audio/sfx'),{recursive:true});
 await writeFile(join(root,'index.html'),'html');
 await writeFile(join(root,'assets/app.js'),'js');
 await writeFile(join(root,'audio/sfx/step-hard-0.wav'),'audio');
 await writeFile(join(root,'audio/sfx/impact-player-cc0.mp3'),'audio');
 await writeFile(join(root,'audio/sfx/SOURCES.md'),'attribution');
 assert.equal((await checkDistribution(root)).files,5);
 await writeFile(join(root,'audio/sfx/OTHER.md'),'unexpected');
 await writeFile(join(root,'audio/sfx/app.js'),'js');
 await mkdir(join(root,'audio/other'));
 await writeFile(join(root,'audio/other/x.wav'),'audio');
 await assert.rejects(checkDistribution(root),/Unexpected distribution entries:.*audio\/other.*audio\/sfx\/app\.js/);
});
