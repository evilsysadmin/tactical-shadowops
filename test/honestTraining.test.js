import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMission,emptyCareer,markPractised,operativeCareer,readCareer,spendCareerXp,writeCareer} from '../src/career.js';
import {attributeTraining,attributeUpgradeQuote,meleeFromCareer,practisedOn,skillsFromTotals} from '../src/skills.js';
import {missionReportTitle} from '../src/report.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const veteran=xp=>({Vega:{...emptyCareer(),xp,missions:9,shots:60,neutralizations:20,takedowns:9,doors:30}});
const job=(career,record,rank='veteran',report={success:true,clean:false})=>applyMission(career,{mode:'turns',agents:[{name:'Vega',serviceId:'Vega',hp:100,record}],guards:[{rank},{rank}]},report,'X');
test('nothing grows by itself, nobody loses what they had, and the record keeps counting',()=>{
 const before=veteran(0),was=skillsFromTotals(before.Vega,'Vega');assert.equal(was.marksmanship,70);assert.equal(meleeFromCareer(before.Vega,'Vega'),53);
 let career=before;for(let i=0;i<4;i++)career=job(career,{shots:20,neutralizations:9,takedowns:6,doors:9,healing:60,damageTaken:40}).career;
 assert.deepEqual(skillsFromTotals(career.Vega,'Vega'),was);assert.equal(meleeFromCareer(career.Vega,'Vega'),53);assert.equal(career.Vega.shots,140);assert.equal(career.Vega.takedowns,33);
 const s=storage();writeCareer(s,career);assert.deepEqual(skillsFromTotals(readCareer(s).Vega,'Vega'),was,'the same after saving');
});
test('two points where it was practised, one where not, until the next job',()=>{
 const s=storage();writeCareer(s,job(veteran(200),{takedowns:2,neutralizations:2}).career);
 const v=()=>readCareer(s).Vega,quote=id=>attributeUpgradeQuote(v(),id,'Vega');assert.deepEqual([quote('stealth').gain,quote('melee').gain,quote('marksmanship').gain],[2,2,1]);
 for(const [id,gain] of [['stealth',2],['stealth',2],['marksmanship',1]]){const q=quote(id),t=attributeTraining(v());assert.equal(spendCareerXp(s,'Vega',id,{xp:v().xp,spent:t.spent,value:q.value}).accepted,true);assert.equal(quote(id).value,q.value+gain);}
 assert.equal(attributeTraining(v()).bonuses.stealth,4);
 writeCareer(s,job(readCareer(s),{shots:3}).career);assert.deepEqual([quote('stealth').gain,quote('marksmanship').gain],[1,2]);
});
test('a point short of the top gives only that point',()=>{assert.equal(attributeUpgradeQuote({xp:900,practised:['speed'],attributeTraining:{spent:600,bonuses:{speed:30}}},'speed','Vega').gain,1);});
test('aim is practised by shooting, hands by taking people down, nothing by a job done asleep',()=>{
 assert.deepEqual(practisedOn({hp:100,record:{takedowns:2,neutralizations:2}},{success:true}),['stealth','speed','melee']);assert.ok(practisedOn({hp:100,record:{shots:1}},{success:true}).includes('marksmanship'));
 const easy=job(veteran(660),{shots:5,takedowns:3},'rookie');assert.equal(easy.gains[0].xp,0);assert.deepEqual(easy.gains[0].practised,[]);assert.equal(easy.career.Vega.practised,undefined);
});
test('talking on the way there counts once the job is done; mending at home counts at once',()=>{
 const s=storage(),who=[{serviceId:'Vega',name:'Vega'},{serviceId:'Echo',name:'Echo'}];writeCareer(s,veteran(50));assert.ok(markPractised(s,who,'talk',{next:true}));
 assert.equal(readCareer(s).Vega.practised,undefined);const after=job(readCareer(s),{shots:1}).career;assert.ok(after.Vega.practised.includes('talk'));assert.equal(after.Vega.practising,undefined);
 writeCareer(s,after);assert.ok(markPractised(s,who,'gunsmith'));assert.ok(readCareer(s).Vega.practised.includes('gunsmith'));assert.equal(markPractised(s,who,'gunsmith'),false);
 assert.deepEqual(operativeCareer({Vega:{...emptyCareer(),practised:['luck',3,'melee']}},who[0]).practised,['melee']);
});
test('the headline does not talk of noise when nobody fired',()=>{
 const seen={success:true,clean:false,outcome:'success'};assert.equal(missionReportTitle({...seen,shots:0}),'Hecho, pero os vieron');assert.equal(missionReportTitle({...seen,shots:4}),'Hecho, con ruido');
});
