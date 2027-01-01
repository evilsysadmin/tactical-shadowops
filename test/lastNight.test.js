import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {readEditions,MOST_EDITIONS,foldPaper,keepLastNight,lastNight,pressStory,readLastNight,streetWitnesses,witnessBark,dailyEditions,dayPart,papersIn,pressDay,pressEdition} from '../src/lastNight.js';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const night=(facts,more={})=>lastNight({success:true,shots:0,neutralized:0,...facts},{scenario:'warehouse-v1',run:3,...more});
test('the front page matches what happened',()=>{
 assert.equal(pressStory(night({ghost:true})).kind,'ghost');assert.equal(pressStory(night({shots:3,neutralized:2})).kind,'quiet');
 assert.equal(pressStory(night({alarm:true})).kind,'alarm');assert.equal(pressStory(night({alarm:true,shots:3})).kind,'loud');assert.equal(pressStory(night({shots:14})).kind,'loud');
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
test('there is one paper a day in each town, and none is lost',()=>{
 const n=(run,at,scenario='warehouse-v1',o={})=>({version:1,run,scenario,job:null,success:true,ghost:false,alarm:false,shots:1,down:1,police:false,odd:false,at,...o}),city=x=>x.scenario==='docks-v1'?'Valencia':'Barcelona';
 const days=dailyEditions([n(6,'2026-12-30','hotel-v1'),n(5,'2026-12-30'),n(4,'2026-12-30','docks-v1'),n(3,'2026-12-30'),n(2,'2026-12-29'),n(1)],city);
 assert.deepEqual(days.map(d=>[d.front.run,...d.inside.map(i=>i.run)]),[[3,5,6],[4],[2],[1]]);assert.deepEqual(days.map(d=>d.city),['Barcelona','Valencia','Barcelona','Barcelona']);
 const paper=pressEdition(days[0]);assert.equal(paper.scenario,'warehouse-v1');assert.equal(paper.inside.length,2);assert.equal(paper.number,8123);assert.ok(paper.inside.every(s=>s.headline&&s.headline!==paper.headline&&!/\banoche\b.*\banoche\b/.test(s.lead)));
 assert.equal(pressEdition(days[1]).inside,undefined);const busy=pressEdition({front:n(9,'2026-12-30'),inside:[8,7,6,5,4].map(r=>n(r,'2026-12-30'))});assert.equal(busy.inside.length,3);assert.equal(busy.more,2);
});
test('the presses close at six: later than that is the next day\'s paper',()=>{
 const day=(...t)=>pressDay(new Date(...t));
 assert.equal(day(2026,11,30,5,59),'2026-12-30');assert.equal(day(2026,11,30,6,0),'2026-12-31');assert.equal(day(2026,11,30,23,30),'2026-12-31');
 assert.equal(day(2026,11,31,3,0),'2026-12-31','the same night, the same paper');assert.equal(day(2026,11,31,12,0),'2027-01-01','across the year');
});
test('the story has detail, all of it from what happened, and planned jobs are not told as thefts',()=>{
 for(const plan of ['sabotage','breakout','hunt'])for(let run=1;run<6;run++)for(const o of [{},{ghost:true},{shots:9,alarm:true,neutralized:3,dead:1}]){
  const s=pressStory(night({plan,seconds:400,...o},{run}));assert.doesNotMatch(s.headline+s.lead+s.story.join(' '),/expediente|papeles|undefined|NaN/);assert.ok(s.story.length>=2);
 }
 const loud=pressStory(night({shots:9,neutralized:3,dead:1,compromised:true,seconds:400,disabledBreakers:['x'],bodiesFound:2})).story.join(' ');
 assert.match(loud,/7 minutos/);assert.match(loud,/sin luz/);assert.match(loud,/ambulancias/);assert.match(loud,/encontrando/);
 const calm=pressStory(night({ghost:true,seconds:90})).story.join(' ');assert.doesNotMatch(calm,/disparo|tiroteo|ambulancia|sin luz/i);
 for(const text of [loud,calm])assert.doesNotMatch(text,/calibre|casquillo|huella|ADN/i,'the police keep that to themselves');
});
test('the loudest job of the day takes the front page',()=>{
 const n=(run,o={})=>({version:1,run,scenario:'warehouse-v1',job:null,success:true,ghost:false,alarm:false,shots:0,down:0,police:false,odd:false,at:'2026-12-30',...o});
 const [day]=dailyEditions([n(3,{ghost:true}),n(2,{shots:14,down:4,dead:2,alarm:true}),n(1,{ghost:true})]);assert.equal(day.front.run,2);assert.deepEqual(day.inside.map(i=>i.run),[1,3]);
 assert.equal(dailyEditions([n(3,{shots:2}),n(2)])[0].front.run,2,'nothing loud: as they happened');
 const arrest=pressEdition({front:n(3,{shots:9}),inside:[n(2,{blamed:'«Ferralla»'})]});assert.match(arrest.note.text,/Ferralla/);
});
test('knocked out or lying down is not hurt, and an alarm is not a shoot-out',()=>{
 const base={success:true,ghost:false,shots:0,neutralized:2,takedowns:2},paper=(o,x={})=>pressStory({...lastNight({...base,...o},{scenario:'warehouse-v1',run:9}),...x});
 for(const o of [{},{alarm:true}]){const s=paper(o);assert.doesNotMatch(s.lead+s.note.text,/hospital|heridos, |tiroteo/i);assert.match(s.lead,/Dos hombres despertaron en el suelo, sin un rasguño/);assert.match(s.note.text,/Dos personas fueron reducidas, sin heridos/);assert.doesNotMatch(s.headline,/Año Nuevo|Batalla|Tiroteo/);}
 assert.match(paper({neutralized:1,takedowns:1}).note.text,/Una persona fue reducida/);
 const mixed=lastNight({...base,shots:5,neutralized:4,takedowns:2,dead:1},{scenario:'warehouse-v1',run:9});assert.equal(mixed.down,2);assert.equal(mixed.out,2);assert.match(pressStory(mixed).lead,/murió/);
 const old={version:1,run:9,scenario:'warehouse-v1',success:true,shots:0,down:2};assert.doesNotMatch(pressStory(old).lead,/hospital/,'papers already printed are put right');assert.match(pressStory({...old,shots:6}).lead,/hospital/);
});
test('a paper is read only in the town where it happened, and waits there unread',()=>{
 const s=store(),cityOf=x=>x.scenario==='docks-v1'?'Valencia':'Barcelona',on=(run,scenario)=>keepLastNight(s,night({shots:3},{run,scenario,at:'2027-01-02'})),at=(settled,city)=>papersIn(dailyEditions(readEditions(s,settled),cityOf),city);
 on(1,'warehouse-v1');assert.equal(at(1,'Barcelona').fresh.front.run,1);assert.deepEqual(at(1,'Madrid'),{fresh:null,old:[]});
 on(2,'docks-v1');assert.equal(at(2,'Barcelona').fresh.front.run,1,'still on the mat');assert.ok(foldPaper(s,2,at(2,'Barcelona').fresh));
 assert.equal(at(2,'Barcelona').fresh,null);assert.equal(at(2,'Barcelona').old.length,1);assert.equal(readLastNight(s,2).read,undefined,'the other one has not been read');
 assert.equal(at(2,'Valencia').fresh.front.run,2);foldPaper(s,2,at(2,'Valencia').fresh);assert.equal(at(2,'Valencia').fresh,null);
 on(3,'hotel-v1');const again=at(3,'Barcelona').fresh;assert.deepEqual([again.front.run,...again.inside.map(n=>n.run)],[1,3],'another job the same day: a second look at the same paper');
});
test('the paper tells the hour the crew went in, and calls the day by its name',()=>{
 const all=s=>[s.headline,s.lead,s.quote,s.note?.text,...s.story].join(' ');
 for(const extra of [{},{alarm:true},{police:true},{ghost:true},{alarm:true,success:false}])for(let run=1;run<8;run++){
  const tell=time=>all(pressStory(night({shots:extra.ghost?0:9,...extra},{run,time})));
  const day=tell('18:43');assert.ok(day.includes('18:43'),day);assert.doesNotMatch(day,/madrugada|anoche|nocturno|noche de sirenas|toda la noche|hasta el amanecer/,day);
  assert.ok(tell('01:05').includes('Era la 1:05'));assert.doesNotMatch(tell('01:05'),/anoche/);assert.doesNotMatch(tell('23:10'),/madrugada/);
 }
 assert.equal(dayPart('05:59'),'dawn');assert.equal(dayPart('06:00'),'morning');assert.equal(dayPart('99:00'),null);assert.ok(all(pressStory(night({shots:9},{run:3}))).includes('Era tarde'));
});
