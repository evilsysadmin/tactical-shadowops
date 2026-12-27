import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleSupplyRows,supplyBuyLabel,supplyVendorLabel,restoreSupplyFocus,shortfallLabel} from '../src/marketOfferPresentation.js';
import {marketCreditShortfall} from '../src/marketInventory.js';
import {equipmentUnitTradePlan} from '../src/equipmentUnitTrade.js';
test('buying shows today\'s stock; selling shows what the company owns',()=>{
 const rows=[{id:'basic',vendor:2,buyReason:null,owned:0},{id:'empty',vendor:0,buyReason:'sold-out',owned:0},{id:'reserved',vendor:1,buyReason:'reputation',owned:0},{id:'mine',vendor:0,buyReason:'sold-out',owned:1},{id:'both',vendor:1,buyReason:null,owned:3}];
 assert.deepEqual(visibleSupplyRows(rows,'owned').map(r=>r.id),['basic','both']);
 assert.deepEqual(visibleSupplyRows(rows,'owned',true).map(r=>r.id),['mine','both']);
 assert.equal(rows.length,5);
});
test('reserved, exhausted and available offers have distinct text',()=>{
 const reserved={buyReason:'reputation',vendor:2};
 assert.equal(supplyBuyLabel(reserved),'Reservado');
 assert.equal(supplyVendorLabel(reserved),'Acceso reservado');
 assert.equal(supplyBuyLabel({buyReason:'sold-out'}),'Agotado');
 assert.equal(supplyVendorLabel({vendor:0}),'Agotado');
 assert.equal(supplyBuyLabel({buyReason:'funds',vendor:1}),'Comprar');
 assert.equal(supplyVendorLabel({vendor:2},'lotes disponibles'),'2 lotes disponibles');
});
test('focus falls back after selling the last visible reserved unit',()=>{
 const events=[],node=id=>({focus:options=>events.push([id,options])});
 const next=node('next'),counter=node('counter'),button=node('button'),card=node('card');
 const list={querySelector:()=>next,closest:()=>({querySelector:()=>counter})};
 restoreSupplyFocus(list,card,button,'stock');
 restoreSupplyFocus(list,card,null,'stock');
 restoreSupplyFocus(list,null,null,'stock');
 restoreSupplyFocus({...list,querySelector:()=>null},null,null,'stock');
 assert.deepEqual(events.map(x=>x[0]),['button','card','next','counter']);
 assert.ok(events.every(x=>x[1].preventScroll));
});
test('an unaffordable offer names the missing credits on its button',()=>{
 assert.equal(supplyBuyLabel({buyReason:'funds',shortfall:50,vendor:1}),'Faltan 50 CR');
 assert.equal(supplyBuyLabel({buyReason:'funds',shortfall:null,vendor:1}),'Comprar');
 assert.equal(supplyBuyLabel({buyReason:'reputation',shortfall:50}),'Reservado');
 assert.equal(shortfallLabel(1),'Faltan 1 CR');
});
test('weapon shortfall comes from the same plan that blocks the purchase',()=>{
 const poor=equipmentUnitTradePlan({balance:100},'weapons','glock17','buy');
 assert.equal(poor.reason,'funds');
 assert.equal(shortfallLabel(marketCreditShortfall(poor)),'Faltan '+(poor.price-100)+' CR');
 const rich=equipmentUnitTradePlan({balance:100000},'weapons','glock17','buy');
 assert.equal(marketCreditShortfall(rich),null);
});
