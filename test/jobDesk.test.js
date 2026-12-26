import test from 'node:test';
import assert from 'node:assert/strict';
import {jobKind,jobPlace,firstFile,fileKey} from '../src/jobDesk.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const file=dataset=>({dataset});
test('every job says on its folder where it is and what kind of work',()=>{
 for(const job of SIDE_JOBS){assert.ok(jobPlace(job).length>3,job.id);assert.ok(jobKind(job),job.id);}
 assert.equal(jobKind(SIDE_JOBS.find(j=>j.combat)),'Zona de combate');assert.equal(jobKind(SIDE_JOBS.find(j=>j.siege)),'Aguantar una sala');assert.equal(jobKind({}),'Recuperación');
});
test('the desk opens on what can be done, not on a locked plot or an old file',()=>{
 const files=[file({nexoDossier:'main',locked:'reputation'}),file({nexoDossier:'archive',closedJob:'a'}),file({nexoDossier:'contract',sideJob:'b'})],keys=files.map(fileKey);
 assert.deepEqual(keys,['main','closed:a','job:b']);assert.equal(firstFile(files,keys,null),2);assert.equal(firstFile(files,keys,'closed:a'),1);assert.equal(firstFile(files,keys,'gone'),2);
 assert.equal(firstFile([...files,file({nexoDossier:'funding'})],[...keys,'funding'],null),3);assert.equal(firstFile(files.slice(0,1),keys.slice(0,1),null),0);
});
