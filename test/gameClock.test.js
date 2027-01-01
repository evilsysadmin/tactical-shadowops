import test from 'node:test';
import assert from 'node:assert/strict';
import {roadHours} from '../src/localSky.js';
import {PACES,gameNow,hoursWords,jobHours,kilometres,normalizeClock,tripHours,wallClock,startedAt,JOB_HOURS} from '../src/gameClock.js';
import {cityRoute,cityRoutes} from '../src/jobExpenses.js';
import {CONTACTS} from '../src/cityContacts.js';
import {HOME,citySite} from '../src/worldMap.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {ECONOMY_KEY,readEconomy,travelTo,travelHome,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {travelQuote} from '../src/travel.js';
import {tripChance,tripStop} from '../src/borderStop.js';
import {destinations} from '../src/destinations.js';
const store=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,mercenary:{reputation:40},brokerTies:{goran:{trust:2},colette:{trust:2}},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('a trip takes what the distance takes, whatever it is made in',()=>{
 assert.ok(Math.abs(kilometres(HOME,citySite('Madrid'))-505)<15);
 for(const city of Object.keys(CONTACTS).filter(c=>cityRoute(c))){assert.ok(citySite(city),city);assert.ok(PACES[cityRoute(city).way],city);assert.ok(tripHours(city)>=1&&tripHours(city)<24*9,city+' '+tripHours(city));}
 assert.ok(tripHours('Perpiñán')<tripHours('Marsella'));assert.ok(tripHours('Londres')<tripHours('Bangkok'));assert.ok(tripHours('Londres')<tripHours('Belgrado'),'a plane beats a lorry');assert.equal(tripHours('Barcelona'),0);
 for(const j of SIDE_JOBS)assert.ok(Number.isSafeInteger(jobHours({},j)),j.id);assert.equal(jobHours({away:{city:'Belgrado'}},SIDE_JOBS.find(j=>j.id==='cipher-radio-catch')),0);
});
test('the clock only goes forward: out, back, and with a job abroad',()=>{
 const s=store(),city=destinations(readEconomy(s))[0].city,there=roadHours(readEconomy(s),city),r=travelTo(s,city);assert.ok(r.accepted,r.reason);assert.equal(readEconomy(s).clock,there);assert.ok(there>=tripHours(city));
 const back=roadHours(readEconomy(s),city);assert.ok(travelHome(s).accepted);assert.equal(readEconomy(s).clock,there+back);
 const now=Date.UTC(2027,0,1,22);assert.equal(gameNow(readEconomy(s),0,now).getTime(),now+(there+back)*36e5);
 const job=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),t=store(),run=beginEconomyRunWithStock(t,{},undefined,undefined,0,undefined,job);assert.ok(run.accepted);
 const done=settleEconomyRun(t,run.id,{success:false,funding:'salvage'},null,job);assert.ok(done.accepted);assert.equal(done.record.clock,2*tripHours('Perpiñán')+JOB_HOURS);
 assert.equal(startedAt(done.record,job,now).getTime(),now+tripHours('Perpiñán')*36e5,'they went in after the way there');
 let u,out,near;for(near of SIDE_JOBS.filter(j=>jobHours({},j)===0)){u=store();out=beginEconomyRunWithStock(u,{},undefined,undefined,0,undefined,near);if(out.accepted)break;}assert.ok(out.accepted);const home=settleEconomyRun(u,out.id,{success:false,funding:'salvage'},null,near);assert.equal(home.record.clock,JOB_HOURS,'the night passes at home too');assert.equal(startedAt(home.record,near,now).getTime(),now);
 assert.equal(normalizeClock(-3),0);assert.equal(normalizeClock('x'),0);assert.equal(readEconomy(store({clock:-5})).clock,undefined);
 assert.equal(hoursWords(5),'5 h');assert.equal(hoursWords(24),'1 día');assert.equal(hoursWords(51),'2 días y 3 h');
});
test('a long trip can be made in several ways, and none is best at everything',()=>{
 const guns=['ak47'];
 for(const city of Object.keys(CONTACTS)){
  const ways=cityRoutes(city).map(r=>({way:r.way,price:travelQuote(city,[],50,'open',r.way).total,risk:tripChance(city,guns,{pass:'open',way:r.way}),hours:tripHours(city,r.way)}));
  if(tripHours(city)>8)assert.ok(ways.length>1,city+' offers a choice');
  for(const a of ways)for(const b of ways)if(a!==b)assert.ok(!(a.price<=b.price&&a.risk<=b.risk&&a.hours<=b.hours),city+': '+a.way+' beats '+b.way);
  for(let n=0;n<40;n++)for(const r of cityRoutes(city)){const stop=tripStop(city,guns,n,{way:r.way});if(stop)assert.ok(stop.who&&stop.line&&stop.scene,city+' '+r.way);}
 }
});
test('the trip is paid, timed and watched by the way chosen, both ways',()=>{
 const s=store({brokerTies:{goran:{trust:2}}}),before=readEconomy(s).balance;
 assert.equal(travelTo(s,'Belgrado',[],null,{way:'Trineo'}).accepted,false);assert.equal(readEconomy(s).balance,before);
 const r=travelTo(s,'Belgrado',[],null,{way:'Vuelo'});assert.ok(r.accepted,r.reason);assert.equal(before-r.record.balance,travelQuote('Belgrado',[],50,'bribe','Vuelo').total);assert.equal(r.record.clock,tripHours('Belgrado','Vuelo'));
 assert.equal(travelHome(s,null,{way:'Trineo'}).accepted,false);const b=travelHome(s,null,{way:'Furgoneta'});assert.ok(b.accepted);assert.equal(b.cost,travelQuote('Belgrado',[],50,'bribe','Furgoneta').back);assert.equal(b.record.clock,tripHours('Belgrado','Vuelo')+tripHours('Belgrado','Furgoneta'));
});
test('the clock of a town is its own',()=>{
 const at=new Date(Date.UTC(2027,0,1,17,43)),madrid=wallClock('Europe/Madrid',at),bangkok=wallClock('Asia/Bangkok',at);
 assert.deepEqual([madrid.getDate(),madrid.getHours(),madrid.getMinutes()],[1,18,43]);assert.deepEqual([bangkok.getDate(),bangkok.getHours()],[2,0]);
});
