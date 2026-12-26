import test from 'node:test';
import assert from 'node:assert/strict';
import {stockRows,stockFocusTarget} from '../src/stockView.js';
import {AMMO_LOTS} from '../src/ammunitionCatalog.js';
test('stock panel derives counts, costs and valid transactions from the wallet',()=>{
 const wallet={balance:20,ammoStock:{'9mm-surplus':20}},before=JSON.stringify(wallet),rows=stockRows(wallet);
 assert.equal(rows.length,AMMO_LOTS.length);
 const row=rows.find(r=>r.id==='9mm-surplus');
 assert.equal(row.label,'9 × 19 mm · Excedente');
 assert.equal(row.count,20);assert.equal(row.price,20);assert.equal(row.refund,12);assert.equal(row.buy,true);assert.equal(row.sell,true);
 assert.ok(rows.filter(r=>r.id!==row.id).every(r=>r.buy===(r.price<=20)&&!r.sell&&r.count===0));
 assert.ok(stockRows({...wallet,balance:0}).every(r=>!r.buy));
 assert.equal(JSON.stringify(wallet),before);
});

test('stock redraw retains keyboard focus on enabled action, otherwise sibling or disclosure',()=>{
 const rows=[{id:'one',buy:true,sell:true},{id:'two',buy:false,sell:true},{id:'three',buy:false,sell:false}];
 assert.deepEqual(stockFocusTarget(rows,{id:'one',kind:'buy'},true),{id:'one',kind:'buy'});
 assert.deepEqual(stockFocusTarget(rows,{id:'two',kind:'buy'},true),{id:'two',kind:'sell'});
 assert.equal(stockFocusTarget(rows,{id:'three',kind:'buy'},true),null);
 assert.equal(stockFocusTarget(rows,{id:'missing',kind:'sell'},true),null);
 assert.equal(stockFocusTarget(rows,{id:'one',kind:'buy'},false),null);
 assert.equal(stockFocusTarget(rows,null,true),null);
 assert.equal(stockFocusTarget(rows,{id:'one',kind:'invalid'},true),null);
});

test('consumable cards explain missing credits and stock without guessing invalid balances',()=>{
 const rows=stockRows({balance:19,ammoStock:{'9mm-surplus':20,'25acp-surplus':19}}),row=rows.find(r=>r.id==='9mm-surplus');
 assert.equal(row.buy,false);assert.equal(row.shortfall,1);assert.equal(row.buyReason,'funds');assert.equal(row.sell,true);assert.equal(row.sellReason,null);
 assert.equal(rows.find(r=>r.id==='25acp-surplus').sellReason,'stock','a loose handful is not a box');
 const empty=rows.find(r=>r.id==='9mm-premium');assert.equal(empty.sell,false);assert.equal(empty.sellReason,'stock');assert.equal(empty.shortfall,51);
 assert.equal(stockRows({balance:20}).find(r=>r.id==='9mm-surplus').shortfall,null);
 assert.ok(stockRows({balance:NaN}).every(r=>r.shortfall===null&&r.buyReason==='invalid-balance'));
});

test('consumable market honors shared price and vendor availability ordering',()=>{
 const wallet={balance:100,ammoStock:{'9mm-premium':9},vendorStock:{ammo:{'9mm-surplus':1,'9mm-premium':4,'9mm-standard':2}}},before=JSON.stringify(wallet);
 const desc=stockRows(wallet,'price-desc').filter(r=>r.caliber==='9 × 19 mm');assert.deepEqual(desc.map(r=>r.price),[75,70,60,55,40,20]);
 const available=stockRows(wallet,'availability');assert.deepEqual(available.slice(0,4).map(r=>r.vendor),[4,2,1,0]);assert.equal(available[0].id,'9mm-premium');assert.equal(JSON.stringify(wallet),before);
});
