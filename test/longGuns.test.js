import test from 'node:test';
import assert from 'node:assert/strict';
import {LONG_MOST,heatGain,longHeat,longShots} from '../src/heat.js';
import {WEAPONS} from '../src/loadout.js';
import {lastNight,pressStory} from '../src/lastNight.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const all=Object.values(WEAPONS),pistol=all.find(w=>w.category==='pistols').id,long=all.find(w=>w.category==='smgs').id;
const fired=(model,n,extra={})=>({success:true,clean:false,shots:n,compromised:true,casingEvidence:[{agent:'Vega',slot:'primary',model,fired:n,left:n}],...extra});
const job=id=>SIDE_JOBS.find(j=>j.id===id);
test('the same shots cost a town more when they were not a pistol',()=>{
 const bank=job('cipher-bank-intel');assert.equal(longShots(fired(pistol,4)),0);assert.equal(longShots(fired(long,4)),4);
 assert.ok(heatGain(bank,fired(long,4))>heatGain(bank,fired(pistol,4))+5);assert.equal(longHeat(bank,fired(long,90)),LONG_MOST);
 assert.equal(longHeat(bank,{success:true}),0);assert.equal(longShots({casingEvidence:[{model:'toString',fired:2},{model:null,fired:3}]}),0);
});
test('nobody counts calibers in a war, nor a gun that stayed in the bag',()=>{
 const war=SIDE_JOBS.find(j=>j.combat);assert.equal(heatGain(war,fired(long,30,{combatZone:true})),0);
 assert.equal(longHeat(job('cipher-bank-intel'),fired(long,0)),0);
});
test('the paper says it was no pistol, and only then',()=>{
 const told=model=>pressStory(lastNight(fired(model,6,{alarm:true}),{scenario:'bank-v1',job:job('cipher-bank-intel'),run:3}),job('cipher-bank-intel')).story.join(' ');
 assert.match(told(long),/no (eran pistolas|son de pistola)/);assert.doesNotMatch(told(pistol),/no (eran pistolas|son de pistola)/);
});
