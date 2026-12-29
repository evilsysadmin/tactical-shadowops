import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,deskJobs} from '../src/mercenarySideJobs.js';
import {jobSite,place,sheetFor,sheetsFor,pinBoard,spreadNotes,HOME,BOARD,SHEETS} from '../src/worldMap.js';
test('every job has a place on the map, and street work stays near Barcelona',()=>{
 assert.equal(HOME.city,'Barcelona');assert.equal(jobSite(null),null);assert.equal(jobSite({scenario:'nowhere'}),null);
 for(const job of SIDE_JOBS){
  const site=jobSite(job);assert.ok(site,job.id);const p=place(site,sheetFor(site));assert.ok(p.x>0&&p.x<1&&p.y>0&&p.y<1,job.id);
  if(job.tier==='street')assert.equal(sheetFor(site),'home',job.id);
  if(job.combat)assert.equal(sheetFor(site),'world',job.id);
 }
 assert.ok(new Set(SIDE_JOBS.map(j=>jobSite(j).city)).size>=12);
});
test('north is up and east is right on both sheets',()=>{
 assert.deepEqual(sheetsFor([HOME,jobSite({scenario:'docks-v1'})]),['europe']);assert.deepEqual(sheetsFor([HOME,jobSite({scenario:'hotel-v1'})]),['world','home']);
 for(const name of Object.keys(SHEETS)){const a=place({lon:0,lat:36},name),b=place({lon:5,lat:45},name);assert.ok(b.x>a.x&&b.y<a.y,name);}
});
test('notes never cover each other or leave the board, even with a full desk',()=>{
 for(const jobs of [SIDE_JOBS.slice(0,1),SIDE_JOBS.slice(0,8),deskJobs({issued:0,settled:0,mercenary:{reputation:100}})]){
  const {pins}=pinBoard(jobs.map(jobSite));assert.equal(pins.length,jobs.length);
  pins.forEach((a,i)=>{assert.ok(a.note.x>=73&&a.note.x<=BOARD.width-73&&a.note.y>=22&&a.note.y<=BOARD.height-22,jobs[i].id);
   for(const b of pins.slice(i+1))assert.ok(Math.abs(a.note.x-b.note.x)>=146||Math.abs(a.note.y-b.note.y)>=45,jobs[i].id+' '+jobs.length);});
 }
 assert.deepEqual(spreadNotes([],{width:10,height:10}),[]);
});
