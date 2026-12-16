import test from 'node:test';
import assert from 'node:assert/strict';
import {personnelArchive} from '../src/personnelView.js';
import {initialRoster,planRosterReplacement} from '../src/operativeRoster.js';
test('archive preserves independent veteran and replacement records',()=>{
 const roster=planRosterReplacement(initialRoster(),['Vega'],'Black Envelope').roster;
 const career={Vega:{xp:900,missions:12,successes:10},Echo:{xp:100,missions:2,successes:1}};
 const before=JSON.stringify({roster,career}),archive=personnelArchive(roster,career);
 assert.equal(archive.active[0].serviceId,'op-vega-2');
 assert.equal(archive.active[0].xp,0);
 assert.equal(archive.active[1].xp,100);
 assert.equal(archive.fallen[0].serviceId,'Vega');
 assert.equal(archive.fallen[0].xp,900);
 assert.equal(archive.fallen[0].operation,'Black Envelope');
 assert.equal(archive.fallen[0].successes,10);
 assert.equal(JSON.stringify({roster,career}),before);
});
test('archive never fabricates casualties for fresh or invalid records',()=>{
 assert.deepEqual(personnelArchive(initialRoster(),{}).fallen,[]);
 assert.equal(personnelArchive(null,{}),null);
 assert.equal(personnelArchive({...initialRoster(),version:2},{}),null);
});
