import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {arrivalPlace,arrivalScene,getawayScene,scenesOff,SCENE_KEY} from '../src/vanScenes.js';
const art=name=>assert.ok(existsSync(new URL('../public/art/van/'+name+'-v1.webp',import.meta.url)),name);
test('every job has a picture of the arrival, a clock and a last word',()=>{
 for(const job of SIDE_JOBS)for(let run=1;run<4;run++){const s=arrivalScene(job,job.scenario,run);art(s.art);assert.match(s.time,/^\d\d:\d\d$/);assert.ok(s.line.length>8,job.id);assert.equal(s.speaker,job.client);}
});
test('work of your own has no client on the phone',()=>{const s=arrivalScene(null,'black-envelope',2);assert.equal(s.speaker,null);assert.equal(s.place,null);assert.ok(s.line);art(s.art);});
test('the clock is that of the town',()=>{
 const now=new Date('2026-12-29T22:00:00Z'),far=SIDE_JOBS.find(j=>arrivalScene(j,j.scenario,1,now).place==='Buenos Aires');
 assert.equal(arrivalScene(SIDE_JOBS.find(j=>j.id==='rook-warehouse'),'warehouse-v1',1,now).time,'23:00');if(far)assert.equal(arrivalScene(far,far.scenario,1,now).time,'19:00');
});
test('only a job that worked ends in the van, and the mood fits the night',()=>{
 assert.equal(getawayScene({success:false},'warehouse-v1',1),null);
 assert.equal(getawayScene({success:true,health:200,ghost:true,clean:true},'warehouse-v1',1).mood,'clean');
 assert.equal(getawayScene({success:true,health:200},'warehouse-v1',1).mood,'loud');
 assert.equal(getawayScene({success:true,health:90,clean:true},'desert-town-v1',1).mood,'hurt');
 art(getawayScene({success:true,health:90},'desert-town-v1',1).art);art(getawayScene({success:true,health:90},'bank-v1',1).art);
 assert.equal(arrivalPlace(undefined),'city');
});
test('scenes can be switched off',()=>{assert.equal(scenesOff({getItem:k=>k===SCENE_KEY?'off':null}),true);assert.equal(scenesOff(null),false);assert.equal(scenesOff({getItem(){throw 1;}}),false);});
