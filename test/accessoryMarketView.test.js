import test from 'node:test';
import assert from 'node:assert/strict';
import {accessoryMarketRows} from '../src/accessoryMarketView.js';
import {ACCESSORIES} from '../src/accessoryCatalog.js';
test('new squad sees all accessories but cannot purchase any with its initial funds',()=>{
 const rows=accessoryMarketRows({balance:100,equipmentUnits:{weapons:{},accessories:{}}});
 assert.equal(rows.length,ACCESSORIES.length);
 assert.ok(rows.every(r=>!r.buy&&!r.sell&&r.owned===0&&r.shortfall===r.price-100));
});
test('owned accessory can be purchased again and only free copies are sellable',()=>{
 const wallet={balance:1500,equipmentUnits:{weapons:{},accessories:{optic:2}}};
 const choices={Vega:{primaryAccessory:'optic'}},before=JSON.stringify([wallet,choices]);
 const row=accessoryMarketRows(wallet,choices).find(r=>r.id==='optic');
 assert.equal(row.owned,2);assert.equal(row.assigned,1);assert.equal(row.available,1);
 assert.equal(row.buy,true);assert.equal(row.sell,true);assert.equal(row.shortfall,null);
 const reserved=accessoryMarketRows(wallet,choices,{Echo:{primaryAccessory:'optic'}}).find(r=>r.id==='optic');
 assert.equal(reserved.assigned,2);assert.equal(reserved.sell,false);assert.equal(reserved.sellReason,'equipped');
 assert.equal(JSON.stringify([wallet,choices]),before);
});
test('same saved and live slot is counted once; explicit stock is authoritative',()=>{
 const wallet={balance:0,ownedAccessories:['optic','suppressor'],equipmentUnits:{weapons:{},accessories:{optic:2}}};
 const choices={Vega:{primaryAccessory:'optic'}};
 const rows=accessoryMarketRows(wallet,choices,choices);
 assert.equal(rows.find(r=>r.id==='optic').assigned,1);
 assert.equal(rows.find(r=>r.id==='optic').sell,true);
 assert.equal(rows.find(r=>r.id==='suppressor').owned,0);
 assert.ok(rows.every(r=>!r.buy));
});

test('accessories honor shared price and seller availability ordering',()=>{
 const wallet={balance:100,vendorStock:{accessories:{optic:0,suppressor:2,'extended-mag':1}}};
 assert.deepEqual(accessoryMarketRows(wallet,{}, {},'price-asc').map(r=>r.price),[600,750,900]);
 assert.deepEqual(accessoryMarketRows(wallet,{}, {},'availability').map(r=>r.id),['suppressor','extended-mag','optic']);
 assert.equal(accessoryMarketRows(wallet,{}, {},'availability').at(-1).buyReason,'sold-out');
});
