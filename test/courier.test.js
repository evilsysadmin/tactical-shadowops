import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,travelTo,travelHome} from '../src/economy.js';
import {CARRIERS,MAX_CRATE,knownCarriers,parcelLost,parcelQuote} from '../src/courier.js';
import {LOCAL_BROKERS} from '../src/localBrokers.js';
const TIES=Object.fromEntries(LOCAL_BROKERS.map(b=>[b.id,{trust:1}]));
const storage=(extra={})=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:900,issued:3,settled:3,ownedWeapons:['kyonshang','ak47','tt33'],ammoWarehouse:1,ammoStock:{'762x25-standard':12,'762x39-standard':30},mercenary:{reputation:40},brokerTies:TIES,...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const serial=(w,model)=>w.weaponInstances.items.find(i=>i.model===model).serial,models=w=>w.weaponInstances.items.map(i=>i.model).sort();
// Trips whose luck is known beforehand.
const trip=(lost,back=false)=>{for(let n=3;n<400;n++)if(parcelLost({risk:lost?6:85},'Belgrado',n,back)===lost)return n;throw Error('no luck');};
const at=n=>({issued:n,settled:n});
test('a parcel firm for everybody; the good drivers come with trust',()=>{
 assert.deepEqual(knownCarriers({}).map(c=>c.id),['rayo','bultos']);assert.equal(knownCarriers({brokerTies:{goran:{trust:2},legrec:{trust:2}}}).length,CARRIERS.length);
 const q=id=>parcelQuote(id,'Belgrado',['ak47']);assert.ok(q('rayo').price<q('bultos').price&&q('bultos').price<q('dragan').price);assert.ok(q('rayo').risk>q('bultos').risk&&q('nikos').risk>q('dragan').risk);
 assert.ok(parcelQuote('rayo','Belgrado',['ak47','tt33']).risk>q('rayo').risk);assert.ok(parcelQuote('rayo','Belgrado',['ak47'],{heat:90}).risk>q('rayo').risk);assert.ok(parcelQuote('rayo','Belgrado',['ak47'],{craft:80}).risk<q('rayo').risk);
 assert.ok(parcelQuote('rayo','Dubái',['ak47']).price>parcelQuote('rayo','Perpiñán',['ak47']).price);assert.equal(parcelQuote('rayo','Belgrado',Array(MAX_CRATE+1).fill('tt33')),null);assert.equal(parcelQuote('rayo','Belgrado',[]),null);
});
test('a crate that arrives is there with its rounds, and is paid for',()=>{
 const s=storage(at(trip(false))),w=readEconomy(s),ak=serial(w,'ak47'),price=parcelQuote('rayo','Belgrado',['ak47']).price,go=travelTo(s,'Belgrado',[serial(w,'tt33')],{carrier:'rayo',serials:[ak]});
 assert.equal(go.accepted,true,go.reason);assert.equal(go.parcel.lost.length,0);const there=readEconomy(s);assert.deepEqual(models(there),['ak47','tt33']);assert.equal(there.ammoStock['762x39-standard'],30);assert.equal(there.balance,900-go.quote.total-price);
 travelHome(s);assert.deepEqual(models(readEconomy(s)),['ak47','kyonshang','kyonshang','tt33']);
});
test('an opened crate is lost for good, and nothing else is',()=>{
 const s=storage(at(trip(true))),w=readEconomy(s),go=travelTo(s,'Belgrado',[serial(w,'tt33')],{carrier:'rayo',serials:[serial(w,'ak47')]});
 assert.equal(go.accepted,true,go.reason);assert.deepEqual(go.parcel.lost.map(g=>g.model),['ak47']);assert.deepEqual(models(readEconomy(s)),['tt33']);
 travelHome(s);const after=readEconomy(s);assert.deepEqual(models(after),['kyonshang','kyonshang','tt33']);assert.deepEqual(after.equipmentUnits.weapons,{kyonshang:2,tt33:1});
});
test('losing the first Raven in the post does not bring it back',()=>{
 const s=storage(at(trip(true))),w=readEconomy(s);assert.equal(travelTo(s,'Belgrado',[],{carrier:'rayo',serials:w.weaponInstances.items.map(i=>i.serial)}).accepted,true);assert.deepEqual(models(readEconomy(s)),[]);travelHome(s);assert.deepEqual(models(readEconomy(s)),[]);
});
test('wanted people can post the hot gun home and cross with clean hands; if it is opened the town warms up',()=>{
 for(const lost of [false,true]){
  const n=trip(lost,true),s=storage(at(n));travelTo(s,'Belgrado',[serial(readEconomy(s),'tt33')]);const w=readEconomy(s),tt=serial(w,'tt33');s.setItem(ECONOMY_KEY,JSON.stringify({version:1,...w,mercenary:{...w.mercenary,heat:{Belgrado:60},traced:[tt]}}));
  const home=travelHome(s,{carrier:'rayo',serials:[tt]});assert.equal(home.accepted,true,home.reason);const after=readEconomy(s);assert.equal(after.mercenary.homeward,undefined);
  assert.equal(models(after).includes('tt33'),!lost);if(lost)assert.ok(after.mercenary.heat.Belgrado>60);assert.equal(after.mercenary.traced?.includes(tt)??false,!lost);
 }
});
test('stale crates, strangers and empty pockets are refused',()=>{
 const s=storage(),w=readEconomy(s),tt=serial(w,'tt33');
 assert.equal(travelTo(s,'Belgrado',[tt],{carrier:'rayo',serials:[tt]}).reason,'stale');assert.equal(travelTo(s,'Belgrado',[],{carrier:'rayo',serials:[99]}).reason,'stale');assert.equal(travelTo(s,'Belgrado',[],{carrier:'dragan',serials:[tt]}).reason,'stale');
 const poor=storage({balance:parcelQuote('rayo','Perpiñán',['tt33']).price});assert.equal(travelTo(poor,'Perpiñán',[],{carrier:'rayo',serials:[tt]}).reason,'funds');assert.deepEqual(readEconomy(s),w);
});
