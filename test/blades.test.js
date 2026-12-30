import {tradeWithBroker,buyFromBroker} from './atCounter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pocketBlade,rivalBlade,bladeStats,BLADES,addBlade,applyBlades,bladeOf,carryBlade,normalizeBlades,settleBlades} from '../src/blades.js';
import {meleeOdds,brawlOdds,brawlText} from '../src/melee.js';
import {ECONOMY_KEY,readEconomy,changeBlade,crewCraft} from '../src/economy.js';
import {BROKERS,brokerOffers} from '../src/brokers.js';
import {borderStop,stopChance} from '../src/borderStop.js';
import {crossingRisk} from '../src/heat.js';
import {travelQuote} from '../src/travel.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {TRAINABLE_ATTRIBUTES,attributeUpgradeQuote,talkFromCareer,smuggleFromCareer} from '../src/skills.js';
const storage=w=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,ownedWeapons:['kyonshang'],...w})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const guard={rank:'veteran',angle:0,x:0,y:0,profile:{attributes:{resistance:50}}},hand={x:-1,y:0,melee:50};
test('every blade beats bare hands; the knife is for silence and the machete for the brawl',()=>{
 const odds=b=>[meleeOdds({...hand,blade:b},guard).chance,brawlOdds({blade:b},{}).high],[bare,fist]=odds(null);
 for(const id of Object.keys(BLADES)){const [c,d]=odds(id);assert.ok(c>bare&&d>fist,id);}
 assert.ok(odds('cuchillo')[0]>odds('navaja')[0]&&odds('navaja')[0]>odds('machete')[0]);assert.ok(odds('machete')[1]>odds('cuchillo')[1]&&odds('cuchillo')[1]>odds('navaja')[1]);
 assert.ok(brawlOdds({blade:'cuchillo',melee:80},{}).high-brawlOdds({melee:80},{}).high>BLADES.cuchillo.damage,'skill makes the blade worse news');
 assert.match(brawlText(brawlOdds({blade:'machete'},{})),/machete/);assert.equal(bladeOf({knife:true}).id,'navaja');assert.equal(bladeOf({blade:'__proto__'}),null);
});
test('one blade a head, kept in the save, and a found one goes home',()=>{
 let b=addBlade(null,'navaja');b=addBlade(b,'machete');b=carryBlade(b,1,0);b=carryBlade(b,2,0);assert.deepEqual(b.items.map(i=>i.seat),[null,0]);assert.deepEqual(normalizeBlades(JSON.parse(JSON.stringify(b))),b);
 const crew=[{hp:9},{hp:9}];applyBlades(crew,b);assert.equal(crew[0].blade,'machete');crew[1].blade='navaja';
 const home=settleBlades(b,crew);assert.equal(home.items.length,3);assert.equal(home.items[2].seat,1);assert.equal(settleBlades(b,crew,false).items.length,2);
 const s=storage({blades:b});assert.deepEqual(readEconomy(s).blades,b);assert.ok(changeBlade(s,1,1).accepted);assert.equal(readEconomy(s).blades.items[0].seat,1);assert.equal(changeBlade(s,9,1).accepted,false);
});
test('each blade has its own handling and its own way with armour',()=>{
 const g={ability:{reflexes:50}},at=(blade,armor=null)=>brawlOdds({blade},g,armor),vest={id:'vest'},plates={id:'plates'};
 assert.ok(at('navaja').chance>at('cuchillo').chance&&at('cuchillo').chance>at('machete').chance);assert.ok(at('machete').chance<brawlOdds({},g).chance,'a machete is slow');
 for(const id of Object.keys(BLADES)){assert.ok(at(id).high>at(id,vest).high&&at(id,vest).high>at(id,plates).high,id);assert.match(bladeStats(id),/Daño \+\d+.*chaleco \d+ %, placas \d+ %/);}
 assert.ok(at('cuchillo',vest).high/at('cuchillo').high>at('machete',vest).high/at('machete').high,'a point goes through a vest');
});
test('street people may keep one, always the same, and nobody gets one for free',()=>{
 const found=[];for(let i=0;i<200;i++)found.push(rivalBlade('biker',i,77));assert.ok(found.filter(Boolean).length>40&&found.filter(Boolean).length<100);assert.deepEqual(found,found.map((_,i)=>rivalBlade('biker',i,77)));
 assert.equal(rivalBlade('police',1,77),null);assert.equal(rivalBlade('constructor',1,77),null);assert.deepEqual(readEconomy(storage({})).blades?.items??[],[]);
 const a={hp:9};pocketBlade(a,'navaja');pocketBlade(a,'machete');assert.equal(a.blade,'navaja');assert.deepEqual(a.spareBlades,['machete']);assert.deepEqual(settleBlades(null,[a]).items.map(i=>[i.kind,i.seat]),[['navaja',0],['machete',null]]);
 assert.equal(settleBlades(null,[{hp:9,spareBlades:['bazooka']}]).items.length,0);
});
test('counters sell them, and once',()=>{
 let seen=0;for(let n=0;n<12;n++){const s=storage({issued:n,settled:n,away:undefined,brokerTies:{},mercenary:{reputation:20,clients:{Rook:{attempts:3,completed:3,recent:[]}}}}),w=readEconomy(s),o=brokerOffers(w,'chata').find(o=>o.kind==='blade');if(!o)continue;seen++;
  const r=tradeWithBroker(s,'buy','chata',o.id,o.price);assert.ok(r.accepted,r.reason);assert.equal(readEconomy(s).blades.items.length,1);assert.ok(!brokerOffers(readEconomy(s),'chata').some(x=>x.id===o.id));}
 assert.ok(seen>2);assert.ok(BROKERS.every(b=>(b.blades??[]).every(id=>BLADES[id])));assert.equal(buyFromBroker(readEconomy(storage({})),'chata','chata:b0:0',1).accepted,false);
});
test('talking and smuggling are trained, and a smuggler is stopped less, pays less and crosses easier',()=>{
 for(const id of ['talk','smuggle']){assert.ok(TRAINABLE_ATTRIBUTES.some(a=>a.id===id));const q=attributeUpgradeQuote({xp:100},id,{name:'Vega'});assert.ok(q.ok&&q.value>=50);}
 assert.ok(talkFromCareer({},{name:'Vega'})>50&&smuggleFromCareer({},{name:'Echo'})>50);assert.ok(crewCraft(storage({}))>50);
 const job=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),guns=['ak47','tt33'];assert.ok(stopChance(job,guns,40,85)<stopChance(job,guns,40,50));assert.equal(stopChance(job,guns,40),stopChance(job,guns,40,50));assert.equal(stopChance(job,guns,40,NaN),stopChance(job,guns,40));
 assert.ok(crossingRisk({watch:2,heat:40},guns,85)<crossingRisk({watch:2,heat:40},guns));assert.ok(travelQuote('Dubái',guns,85).hiding<travelQuote('Dubái',guns).hiding);
 for(let run=1;run<60;run++){const easy=borderStop(job,guns,run,{craft:85}),hard=borderStop(job,guns,run,{craft:50});assert.ok(!easy||hard);}
});
