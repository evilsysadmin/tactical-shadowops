import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,normalizeMercenary} from '../src/mercenarySideJobs.js';
import {heatGain,policeFile,settleHeat,trailFor} from '../src/heat.js';
import {linkedTowns,normalizeTrail} from '../src/linkedCases.js';
import {lastNight,pressStory} from '../src/lastNight.js';
const at=scenario=>({id:'x',scenario}),home=at('warehouse-v1'),valencia=at('docks-v1'),marbella=at('villa-v1'),perpignan=at('biker-club-v1'),marseille=at('biker-den-v1');
const quiet={success:true,clean:true},loud={success:true,clean:false,compromised:true,shots:14,alarm:true,neutralized:5,dead:1};
const play=nights=>nights.reduce(({heat,trail},[job,report],i)=>{const run=i+1,next=trailFor(trail,job,report,run);return {heat:settleHeat(heat,job,report,{trail:next,run}),trail:next};},{heat:{},trail:[]});
test('the same town again and again heats up, even in silence, and much more with noise',()=>{
 assert.deepEqual(play([[home,quiet],[home,quiet]]).heat,{});const often=play(Array(5).fill([home,quiet])).heat.Barcelona;assert.ok(often>0&&often<30);
 const once=heatGain(home,loud),twice=play([[home,loud],[home,loud]]).heat.Barcelona;assert.ok(twice>once*2-6,'a second loud night is worth more than the first');
 assert.ok(play([[home,loud],[home,loud],[home,quiet]]).heat.Barcelona>play([[home,loud],[home,loud],[perpignan,quiet]]).heat.Barcelona,'going elsewhere lets it cool');
});
test('loud nights in two towns of one country are read together; another country is not',()=>{
 const spain=play([[valencia,loud],[home,loud]]),alone=settleHeat(settleHeat({},valencia,loud),home,loud);assert.ok(spain.heat.Valencia>alone.Valencia);assert.deepEqual(linkedTowns(spain.trail,'Barcelona'),['Valencia']);
 const abroad=play([[perpignan,loud],[home,loud]]);assert.deepEqual(linkedTowns(abroad.trail,'Barcelona'),[]);assert.deepEqual(linkedTowns(play([[perpignan,loud],[marseille,loud]]).trail,'Marsella'),['Perpiñán']);
 assert.deepEqual(linkedTowns(play([[valencia,quiet],[home,loud]]).trail,'Barcelona'),[],'nobody links a night nobody heard');assert.equal(linkedTowns(play([[valencia,loud],[marbella,loud],[home,loud]]).trail,'Barcelona').length,2);
 assert.deepEqual(policeFile({mercenary:{heat:spain.heat,trail:spain.trail}}).linked,['Valencia']);assert.equal(policeFile({mercenary:{heat:abroad.heat,trail:abroad.trail}}).linked,undefined);
});
test('it is forgotten after six jobs, errands do not count, and a war is not a case',()=>{
 const far=Array(6).fill([perpignan,quiet]);assert.ok(play([[valencia,loud],...far]).trail.every(c=>c.city==='Perpiñán'));
 const errand=SIDE_JOBS.find(j=>j.odd);assert.deepEqual(trailFor([],errand,quiet,1),[]);assert.deepEqual(trailFor([],home,{...loud,combatZone:true},1),[]);
 assert.deepEqual(normalizeTrail([{run:9,city:'Barcelona'},{run:2,city:'<b>'},{run:2,city:'Valencia',loud:'yes'},{run:2,city:'Valencia'},null],4),[{run:2,city:'Valencia'}]);
 assert.deepEqual(normalizeMercenary({trail:[{run:3,city:'Valencia',loud:true}]},3,3).trail,[{run:3,city:'Valencia',loud:true}]);
});
test('the press note only wonders aloud once two loud nights are linked',()=>{
 const {trail}=play([[valencia,loud],[home,loud]]),paper=t=>pressStory(lastNight({...loud,neutralized:3},{scenario:'warehouse-v1',run:2,trail:t})).note.text;
 assert.match(paper(trail),/mismo grupo que actuó en Valencia/);assert.doesNotMatch(paper([]),/mismo grupo/);
});
