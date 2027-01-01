import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,normalizeMercenary,sideJobOffers} from '../src/mercenarySideJobs.js';
import {PREPARATIONS,applyErrands,errandsFor} from '../src/preparations.js';
import {SPARED_REST,normalizeSpared,plantSpared,rememberSpared,sparedOutcome,sparedTonight} from '../src/spared.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {renderPreparations} from '../src/preparationsView.js';
import {callPolice} from '../src/police.js';
const big=SIDE_JOBS.find(j=>j.id==='rook-big-night'),errands=SIDE_JOBS.filter(j=>j.eases);
const make=(id='bank-v1')=>scenarioById(id).make({mode:'turns',encounterTier:'private',encounterSeed:7});
const record=(closed={},extra={})=>({issued:20,settled:20,balance:500,mercenary:{reputation:40,clients:{Rook:{completed:9,failed:3,earned:900,lastRun:19,lastResult:'success'}},closed:Object.fromEntries(Object.entries(closed).map(([id,success],i)=>[id,{id,run:i+1,success,paid:success?10:0}])),...extra}});
test('the big night is open from the start, and every errand eases it in its own way',()=>{
 assert.equal(errands.length,3);assert.equal(new Set(errands.map(j=>j.gives)).size,3);
 for(const j of errands){assert.equal(j.eases,big.id);assert.ok(PREPARATIONS.some(p=>p.id===j.gives),j.gives);assert.ok(j.minReputation<big.minReputation);assert.ok(PREPARATIONS.find(p=>p.id===j.gives).offered(make().state,make().exit),j.gives+' makes sense in the bank');}
 const ids=r=>sideJobOffers(r).map(j=>j.id);assert.ok(ids(record()).includes(big.id));for(const j of errands)assert.ok(ids(record()).includes(j.id));
 const after=ids(record({[big.id]:true}));for(const j of errands)assert.ok(!after.includes(j.id),'nobody runs errands for a night that is over');
});
test('what went well is waiting there; what went wrong brings the police sooner',()=>{
 const good=make(),r=record(Object.fromEntries(errands.map(j=>[j.id,true])));assert.equal(errandsFor(r,big).length,3);applyErrands(good,r,big);
 assert.equal(good.state.keycards,1);assert.equal(good.state.guards.filter(g=>g.dozing).length,1);assert.equal(good.state.security.lamps.filter(l=>l.hacked).length,2);
 const bad=make(),plain=make();applyErrands(bad,record(Object.fromEntries(errands.map(j=>[j.id,false]))),big);assert.ok(!bad.state.keycards);callPolice(bad.state);callPolice(plain.state);assert.ok(bad.state.police.left<plain.state.police.left&&bad.state.police.left>=1);
 const again=make();assert.ok(again.restore(JSON.parse(JSON.stringify(bad.snapshot()))));assert.deepEqual(errandsFor(record(),big),[]);assert.deepEqual(errandsFor(r,null),[]);
});
test('whoever was let go comes back weeks later, once, and either way is a known quantity',()=>{
 assert.deepEqual(normalizeMercenary({reputation:20,spared:{run:4}},9,9).spared,{run:4});assert.equal(normalizeSpared({run:12},9),null);assert.equal(normalizeMercenary({reputation:20},9,9).spared,undefined);
 const job=SIDE_JOBS.find(j=>j.id==='rook-docks'),moods=new Set();let met=0;
 for(let at=1;at<40;at++)for(let run=at+1;run<at+20;run++){const t=sparedTonight({settled:run,mercenary:{spared:{run:at}}},job,run);if(t){met++;moods.add(t.grateful);assert.ok(run-at>=SPARED_REST);}}
 assert.ok(met>50);assert.equal(moods.size,2);assert.equal(sparedTonight({settled:9,mercenary:{}},job,9),null);
 const kind=make();assert.match(plantSpared(kind.state,{grateful:true}),/dejasteis marchar/);assert.equal(kind.state.guards.filter(g=>g.dozing).length,1);assert.equal(sparedOutcome(kind.state),'met');
 const sour=make();plantSpared(sour.state,{grateful:false});assert.equal(sour.state.guards.find(g=>g.returned).rank,'elite');const t=make();assert.ok(t.restore(JSON.parse(JSON.stringify(sour.snapshot()))));assert.equal(sparedOutcome(t.state),'met');
 const s=make();Object.assign(s.state.guards[0],{hp:0,released:true,stashed:true});s.state.phase='won';assert.equal(missionReport(s.state).spared,'new');
 assert.deepEqual(rememberSpared(undefined,{spared:'new'},7),{run:7});assert.equal(rememberSpared({run:3},{spared:'met'},7),null);assert.deepEqual(rememberSpared({run:3},{},7),{run:3});
});
test('the briefing shows what was done beforehand and sells one more thing',()=>{
 const node=tag=>({tag,children:[],dataset:{},append(...n){this.children.push(...n);},replaceChildren(...n){this.children=n;},setAttribute(){},after(n){this.next=n;},get ownerDocument(){return doc;}}),doc={createElement:node,getElementById:()=>null},anchor=node('p');
 const words=n=>[n.textContent,...n.children.flatMap(words)].filter(Boolean),bought=[],show=(wallet,job=big,visible=true)=>{renderPreparations(anchor,{wallet,key:'k',sim:make(),job,visible,allowed:true,buy:(key,id)=>{bought.push(id);return {accepted:true};}});return anchor.next;};
 const panel=show(record({'rook-big-card':true,'rook-big-light':false}));assert.equal(panel.hidden,false);const text=words(panel).join('|');assert.match(text,/✓ Copia de una tarjeta/);assert.match(text,/✗ La contrata · Están sobre aviso/);
 panel.children[1].children.flatMap(r=>r.children).find(n=>n.dataset.prep==='roadworks').onclick();assert.deepEqual(bought,['roadworks']);
 assert.match(words(show({...record(),prep:{key:'k',issued:20,id:'lamps'}})).join('|'),/Preparar el golpe · Un electricista torpe/);
 assert.equal(show(record(),null,false).hidden,true);
});
