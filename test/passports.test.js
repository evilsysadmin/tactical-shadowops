import test from 'node:test';
import assert from 'node:assert/strict';
import {BURNT,MAX_PAPERS,PEOPLE,addPapers,coverFactor,normalizePapers,papersWorn,usePapers,wearPapers} from '../src/passports.js';
import {tripChance,stopChance} from '../src/borderStop.js';
import {crossingRisk} from '../src/heat.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {brokerOffers,buyFromBroker} from '../src/brokers.js';
import {ECONOMY_KEY,beginEconomyRunWithStock,choosePapers,crossHome,readEconomy,settleEconomyRun,travelTo} from '../src/economy.js';
const pair=(kind,burn=0,id=1)=>({next:id+1,items:[{id,kind,burn}],worn:id});
const france=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),guns={Vega:{primary:'ak47',secondary:'tt33'},Echo:{primary:null,secondary:'kyonshang'}};
const store=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],mercenary:{reputation:40},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('a clean name hides the heat, a burnt one is worse than their own',()=>{
 const at=(burn,heat=80)=>tripChance('Marsella',['tt33'],{heat,cover:burn===null?null:{burn}});
 assert.ok(at(0)<at(null));assert.ok(at(0)<at(4)&&at(4)<at(9));assert.ok(at(9,0)>at(null,0));assert.equal(at(0,0),at(0,90),'nobody is looking for these two');
 assert.ok(stopChance(france,['tt33'],80,50,{burn:0})<stopChance(france,['tt33'],80));
 const spain=SIDE_JOBS.find(j=>j.id==='rook-docks');assert.equal(stopChance(spain,['tt33'],90,50,{burn:0}),stopChance(spain,['tt33'],90),'a patrol at home looks in the boot, not at the passport');
 const home={city:'Marsella',heat:80,watch:1,run:3};assert.ok(crossingRisk(home,['tt33'],50,{burn:0})<crossingRisk(home,['tt33']));assert.equal(crossingRisk(home,[],50,{burn:9}),0);assert.ok(coverFactor({burn:5})>1);
});
test('the box holds a few, each pair once, and only sound entries survive a save',()=>{
 let papers=null;for(const kind of Object.keys(PEOPLE).slice(0,MAX_PAPERS))papers=addPapers(papers,kind,1);assert.equal(papers.items.length,MAX_PAPERS);
 assert.equal(addPapers(papers,Object.keys(PEOPLE)[MAX_PAPERS],1),null);assert.equal(addPapers(pair('ferrer'),'ferrer',1),null);
 assert.deepEqual(normalizePapers({items:[{id:1,kind:'nobody',burn:1},{id:2,kind:'rey',burn:BURNT},{id:3,kind:'rey',burn:2},{id:3,kind:'costa',burn:2}],worn:9}),{next:4,items:[{id:3,kind:'rey',burn:2}],worn:null});
 assert.equal(wearPapers(papers,99),null);assert.equal(wearPapers(papers,null).worn,null);
});
test('every use wears it until it goes in the fire',()=>{
 let papers=pair('rey',7);papers=usePapers(papers,2);assert.equal(papers.items[0].burn,9);papers=usePapers(papers,1);assert.deepEqual([papers.items.length,papers.worn],[0,null]);
 const own={...pair('rey',3),worn:null};assert.equal(usePapers(own,5).items[0].burn,3,'left in the drawer');
});
test('they are chosen before leaving, travel with the crew and come back more used',()=>{
 const s=store({papers:{...pair('costa',0),worn:null},brokerTies:{colette:{trust:1}}});assert.equal(choosePapers(s,7).accepted,false);assert.equal(choosePapers(s,1).accepted,true);assert.equal(papersWorn(readEconomy(s)).kind,'costa');
 const r=travelTo(s,'Perpiñán');assert.equal(r.accepted,true,r.reason);assert.equal(readEconomy(s).papers.items[0].burn,1);
});
test('a job abroad stamps it, a loud night more, and being caught on the way home ends it',()=>{
 let kept=0,lost=0;for(let from=3;from<40&&!(kept&&lost);from++){
  const s=store({issued:from,settled:from,papers:pair('lind',0)}),go=beginEconomyRunWithStock(s,{},from,guns,0,undefined,{id:france.id,scenario:france.scenario,border:{choice:'pay'}});assert.equal(go.accepted,true,go.reason);
  const out=readEconomy(s).papers.items[0].burn;assert.ok(out===1||out===3);assert.equal(choosePapers(s,null).accepted,false,'too late to change');
  settleEconomyRun(s,go.id,{success:true,clean:false,compromised:true,shots:14,alarm:true,neutralized:5,takedowns:0,dead:3,funding:'salvage',equipmentUse:{Vega:{primary:9}}},null,{id:france.id,scenario:france.scenario});
  const back=readEconomy(s).papers.items[0].burn;assert.ok(back>out+1,'the night follows the name');const r=crossHome(s,go.id);assert.equal(r.accepted,true);
  if(r.caught){lost++;assert.equal(r.papers.kind,'lind');assert.equal(readEconomy(s).papers,undefined);}else{kept++;assert.equal(readEconomy(s).papers.items[0].burn,back+1);}
 }
 assert.ok(kept&&lost);
});
test('two contacts deal in names, one at a time and never one the crew already has',()=>{
 const wallet=readEconomy(store({brokerTies:{chata:{trust:1}},away:null})),offer=brokerOffers(wallet,'chata').find(o=>o.kind==='papers');assert.ok(offer);assert.ok(offer.burn>=2&&offer.burn<=4);
 const there={...wallet,away:{city:'Madrid'}},same=brokerOffers(there,'chata').find(o=>o.kind==='papers'),bought=buyFromBroker(there,'chata',same.id,same.price);assert.equal(bought.accepted,true,bought.reason);
 assert.equal(bought.record.papers.items[0].kind,same.papers);assert.equal(bought.record.balance,there.balance-same.price);assert.ok(!brokerOffers(bought.record,'chata').some(o=>o.papers===same.papers));
 const full={...there,papers:Object.keys(PEOPLE).slice(0,MAX_PAPERS).reduce((p,k)=>addPapers(p,k,1),null)};assert.ok(!brokerOffers(full,'chata').some(o=>o.kind==='papers'));
});
