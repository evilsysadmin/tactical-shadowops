import test from 'node:test';
import assert from 'node:assert/strict';
import {PACES,gameNow,hoursWords,jobHours,kilometres,normalizeClock,tripHours} from '../src/gameClock.js';
import {cityRoute} from '../src/jobExpenses.js';
import {CONTACTS} from '../src/cityContacts.js';
import {HOME,citySite} from '../src/worldMap.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {ECONOMY_KEY,readEconomy,travelTo,travelHome,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {destinations} from '../src/destinations.js';
const store=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,mercenary:{reputation:40},brokerTies:{goran:{trust:2},colette:{trust:2}},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('a trip takes what the distance takes, whatever it is made in',()=>{
 assert.ok(Math.abs(kilometres(HOME,citySite('Madrid'))-505)<15);
 for(const city of Object.keys(CONTACTS).filter(c=>cityRoute(c))){assert.ok(citySite(city),city);assert.ok(PACES[cityRoute(city).way],city);assert.ok(tripHours(city)>=1&&tripHours(city)<24*9,city+' '+tripHours(city));}
 assert.ok(tripHours('Perpiñán')<tripHours('Marsella'));assert.ok(tripHours('Londres')<tripHours('Bangkok'));assert.ok(tripHours('Londres')<tripHours('Belgrado'),'a plane beats a lorry');assert.equal(tripHours('Barcelona'),0);
 for(const j of SIDE_JOBS)assert.ok(Number.isSafeInteger(jobHours({},j)),j.id);assert.equal(jobHours({away:{city:'Belgrado'}},SIDE_JOBS.find(j=>j.id==='cipher-radio-catch')),0);
});
test('the clock only goes forward: out, back, and with a job abroad',()=>{
 const s=store(),city=destinations(readEconomy(s))[0].city,r=travelTo(s,city);assert.ok(r.accepted,r.reason);assert.equal(readEconomy(s).clock,tripHours(city));
 assert.ok(travelHome(s).accepted);assert.equal(readEconomy(s).clock,2*tripHours(city));
 const now=Date.UTC(2027,0,1,22);assert.equal(gameNow(readEconomy(s),0,now).getTime(),now+2*tripHours(city)*36e5);
 const job=SIDE_JOBS.find(j=>j.id==='rook-club-papers'),t=store(),run=beginEconomyRunWithStock(t,{},undefined,undefined,0,undefined,job);assert.ok(run.accepted);
 const done=settleEconomyRun(t,run.id,{success:false,funding:'salvage'},null,job);assert.ok(done.accepted);assert.equal(done.record.clock,2*tripHours('Perpiñán'));
 assert.equal(normalizeClock(-3),0);assert.equal(normalizeClock('x'),0);assert.equal(readEconomy(store({clock:-5})).clock,undefined);
 assert.equal(hoursWords(5),'5 h');assert.equal(hoursWords(24),'1 día');assert.equal(hoursWords(51),'2 días y 3 h');
});
