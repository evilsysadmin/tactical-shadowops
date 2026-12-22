import test from 'node:test';
import assert from 'node:assert/strict';
import {AMMO_QUALITIES,AMMO_LOTS,AMMO_CALIBERS,AMMO_BOX_ROUNDS,ammoLotId,ammoQuality,ammoLot,ammoLotProfile,ammoIncident} from '../src/ammunitionCatalog.js';
import {ARMORY} from '../src/loadout.js';
test('fictional ammunition lots have stable IDs, explicit invented prices and quality grades',()=>{
 assert.equal(new Set(AMMO_LOTS.map(l=>l.id)).size,AMMO_LOTS.length);
 for(const l of AMMO_LOTS){
  const p=ammoLotProfile(l.id);assert.ok(ammoQuality(l.quality));assert.ok(p.fictionalBalance);
  assert.ok(Number.isSafeInteger(p.price)&&p.price>0);assert.ok(p.incidentChance>=0&&p.incidentChance<1);
 }
 assert.ok(AMMO_QUALITIES[0].price<AMMO_QUALITIES[1].price&&AMMO_QUALITIES[1].price<AMMO_QUALITIES[2].price);
 assert.ok(AMMO_QUALITIES[0].incidentChance>AMMO_QUALITIES[1].incidentChance&&AMMO_QUALITIES[1].incidentChance>AMMO_QUALITIES[2].incidentChance);
 assert.notEqual(ammoLotProfile('9mm-surplus').incidentChance,ammoLotProfile('9mm-standard').incidentChance);
 // Every caliber a weapon fires comes in every quality, in boxes of AMMO_BOX_ROUNDS.
 for(const w of ARMORY)for(const q of AMMO_QUALITIES){const p=ammoLotProfile(ammoLotId(w.caliber,q.id));assert.equal(p.caliber,w.caliber);assert.equal(p.rounds,AMMO_BOX_ROUNDS);}
 assert.equal(AMMO_LOTS.length,Object.keys(AMMO_CALIBERS).length*AMMO_QUALITIES.length);
 assert.equal(ammoLotId('bogus','surplus'),null);assert.equal(ammoLotId('9 × 19 mm','bogus'),null);
 assert.equal(ammoLotProfile('norinco-surplus'),null,'old caliber-less ids are migrated, not traded');
 for(const id of ['constructor','__proto__',null,{},'missing']){assert.equal(ammoLot(id),null);assert.equal(ammoQuality(id),null);assert.equal(ammoLotProfile(id),null);}
});
test('game incident roll is deterministic and rejects malformed draws',()=>{
 for(const lot of AMMO_LOTS){
  const p=ammoLotProfile(lot.id);
  assert.equal(ammoIncident(lot.id,0),true);
  assert.equal(ammoIncident(lot.id,p.incidentChance),false);
  assert.equal(ammoIncident(lot.id,.99),false);
  for(const draw of [-1,1,NaN,Infinity,'0',null])assert.equal(ammoIncident(lot.id,draw),null);
 }
 assert.equal(ammoIncident('missing',.1),null);
});
