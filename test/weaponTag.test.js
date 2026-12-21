import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,tagEquipmentUnit,maintainEquipmentUnit,ECONOMY_KEY} from '../src/economy.js';
import {planWeaponTag} from '../src/equipmentNickname.js';
import {wearWeaponInstance,validateWeaponInstances} from '../src/weaponInstances.js';
import {WEAPON_TAGS,validWeaponTag,weaponTag} from '../src/weaponTag.js';
import {weaponMarkEditor} from '../src/weaponMarkEditor.js';

test('colour tags are a small fixed palette',()=>{
 assert.equal(WEAPON_TAGS.length,5);
 assert.ok(validWeaponTag('red')&&!validWeaponTag('pink')&&!validWeaponTag(''));
 assert.equal(weaponTag('blue').label,'Azul');assert.equal(weaponTag('nope'),null);
});
test('a tag persists on the exact serial, survives maintenance and can be removed',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const initial=readEconomy(storage),serial=initial.weaponInstances.items[0].serial;
 assert.ok(tagEquipmentUnit(storage,serial,'red','').accepted);
 let wallet=readEconomy(storage);
 assert.equal(wallet.weaponInstances.items.find(i=>i.serial===serial).tag,'red');
 assert.ok(wallet.weaponInstances.items.filter(i=>i.serial!==serial).every(i=>!i.tag));
 assert.equal(wallet.balance,initial.balance);
 const worn=wearWeaponInstance(wallet.equipmentUnits.weapons,wallet.weaponInstances,serial,100,10).ledger;
 storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...wallet,weaponInstances:worn}));
 assert.ok(maintainEquipmentUnit(storage,serial,90).accepted);
 assert.equal(readEconomy(storage).weaponInstances.items.find(i=>i.serial===serial).tag,'red');
 assert.equal(tagEquipmentUnit(storage,serial,'blue','').reason,'stale');
 assert.ok(tagEquipmentUnit(storage,serial,'','red').accepted);
 assert.equal(readEconomy(storage).weaponInstances.items.find(i=>i.serial===serial).tag,undefined);
});
test('tags are rejected when unknown, while deployed, or invalid in a saved ledger',()=>{
 const wallet=readEconomy({getItem:()=>null,setItem(){}}),serial=wallet.weaponInstances.items[0].serial;
 assert.equal(planWeaponTag(wallet,serial,'pink').reason,'invalid-tag');
 assert.equal(planWeaponTag({...wallet,issued:1,settled:0},serial,'red').reason,'deployed');
 assert.equal(planWeaponTag(wallet,9999,'red').reason,'unknown-unit');
 const bad={...wallet.weaponInstances,items:wallet.weaponInstances.items.map((i,k)=>k?i:{...i,tag:'pink'})};
 assert.equal(validateWeaponInstances(wallet.equipmentUnits.weapons,bad),false);
 const good={...wallet.weaponInstances,items:wallet.weaponInstances.items.map((i,k)=>k?i:{...i,tag:'green'})};
 assert.equal(validateWeaponInstances(wallet.equipmentUnits.weapons,good),true);
});

// Minimal DOM for the editor.
function fakeDoc(){
 const make=tag=>{const n={tag,children:[],dataset:{},style:{props:{},setProperty(k,v){this.props[k]=v;}},attrs:{},hidden:false,value:'',
  append(...c){this.children.push(...c);},setAttribute(k,v){this.attrs[k]=String(v);},getAttribute(k){return this.attrs[k]??null;},focus(){fakeDoc.focused=this;}};return n;};
 return {createElement:make};
}
const all=n=>[n,...n.children.flatMap(all)];
test('the inline editor saves alias and colour, and hides the name for unknown units',()=>{
 let saved=null;
 const root=weaponMarkEditor(fakeDoc(),{serial:2,nickname:'',tag:'',onSave:v=>{saved=v;}});
 const nodes=all(root),toggle=nodes.find(n=>n.dataset.renameSerial==='2'),form=nodes.find(n=>n.dataset.markSerial==='2');
 assert.equal(form.hidden,true);toggle.onclick();assert.equal(form.hidden,false);
 nodes.find(n=>'markName' in n.dataset).value='La Vieja';
 nodes.find(n=>n.dataset.markTag==='amber').onclick();
 assert.equal(nodes.find(n=>n.dataset.markTag==='amber').attrs['aria-checked'],'true');
 form.onsubmit({preventDefault(){}});
 assert.deepEqual(saved,{nickname:'La Vieja',tag:'amber'});
 const unknown=all(weaponMarkEditor(fakeDoc(),{serial:7,allowName:false,onSave(){}}));
 assert.equal(unknown.some(n=>'markName' in n.dataset),false);
 assert.equal(unknown.filter(n=>'markTag' in n.dataset).length,6);
});
