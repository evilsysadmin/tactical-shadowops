import test from 'node:test';
import assert from 'node:assert/strict';
import {gunOwner,sceneAfter,frameOdds,frameHolds,normalizeScene,NAME_PRICE,OWNED_FROM} from '../src/framing.js';
import {gunPast} from '../src/gunPast.js';
import {ECONOMY_KEY,readEconomy,leaveAtScene,tradeWithBroker,knownRecord} from '../src/economy.js';
import {pressStory} from '../src/lastNight.js';
const store=seed=>{const m=new Map([[ECONOMY_KEY,JSON.stringify(seed)]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const gun=(serial,model='makarov')=>({serial,model,condition:40});
const free=(from=1)=>{for(let n=from;n<4000;n++){const who=gunOwner(gun(n));if(who&&!who.gone)return n;}};
const wallet=(serial,mercenary,extra={})=>store({version:1,starterWalletRepaired:true,balance:500,issued:3,settled:3,ownedWeapons:['kyonshang','makarov'],equipmentUnits:{weapons:{kyonshang:2,makarov:1},accessories:{}},weaponInstances:{version:1,nextSerial:serial+3,items:[gun(serial),gun(serial+1,'kyonshang'),gun(serial+2,'kyonshang')]},mercenary:{reputation:20,...mercenary},...extra});
test('only a gun with a serious past has a name behind it, and not all of them are at large',()=>{
 let free=0,gone=0;for(let n=1;n<600;n++){const who=gunOwner(gun(n));if(gunPast(gun(n))<OWNED_FROM){assert.equal(who,null);continue;}assert.deepEqual(who,gunOwner(gun(n)));who.gone?gone++:free++;}
 assert.ok(free>gone&&gone>20,free+' '+gone);
});
test('a scene needs noise, a gun that was fired and a name that was paid for',()=>{
 const serial=free(),base={run:3,city:'Barcelona',heat:20,items:[gun(serial),{serial:9999,model:'tt33',condition:50}],fired:[serial,9999],report:{},mercenary:{named:[serial]}};
 const scene=sceneAfter(base);assert.deepEqual(scene.serials,[serial]);assert.equal(scene.calibers.length,2);
 for(const [k,v] of [['heat',0],['fired',[9999]],['mercenary',{}],['mercenary',{named:[serial],framed:[gunOwner(gun(serial)).id]}],['city',undefined]])assert.deepEqual(sceneAfter({...base,[k]:v})?.serials??[],[],k);
 assert.equal(normalizeScene(scene,4,3),null);assert.equal(normalizeScene(scene,4,4),null);
});
test('other calibres on the floor and being seen spoil it',()=>{
 const own=['9x18'],s={calibers:[],seen:false};const g=gun(free());assert.equal(frameOdds(s,g),90);assert.equal(frameOdds({...s,calibers:['.45 ACP']},g),65);assert.equal(frameOdds({calibers:['.45 ACP','Cal. 12','.22 LR'],seen:true},g),10);assert.ok(own);
});
const night=(want)=>{for(let n=free();n<9000;n=free(n+1)){const scene={run:3,city:'Marsella',serials:[n],calibers:[],seen:!want};if(frameHolds(scene,gun(n))===want)return [n,scene];}};
test('when it holds the town forgets the crew and nobody waits at the border',()=>{
 const [n,scene]=night(true),st=wallet(n,{named:[n],checked:[n],traced:[n],scene,heat:{Marsella:70,Barcelona:30},homeward:{run:3,city:'Marsella',heat:70,watch:2,serials:[n]}});
 const r=leaveAtScene(st,3,n);assert.equal(r.accepted,true,r.reason);assert.equal(r.held,true);const after=readEconomy(st);
 assert.deepEqual(after.mercenary.heat,{Barcelona:30});assert.equal(after.mercenary.homeward,undefined);assert.equal(after.mercenary.scene,undefined);assert.equal(after.weaponInstances.items.length,2);assert.deepEqual(after.mercenary.framed,[gunOwner(gun(n)).id]);assert.equal(leaveAtScene(st,3,n).reason,'stale');
});
test('when it does not they look harder, and the gun is gone all the same',()=>{
 const [n,scene]=night(false),st=wallet(n,{named:[n],scene,heat:{Marsella:70}}),r=leaveAtScene(st,3,n);assert.equal(r.held,false);assert.deepEqual(r.record.mercenary.heat,{Marsella:85});assert.equal(r.record.weaponInstances.items.length,2);assert.equal(r.record.mercenary.framed,undefined);
});
test('taking everything home changes nothing',()=>{
 const [n,scene]=night(true),st=wallet(n,{named:[n],scene,heat:{Marsella:70}}),r=leaveAtScene(st,3,null);assert.equal(r.accepted,true);assert.deepEqual(r.record.mercenary.heat,{Marsella:70});assert.equal(r.record.weaponInstances.items.length,3);assert.equal(r.record.mercenary.scene,undefined);
});
test('the name is sold apart, after the number has been looked up',()=>{
 const n=free(),clients={Rook:{wins:6}},st=wallet(n,{clients,checked:[n]},{nexoReputation:{version:1,wins:9}}),before=readEconomy(st),r=tradeWithBroker(st,'name-owner','quiroga',n,NAME_PRICE);
 if(r.reason==='unknown-broker')assert.fail('he should be known by now');
 assert.equal(r.accepted,true,r.reason);assert.equal(r.record.balance,before.balance-NAME_PRICE);assert.match(knownRecord(r.record,gun(n)).who,/anda suelto/);assert.equal(knownRecord(before,gun(n)).askable,true);assert.equal(tradeWithBroker(st,'name-owner','quiroga',n,NAME_PRICE).reason,'refused');
 const other=wallet(n,{clients},{nexoReputation:{version:1,wins:9}});assert.equal(tradeWithBroker(other,'name-owner','quiroga',n,NAME_PRICE).reason,'refused','the number first');
});
test('the paper prints the arrest and nothing the police keep to themselves',()=>{
 const s=pressStory({version:1,run:3,scenario:'warehouse-v1',success:true,shots:12,down:3,dead:1,alarm:true,witnesses:2,blamed:'«Pantumaca»'});assert.match(s.note.text,/a «Pantumaca» como presunto autor/);assert.deepEqual(s.faces,[]);assert.equal(s.note.call,null);
});
