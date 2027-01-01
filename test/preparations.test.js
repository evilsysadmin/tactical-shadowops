import test from 'node:test';
import assert from 'node:assert/strict';
import {PREPARATIONS,DETOUR,applyPrep,normalizePrep,prepFor,prepOffers,prepQuote} from '../src/preparations.js';
import {buyPreparation,readEconomy,ECONOMY_KEY} from '../src/economy.js';
import {scenarioById} from '../src/scenarios.js';
import {callPolice} from '../src/police.js';
const make=(id='hotel-v1')=>scenarioById(id).make({mode:'turns',encounterTier:'private',encounterSeed:7});
const store=balance=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance,issued:3,settled:3})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('one thing per job, paid once, and gone with the next deployment',()=>{
 const s=store(100);assert.ok(buyPreparation(s,'job|a','lamps').accepted);const w=readEconomy(s);assert.equal(w.balance,60);assert.equal(prepFor(w,'job|a').id,'lamps');assert.equal(prepFor(w,'other|a'),null);
 assert.equal(buyPreparation(s,'job|a','key').reason,'complete');assert.equal(readEconomy(s).balance,60);assert.equal(normalizePrep(w.prep,4),null);
 assert.equal(buyPreparation(store(10),'job|a','lamps').reason,'funds');assert.equal(prepQuote(w,'x','toString').reason,'scope');
});
test('each one is there on the night, survives a saved game and is offered only where it makes sense',()=>{
 const night=(id,scenario)=>{const s=make(scenario),w={issued:3,balance:0,prep:{key:'k',issued:3,id}};assert.ok(prepOffers(s).some(p=>p.id===id),id);assert.equal(applyPrep(s,w,'k'),id);const t=make(scenario);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))),id);return t;};
 assert.equal(night('guard').state.guards.filter(g=>g.dozing).length,1);assert.equal(night('lamps').state.security.lamps.filter(l=>l.hacked).length,2);assert.equal(night('key').state.keycards,1);
 const plain=make(),late=night('roadworks');callPolice(plain.state);callPolice(late.state);assert.equal(late.state.police.left,plain.state.police.left+DETOUR);const t=make();assert.ok(t.restore(JSON.parse(JSON.stringify(late.snapshot()))),'called and saved at once');
 assert.ok(!prepOffers(make('desert-town-v1')).some(p=>['roadworks','key'].includes(p.id)));assert.equal(new Set(PREPARATIONS.map(p=>p.id)).size,PREPARATIONS.length);
});
test('snow on the road and a fresh call to the police can be saved',()=>{
 const s=make();s.state.sky='snow';callPolice(s.state);const t=make();assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));
});
