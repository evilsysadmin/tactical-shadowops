import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {jobRoute} from '../src/jobExpenses.js';
import {crossing,raidChance,raidWatch,crossingRisk,heatGain,heatLevel,raidDue,settleHeat,WANTED_AT,LAWYER} from '../src/heat.js';
import {contactPrice,CONTACTS} from '../src/cityContacts.js';
import {stopChance} from '../src/borderStop.js';
import {raidFacts,settleRaid,readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,crossHome,homewardGuns,homewardContact,ECONOMY_KEY} from '../src/economy.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),france=job('rook-club-papers'),spain=job('rook-docks');
const loud={success:true,clean:false,compromised:true,shots:14,alarm:true,neutralized:5,takedowns:1,bodiesFound:1};
const storage=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:500,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],mercenary:{reputation:40},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const guns={Vega:{primary:'ak47',secondary:'tt33'},Echo:{primary:null,secondary:'kyonshang'}};
function trip({report=loud,use={Vega:{primary:9}},target=france,extra,from=3}={}){
 const s=storage({issued:from,settled:from,...extra}),go=beginEconomyRunWithStock(s,{},from,guns,0,undefined,{id:target.id,scenario:target.scenario});assert.equal(go.accepted,true,go.reason);
 const done=settleEconomyRun(s,go.id,{...report,funding:'salvage',equipmentUse:use},null,{id:target.id,scenario:target.scenario});assert.equal(done.accepted,true);return {s,run:go.id};
}
test('noise makes heat, less of it in Spain, and it cools while the crew works elsewhere',()=>{
 assert.ok(heatGain(france,loud)>=50);assert.ok(heatGain(spain,loud)>0&&heatGain(spain,loud)<heatGain(france,loud)/2+1);assert.equal(heatGain(france,{...loud,clean:true}),0);assert.equal(heatGain(france,{...loud,combatZone:true}),0);assert.equal(heatGain(france,{success:false,aborted:true}),0);
 let heat=settleHeat({},france,loud);const start=heat['Perpiñán'];heat=settleHeat(heat,spain,loud);assert.equal(heat['Perpiñán'],start-15);for(let i=0;i<9;i++)heat=settleHeat(heat);assert.deepEqual(heat,{});
 assert.ok(stopChance(france,['tt33'],60)>stopChance(france,['tt33'],0));
});
test('throwing iron away only ever lowers the risk, down to nothing',()=>{
 for(let run=1;run<300;run++){const home={run,city:'Marsella',heat:60,watch:1,serials:[1,2]},a={model:'ak47',traced:true},b={model:'tt33'};
  assert.ok(crossingRisk(home,['ak47','tt33'])>crossingRisk(home,['tt33']));assert.equal(crossing(home,[]).caught,false);
  if(crossing(home,[b]).caught)assert.ok(crossing(home,[a,b]).caught);const both=crossing(home,[a,b]);if(both.caught)assert.equal(both.fine,20+LAWYER);}
});
test('after a loud job the guns wait at the border, the fired one marked, and nothing starts before',()=>{
 const {s,run}=trip(),w=readEconomy(s),list=homewardGuns(w);
 assert.equal(w.mercenary.homeward.run,run);assert.ok(w.mercenary.homeward.heat>=WANTED_AT);assert.deepEqual(list.map(g=>[g.model,g.traced]).sort(),[['ak47',true],['kyonshang',false],['tt33',false]]);
 assert.equal(beginEconomyRunWithStock(s,{},w.issued,guns).accepted,false);assert.equal(crossHome(s,run+1).accepted,false);
 const domestic=readEconomy(trip({target:spain}).s).mercenary.homeward;assert.equal(domestic.watch,0);assert.equal(crossingRisk(domestic,['ak47']),0);
 for(const report of [{success:true,clean:true},{success:true,compromised:true,shots:1}]){const home=readEconomy(trip({report}).s).mercenary.homeward;assert.ok(home);assert.equal(crossingRisk(home,['ak47']),0);}
});
test('sold and thrown guns leave the store, the rest come home, once',()=>{
 const {s,run}=trip(),w=readEconomy(s),g=Object.fromEntries(homewardGuns(w).map(x=>[x.model,x]));assert.equal(homewardContact(w).name,CONTACTS['Perpiñán'].name);
 const r=crossHome(s,run,[g.kyonshang.serial],[g.ak47.serial,g.tt33.serial]);assert.equal(r.accepted,true);assert.equal(r.caught,false);assert.equal(r.earned,contactPrice(g.ak47)+contactPrice(g.tt33));
 const after=readEconomy(s);assert.equal(after.balance,w.balance+r.earned);assert.equal(after.mercenary.homeward,undefined);assert.equal(after.mercenary.traced,undefined);
 assert.equal(after.equipmentUnits.weapons.ak47,undefined);assert.equal(after.weaponInstances.items.length,Object.values(after.equipmentUnits.weapons).reduce((a,b)=>a+b,0));
 assert.equal(after.weaponInstances.items.length,1);assert.equal(crossHome(s,run).accepted,false);
});
test('no contact without a job well done in that city; a failed one still brings heat',()=>{
 const {s,run}=trip({report:{...loud,success:false}}),w=readEconomy(s),guns=homewardGuns(w);assert.ok(guns.length);assert.equal(homewardContact(w),null);
 const kept=crossHome(s,run,guns.map(g=>g.serial).slice(1),[guns[0].serial]);assert.equal(kept.earned,0);
});
test('caught with a marked gun: lawyer, reputation and more heat; the page cannot be replayed',()=>{
 let seen=0,free=0;for(let from=3;from<30;from++){
  const {s,run}=trip({from}),before=readEconomy(s),r=crossHome(s,run),after=readEconomy(s);assert.equal(r.accepted,true);assert.equal(crossHome(s,run).accepted,false);
  if(!r.caught){free++;assert.equal(after.balance,before.balance);assert.ok(after.mercenary.traced.length===1,'the mark comes home with the gun');continue;}
  seen++;assert.ok(r.hot>=1);assert.equal(r.hot,r.seized.filter(g=>g.hot).length);assert.equal(r.seized.filter(g=>g.traced).length,1);assert.equal(after.balance,before.balance-r.fine);assert.equal(after.mercenary.reputation,before.mercenary.reputation-4);assert.equal(after.mercenary.heat['Perpiñán'],Math.min(100,before.mercenary.heat['Perpiñán']+20));assert.equal(after.equipmentUnits.weapons.ak47,undefined);
 }
 assert.ok(free>0);
 assert.ok(seen>0);
});
test('there is a contact in every watched city that is not at war',()=>{for(const j of SIDE_JOBS)if(jobRoute(j)?.watch&&!j.combat&&j.crew!=='warband')assert.ok(CONTACTS[jobRoute(j).city],j.id);});
const wanted=(run,heat,guns=['ak47','tt33'])=>{
 const weapons=Object.fromEntries(guns.map(g=>[g,1]));let seed=storage({issued:run,settled:run,balance:500,equipmentUnits:{weapons}});const w=readEconomy(seed);
 return storage({...w,mercenary:{...w.mercenary,heat:{Barcelona:heat}}});
};
test('a clean night cools a town about twice as fast as merely staying away',()=>{
 const hot={Barcelona:90},quiet=settleHeat(hot,spain,{success:true,clean:true}).Barcelona,idle=settleHeat(hot).Barcelona,noisy=settleHeat(hot,job('rook-warehouse'),loud).Barcelona;
 assert.ok(quiet<=65&&idle===75&&noisy>90,[quiet,idle,noisy].join());
});
test('heat reads from nought to ten',()=>{assert.deepEqual([0,1,10,11,79,95,100].map(heatLevel),[0,1,1,2,8,10,10]);});
test('the police only come to a hot home, once a night, and never while away',()=>{
 let hot=0;for(let run=1;run<80;run++){assert.equal(raidDue(readEconomy(wanted(run,70))),false);if(raidDue(readEconomy(wanted(run,100))))hot++;}
 assert.ok(hot>35&&hot<75,String(hot));
 const run=[...Array(80).keys()].slice(1).find(r=>raidDue(readEconomy(wanted(r,100)))),w=readEconomy(wanted(run,100));
 assert.equal(raidDue({...w,away:{city:'Valencia'}}),false);assert.equal(raidDue({...w,issued:run+1}),false);
});
test('paying the patrol or leaving by the back both cool the city and settle the night',()=>{
 const run=[...Array(80).keys()].slice(1).find(r=>raidDue(readEconomy(wanted(r,100))));
 {const s=wanted(run,100),before=readEconomy(s),facts=raidFacts(before),r=settleRaid(s,run,'pay'),after=readEconomy(s);assert.equal(r.accepted,true,r.reason);assert.equal(after.balance,before.balance-facts.price);assert.equal(after.weaponInstances.items.length,before.weaponInstances.items.length);assert.ok(after.mercenary.heat.Barcelona<80);assert.equal(settleRaid(s,run,'pay').accepted,false);}
 {const s=wanted(run,100),before=readEconomy(s),facts=raidFacts(before),r=settleRaid(s,run,'run'),after=readEconomy(s);assert.equal(r.accepted,true,r.reason);assert.equal(after.balance,before.balance);assert.ok(r.taken.length>0&&r.taken.length<=3);assert.equal(after.weaponInstances.items.length,before.weaponInstances.items.length-facts.leaves.length);assert.equal(raidDue(after),false);}
 const poor=wanted(run,100),w=readEconomy(poor);const broke=storage({...w,balance:10});assert.equal(settleRaid(broke,run,'pay').reason,'funds');assert.equal(settleRaid(broke,run,'run').accepted,true);
});
test('the street warns first, and one gun leaves under the coat',()=>{
 const at=heat=>raidWatch({mercenary:{heat:{Barcelona:heat}}});assert.equal(at(40),null);assert.equal(at(60).stage,'passing');assert.equal(at(90).stage,'parked');assert.match(at(90).words,new RegExp(raidChance(90)+' %'));assert.equal(raidWatch({away:{city:'Valencia'},mercenary:{heat:{Barcelona:90}}}),null);
 const run=[...Array(80).keys()].slice(1).find(r=>raidDue(readEconomy(wanted(r,100)))),s=wanted(run,100),facts=raidFacts(readEconomy(s)),keep=facts.leaves[0].serial;
 assert.equal(settleRaid(s,run,'run',999999).accepted,false);assert.equal(settleRaid(s,run,'pay',keep).accepted,false);
 const r=settleRaid(s,run,'run',keep);assert.ok(r.accepted);assert.equal(r.taken.length,facts.leaves.length-1);assert.ok(readEconomy(s).weaponInstances.items.some(i=>i.serial===keep));
});
test('each job is kept in the saved game for the police to join up',()=>{
 const {s,run}=trip({target:spain});assert.deepEqual(readEconomy(s).mercenary.trail,[{run,city:'Valencia',loud:true}]);
});

test('a complete cleanup removes new ballistic traces but does not erase the noise or earlier heat',()=>{
 const {s}=trip({report:{...loud,casingsRecovered:9,cleanedWeaponSlots:{Vega:['primary']}}});const w=readEconomy(s);assert.ok(w.mercenary.homeward.heat>=WANTED_AT);assert.ok(homewardGuns(w).every(g=>!g.traced));assert.equal(w.mercenary.traced,undefined);
});

test('partial casing cleanup delays matching the exact issued gun for three later operations',()=>{
 const {s,run}=trip({target:job('rook-warehouse'),report:{...loud,casingsRecovered:8,casingEvidence:[{agent:'Vega',slot:'primary',model:'ak47',fired:9,left:1}]}});
 const first=readEconomy(s),gun=first.weaponInstances.items.find(g=>g.model==='ak47');assert.equal(first.mercenary.traced,undefined);assert.deepEqual(first.ballisticEvidence,[{serial:gun.serial,city:'Barcelona',run,fired:9,left:1,matchAt:run+3}]);
 for(let i=1;i<=3;i++){const id=beginEconomyRun(s);assert.ok(id);assert.ok(settleEconomyRun(s,id,{success:false,funding:'salvage'}).accepted);const w=readEconomy(s);assert.equal((w.mercenary.traced??[]).includes(gun.serial),i===3);assert.equal(w.ballisticEvidence[0].serial,gun.serial);}
});
