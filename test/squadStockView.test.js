import test from 'node:test';
import {weaponDefinition} from '../src/loadout.js';
import assert from 'node:assert/strict';
import {confirmedRackAssignments,rackDisplayUnits,rackPage,rackUnitLabel,stockDisplayItems,squadStock,valuableStockItems} from '../src/squadStockView.js';

test('shared stock lists owned models exactly once and only positive valid lots',()=>{
 const groups=squadStock({ownedWeapons:['mp5','mp5','unknown'],ownedAccessories:['optic','optic','unknown'],ammoStock:{'9mm-premium':3,'9mm-standard':0,'25acp-surplus':-1,unknown:8}});
 assert.deepEqual(groups.map(g=>g.id),['weapons','accessories','ammo','valuables']);
 assert.deepEqual(groups[0].items.map(i=>i.id).sort(),['kyonshang','mp5']);
 assert.deepEqual(groups[1].items.map(i=>i.id),['optic']);
 assert.deepEqual(groups[2].items.map(i=>[i.id,i.quantity,i.unit]),[['9mm-premium',3,'cartuchos']]);
 assert.equal(groups[2].items[0].name,'9 × 19 mm · Premium');
 assert.equal(groups[0].items.find(i=>i.id==='kyonshang').quantity,2);
 assert.equal(groups[0].items.find(i=>i.id==='mp5').quantity,1);
});
test('fresh and legacy wallets expose exactly two basic starter pistols',()=>{
 const groups=squadStock(null);
 assert.deepEqual(groups[0].items.map(i=>i.id),['kyonshang']);
 assert.equal(groups[0].items[0].quantity,2);assert.equal(groups[0].items[0].unit,'unidades');
 assert.deepEqual(groups[1].items,[]);assert.deepEqual(groups[2].items,[]);
});

test('stock assignment labels reflect actual deployment choices without duplicating models',()=>{
 const wallet={ownedWeapons:['mp5','usp'],ownedAccessories:['optic','extended-mag'],ammoStock:{'9mm-premium':2}};
 const choices={Vega:{primary:'mp5',secondary:'usp',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic'},Unknown:{primary:'kyonshang'}};
 const groups=squadStock(wallet,choices);
 assert.equal(groups[0].items.find(i=>i.id==='mp5').detail,'Asignado a Vega y Echo');
 assert.equal(groups[0].items.find(i=>i.id==='usp').detail,'Asignado a Vega');
 assert.equal(groups[0].items.find(i=>i.id==='kyonshang').detail,'Dotación básica de la escuadra');
 assert.equal(groups[1].items.find(i=>i.id==='optic').detail,'Asignado a Vega y Echo');
 assert.equal(groups[1].items.find(i=>i.id==='extended-mag').detail,'Sin asignar');
 assert.equal(groups[2].items[0].quantity,2);
 assert.equal(groups[0].items.filter(i=>i.id==='mp5').length,1);
});

test('assigning starter pistols to both operatives does not create additional stock',()=>{
 const groups=squadStock(null,{Vega:{primary:'kyonshang'},Echo:{primary:'kyonshang'}});
 assert.equal(groups[0].items[0].quantity,2);assert.equal(groups[0].items[0].detail,'Asignado a Vega y Echo');
});

test('explicit finite quantities remain authoritative even with inconsistent legacy choices',()=>{
 const wallet={ownedWeapons:['mp5','usp'],ownedAccessories:['optic'],equipmentUnits:{weapons:{mp5:1},accessories:{optic:3}}};
 const choices={Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic'}};
 const groups=squadStock(wallet,choices),weapon=groups[0].items.find(i=>i.id==='mp5'),accessory=groups[1].items[0];
 assert.equal(weapon.quantity,1);assert.equal(weapon.assigned,2);assert.equal(weapon.available,0);
 assert.equal(groups[0].items.some(i=>i.id==='usp'),false);
 assert.equal(accessory.quantity,3);assert.equal(accessory.assigned,2);assert.equal(accessory.available,1);
});

test('stock display exposes markings but conceals technical condition independently of known copies',()=>{
 const known={serial:1,model:'mp5',condition:80},unknown={serial:2,model:'mp5',condition:23,identified:false};
 const group={id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:2,assigned:1,available:1,detail:'Asignado a Vega',instances:[known,unknown]}]};
 const visible=stockDisplayItems(group);assert.equal(visible.length,2);
 assert.deepEqual(visible[0].instances,[known]);assert.equal(visible[0].quantity,1);
 assert.deepEqual(visible[1],{id:'unknown-2',name:'H&K MP5 · Sin analizar',detail:'Unidad #2 · Estado y piezas sin analizar',quantity:1,unit:'unidad',unknownSerial:2,look:10,artModel:'mp5'});
 assert.ok(!Object.hasOwn(visible[1],'instances'));assert.ok(!Object.hasOwn(visible[1],'condition'));assert.ok(!JSON.stringify(visible[1]).includes('23'));
 assert.equal(stockDisplayItems({...group,items:[{...group.items[0],instances:[known,{...unknown,identified:true}]}]}).length,1);
});

test('live rack represents each physical instance without aggregating copies',()=>{
 const group={id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:2,instances:[{serial:3,model:'mp5',condition:97},{serial:4,model:'mp5',condition:88}]}]};
 assert.deepEqual(rackDisplayUnits(group).map(u=>[u.serial,u.family,u.condition]),[[3,'smgs',97],[4,'smgs',88]]);
});
test('unanalysed rack units show their model but never their condition',()=>{
 const group={id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:1,instances:[{serial:7,model:'mp5',condition:23,identified:false,markingVisibility:'none'}]}]};
 assert.deepEqual(rackDisplayUnits(group),[{itemId:'unknown-7',serial:7,name:'H&K MP5 · Sin analizar',family:'smgs',condition:null,look:10,visibleModel:'mp5'}]);
});
test('legacy quantity without a ledger does not invent a serial',()=>{
 assert.deepEqual(rackDisplayUnits({id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:2,instances:null}]}).map(u=>u.serial),[null,null]);
});

test('rack pagination visits all serials exactly once with no silent truncation',()=>{
 const units=Array.from({length:23},(_,index)=>({serial:index+1}));
 const pages=[0,1,2].map(index=>rackPage(units,index));
 assert.deepEqual(pages.map(page=>page.units.length),[9,9,5]);
 assert.deepEqual(pages.flatMap(page=>page.units),units);
 assert.ok(pages.every(page=>page.pages===3&&page.total===23));
});
test('rack page clamps stale, corrupt and fractional navigation state',()=>{
 const units=Array.from({length:10},(_,serial)=>({serial}));
 assert.equal(rackPage(units,9).index,1);
 for(const invalid of [-1,'bad',Infinity,NaN])assert.equal(rackPage(units,invalid).index,0);
 assert.equal(rackPage(units,0.8).index,0);
 assert.deepEqual(rackPage([],5),{index:0,pages:1,total:0,units:[]});
 assert.equal(rackPage(units.slice(0,8),1).index,0);
});

test('chosen display stays fixed while every other weapon remains in reserve',async()=>{
 const {splitRackInventory}=await import('../src/rackDisplayPreference.js');
 const units=Array.from({length:23},(_,i)=>({serial:i+1}));
 const chosen=[23,17,9,1,2,3,4,5,6];
 const result=splitRackInventory(units,chosen);
 assert.deepEqual(result.main.map(u=>u.serial),chosen);
 assert.equal(result.reserve.length,14);
 assert.equal(new Set([...result.main,...result.reserve]).size,23);
 assert.equal(units.length,23);
 assert.deepEqual(splitRackInventory(units.slice(0,22),chosen).main.map(u=>u.serial),[17,9,1,2,3,4,5,6,7]);
});
test('rack display preference uses scoped storage and rejects invalid or failed writes',async()=>{
 const {RACK_DISPLAY_KEY,readRackPreference,writeRackPreference,splitRackInventory}=await import('../src/rackDisplayPreference.js');
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert.deepEqual(readRackPreference(storage),[]);
 assert.equal(writeRackPreference(storage,[1,2]),false);
 assert.equal(writeRackPreference(storage,[1,2,3,4,5,6,7,8,9]),true);
 assert.deepEqual(readRackPreference(storage),[1,2,3,4,5,6,7,8,9]);
 map.set(RACK_DISPLAY_KEY,'not json');assert.deepEqual(readRackPreference(storage),[]);
 assert.equal(writeRackPreference({setItem(){throw Error('quota');}},[1,2,3,4,5,6,7,8,9]),false);
 const legacy=Array.from({length:12},()=>({serial:null}));
 const result=splitRackInventory(legacy,[]);
 assert.equal(result.main.length,9);assert.equal(result.reserve.length,3);
 assert.equal(new Set([...result.main,...result.reserve]).size,12);
});

test('rack assignments require actual matching serials, never model-only guesses',()=>{
 const ledger={version:1,nextSerial:4,items:[{serial:1,model:'mp5',condition:90},{serial:2,model:'mp5',condition:80},{serial:3,model:'kyonshang',condition:100}]};
 const wallet={weaponInstances:ledger,issued:1,settled:1};
 assert.equal(confirmedRackAssignments(wallet,{Vega:{primary:'mp5'}},ledger).size,0);
 assert.deepEqual([...confirmedRackAssignments(wallet,{Vega:{primary:'mp5',primarySerial:2},Echo:{primary:'kyonshang',primarySerial:3}},ledger)],[[2,{name:'Vega',slot:'primary',deployed:false}],[3,{name:'Echo',slot:'primary',deployed:false}]]);
 assert.equal(confirmedRackAssignments(wallet,{Vega:{primary:'mp5',primarySerial:3}},ledger).size,0);
 assert.equal(confirmedRackAssignments(wallet,{Vega:{primary:'mp5',primarySerial:2},Echo:{primary:'mp5',primarySerial:2}},ledger).size,0);
 assert.equal(confirmedRackAssignments({}, {Vega:{primary:'mp5',primarySerial:2}},ledger).size,0);
});
test('committed active deployment supersedes mutable choices for rack markers',()=>{
 const ledger={version:1,nextSerial:3,items:[{serial:1,model:'mp5',condition:90},{serial:2,model:'mp5',condition:80}]};
 const wallet={weaponInstances:ledger,issued:2,settled:1,weaponDeployment:{run:2,assignments:{Vega:{primary:1},Echo:{primary:2}}}};
 const choices={Vega:{primary:'mp5',primarySerial:2}};
 assert.deepEqual(confirmedRackAssignments(wallet,choices,ledger).get(1),{name:'Vega',slot:'primary',deployed:true});
 assert.deepEqual(confirmedRackAssignments(wallet,choices,ledger).get(2),{name:'Echo',slot:'primary',deployed:true});
 assert.equal(confirmedRackAssignments({...wallet,weaponDeployment:{...wallet.weaponDeployment,run:1}},choices,ledger).size,0);
});

test('mobile and physical rack labels share confirmed owner without disclosing unknown condition',()=>{
 const group={id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:1,instances:[{serial:7,model:'mp5',condition:23,identified:false,markingVisibility:'none'}]}]};
 const unit=rackDisplayUnits(group)[0];
 assert.equal(rackUnitLabel(unit,{name:'Echo',slot:'primary',deployed:true}),'H&K MP5 · Sin analizar #7 · Echo · En operación');
 assert.equal(rackUnitLabel(unit,undefined),'H&K MP5 · Sin analizar #7');
 assert.equal(rackUnitLabel({name:'HK MP5',serial:null},undefined),'HK MP5');
});

test('rack art identity is exact for every visible game model and never substitutes another model',async()=>{
 const {rackVisualIdentity,APPROVED_RACK_ART}=await import('../src/rackWeaponArt.js');
 const {ARMORY}=await import('../src/loadout.js');
 const identities=ARMORY.map(model=>rackVisualIdentity(model.id));
 assert.deepEqual(identities.map(x=>x.model),ARMORY.map(x=>x.id));
 assert.equal(new Set(identities.map(x=>x.label)).size,ARMORY.length);
 assert.ok(identities.every(x=>x.art===(APPROVED_RACK_ART[x.model]??null)));
 assert.deepEqual(rackVisualIdentity(null),{model:null,label:'Sin identificar',family:'unknown',art:null});
 assert.equal(rackVisualIdentity('invented-model').model,null);
});
test('rack visible model comes only from the public identification projection',()=>{
 const group={id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:3,instances:[{serial:1,model:'mp5',condition:90},{serial:2,model:'mp5',condition:23,identified:false,markingVisibility:'brand'},{serial:3,model:'mp5',condition:45,identified:false,markingVisibility:'full'}]}]};
 const units=rackDisplayUnits(group);
 assert.deepEqual(units.map(u=>[u.serial,u.visibleModel,u.condition]),[[1,'mp5',90],[2,'mp5',null],[3,'mp5',null]]);
});

test('unanalysed inscriptions are marked as uncertain even on a compact plaque',async()=>{
 const {rackPlaqueLabel}=await import('../src/rackWeaponArt.js');
 const group={id:'weapons',items:[{id:'mp5',name:'HK MP5',quantity:4,instances:[
  {serial:1,model:'mp5',condition:90},
  {serial:2,model:'mp5',condition:23,identified:false,markingVisibility:'full'},
  {serial:3,model:'mp5',condition:45,identified:false,markingVisibility:'brand'},
  {serial:4,model:'mp5',condition:70,identified:false,markingVisibility:'none'}]}]};
 assert.deepEqual(rackDisplayUnits(group).map(rackPlaqueLabel),['MP5','MP5 ?','MP5 ?','MP5 ?']);
});
test('rack cutout loading preserves fallback until a valid approved image loads',async()=>{
 const {mountRackCutout}=await import('../src/rackWeaponArt.js');
 const makeSprite=()=>{
  const listeners={};
  const image={naturalWidth:0,naturalHeight:0,addEventListener:(event,fn)=>{listeners[event]=fn;},remove(){this.removed=true;}};
  return {sprite:{dataset:{artState:'family-fallback'},ownerDocument:{createElement:()=>image},append(node){this.child=node;}},image,listeners};
 };
 const absent=makeSprite();mountRackCutout(absent.sprite,{art:null});
 assert.equal(absent.sprite.child,undefined);
 const failure=makeSprite();mountRackCutout(failure.sprite,{art:'/fixture.webp'});
 assert.equal(failure.image.hidden,true);failure.listeners.error();
 assert.equal(failure.image.removed,true);assert.equal(failure.sprite.dataset.artState,'family-fallback');
 const invalid=makeSprite();mountRackCutout(invalid.sprite,{art:'/fixture.webp'});invalid.listeners.load();
 assert.equal(invalid.image.removed,true);assert.equal(invalid.sprite.dataset.artState,'family-fallback');
 const success=makeSprite();mountRackCutout(success.sprite,{art:'/fixture.webp'});
 success.image.naturalWidth=200;success.image.naturalHeight=100;success.listeners.load();
 assert.equal(success.image.hidden,false);assert.equal(success.sprite.dataset.artState,'model');
});

test('direct rack swap preserves slot order and rejects invalid identities',async()=>{
 const {planRackSwap,splitRackInventory}=await import('../src/rackDisplayPreference.js');
 const units=Array.from({length:23},(_,i)=>({serial:i+1}));
 const preferred=[1,2,3,4,5,6,7,8,9];
 const next=planRackSwap(units,preferred,23,4);
 assert.deepEqual(next,[1,2,3,23,5,6,7,8,9]);
 const after=splitRackInventory(units,next);
 assert.ok(after.reserve.some(u=>u.serial===4));
 assert.equal(new Set([...after.main,...after.reserve]).size,23);
 assert.equal(planRackSwap(units,preferred,2,4),null);
 assert.equal(planRackSwap(units,preferred,23,22),null);
 assert.equal(planRackSwap(units,preferred,99,4),null);
 assert.equal(planRackSwap([...units,{serial:23}],preferred,23,4),null);
 assert.equal(planRackSwap([...units,{serial:null}],preferred,23,4),null);
 assert.deepEqual(preferred,[1,2,3,4,5,6,7,8,9]);
});

test('slot-first placement exchanges displayed or reserve serials, even below nine units',async()=>{
 const {planRackPlacement,writeRackPreference,splitRackInventory}=await import('../src/rackDisplayPreference.js');
 const units=Array.from({length:12},(_,i)=>({serial:i+1}));
 const initial=[1,2,3,4,5,6,7,8,9];
 assert.deepEqual(planRackPlacement(units,initial,0,12),[12,2,3,4,5,6,7,8,9]);
 assert.deepEqual(planRackPlacement(units,initial,0,3),[3,2,1,4,5,6,7,8,9]);
 assert.equal(planRackPlacement(units,initial,0,1),null);
 assert.equal(planRackPlacement(units,initial,9,12),null);
 assert.equal(planRackPlacement(units,initial,0,99),null);
 const small=units.slice(0,2),order=planRackPlacement(small,[],0,2);
 assert.deepEqual(order,[2,1]);assert.deepEqual(splitRackInventory(small,order).main.map(u=>u.serial),order);
 const map=new Map(),storage={setItem:(k,v)=>map.set(k,v)};
 assert.equal(writeRackPreference(storage,order,2),true);
 assert.equal(writeRackPreference(storage,[2,2],2),false);
 assert.equal(writeRackPreference(storage,order),false);
});

test('explicit rack layout keeps empty positions and supports withdrawal, moves, new stock and reload',async()=>{
 const {readRackLayout,writeRackLayout,rackLayout,planRackLayout,RACK_DISPLAY_KEY}=await import('../src/rackDisplayPreference.js');
 const units=Array.from({length:10},(_,i)=>({serial:i+1}));
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const removed=planRackLayout(units,[],3,null);
 assert.deepEqual(removed.slots,[1,2,3,null,5,6,7,8,9]);
 assert.ok(writeRackLayout(storage,removed));
 const reloaded=readRackLayout(storage);
 assert.deepEqual(rackLayout(units,reloaded).slots.map(u=>u?.serial??null),removed.slots);
 assert.deepEqual(rackLayout(units,reloaded).reserve.map(u=>u.serial),[4,10]);
 assert.deepEqual(planRackLayout(units,reloaded,3,2).slots,[1,null,3,2,5,6,7,8,9]);
 assert.deepEqual(planRackLayout(units,reloaded,3,10).slots,[1,2,3,10,5,6,7,8,9]);
 assert.deepEqual(rackLayout(units.filter(u=>u.serial!==1).concat({serial:11}),reloaded).slots.map(u=>u?.serial??null),[null,2,3,null,5,6,7,8,9]);
 assert.equal(planRackLayout(units,reloaded,3,null),null);
 assert.equal(planRackLayout(units,reloaded,0,99),null);
 assert.equal(writeRackLayout(storage,{version:2,slots:[1,1,null,null,null,null,null,null,null]}),false);
 assert.equal(writeRackLayout({setItem(){throw Error('quota');}},removed),false);
 const empty={version:2,slots:Array(9).fill(null)};
 assert.ok(writeRackLayout(storage,empty));
 assert.equal(rackLayout(units,readRackLayout(storage)).main.length,0);
 assert.equal(rackLayout(units,readRackLayout(storage)).reserve.length,10);
 map.set(RACK_DISPLAY_KEY,JSON.stringify([2,1]));
 assert.deepEqual(rackLayout(units,readRackLayout(storage)).main.slice(0,2).map(u=>u.serial),[2,1]);
});

test('rack inspection uses exact serial stats and recorded service without exposing unknown weapons',async()=>{
 const {rackInspectionFacts}=await import('../src/squadStockView.js');
 const serviceRecord={deployments:2,successes:1,uses:17,lastRun:3,operators:[{serviceId:'merc-marea',deployments:2,uses:17}]};
 const unit={serial:3,model:'mp5',condition:81,serviceRecord};
 const facts=rackInspectionFacts(unit,{});
 assert.equal(facts.caliber,'9 × 19 mm');
 assert.equal(rackInspectionFacts({...unit,model:'beretta-92fs-22'},{}).caliber,'.22 LR');
 assert.deepEqual(rackInspectionFacts({...unit,model:'rata-9'},{}).modes,['Individual','Automático']);
 assert.equal(facts.condition,81);assert.equal(facts.damage,45);
 assert.equal(facts.range,weaponDefinition('mp5').range);assert.equal(facts.capacity,18);
 assert.equal(facts.service.deployments,2);assert.equal(facts.service.uses,17);
 assert.equal(rackInspectionFacts({...unit,identified:false,markingVisibility:'full'},{}),null);
 assert.equal(rackInspectionFacts({...unit,serviceRecord:undefined},{}).service,null);
 assert.equal(rackInspectionFacts(undefined,{}),null);
});

test('serial dossier describes recorded configuration without claiming combat activation',async()=>{
 const {rackConfigurationLabel,rackInspectionFacts}=await import('../src/squadStockView.js');
 const unit={serial:3,model:'mp5',condition:81};
 assert.equal(rackConfigurationLabel(unit),'Configuración de serie');
 const configured={...unit,configuration:{version:1,caliber:'light',magazine:'compact'}};
 assert.match(rackConfigurationLabel(configured),/Ligero.*Compacto.*No activo en combate/);
 assert.equal(rackConfigurationLabel({...configured,identified:false}),null);
 assert.equal(rackConfigurationLabel({...configured,model:'unknown'}),null);
 assert.equal(rackConfigurationLabel({...configured,configuration:{version:99}}),'Configuración no disponible');
 assert.deepEqual(rackInspectionFacts(configured,{}),rackInspectionFacts(unit,{}));
 assert.equal(rackConfigurationLabel({...unit,configuration:{version:1,caliber:'factory',magazine:'factory'}}),'Configuración de serie');
});

import {rackCatalogueFacts} from '../src/squadStockView.js';
test('an unanalysed unit shows its catalogue values but never its damage, condition or parts',()=>{
 const unknown={serial:9,model:'mp5',condition:23,identified:false,traits:['heavy-trigger']};
 const facts=rackCatalogueFacts(unknown);
 assert.equal(facts.caliber,'9 × 19 mm');
 assert.deepEqual(rackCatalogueFacts({...unknown,model:'rata-9'}).modes,['Individual','Automático']);
 assert.ok(!('damage' in facts)&&!('condition' in facts)&&!('traits' in facts));
 assert.equal(facts.range,weaponDefinition('mp5').range);
 assert.equal(rackCatalogueFacts({serial:1,model:'mp5',condition:90}),null,'analysed units use the full facts');
 assert.equal(rackCatalogueFacts({serial:2,model:'invented',identified:false}),null);
});

test('what the crew carries hangs on the rack, whatever was chosen before',async()=>{
 const {rackLayout,planRackLayout}=await import('../src/rackDisplayPreference.js'),units=Array.from({length:12},(_,i)=>({serial:i+1})),ids=l=>l.slots.map(u=>u?.serial??null);
 assert.deepEqual(ids(rackLayout(units,[],[12,2])),[1,2,3,4,5,6,7,8,12]);
 const chosen={version:2,slots:[1,2,3,null,5,6,7,8,9]};assert.deepEqual(ids(rackLayout(units,chosen,[12,11])),[1,2,3,11,5,6,7,8,12]);
 assert.equal(rackLayout(units,chosen,[11,12]).reserve.some(u=>u.serial>10),false);
 assert.equal(planRackLayout(units,chosen,0,null,[1]),null);assert.equal(planRackLayout(units,chosen,0,10,[1]),null);assert.equal(planRackLayout(units,chosen,1,1,[1]).slots[1],1);
});

test('recovered objects remain visible including expired cards and unsold items',()=>{
 const wallet={issued:5,settled:5,mercenary:{clients:{Cipher:{completed:2,attempts:2}}},valuables:[{kind:'card',run:1},{kind:'phone',run:5},{kind:'phone',run:5}],blades:{next:2,items:[{id:1,kind:'navaja',seat:0}]}};
 const items=valuableStockItems(wallet),phone=items.find(i=>i.kind==='phone'),card=items.find(i=>i.kind==='card');
 assert.equal(phone.quantity,2);assert.ok(phone.buyers.some(b=>b.id==='grillo'&&b.refund===26));assert.equal(card.expired,true);assert.equal(card.buyers.length,0);
 assert.equal(items.find(i=>i.id==='blade-1').detail,'Asignada a Vega');
});
