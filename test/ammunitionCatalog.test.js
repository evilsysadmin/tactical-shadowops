import test from 'node:test';
import assert from 'node:assert/strict';
import {AMMO_QUALITIES,AMMO_LOTS,AMMO_CALIBERS,AMMO_BOX_ROUNDS,ammoLotId,ammoQuality,ammoLot,ammoLotProfile,ammoIncident,roundEffect,QUALITY_ORDER} from '../src/ammunitionCatalog.js';
import {ARMORY} from '../src/loadout.js';
test('fictional ammunition lots have stable IDs, explicit invented prices and quality grades',()=>{
 assert.equal(new Set(AMMO_LOTS.map(l=>l.id)).size,AMMO_LOTS.length);
 for(const l of AMMO_LOTS){
  const p=ammoLotProfile(l.id);assert.ok(ammoQuality(l.quality));assert.ok(p.fictionalBalance);
  assert.ok(Number.isSafeInteger(p.price)&&p.price>0);assert.ok(p.incidentChance>=0&&p.incidentChance<1);
 }
 const q=id=>ammoQuality(id);
 assert.ok(q('surplus').price<q('standard').price&&q('standard').price<q('premium').price);
 assert.ok(q('surplus').incidentChance>q('standard').incidentChance&&q('standard').incidentChance>q('premium').incidentChance);
 // Special rounds trade one thing for another: expanding hits harder, subsonic is quieter; both reach less.
 assert.deepEqual(roundEffect('hollow'),{damage:1.4,range:.85,noise:1});
 assert.ok(roundEffect('subsonic').noise<1&&roundEffect('subsonic').damage<1);
 assert.deepEqual(roundEffect('standard'),{damage:1,range:1,noise:1});assert.deepEqual(roundEffect(null),{damage:1,range:1,noise:1});
 assert.deepEqual([...QUALITY_ORDER].sort(),AMMO_QUALITIES.map(x=>x.id).sort());
 for(const x of AMMO_QUALITIES)assert.ok(x.note.length>10,x.id+' explains itself');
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
