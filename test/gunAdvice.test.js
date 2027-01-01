import test from 'node:test';
import assert from 'node:assert/strict';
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
