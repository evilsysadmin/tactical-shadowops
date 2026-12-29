import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {POLICE_LOOKS,forceOf,policeForce,setPoliceForce} from '../src/policeForce.js';
import {crewArtKeys,crewIdleTargets} from '../src/directionalIdle.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {policeResponse} from '../src/police.js';
import {jobSite} from '../src/worldMap.js';
test('each town sends its own police, and anywhere else sends the usual one',()=>{
 assert.match(forceOf('Barcelona').name,/Mossos/);assert.match(forceOf('Marsella').name,/Gendarmerie/);assert.match(forceOf('Nápoles').name,/Carabinieri/);
 for(const odd of ['Belgrado',undefined,null,'constructor'])assert.equal(forceOf(odd).short,'POLICÍA');
 setPoliceForce('Perpiñán');assert.ok(crewArtKeys('police').includes('police_gendarme'));setPoliceForce(null);assert.deepEqual(crewArtKeys('police'),[...policeForce().looks]);assert.ok(crewArtKeys('police').includes('police_officer'));
});
test('no lawful job is answered by a nameless force',()=>{for(const j of SIDE_JOBS)if(policeResponse(j.scenario))assert.notEqual(forceOf(jobSite(j).city),forceOf(null),j.id);});
test('every uniform has its whole set of drawings',()=>{
 const keys=new Set(crewIdleTargets().map(t=>t.key));
 for(const look of POLICE_LOOKS){for(const part of ['','_motion','_down'])assert.ok(keys.has(look+part),look+part);
  for(const file of ['idle_8','motion','down','figure'])assert.ok(existsSync(new URL('../public/art/enemies/'+look+'_'+file+'.webp',import.meta.url)),look+' '+file);}
});
test('there is lawful work in Barcelona, France and Italy',()=>{
 const towns=new Set(SIDE_JOBS.filter(j=>policeResponse(j.scenario)).map(j=>jobSite(j).city));for(const city of ['Barcelona','Marsella','Nápoles'])assert.ok(towns.has(city),city);
});
