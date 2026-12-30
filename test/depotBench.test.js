import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {applyWeaponTraits} from '../src/weaponTraits.js';
import {weaponDefinition} from '../src/loadout.js';
import {benchUnit,benchSummary} from '../src/depotBench.js';
import {crateCount} from '../src/ammoGlance.js';
import {initializeWeaponInstances} from '../src/weaponInstances.js';
const ledger=initializeWeaponInstances({mp5:1,usp:1,p226:1}).ledger.items.map((item,i)=>({...item,condition:[90,40,70][i]}));
const units=ledger.map(item=>({serial:item.serial,visibleModel:item.model}));
test('the bench holds the weapon that most needs work, unless another was pointed at',()=>{
 assert.equal(benchUnit(units,ledger).serial,units[1].serial);
 assert.equal(benchUnit(units,ledger,String(units[2].serial)).serial,units[2].serial);
 assert.equal(benchUnit(units,ledger,'999').serial,units[1].serial,'a sold weapon leaves the bench');
 assert.equal(benchUnit([],[]),null);assert.equal(benchUnit([{serial:null}],[]),null);
});
test('its card shows condition and matching rounds, and hides what is unanalysed',()=>{
 const mp5=units[ledger.findIndex(i=>i.model==='mp5')],card=benchSummary(mp5,ledger,{'9mm-standard':30,'9mm-surplus':12,'25acp-standard':5});
 assert.equal(card.condition,ledger.find(i=>i.model==='mp5').condition);assert.match(card.ammo,/42 cartuchos/);assert.equal(card.dry,false);
 assert.equal(benchSummary(mp5,ledger,{}).dry,true);
 assert.equal(card.damage,applyWeaponTraits(weaponDefinition('mp5'),ledger.find(i=>i.model==='mp5').traits??[]).damage);
 const unknown=benchSummary({serial:77,visibleModel:null},ledger,{'9mm-standard':30});
 assert.deepEqual(unknown,{damage:null,effect:'',condition:null,state:'Sin analizar',ammo:null,dry:false});
});
test('crates grow with the rounds and every drawing ships with the game',()=>{
 assert.deepEqual([0,1,59,60,149,150,999].map(crateCount),[0,1,1,2,2,3,3]);
 const css=readFileSync(new URL('../src/depotBench.css',import.meta.url),'utf8'),files=[...css.matchAll(/url\('(\/art\/[^']+)'\)/g)].map(m=>m[1]);
 assert.ok(files.length>=2);files.push(...['suppressor','optic','magazine'].map(n=>'/art/depot/'+n+'.webp'));for(const file of files)assert.ok(existsSync(new URL('../public'+file,import.meta.url)),file);
});
test('the room lettering ships with its fonts and licences',()=>{
 for(const name of ['saira-stencil-one','permanent-marker'])for(const end of ['.woff2','-LICENSE.txt'])assert.ok(existsSync(new URL('../src/fonts/'+name+end,import.meta.url)),name+end);
});
