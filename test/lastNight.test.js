import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {readEditions,MOST_EDITIONS,foldPaper,keepLastNight,lastNight,pressStory,readLastNight,streetWitnesses,witnessBark} from '../src/lastNight.js';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const night=(facts,more={})=>lastNight({success:true,shots:0,neutralized:0,...facts},{scenario:'warehouse-v1',run:3,...more});
test('the front page matches what happened',()=>{
 assert.equal(pressStory(night({ghost:true})).kind,'ghost');assert.equal(pressStory(night({shots:3,neutralized:2})).kind,'quiet');
 assert.equal(pressStory(night({alarm:true})).kind,'loud');assert.equal(pressStory(night({shots:14})).kind,'loud');
 assert.equal(pressStory(night({success:false})).kind,'failed');assert.equal(pressStory(night({shots:9},{police:true})).kind,'police');
 assert.match(pressStory(night({shots:3,neutralized:1})).lead,/Un hombre acabó/);assert.match(pressStory(night({shots:3,neutralized:2})).lead,/Dos hombres acabaron/);
});
test('walking away before anything happened is no news',()=>{assert.equal(night({success:false,aborted:true}),null);assert.ok(night({success:false,aborted:true,shots:2}));});
test('every job has a paper of its town',()=>{for(const job of SIDE_JOBS){const s=pressStory(night({}, {scenario:job.scenario,job}),job);assert.ok(s.paper&&s.headline&&s.lead.length<260,job.id);assert.doesNotMatch(s.headline+s.lead,/undefined|NaN/);}});
test('the paper is of last night only, and is read once',()=>{
 const s=store();assert.equal(readLastNight(s,3),null);keepLastNight(s,night({}));assert.ok(readLastNight(s,3));assert.equal(readLastNight(s,4),null);
 assert.ok(foldPaper(s,3));assert.equal(readLastNight(s,3).read,true,'read, but the street remembers');s.setItem('tactical-shadowops.last-night.v1','{');assert.equal(readLastNight(s,3),null);assert.equal(pressStory(null),null);
});

test('street people left standing after a fight talk about it',()=>{
 const thug=(extra={})=>({hp:50,profile:{id:'thug'},mode:'combat',...extra});
 assert.equal(streetWitnesses([thug(),thug({fled:true,mode:'patrol'}),thug({hp:0}),thug({mode:'patrol'}),thug({surrendered:true}),thug({outside:true}),{hp:50,mode:'combat',profile:{id:'patrol'}}]),2);
 const seen=night({shots:3},{witnesses:2});assert.equal(seen.witnesses,2);assert.ok(witnessBark(seen,'thug','combat'));
 for(let run=1;run<4;run++)assert.doesNotMatch(witnessBark({...seen,run},'thug','combat'),/undefined|null/);
 assert.equal(witnessBark(seen,'patrol','combat'),null);assert.equal(witnessBark(night({shots:3}),'thug','combat'),null);assert.equal(witnessBark(null,'thug','combat'),null);
});
test('old papers are kept with their date, and a new game does not inherit them',()=>{
 const s=store(),on=(run,at)=>keepLastNight(s,night({shots:3},{run,at}));
 on(1,'2026-12-28');on(2,'2026-12-29');foldPaper(s,2);on(3,'2026-12-30');
 assert.deepEqual(readEditions(s,3).map(e=>[e.run,e.at]),[[3,'2026-12-30'],[2,'2026-12-29'],[1,'2026-12-28']]);
 const story=pressStory(readEditions(s,3)[0]);assert.equal(story.date,'Miércoles, 30 de diciembre de 2026');assert.equal(story.tab,'30 dic');
 assert.deepEqual(readEditions(s,0),[]);on(1,'2027-01-02');assert.deepEqual(readEditions(s,1).map(e=>e.at),['2027-01-02']);
 for(let run=2;run<40;run++)on(run,'2027-01-03');assert.equal(readEditions(s,39).length,MOST_EDITIONS);
 assert.equal(pressStory(night({},{at:'2026-02-31'})).date,'');assert.equal(night({},{at:'ayer'}).at,undefined);
});
test('the police say in public only what a press office would',()=>{
 for(const job of [null,...SIDE_JOBS.filter(j=>j.client!=='Ferran')])for(let run=1;run<9;run++)for(const facts of [{ghost:true},{shots:3,neutralized:1},{shots:14,neutralized:5},{success:false,neutralized:2}])for(const police of [false,true]){
  const s=pressStory(night(facts,{run,police,job,scenario:job?.scenario??'warehouse-v1'}),job);
  assert.match(s.note.text,/No hay detenidos\.$/);assert.doesNotMatch(s.note.text+s.note.call,/calibre|casquillo|huella|ADN|undefined|NaN/i);assert.equal(s.briefs.length,3);assert.equal(new Set(s.briefs).size,3);
  assert.equal(s.faces.length,police?2:0);if(police)assert.match(s.note.call,/Si los reconoce, llame/);
 }
 assert.match(pressStory(night({shots:3,neutralized:2})).note.text,/^Los Mossos d'Esquadra investigan .*Hay dos heridos, todos fuera/);
});
test('a paper from before the day was printed gets one, and keeps it',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},old={version:1,run:3,scenario:'docks-v1',job:null,success:true};m.set('tactical-shadowops.last-night.v1',JSON.stringify(old));m.set('tactical-shadowops.press.v1',JSON.stringify([old]));
 const [paper]=readEditions(store,3);assert.match(paper.at,/^\d{4}-\d\d-\d\d$/);assert.equal(JSON.parse(m.get('tactical-shadowops.press.v1'))[0].at,paper.at);
});
