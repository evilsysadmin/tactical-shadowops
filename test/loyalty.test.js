import test from 'node:test';
import assert from 'node:assert/strict';
import {SHARE,TRUST,TURNCOAT,crewNews,exFace,giveShare,hasLeft,loyaltyAfter,moodWords,normalizeLoyalty,retainerFactor,shareQuote,trustOf,turncoatTonight,turncoats} from '../src/loyalty.js';
import {recruitmentContacts} from '../src/mercenaryRecruitment.js';
import {FACES,faceById} from '../src/oldFaces.js';
import {RETAINER,monthlyBill} from '../src/upkeep.js';
import {deploymentCandidates,planDeploymentSelection} from '../src/personnelDeployment.js';
import {rivalMessages,rivalsKnown} from '../src/rivalCrew.js';
import {ECONOMY_KEY,beginEconomyRunWithStock,quoteStoredCompanyHire,readEconomy,sanitizeEconomy,settleEconomyRun,shareWith,signStoredCompanyHire} from '../src/economy.js';
const B='merc-brick',L='merc-lince',hire=id=>({id:id.slice(5),serviceId:id,signedAfterRun:0}),hired=[hire(B),hire(L)],living=['Vega','Echo',B,L];
const rec=(loyalty={},more={})=>({issued:9,settled:9,balance:500,recruitment:{version:1,hired},loyalty,...more});
const night=(r,o)=>({...r,loyalty:loyaltyAfter(r,{run:10,hired,living,...o})});
test('good nights, wounds, the fallen and late envelopes all count',()=>{
 assert.equal(trustOf(rec(),B),TRUST.start);assert.equal(trustOf(night(rec(),{went:[B],success:true}),B),TRUST.start+1);assert.equal(trustOf(night(rec(),{went:[B],success:true}),L),TRUST.start);
 assert.equal(trustOf(night(rec(),{went:[B],success:false,agents:[{serviceId:B,hp:20}]}),B),TRUST.start-2);
 const sad=night(rec(),{died:1});assert.equal(trustOf(sad,B),TRUST.start-2);assert.equal(trustOf(sad,L),TRUST.start-2);assert.equal(trustOf(night(rec(),{late:2}),L),TRUST.start-1);
 assert.equal(trustOf(night(rec({[B]:{trust:10}}),{went:[B],success:true}),B),10);
});
test('fed up they cost double, then they go; never the last two',()=>{
 const low=rec({[B]:{trust:1}});assert.equal(retainerFactor(low,B),2);assert.equal(monthlyBill({...low,settled:9}).items.find(i=>/Brick/.test(i.label)).cost,RETAINER*2);assert.match(crewNews(low),/Brick quiere/);
 const gone=night(low,{went:[B],success:false});assert.equal(hasLeft(gone,B),true);assert.match(crewNews({...gone,settled:10}),/Brick se ha ido/);assert.ok(!monthlyBill(gone).items.some(i=>/Brick/.test(i.label)));
 const few=loyaltyAfter(low,{run:10,hired,living:['Vega',B],went:[B],success:false});assert.equal(few[B].gone,undefined);assert.equal(few[B].trust,0);
 const both=loyaltyAfter(rec({[B]:{trust:0},[L]:{trust:0}}),{run:10,hired,living:['Vega',B,L]});assert.equal(Object.values(both).filter(r=>r.gone).length,1);
});
test('whoever left cannot be sent out',()=>{
 const roster={version:2,revision:3,members:living.map(id=>({serviceId:id,callsign:id.replace('merc-',''),generation:1})),deployed:[{slot:'Vega',serviceId:'Vega'},{slot:'Echo',serviceId:B}],fallen:[]},w=rec({[B]:{trust:0,gone:9}});
 assert.deepEqual(deploymentCandidates(roster,w).map(c=>c.serviceId),['Vega','Echo',L]);assert.equal(planDeploymentSelection(roster,w,['Vega',B]).ok,false);assert.equal(planDeploymentSelection(roster,w,['Vega',L]).ok,true);
});
test('their part of the take, once a job, and an empty chair costs more to fill',()=>{
 const w=rec({[B]:{trust:3}}),r=giveShare(w,B,SHARE.price);assert.ok(r.accepted);assert.equal(r.record.balance,500-SHARE.price);assert.equal(trustOf(r.record,B),5);assert.equal(shareQuote(r.record,B).reason,'shared');
 const back=giveShare(rec({[B]:{trust:0,gone:8}}),B,120);assert.ok(back.accepted&&back.back);assert.equal(hasLeft(back.record,B),false);assert.equal(trustOf(back.record,B),TRUST.back);
 assert.equal(shareQuote(rec({[B]:{trust:0,gone:8,rival:true}}),B).reason,'rival');assert.equal(shareQuote(rec({},{balance:3}),B).reason,'funds');assert.equal(shareQuote(rec(),'Vega').ok,false);assert.equal(giveShare(w,B,1).accepted,false);
});
test('some turn up on the other side, until they do not get up again',()=>{
 for(const c of recruitmentContacts)assert.equal(faceById(exFace('merc-'+c.id)).name,c.alias);assert.equal(FACES.filter(f=>f.side==='ex').length,6);
 const w=rec({[B]:{trust:0,gone:5,rival:true}}),met=[...Array(300).keys()].map(r=>turncoatTonight(w,r+9)).filter(Boolean);assert.ok(met.length>60&&met.length<130,String(met.length));assert.equal(met[0],'ex-brick');
 assert.equal(turncoatTonight(w,5+TURNCOAT.after-1),null);assert.equal(moodWords(w,B),'Trabaja para Los Puntuales');assert.ok(rivalsKnown(w));assert.match(rivalMessages(w)[0].text,/^Brick ya está/);
 assert.equal(turncoats({...w,mercenary:{faces:{'ex-brick':{run:8,end:'dead'}}}}).length,0);
});
test('a save keeps it and throws away nonsense',()=>{
 assert.deepEqual(normalizeLoyalty({[B]:{trust:2,gone:4,rival:true},[L]:{trust:99},Vega:{trust:1}},hired,9),{[B]:{trust:2,gone:4,rival:true}});assert.deepEqual(normalizeLoyalty({[B]:{trust:2,gone:40}},hired,9),{[B]:{trust:2}});
 const s=sanitizeEconomy({version:1,balance:10,issued:9,settled:9,recruitment:{version:1,hired},loyalty:{[B]:{trust:2}}});assert.deepEqual(s.loyalty,{[B]:{trust:2}});assert.deepEqual(sanitizeEconomy(JSON.parse(JSON.stringify(s))).loyalty,s.loyalty);assert.equal(sanitizeEconomy({version:1,balance:10}).loyalty,undefined);
});
test('a real night is settled with it, and the envelope is one write',()=>{
 const data=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:300,issued:0,settled:0})]]),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.ok(signStoredCompanyHire(storage,'marea',quoteStoredCompanyHire(storage,'marea')).accepted);const M='merc-marea',agents=[{name:'Vega',serviceId:M,hp:20},{name:'Echo',serviceId:'Echo',hp:90}];
 assert.ok(beginEconomyRunWithStock(storage,{},0,undefined,0,undefined,undefined,undefined,{companyRevision:1,selectedIds:[M,'Echo']}).accepted);
 assert.ok(settleEconomyRun(storage,1,{success:false,operation:'Helix',personnelCasualties:[]},null,undefined,agents).accepted);
 const w=readEconomy(storage);assert.equal(trustOf(w,M),TRUST.start-2);const r=shareWith(storage,M,SHARE.price);assert.ok(r.accepted);assert.equal(readEconomy(storage).balance,w.balance-SHARE.price);assert.equal(trustOf(readEconomy(storage),M),TRUST.start);assert.equal(shareWith(storage,M,SHARE.price).accepted,false);
});
