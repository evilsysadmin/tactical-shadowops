import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,beginEconomyRun,tradeWithBroker} from '../src/economy.js';
import {BETRAN_RECON_PRICE,betranReconMatches,betranReconJobs,betranMapMarkers,betranBriefingText} from '../src/betranRecon.js';
import {lookupsLeft} from '../src/heat.js';
import {levelById,makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const setup=()=>{const map=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:500,issued:5,settled:5,mercenary:{reputation:30,clients:{Rook:{attempts:5,completed:5,recent:[]}}}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
test('Betran sells one domestic contract file, uses a lookup, and expires on the next deployment',()=>{
 const s=setup(),before=readEconomy(s),job=betranReconJobs(before).find(j=>j.id==='rook-warehouse');assert.ok(job);assert.ok(!betranReconJobs(before).some(j=>j.id==='iris-consulate'));
 assert.equal(tradeWithBroker(s,'site-file','quiroga',job.id,1).reason,'stale');assert.ok(tradeWithBroker(s,'site-file','quiroga',job.id,BETRAN_RECON_PRICE).accepted);const w=readEconomy(s);assert.equal(w.balance,before.balance-BETRAN_RECON_PRICE);assert.equal(lookupsLeft(w),lookupsLeft(before)-1);assert.ok(betranReconMatches(w,job));assert.equal(betranReconMatches(w,{...job,scenario:'bank-v1'}),false);assert.equal(tradeWithBroker(s,'site-file','quiroga',job.id,BETRAN_RECON_PRICE).reason,'refused');assert.ok(beginEconomyRun(s));assert.equal(readEconomy(s).betranRecon,undefined);
});
test('the purchased diagram contains static devices only and response facts come from the simulation',()=>{
 const sim=makeLevel(levelById('bank-v1'),makeSim,{mode:'turns'});assert.deepEqual(betranMapMarkers(sim),[]);sim.state.betranRecon=true;const markers=betranMapMarkers(sim);assert.ok(markers.length);assert.ok(markers.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.label.includes('registrad')));assert.match(betranBriefingText(sim),new RegExp(String(sim.state.police.rounds)+' turnos'));assert.ok(!markers.some(p=>Object.hasOwn(p,'guard')));
});
