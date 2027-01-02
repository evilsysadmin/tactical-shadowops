import test from 'node:test';
import assert from 'node:assert/strict';
import {isGhostly} from '../src/companyRate.js';
import {STREET_ENEMY_PROFILES} from '../src/enemyProfiles.js';
import {expectations,gunAdvice} from '../src/gunAdvice.js';
import {AMMO_CALIBERS} from '../src/ammunitionCatalog.js';
import {caliberNoise,gunNoise} from '../src/noise.js';
import {weaponDefinition} from '../src/loadout.js';
const agents=[{name:'Vega'},{name:'Echo'}],stock=Object.fromEntries(Object.values(AMMO_CALIBERS).map(k=>[k+'-standard',80]));
const items=['kyonshang','makarov','tt33','glock17-22','m1911','cz75','mp5','ak47'].map((model,i)=>({serial:i+1,model,condition:85}));
const guards=(n,armor)=>Array.from({length:n},()=>({hp:100,...(armor?{armor}:{})}));
const ask=(state,tier=2,wallet={},city='Badalona')=>gunAdvice({state:{agents,...state},tier,wallet:{weaponInstances:{items},ammoStock:stock,...wallet},city});
test('nobody has an opinion until the dossier is paid for',()=>{assert.deepEqual(ask({guards:guards(3)},0),[]);assert.equal(ask({guards:guards(3)},1).length,2);});
test('a light job gets something small and quiet, a war gets a rifle',()=>{
 assert.equal(ask({guards:guards(3)})[0].model,'glock17-22');
 assert.ok(ask({guards:guards(9,'vest'),eliminateAll:true}).some(a=>a.model==='ak47'));
 for(const a of ask({guards:guards(4)}))assert.equal(weaponDefinition(a.model).category,'pistols','in town, handguns');
});
test('a crew that never fires is told to carry more, just in case, and told why',()=>{
 const mercenary={touch:['ghost','ghost','ghost','ghost','ghost']};assert.equal(isGhostly(mercenary),true);
 const plain=ask({guards:guards(3)}),spare=ask({guards:guards(3)},2,{mercenary});
 assert.ok(weaponDefinition(spare[0].model).damage>weaponDefinition(plain[0].model).damage+15);assert.match(spare[0].text,/los reducimos y ya/);assert.match(spare[1].text,/por si/);
 for(const a of spare)assert.equal(weaponDefinition(a.model).category,'pistols');
});
test('armor is only taken into account once the dossier says who wears it',()=>{
 assert.equal(expectations({guards:guards(5,'vest')},1).armor,null);assert.equal(expectations({guards:guards(5,'vest')},2).armor.id,'vest');
 for(const a of ask({guards:guards(5,'vest')}))assert.ok(!['glock17-22','kyonshang','makarov'].includes(a.model),a.model);
});
test('only guns that are really there, known and with rounds',()=>{
 assert.deepEqual(ask({guards:guards(3)},2,{ammoStock:{}}),[]);
 assert.deepEqual(ask({guards:guards(3)},2,{weaponInstances:{items:[{serial:1,model:'makarov',condition:80,identified:false}]}}),[]);
 const one=ask({guards:guards(3)},2,{weaponInstances:{items:items.slice(1,2)}});assert.equal(one.length,1,'one gun is not offered twice');
});
test('a gun that left its cases in that town is not the first choice there',()=>{
 const wallet={ballisticEvidence:[{serial:4,city:'Badalona'}]};
 assert.notEqual(ask({guards:guards(3)},2,wallet)[0].model,'glock17-22');assert.equal(ask({guards:guards(3)},2,wallet,'Madrid')[0].model,'glock17-22');
});
test('the caliber can be heard',()=>{
 const n=id=>gunNoise(weaponDefinition(id));
 assert.ok(n('p22')<n('ppk')&&n('ppk')<n('makarov')&&n('makarov')<n('cz75')&&n('cz75')<n('tt33')&&n('tt33')<n('sw-29'));
 assert.equal(caliberNoise(weaponDefinition('ak47')),1);assert.ok(n('p22')<.6,'too little for the street to call anybody');
});
test('two street thugs do not call for a cannon: a .22 and nobody hears a thing',()=>{
 const thugs=n=>guards(n).map(g=>({...g,profile:{id:STREET_ENEMY_PROFILES[0].id}})),said=ask({guards:thugs(2)},1);
 assert.equal(weaponDefinition(said[0].model).caliber,'.22 LR');assert.ok(said.every(a=>['.22 LR','.25 ACP','.32 ACP','9 × 18 mm'].includes(weaponDefinition(a.model).caliber)),JSON.stringify(said));
});
test('a good gun in pieces is mentioned, not taken, until somebody fixes it',()=>{
 const wallet=condition=>({weaponInstances:{items:[{serial:1,model:'kyonshang',condition:85},{serial:2,model:'baby-25',condition:85},{serial:3,model:'cz75',condition}]}}),crowd={guards:guards(7)};
 const sick=ask(crowd,2,wallet(20)),well=ask(crowd,2,wallet(90));
 assert.ok(sick.every(a=>a.model!=='cz75'));assert.equal(sick.filter(a=>a.wish).length,1,'said once, not by both');assert.equal(sick[0].wish.serial,3);assert.match(sick[0].wish.text,/CZ 75, pero está hecha polvo/);
 assert.equal(well[0].model,'cz75');assert.ok(well.every(a=>!a.wish));
 assert.ok(ask(crowd,2,{weaponInstances:{items:[{serial:3,model:'cz75',condition:20}]}})[0].model==='cz75','there is nothing else');
});
