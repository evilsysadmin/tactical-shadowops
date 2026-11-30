import test from 'node:test';
import assert from 'node:assert/strict';
import {stockRows,stockFocusTarget} from '../src/stockView.js';
import {AMMO_LOTS} from '../src/ammunitionCatalog.js';
test('stock panel derives counts, costs and valid transactions from the wallet',()=>{
 const wallet={balance:40,ammoStock:{'norinco-surplus':2}},before=JSON.stringify(wallet),rows=stockRows(wallet);
 assert.equal(rows.length,AMMO_LOTS.length);
 const row=rows.find(r=>r.id==='norinco-surplus');
 assert.equal(row.count,2);assert.equal(row.price,40);assert.equal(row.refund,24);assert.equal(row.buy,true);assert.equal(row.sell,true);
 assert.ok(rows.filter(r=>r.id!==row.id).every(r=>!r.buy&&!r.sell&&r.count===0));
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
