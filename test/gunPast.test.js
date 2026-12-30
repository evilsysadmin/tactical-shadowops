import test from 'node:test';
import assert from 'node:assert/strict';
import {gunPast,gunRecord,gunHot,gunTale} from '../src/gunPast.js';
import {brokerKnown,brokerOffers} from '../src/brokers.js';
import {readEconomy,tradeWithBroker,knownRecord,homewardGuns,ECONOMY_KEY} from '../src/economy.js';
import {CHECK_PRICE,TIP_PRICE,LAWYER,crossing,policeFile,LOOKUPS,lookupsLeft,roadFile,ROAD_PRICE} from '../src/heat.js';
import {borderStop,stopChance} from '../src/borderStop.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const clients={Rook:{attempts:5,completed:5}};
const storage=(extra={},mercenary={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:500,issued:4,settled:4,ownedWeapons:['kyonshang','ak47','tt33'],mercenary:{reputation:40,clients,...mercenary},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('a past belongs to the number, street iron has more of it, and it never changes',()=>{
 const count=(model,min)=>{let n=0;for(let serial=1;serial<=1000;serial++){const p=gunPast({serial,model});assert.ok(p>=0&&p<=10&&Number.isInteger(p));assert.equal(p,gunPast({serial,model}));if(p>=min)n++;}return n;};
 assert.ok(count('tt33',5)>220);assert.ok(count('glock17',5)<170);assert.ok(count('tt33',1)>880,'a clean old iron is rare');assert.ok(count('tt33',1)<980,'but there are some');assert.ok(count('tt33',5)<460,'most of it is small stuff');assert.ok(count('glock17',1)<400);
 assert.equal(gunPast({serial:9,model:'tt33',edition:{sourceRun:1}}),0);assert.equal(gunPast(null),0);
 const clean=[...Array(99).keys()].slice(1).map(serial=>({serial,model:'tt33'})).find(g=>!gunPast(g));assert.equal(gunRecord(clean),0);assert.equal(gunRecord(clean,true),3);assert.equal(gunHot(clean),false);assert.equal(gunHot(clean,true),true);assert.ok(gunTale(clean));
});
test('nothing is known of a gun until the policeman is paid, once',()=>{
 const s=storage(),before=readEconomy(s),gun=before.weaponInstances.items[0];assert.ok(brokerKnown(before,'quiroga'));assert.deepEqual(brokerOffers(before,'quiroga'),[]);assert.equal(knownRecord(before,gun),null);
 assert.equal(tradeWithBroker(s,'check-gun','quiroga',gun.serial,CHECK_PRICE-1).reason,'stale');assert.equal(tradeWithBroker(s,'check-gun','chata',gun.serial,CHECK_PRICE).accepted,false);
 assert.equal(tradeWithBroker(s,'check-gun','quiroga',gun.serial,CHECK_PRICE).accepted,true);const after=readEconomy(s);
 assert.equal(after.balance,before.balance-CHECK_PRICE);assert.equal(knownRecord(after,gun).level,gunPast(gun));assert.equal(knownRecord(after,before.weaponInstances.items[1]),null);
 assert.equal(tradeWithBroker(s,'check-gun','quiroga',gun.serial,CHECK_PRICE).accepted,false);assert.equal(tradeWithBroker(storage({balance:5}),'check-gun','quiroga',gun.serial,CHECK_PRICE).reason,'funds');
 assert.equal(brokerKnown(readEconomy(storage({},{clients:{Rook:{attempts:2,completed:2}}})),'quiroga'),false);
});
test('the file is lent for one night and says what the police have',()=>{
 const s=storage({},{heat:{Barcelona:78},traced:[1]});assert.equal(tradeWithBroker(s,'police-file','quiroga',null,TIP_PRICE).accepted,true);const w=readEconomy(s);assert.equal(w.mercenary.tip,4);assert.equal(tradeWithBroker(s,'police-file','quiroga',null,TIP_PRICE).accepted,false);
 const f=policeFile(w);assert.equal(f.level,8);assert.ok(f.raid>0);assert.equal(f.cases.length,1);assert.ok(f.quiet>1);
 assert.equal(readEconomy(storage({issued:5,settled:5},{tip:4})).mercenary.tip,undefined);
});
test('with the police coming for the crew he does not answer',()=>{
 const s=storage({},{heat:{Barcelona:81}});assert.equal(tradeWithBroker(s,'police-file','quiroga',null,TIP_PRICE).reason,'hush');assert.equal(tradeWithBroker(s,'check-gun','quiroga',1,CHECK_PRICE).reason,'hush');assert.equal(readEconomy(s).balance,500);
});
test('a gun with a past weighs at the border as much as one that left its cases',()=>{
 const dirty={model:'tt33',traced:false,hot:true},clean={model:'tt33',traced:false,hot:false};let seen=0;
 for(let run=1;run<60;run++){const home={run,city:'Marsella',heat:90,watch:1},a=crossing(home,[dirty]),b=crossing(home,[clean]);assert.equal(a.caught,b.caught);assert.equal(a.risk,b.risk);if(a.caught){seen++;assert.equal(a.fine-b.fine,LAWYER);}}assert.ok(seen>5);
 const serials=readEconomy(storage()).weaponInstances.items.map(i=>i.serial),w=readEconomy(storage({},{homeward:{run:4,city:'Marsella',heat:60,watch:1,serials}}));for(const g of homewardGuns(w))assert.equal(g.hot,gunPast(g)>=5);
});
test('at home the road is quiet until the town is hot',()=>{
 const home=SIDE_JOBS.find(j=>j.id==='rook-warehouse');assert.equal(stopChance(home,['ak47'],49),0);assert.ok(stopChance(home,['ak47'],90)>stopChance(home,['tt33'],60));assert.equal(stopChance(home,[],90),0);
 let stop=null;for(let run=1;run<60&&!stop;run++)stop=borderStop(home,['ak47'],run,{heat:90,fee:200});assert.equal(stop.who,"Mossos d'Esquadra");assert.ok(stop.price>0&&stop.price<=60);
});
test('three numbers a night and he stops; the next job clears it',()=>{
 assert.equal(lookupsLeft(undefined),LOOKUPS);assert.equal(lookupsLeft({}),LOOKUPS);
 const s=storage({balance:900},{}),items=readEconomy(s).weaponInstances.items,ask=g=>tradeWithBroker(s,'check-gun','quiroga',g.serial,CHECK_PRICE);
 for(const g of items.slice(0,Math.min(3,items.length)))assert.equal(ask(g).accepted,true);const w=readEconomy(s);assert.equal(lookupsLeft(w),LOOKUPS-Math.min(3,items.length));
 if(items.length>3)assert.equal(ask(items[3]).reason,'watched');assert.equal(lookupsLeft({...w,settled:w.settled+1}),LOOKUPS);
});
test('the civil guard only knows about the rest of Spain, and only when there is something',()=>{
 assert.equal(roadFile({mercenary:{heat:{Barcelona:60,Marsella:50}}}),null);assert.deepEqual(roadFile({mercenary:{heat:{Barcelona:60,Valencia:35},trail:[{run:1,city:'Valencia',loud:true},{run:2,city:'Barcelona',loud:true}]}}),{towns:[{city:'Valencia',level:4}],linked:['Valencia','Barcelona']});
 const s=storage({},{heat:{Valencia:35}});assert.equal(tradeWithBroker(s,'road-file','quiroga',null,ROAD_PRICE-1).reason,'stale');assert.equal(tradeWithBroker(s,'road-file','quiroga',null,ROAD_PRICE).accepted,true);assert.equal(readEconomy(s).mercenary.road,readEconomy(s).settled);assert.equal(tradeWithBroker(s,'road-file','quiroga',null,ROAD_PRICE).reason,'refused');
 assert.equal(tradeWithBroker(storage(),'road-file','quiroga',null,ROAD_PRICE).reason,'refused');
});
