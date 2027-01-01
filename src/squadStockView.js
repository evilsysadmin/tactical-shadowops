import {inventoryValuables} from './valuables.js';
import {BROKERS,brokerCities,brokerHere,bladeSaleRows} from './brokers.js';
import {normalizeBlades,bladeDefinition} from './blades.js';
import {gunOwner,ownerWords} from './framing.js';
import {WORN_AS,gunLook,wearTier} from './weaponWear.js';
import {gunRecord,gunTale} from './gunPast.js';
import {engraving} from './bossGun.js';
import {characterOf} from './pistolCharacter.js';
import {concealWords,concealmentOf} from './concealment.js';
import {caliberImage} from './caliberGuide.js';
import {normalizeMagazines,takesMagazines} from './magazines.js';
import {conditionWords,gripWords,reachWords,roundsWords,sayFact,sketchStrokes} from './weaponSketch.js';
import {pictureWithRetry} from './artRetry.js';
import {mountDepotArt} from './depotArt.js';
import {MOTELS} from './travel.js';
import {assetUrl} from './assetUrl.js';
import {visibleWeaponConfiguration,weaponConfigurationLabel} from './weaponConfiguration.js';
import {renderWeaponService,weaponServiceSummary} from './weaponServiceView.js';
import {ownedAppearanceSeed,validLootAppearanceSeed} from './lootAppearance.js';
import {weaponPatinaLabel} from './weaponPatina.js';
import {applyWeaponTraits,weaponTrait} from './weaponTraits.js';
import {weaponPartsSheet} from './weaponPartsSheet.js';
import {weaponReferenceDetails} from './weaponReferenceDetails.js';
import {weaponMarkEditor} from './weaponMarkEditor.js';
import {weaponTag} from './weaponTag.js';
import {rackVisualIdentity,rackPlaqueLabel,mountRackDisplayArt} from './rackWeaponArt.js';
import {normalizeWeaponDeployment} from './weaponInstanceAssignment.js';
import {MAIN_RACK_CAPACITY,readRackLayout,writeRackLayout,rackLayout,planRackLayout} from './rackDisplayPreference.js';
import {SPECIAL_EDITION} from './nexoSpecialEdition.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {weaponServiceActions,weaponSaleAction} from './weaponServiceActions.js';
import {weaponUnitSalePlan} from './equipmentUnitTrade.js';
import {renderDepotBench,markBenched} from './depotBench.js';
import {ammoGlance,renderAmmoGlance,linkCalibers} from './ammoGlance.js';
import {openRackMenu,closeRackMenu} from './rackUnitMenu.js';
import {unitTraits,weaponSchool} from './weaponSchool.js';
import {initializeWeaponInstances,weaponConditionLabel,isWeaponIdentified} from './weaponInstances.js';
import {createCatalogWeaponArt,createAccessoryArt} from './weaponArt.js';
import {ARMORY,STARTER_WEAPON,weaponDefinition,FIRE_MODES} from './loadout.js';
import {ACCESSORIES,accessoryDefinition,isSuppressor,ACCESSORY_NOTES,accessoryEffects} from './accessoryCatalog.js';
import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
import {damageFigure} from './weaponConditionEffects.js';
import {renderVestRail} from './vestRail.js';
import {normalizeGadgetStock} from './gadgetStock.js';
import {normalizeAmmoStock} from './ammunitionStock.js';
import {normalizeEquipmentUnits,equipmentAvailability} from './equipmentUnits.js';

// Read-only logistics projection of persistent game equipment quantities.
function assignmentNames(choices,id,keys){
 return ['Vega','Echo'].filter(name=>keys.some(key=>choices?.[name]?.[key]===id));
}
function equipmentItems(catalog,units,choices,group,keys){
 return catalog.flatMap(item=>{
  const {owned,assigned,available}=equipmentAvailability(units,choices,group,item.id);
  if(!owned)return [];
  const names=assignmentNames(choices,item.id,keys);
  const detail=names.length?'Asignado a '+names.join(' y '):item.id===STARTER_WEAPON.id?'Dotación básica de la escuadra':'Sin asignar';
  return [{id:item.id,name:item.name,detail,quantity:owned,unit:'unidades',assigned,available}];
 });
}
// Only persisted serial bindings are evidence of an individual assignment.
 // A model-level choice alone cannot identify which copy is equipped.
export function confirmedRackAssignments(wallet,choices,ledger){
 const owners=new Map();
 if(!ledger||!wallet?.weaponInstances)return owners;
 const active=wallet.issued>wallet.settled;
 const deployment=active?normalizeWeaponDeployment(wallet.weaponDeployment,wallet.issued,ledger):null;
 if(active&&!deployment)return owners;
 const bySerial=new Map(ledger.items.map(item=>[item.serial,item]));
 const duplicates=new Set();
 for(const name of ['Vega','Echo'])for(const slot of ['primary','secondary']){
  const serial=active?deployment.assignments[name][slot]:choices?.[name]?.[slot+'Serial'];
  if(!Number.isSafeInteger(serial)||!bySerial.has(serial))continue;
  if(!active&&bySerial.get(serial).model!==choices?.[name]?.[slot])continue;
  if(owners.has(serial))duplicates.add(serial);
  owners.set(serial,{name,slot,deployed:active});
 }
 for(const serial of duplicates)owners.delete(serial);
 return owners;
}
export function rackUnitLabel(unit,binding){
 const name=unit.name+(unit.nickname?' «'+unit.nickname+'»':'')+(unit.serial!==null?' #'+unit.serial:'');
 return binding?name+' · '+binding.name+(binding.deployed?' · En operación':''):name;
}
export function valuableStockItems(wallet){
 const brokers=BROKERS.filter(b=>b.known(wallet));
 const where=buyer=>({...buyer,city:brokerCities(buyer.id)[0],near:brokerHere(wallet,buyer.id)});
 const finds=inventoryValuables(wallet,brokers).map(item=>({...item,unit:'unidades',buyers:item.buyers.map(where),detail:'Operación #'+item.run+(item.expired?' · Caducada':item.buyers.length?' · '+item.buyers[0].refund+' €/unidad':' · Sin comprador conocido')}));
 const blades=normalizeBlades(wallet?.blades).items.map(item=>{
  const buyers=brokers.flatMap(b=>bladeSaleRows(wallet,b.id).filter(r=>r.id===item.id).map(r=>where({id:b.id,name:b.name,refund:r.refund})));
  return {id:'blade-'+item.id,kind:item.kind,name:bladeDefinition(item.kind).name,quantity:1,unit:'unidad',buyers,detail:item.seat!==null?'Asignada a '+['Vega','Echo'][item.seat]:buyers.length?buyers[0].refund+' € de reventa':'Sin comprador conocido'};
 });
 return [...finds,...blades];
}
export function squadStock(wallet,choices={}){
 const units=normalizeEquipmentUnits(wallet,choices);
 const ammo=normalizeAmmoStock(wallet?.ammoStock);
 const ledger=initializeWeaponInstances(units.weapons,wallet?.weaponInstances);
 return [
  {id:'weapons',name:'Armas disponibles',confirmedAssignments:confirmedRackAssignments(wallet,choices,ledger.ok?ledger.ledger:null),items:equipmentItems(ARMORY,units,choices,'weapons',['primary','secondary']).map(item=>({...item,instances:ledger.ok?ledger.ledger.items.filter(i=>i.model===item.id):null}))},
  {id:'accessories',name:'Accesorios disponibles',items:equipmentItems(ACCESSORIES,units,choices,'accessories',['primaryAccessory','secondaryAccessory'])},
  {id:'ammo',name:'Munición almacenada',items:AMMO_LOTS.filter(l=>ammo[l.id]>0).map(l=>({id:l.id,name:l.label,detail:ammoLotProfile(l.id).qualityName+' · '+ammo[l.id]+' cartuchos',quantity:ammo[l.id],unit:'cartuchos'}))},
  {id:'valuables',name:'Objetos recuperados',items:valuableStockItems(wallet)},
  ...(normalizeGadgetStock(wallet?.gadgetStock).jammers>0?[{id:'gadgets',name:'Equipo táctico consumible',items:[{id:'jammer',name:'Inhibidor electrónico',detail:'Una carga · 3 turnos',quantity:normalizeGadgetStock(wallet.gadgetStock).jammers}]}]:[])
 ];
}
// Plaque hint for an identified unit that is not all factory: any improvement
// reads as tuned, otherwise faulty. The parts sheet has the detail.
export function rackQuality(traits){const list=(traits??[]).map(weaponTrait).filter(Boolean);return !list.length?null:list.some(t=>t.good)?'tuned':'faulty';}
// Display-only projection: separate unknown units from known model groups.
export function stockDisplayItems(group){
 if(group.id!=='weapons')return group.items;
 return group.items.flatMap(item=>{
  if(!item.instances)return [item];
  const known=item.instances.filter(isWeaponIdentified),unknown=item.instances.filter(i=>!isWeaponIdentified(i));
  if(!unknown.length)return [item];
  const visible=known.length?[{...item,instances:known,quantity:known.length,assigned:undefined,detail:'Consultar asignaciones en armería'}]:[];
  return [...visible,...unknown.map(unit=>({id:'unknown-'+unit.serial,name:unanalysedWeaponLabel(unit.model,unit.markingVisibility),detail:'Unidad #'+unit.serial+' · Estado y piezas sin analizar',quantity:1,unit:'unidad',unknownSerial:unit.serial,look:WORN_AS[wearTier(unit.condition)],...(unit.tag?{unknownTag:unit.tag}:{}),artModel:visibleWeaponArtModel(unit.model,unit.markingVisibility),...(visibleWeaponArtModel(unit.model,unit.markingVisibility)&&validLootAppearanceSeed(unit.appearanceSeed)?{appearanceSeed:unit.appearanceSeed}:{})}))];
 });
}
// A physical depot: compact shelf labels, with individual service records on demand.
const DEPOT_LABELS={weapons:['01','ARMAMENTO','Bastidores de armas'],accessories:['02','ACCESORIOS','Bandejas de componentes'],ammo:['03','MUNICIÓN','Cajas de reserva'],gadgets:['04','EQUIPO TÁCTICO','Material consumible'],valuables:['05','OBJETOS RECUPERADOS','Botín y hojas']};
function stockNode(tag,className='',text=''){
 const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;
}
// Exact known serial only; an inscription is not an identification.
// Model balance values are fictional game stats, not real-world specifications.
// Read-only game configuration, separate from the currently active combat stats.
export function rackConfigurationLabel(unit){
 if(!isWeaponIdentified(unit)||!weaponDefinition(unit.model))return null;
 return weaponConfigurationLabel(visibleWeaponConfiguration(unit));
}
export function rackInspectionFacts(unit,wallet){
 if(!unit||!isWeaponIdentified(unit))return null;
 const base=weaponDefinition(unit.model);if(!base)return null;
 const traits=unitTraits(unit),model=applyWeaponTraits(base,traits),delta=k=>+(model[k]-base[k]).toFixed(2);
 return {condition:unit.condition,caliber:model.caliber,handling:model.handling,recoil:model.recoil,damage:model.damage,range:model.range,capacity:model.capacity,deltas:{damage:delta('damage'),range:delta('range'),capacity:delta('capacity'),handling:delta('handling')},traits:traits.map(weaponTrait).filter(Boolean),
  modes:model.modes.map(id=>FIRE_MODES[id]?.label??id),service:weaponServiceSummary(unit,wallet)};
}
// An unanalysed unit may show recognisable catalogue facts, but its damage,
// condition, parts and service history wait for Joaquim's analysis.
export function rackCatalogueFacts(unit){
 if(!unit||isWeaponIdentified(unit))return null;
 const model=weaponDefinition(unit.model);if(!model)return null;
 return {caliber:model.caliber,range:model.range,capacity:model.capacity,modes:model.modes.map(id=>FIRE_MODES[id]?.label??id)};
}
function renderPerformanceHeading(label,caliber,model){
 const heading=stockNode('h4','depot-facts-heading depot-performance-heading');
 heading.append(stockNode('span','',label));
 if(model){const school=weaponSchool(model),badge=stockNode('span','depot-school',school.label);badge.dataset.school=school.id;badge.title=school.note;heading.append(badge);const own=characterOf(model);if(own.id){const mark=stockNode('span','depot-school',own.label);mark.dataset.character=own.id;mark.title=own.note;heading.append(mark);}}
 if(caliber)heading.append(stockNode('span','depot-caliber','Calibre · '+caliber));
 return heading;
}
function renderFireModes(modes){
 const line=stockNode('p','depot-fire-modes');line.append(stockNode('span','fire-modes-label','Modos de disparo · '),stockNode('span','',modes.join(' · ')));return line;
}
// What one rarely needs waits behind a tag tied to the card: hover, focus or
// tap to read it. Nothing here takes room until it is asked for.
function weaponNote(id,label,...content){
 const cell=stockNode('div','weapon-note-cell'),tag=stockNode('button','weapon-note-tag',label),note=stockNode('div','weapon-note');
 cell.dataset.note=id;tag.type='button';tag.setAttribute('aria-expanded','false');note.append(...content);
 const show=open=>tag.setAttribute('aria-expanded',String(open));
 tag.onclick=()=>show(tag.getAttribute('aria-expanded')!=='true');cell.onmouseleave=tag.onblur=()=>show(false);
 cell.append(tag,note);return cell;
}
function factList(rows){
 const list=stockNode('dl','weapon-note-list');
 for(const [label,value,good] of rows){const row=stockNode('div');if(good!==undefined&&good!==null)row.dataset.good=String(good);row.append(stockNode('dt','',label),stockNode('dd','',String(value)));list.append(row);}
 return list;
}
function referenceNote(unit){
 const facts=weaponReferenceDetails(unit?.model);if(!facts)return null;
 const known=[['Calibre',facts.caliber],['Longitud',facts.length],['Peso',facts.weight],['Variante',facts.variant],['Introducida',facts.introduced]].filter(([,v])=>v&&!/^Desconocid/.test(v));
 return weaponNote('reference','Ficha técnica',factList(known));
}
function factCells(rows){
 const metrics=stockNode('dl','depot-facts-grid');
 for(const [label,value,fact] of rows){const cell=stockNode('div','depot-facts-cell'),dd=stockNode('dd','',String(value));if(fact)cell.dataset.fact=fact;cell.append(stockNode('dt','',label),dd);metrics.append(cell);}
 return metrics;
}
function renderRackFacts(unit,wallet){
 const facts=rackInspectionFacts(unit,wallet);
 const panel=stockNode('div','depot-rack-facts'),notes=stockNode('div','weapon-notes');
 if(!facts){
  const catalogue=rackCatalogueFacts(unit);
  if(!catalogue){panel.append(stockNode('small','depot-facts-note','Sin identificar · estadísticas e historial no disponibles.'));return panel;}
  const metrics=factCells([['Conservación','?','condition'],['Daño','?','damage'],['Alcance óptimo',String(catalogue.range).replace('.',',')+' cas.','range'],['Capacidad',catalogue.capacity,'capacity']]);metrics.dataset.catalogue='true';
  for(const dd of metrics.querySelectorAll?.('[data-fact=condition] dd,[data-fact=damage] dd')??[])dd.dataset.unknown='true';
  for(const cell of metrics.children){const key=cell.dataset.fact;sayFact(document,cell.children[1],{condition:'Sin analizar',damage:'de daño',range:reachWords(catalogue.range),capacity:roundsWords(catalogue.capacity)}[key]);const round=key==='capacity'?caliberImage(catalogue.caliber):null;if(round){const picture=stockNode('img','fact-round');picture.alt='';picture.src=round;picture.onerror=()=>picture.remove();cell.prepend(picture);}}
  panel.className+=' weapon-sketch';panel.dataset.unknown='true';panel.append(sketchStrokes(document));
  const reference=referenceNote(unit);if(reference)notes.append(reference);
  panel.append(renderPerformanceHeading('Rendimiento · catálogo',catalogue.caliber,unit.model),metrics,renderFireModes(catalogue.modes),stockNode('small','depot-facts-note','Sin analizar · daño, conservación, piezas e historial se conocen al analizarla en el Joaquim.'),notes);
  return panel;
 }
 const shift=(n,unit='')=>n?' ('+(n>0?'+':'−')+String(Math.abs(n)).replace('.',',')+unit+')':'';
 const metrics=factCells([['Conservación',facts.condition+'/100','condition'],['Daño',facts.damage+shift(facts.deltas.damage),'damage'],['Alcance óptimo',String(facts.range).replace('.',',')+' cas.'+shift(facts.deltas.range),'range'],['Capacidad',facts.capacity+shift(facts.deltas.capacity),'capacity'],['Manejo',facts.handling+'/100'+shift(facts.deltas.handling)+' · retroceso '+facts.recoil,'handling'],['Ocultabilidad',concealmentOf(unit.model)+'/100','conceal']]);
 for(const cell of metrics.children){
  const key=cell.dataset.fact,dd=cell.children[1];
  if(facts.deltas[key])dd.dataset.shift=facts.deltas[key]>0?'up':'down';
  if(key==='damage')dd.replaceChildren(damageFigure(facts.damage,facts.condition,document,unit.model),...(facts.deltas.damage?[stockNode('span','fact-shift',shift(facts.deltas.damage))]:[]));
  sayFact(document,dd,{condition:conditionWords(facts.condition),damage:'de daño',range:reachWords(facts.range),capacity:roundsWords(facts.capacity),handling:gripWords(facts.handling,facts.recoil),conceal:concealWords(concealmentOf(unit.model))}[key]);
  const round=key==='capacity'?caliberImage(facts.caliber):null;
  if(round){const picture=stockNode('img','fact-round');picture.alt='';picture.src=round;picture.onerror=()=>picture.remove();cell.prepend(picture);}
 }
 panel.className+=' weapon-sketch';panel.append(sketchStrokes(document));
 const sheet=weaponPartsSheet(unit),reference=referenceNote(unit);
 if(sheet){
  const parts=weaponNote('parts','Piezas',factList(sheet.rows.map(r=>[r.label,r.state+(r.effect&&r.effect!=='Estético'?' · '+r.effect:''),r.stock?null:r.good===null?'cosmetic':r.good])));
  if(!sheet.allStock)parts.children[0].append(stockNode('b','',String(sheet.rows.filter(r=>!r.stock).length)));
  parts.children[0].setAttribute('aria-label','Piezas · '+sheet.summary);notes.append(parts);
 }
 if(reference)notes.append(reference);
 const history=weaponNote('history','Historial'),told=history.children[1],served=renderWeaponService(document,unit,wallet);
 if(served)told.append(...[...served.children].slice(1));else told.append(stockNode('small','','Aún sin operaciones registradas.'));
 const configuration=rackConfigurationLabel(unit);if(configuration)told.append(stockNode('small','depot-configuration-note',configuration));
 if(facts.service)history.children[0].append(stockNode('b','',String(facts.service.deployments)));
 notes.append(history);
 const letters=engraving(unit,wallet);
 panel.append(...(letters?[stockNode('p','gun-engraving','Grabado en la corredera: '+letters)]:[]),renderPerformanceHeading('Rendimiento',facts.caliber,unit.model),metrics,renderFireModes(facts.modes),notes);
 return panel;
}
function stockAction(action){
 const button=stockNode('button','secondary depot-action',action.label+(action.cost!==null?' · '+action.cost+' €':''));
 button.type='button';button.dataset[action.key]=String(action.serial);if(action.job)button.dataset.upgradeJob=action.job;
 button.disabled=!action.enabled;button.title=action.reason??action.hint;button.onclick=()=>action.run();return button;
}
// Loose gear lies in its own box: a drawing, a tag and what it is good for.
function dressSupply(item,group,face,label){
 const lot=group.id==='ammo'?ammoLotProfile(item.id):null;
 const url=group.id==='valuables'?'/art/gear/'+item.kind+'.webp':lot?'/art/depot/'+(lot.quality==='surplus'?'ammo-box':'ammo-can')+'.webp':Object.hasOwn(SUPPLY_ART,item.id)?'/art/depot/'+SUPPLY_ART[item.id]+'.webp':null;
 if(url){const picture=stockNode('img','depot-box-picture');picture.alt='';face.append(pictureWithRetry(picture,url,()=>picture.remove()));}
 const note=lot?lot.note:ACCESSORY_NOTES[item.id];
 if(note)label.append(stockNode('span','depot-box-note',note));
 const effects=accessoryEffects(item.id);
 if(effects.length){const list=stockNode('span','depot-box-effects');for(const e of effects){const chip=stockNode('b','',e.text);chip.dataset.good=String(e.good);list.append(chip);}label.append(list);}
}
// Whatever lies open over the room: the crate of weapons or a box of supplies.
const openBox=container=>container.querySelector('.depot-reserve[open]')??container.querySelector('.depot-shelf:not([hidden]):not([data-stock-group=weapons])');
function stockTile(item,group,wallet,options){
 const row=stockNode('li','depot-slot');row.dataset.stockItem=item.id;
 const details=stockNode('details','depot-item'),summary=stockNode('summary','depot-item-face');
 const face=stockNode('div','depot-item-art');
 if(group.id==='weapons'){
  const visibleModel=item.unknownSerial===undefined?item.id:item.artModel;
  if(visibleModel)face.dataset.visibleModel=visibleModel;
 }
 const art=group.id==='weapons'?createCatalogWeaponArt(item.unknownSerial===undefined?item.id:item.artModel):group.id==='accessories'?createAccessoryArt(item.id):null;
 if(art){const caption=art.querySelector('figcaption');if(caption)caption.hidden=true;face.append(art);}
 else{const crate=stockNode('span','depot-crate');crate.setAttribute('aria-hidden','true');face.append(crate);}
 if(face.dataset.visibleModel){
  // The inventory sheet draws the same weapon that hangs on the rack.
  const identity=rackVisualIdentity(face.dataset.visibleModel),sketch=stockNode('span','depot-rack-sprite depot-sheet-sprite');
  sketch.dataset.family=identity.family;sketch.dataset.artState='family-fallback';sketch.setAttribute('aria-hidden','true');
  // Nobody needs a bench to see that a gun is a wreck: unread ones show it too.
  const seen=item.instances?.[0]??wallet?.weaponInstances?.items?.find(unit=>unit.serial===item.unknownSerial);
  mountRackDisplayArt(sketch,identity,item.instances?.[0]?ownedAppearanceSeed(seen):item.appearanceSeed,0,gunLook(seen));face.append(sketch);
 }
 if(item.quantity!==undefined){const count=stockNode('strong','depot-count','×'+item.quantity);count.setAttribute('aria-label',item.quantity+' '+(item.unit??'lotes'));face.append(count);}
 const label=stockNode('div','depot-item-label');label.append(stockNode('strong','depot-item-name',item.name));
 const line=item.assigned!==undefined?item.available+(item.available===1?' libre · ':' libres · ')+item.assigned+(item.assigned===1?' asignada':' asignadas'):item.unknownSerial!==undefined?'Sin analizar':item.instances?.length?'Ver unidades':group.id==='ammo'||group.id==='gadgets'||group.id==='valuables'?item.detail:'Ver ficha';
 label.append(stockNode('small','depot-item-sub',line));
 if(item.assigned>item.quantity)label.append(stockNode('small','depot-warning','Revisar asignación'));
 // Never expose unknown condition or collapse mixed serials into a fake average.
 if(group.id==='weapons'&&item.instances?.length){
  const conditions=item.instances.map(unit=>unit.condition);
  const min=Math.min(...conditions),max=Math.max(...conditions);
  const bar=stockNode('div','depot-condition');bar.setAttribute('aria-hidden','true');
  const fill=stockNode('span');fill.style.width=min+'%';bar.append(fill);label.append(bar);
  label.append(stockNode('small','depot-condition-label',min===max?min+'/100':min+'–'+max+'/100'));
 }
 if(group.id!=='weapons')dressSupply(item,group,face,label);
 summary.append(face,label);details.append(summary);
 const record=stockNode('div','depot-record');record.append(stockNode('small','depot-record-detail',item.detail));
 if(group.id==='valuables')for(const buyer of item.buyers??[]){
  const line=stockNode('div','depot-valuable-buyer',buyer.name+' · '+buyer.refund+' € por unidad · '+buyer.city);
  if(buyer.near&&options.openValuableBroker){const visit=stockNode('button','secondary','Ver comprador');visit.type='button';visit.onclick=()=>options.openValuableBroker(buyer.id);line.append(visit);}record.append(line);
 }
 if(item.unknownSerial!==undefined){
  details.dataset.unanalysed='true';
  face.classList.add('depot-unanalysed-preview');
  // The same card as any other gun, minus what nobody has looked at yet.
  const unknownUnit=wallet?.weaponInstances?.items?.find(unit=>unit.serial===item.unknownSerial),unknownTag=unknownUnit?.tag??'';
  const service=stockNode('div','depot-service'),identity=rackVisualIdentity(item.artModel),preview=stockNode('span','depot-rack-sprite depot-individual-preview');service.dataset.stockSerial=String(item.unknownSerial);
  preview.dataset.family=identity.family;preview.dataset.artState='family-fallback';preview.setAttribute('aria-hidden','true');mountRackDisplayArt(preview,identity,item.appearanceSeed,unknownUnit?.serviceRecord?.uses,gunLook(unknownUnit));service.append(preview);
  const facts=unknownUnit?renderRackFacts(unknownUnit,wallet):null,origin=[];if(facts)service.append(facts);
  if(Number.isSafeInteger(unknownUnit?.salvageRun)&&unknownUnit.salvageRun>0)origin.push('Recuperada · Operación #'+unknownUnit.salvageRun);
  if(unknownUnit?.salvageFinder)origin.push('Recuperada por '+unknownUnit.salvageFinder.name);
  if(origin.length){const lines=origin.map(text=>stockNode('small','depot-origin',text)),notes=facts?.querySelector?.('.weapon-notes');if(notes)notes.append(weaponNote('history','Historial',...lines));else service.append(...lines);}
  const binding=group.confirmedAssignments?.get(item.unknownSerial);
  if(binding)service.append(stockNode('small','depot-serial-assignment',(binding.deployed?'En operación · ':'Asignada a ')+binding.name+' · '+(binding.slot==='primary'?'principal':'secundaria')));
  if(options.mark)service.append(weaponMarkEditor(service.ownerDocument,{serial:item.unknownSerial,tag:unknownTag,allowName:false,disabled:wallet.issued!==wallet.settled,onSave:next=>options.mark(item.unknownSerial,next,{nickname:'',tag:unknownTag})}));
  if(unknownUnit){const analyse=stockAction(weaponServiceActions(unknownUnit,wallet,options).identify);analyse.classList?.add('depot-analyse');service.append(analyse);}
  record.append(service);
 }else if(group.id==='weapons'){
  if(!item.instances)record.append(stockNode('small','','Estado individual no disponible'));
  for(const unit of item.instances??[]){
   const service=stockNode('div','depot-service');service.dataset.stockSerial=String(unit.serial);
   service.append(stockNode('small','', '#'+unit.serial+' · '+unit.condition+'/100 · '+weaponConditionLabel(unit.condition)+(unit.edition?' · '+SPECIAL_EDITION.name:'')));
   const identity=rackVisualIdentity(item.id),preview=stockNode('span','depot-rack-sprite depot-individual-preview');
   preview.dataset.family=identity.family;preview.dataset.artState='family-fallback';preview.setAttribute('aria-hidden','true');
   // Same authored sprite as the unit on the rack; the individual SVG stays as fallback.
   mountRackDisplayArt(preview,identity,ownedAppearanceSeed(unit),unit.serviceRecord?.uses,gunLook(unit));
   const facts=renderRackFacts(unit,wallet),more=facts.querySelector('[data-note=history] .weapon-note')??service;
   service.append(preview,facts);more.append(stockNode('small','depot-patina-label',weaponPatinaLabel(ownedAppearanceSeed(unit),unit.serviceRecord?.uses)));
   if(Number.isSafeInteger(unit.salvageRun)&&unit.salvageRun>0)more.append(stockNode('small','depot-serial-assignment','Recuperada · Operación #'+unit.salvageRun));
   const past=wallet?.mercenary?.checked?.includes(unit.serial)?gunRecord(unit,wallet.mercenary.traced?.includes(unit.serial)):null;if(past!==null)more.prepend(stockNode('small','gun-past','Antecedentes '+past+'/10 · '+gunTale(unit)+(wallet.mercenary.named?.includes(unit.serial)&&gunOwner(unit)?' '+ownerWords(gunOwner(unit),wallet.mercenary.framed):'')));
   if(unit.salvageFinder)more.append(stockNode('small','depot-serial-assignment','Recuperada por '+unit.salvageFinder.name));
   const binding=group.confirmedAssignments?.get(unit.serial);
   service.append(stockNode('small','depot-serial-assignment'+(binding?'':' depot-unbound'),binding?(binding.deployed?'En operación · ':'Asignada a ')+binding.name+' · '+(binding.slot==='primary'?'principal':'secundaria'):'Asignación individual no confirmada'));
   if(unit.nickname||unit.tag){const mark=stockNode('strong','depot-serial-assignment depot-unit-mark',unit.nickname?'«'+unit.nickname+'»':'Marcada');if(unit.tag)mark.dataset.tag=unit.tag;service.append(mark);}
   if(options.mark)service.append(weaponMarkEditor(service.ownerDocument,{serial:unit.serial,nickname:unit.nickname??'',tag:unit.tag??'',disabled:wallet.issued!==wallet.settled,onSave:next=>options.mark(unit.serial,next,{nickname:unit.nickname??'',tag:unit.tag??''})}));
   const services=weaponServiceActions(unit,wallet,options);
   for(const action of [services.maintain,services.convert])if(action)service.append(stockAction(action));
   if(services.upgrades.length){
    const jobs=stockNode('div','depot-upgrades');jobs.append(stockNode('small','depot-upgrades-title','Taller de Joaquim'),...services.upgrades.map(stockAction));service.append(jobs);
   }
   record.append(service);
  }
 }
 details.append(record);row.append(details);return row;
}
const ROOM_LABELS={weapons:'Bastidor de armas',accessories:'Banco de accesorios',ammo:'Reserva de munición',gadgets:'Material táctico',valuables:'Objetos recuperados'};
// Read-only physical rack. Unknown serials use only information already visible
// in the stock projection. Missing instance data never produces invented serials.
export function rackDisplayUnits(group){
 if(!group)return [];
 return stockDisplayItems(group).flatMap(item=>{
  const artModel=item.unknownSerial!==undefined?item.artModel:item.id;
  const identity=rackVisualIdentity(artModel);
  const family=identity.family;
  if(item.instances)return item.instances.map(unit=>({itemId:item.id,serial:unit.serial,name:item.name,family,condition:unit.condition,...(unit.polish?{polish:unit.polish}:{}),visibleModel:identity.model,...(unit.nickname?{nickname:unit.nickname}:{}),...(unit.tag?{tag:unit.tag}:{}),...(isWeaponIdentified(unit)&&unit.traits?.length?{quality:rackQuality(unit.traits)}:{}),...(unit.serviceRecord?{serviceUses:unit.serviceRecord.uses}:{}),...(validLootAppearanceSeed(unit.appearanceSeed)?{appearanceSeed:unit.appearanceSeed}:{})}));
  if(item.unknownSerial!==undefined)return [{itemId:item.id,serial:item.unknownSerial,name:item.name,family,condition:null,look:item.look,visibleModel:identity.model,...(item.unknownTag?{tag:item.unknownTag}:{}),...(validLootAppearanceSeed(item.appearanceSeed)?{appearanceSeed:item.appearanceSeed}:{})}];
  return Array.from({length:item.quantity??0},()=>({itemId:item.id,serial:null,name:item.name,family,condition:null,visibleModel:identity.model}));
 });
}
const RACK_PAGE_SIZE=9;
export function rackPage(units,requested=0){
 const pages=Math.max(1,Math.ceil(units.length/RACK_PAGE_SIZE));
 const index=Math.max(0,Math.min(pages-1,Number.isFinite(Number(requested))?Math.trunc(Number(requested)):0));
 return {index,pages,total:units.length,units:units.slice(index*RACK_PAGE_SIZE,(index+1)*RACK_PAGE_SIZE)};
}
// The physical rack is the default inventory; the grouped list is an explicit fallback.
function updateWeaponInspection(container){
 const shelf=container.querySelector('#depot-shelf-weapons');
 if(!shelf)return;
 const listMode=container.dataset.rackList==='true';
 const itemId=container.dataset.rackSelectedItem;
 const serial=container.dataset.rackSelectedSerial;
 const rows=[...shelf.querySelectorAll('[data-stock-item]')];
 const selected=rows.find(row=>row.dataset.stockItem===itemId);
 const single=!listMode&&Boolean(selected);
 shelf.dataset.inspectionMode=listMode?'list':single?'single':'idle';
 // Move the existing live record (not a clone) so all service actions,
 // exact serial selection and focus restoration keep a single source of truth.
 const scene=container.querySelector('.depot-rack-scene');
 const side=single&&container.dataset.rackInspectionOrigin==='main';
 if(scene){
  scene.dataset.rackInspecting=String(side);
  // A spare weapon is inspected inside its crate.
  const crate=single&&container.dataset.rackInspectionOrigin==='reserve'?container.querySelector('.depot-reserve[open] .depot-reserve-body'):null;
  const home=side?scene:crate;
  if(home){if(shelf.parentElement!==home)home.append(shelf);}
  else if(shelf.parentElement!==container)(container.querySelector('.depot-reserve')??scene).after(shelf);
 }
 for(const row of rows){
  row.hidden=!listMode&&row!==selected;
  for(const record of row.querySelectorAll('[data-stock-serial]')){
   record.hidden=single&&Boolean(serial)&&record.dataset.stockSerial!==serial;
   record.classList.toggle('depot-service-selected',single&&record.dataset.stockSerial===serial);
  }
  const details=row.querySelector('details');
  const summary=details.querySelector('summary');
  const preview=details.dataset.unanalysed==='true'?details.querySelector('.depot-unanalysed-preview'):null;
  if(preview){
   if(single&&row===selected)details.querySelector('.depot-record').prepend(preview);
   else summary.prepend(preview);
  }
  // A single record is an inspection, not another collapsible inventory tile.
  // Keep the summary focusable for keyboard continuity after service actions.
  if(single&&row===selected){
   details.open=true;
   summary.onclick=event=>event.preventDefault();
  }else summary.onclick=null;
 }
 const list=shelf.querySelector('.depot-slots');if(list)list.hidden=!listMode&&!single;
 const prompt=shelf.querySelector('.depot-inspection-prompt');if(prompt)prompt.hidden=listMode||single;
 const toggle=shelf.querySelector('.depot-list-toggle');
 if(toggle){toggle.textContent=listMode?'Guardar la hoja':'Hoja de inventario';toggle.setAttribute('aria-pressed',String(listMode));}
 const clear=shelf.querySelector('.depot-inspection-clear');if(clear)clear.hidden=!single;
 const actions=shelf.querySelector('.depot-inspection-actions');if(actions)actions.hidden=!single||!serial;
 const serialLabel=shelf.querySelector('.depot-inspection-serial');if(serialLabel){serialLabel.hidden=!single||!serial;serialLabel.textContent=serial?'Unidad #'+serial:'';}
}
function clearCrateInspection(container){
 if(container.dataset.rackInspectionOrigin==='reserve'){clearRackSelection(container);updateWeaponInspection(container);}
}
function clearRackSelection(container){
 delete container.dataset.rackSelectedSerial;delete container.dataset.rackSelectedItem;delete container.dataset.rackInspectionOrigin;
 for(const button of container.querySelectorAll('.depot-rack-unit'))button.setAttribute('aria-pressed','false');
 for(const detail of container.querySelectorAll('#depot-shelf-weapons details[open]'))detail.open=false;
}
function inspectRackUnit(container,unit,origin='main'){
 container.dataset.rackInspectionOrigin=origin;
 selectDepotStation(container,'weapons');
 container.dataset.rackList='false';
 container.dataset.rackSelectedItem=unit.itemId;
 if(unit.serial!==null)container.dataset.rackSelectedSerial=String(unit.serial);
 else delete container.dataset.rackSelectedSerial;
 for(const button of container.querySelectorAll('.depot-rack-unit')){
  const selected=unit.serial!==null&&button.dataset.rackSerial===String(unit.serial);
  button.setAttribute('aria-pressed',String(selected));
 }
 for(const record of container.querySelectorAll('[data-stock-serial]'))record.classList.toggle('depot-service-selected',unit.serial!==null&&record.dataset.stockSerial===String(unit.serial));
 const row=[...container.querySelectorAll('[data-stock-item]')].find(node=>node.dataset.stockItem===unit.itemId);
 const details=row?.querySelector('details');
 if(!details)return;
 updateWeaponInspection(container);
 for(const other of container.querySelectorAll('#depot-shelf-weapons details[open]'))if(other!==details)other.open=false;
 details.open=true;
 const record=unit.serial==null?null:row.querySelector('[data-stock-serial="'+unit.serial+'"]');
 const heading=details.querySelector('summary');
 (origin==='main'?heading:record??details)?.scrollIntoView({block:'nearest'});
 heading?.focus({preventScroll:true});
}
// Its magazine can be pulled for a twin that is going out, and put back later.
export function magazineActions(unit,wallet,options,pending=false){
 if(!options.magazine||!takesMagazines(unit.model))return [];
 const spares=normalizeMagazines(wallet?.magazines,wallet?.equipmentUnits?.weapons)[unit.model]??0,out=unit.magazineOut===true;
 const why=pending?'No disponible con una operación en curso':null,row=(id,label,reason,run,cost='')=>({id,label,enabled:!reason,reason,price:cost,run:reason?null:run});
 return [out?row('magazine-put','Ponerle un cargador',why??(spares?null:'No queda ninguno de este modelo'),()=>options.magazine('put',unit.serial)):row('magazine-take','Sacar el cargador',why,()=>options.magazine('take',unit.serial))];
}
// Every action for one exact weapon, opened where the player points at it.
function showUnitMenu(container,unit,binding,anchor,event,origin,wallet,options){
 if(unit.serial===null)return;
 const source=wallet?.weaponInstances?.items?.find(item=>item.serial===unit.serial)??{serial:unit.serial,model:unit.itemId,condition:unit.condition};
 const known=isWeaponIdentified(source),services=weaponServiceActions(source,wallet,options);
 const sale=weaponSaleAction(source,known?weaponUnitSalePlan(wallet,unit.serial,...options.caliberChoices):null,options.sell);
 const name=rackUnitLabel({...unit,name:unit.name.replace(' · Sin analizar','')},binding),price=cost=>cost===null?'':cost+' €';
 const act=(action,done)=>()=>{
  const accepted=action();
  // A service rebuilds the rack: return to the same weapon, or its station if sold.
  const next=[...container.querySelectorAll('.depot-rack-unit')].find(button=>button.dataset.rackSerial===String(unit.serial)&&button.getClientRects().length);
  (next??container.querySelector('button[data-depot-station="weapons"]'))?.focus({preventScroll:true});
  const status=container.querySelector('.depot-rack-notice');if(accepted&&status)status.textContent=name+' '+done;
 };
 const item=(action,label)=>({id:action.id,label:label??action.label,enabled:action.enabled,hint:action.hint,reason:action.reason,price:price(action.cost),run:act(action.run,action.done)});
 const blocked=(id,label,reason)=>({id,label,enabled:false,reason});
 const care=!known?[blocked('maintain','Reparar','Analízala primero para presupuestarlo')]:
  [services.maintain?item(services.maintain,'Reparar…'):blocked('maintain','Reparar','Nadie que conozcáis la deja mejor'),...services.upgrades.map(action=>item(action)),...(services.convert?[item(services.convert)]:[])];
 const inspect=()=>inspectRackUnit(container,unit,origin);
 const hang=origin==='reserve'?container.querySelector('[data-expose-serial="'+unit.serial+'"]'):null;
 const pending=wallet?.issued!==wallet?.settled;
 const markLabel=!known?'Marcar con color':unit.nickname||unit.tag?'Cambiar alias o marca':'Bautizar o marcar';
 const box=anchor.getBoundingClientRect();
 // Keyboard-invoked menus carry no useful pointer position.
 const point=event?.type==='contextmenu'&&(event.clientX||event.clientY)&&event.button===2?{x:event.clientX+2,y:event.clientY+2}:{x:box.left,y:box.bottom};
 openRackMenu(container,anchor,point,{title:name,subtitle:(known?source.condition+'/100 · '+weaponConditionLabel(source.condition):'Sin analizar')+' · Fondos '+(wallet?.balance??0)+' €',sections:[
  {label:'Arma',items:[{id:'inspect',label:'Inspeccionar',enabled:true,run:inspect},...(hang?[{id:'hang',label:'Colgar en el bastidor',enabled:true,run:()=>hang.click()}]:[]),...(options.mark?[pending?blocked('mark',markLabel,'No disponible con una operación en curso'):{id:'mark',label:markLabel,enabled:true,run:()=>{inspect();container.querySelector('[data-rename-serial="'+unit.serial+'"]')?.click();}}]:[]),...magazineActions(source,wallet,options,pending)]},
  {label:'Mantenimiento y taller',heading:true,items:care},
  {label:'Joaquim',heading:true,items:[
   services.identify?item(services.identify,'Analizar con Joaquim'):blocked('identify','Analizar con Joaquim','Ya analizada'),
   {id:'sell',label:'Vender a Joaquim',confirm:'¿Seguro? Pulsa otra vez para vender',enabled:sale.enabled,reason:sale.reason,price:sale.refund===null?'':'+'+sale.refund+' €',run:sale.enabled?act(sale.run,'vendida · +'+sale.refund+' €'):null}
  ]}
 ]});
}
// Whose gun is whose: the exact ones handed out, and otherwise the ones the
// squad would take today.
function crewGuns(group,kit){
 const owners=new Map(group?.confirmedAssignments??[]);
 for(const [name,slots] of Object.entries(kit?.carried?.()??{}))for(const slot of ['primary','secondary']){const serial=slots?.[slot];if(serial&&!owners.has(serial))owners.set(serial,{name,slot});}
 return owners;
}
function renderLiveRack(room,container,group,options,wallet){
 const units=rackDisplayUnits(group);
 let preferred=readRackLayout(options.rackStorage);
 const owners=crewGuns(group,options.kit),carried=[...owners.keys()];
 const rack=stockNode('div','depot-live-rack');rack.setAttribute('role','group');rack.setAttribute('aria-label','Armas expuestas en el bastidor principal');
 const slots=stockNode('div','depot-rack-slots');
 const selectedIndex=units.findIndex(unit=>unit.serial!==null&&String(unit.serial)===container.dataset.rackSelectedSerial);
 if(selectedIndex>=0)container.dataset.rackSelectedItem=units[selectedIndex].itemId;
 else if(container.dataset.rackSelectedSerial){delete container.dataset.rackSelectedSerial;delete container.dataset.rackSelectedItem;}
 else if(!units.some(unit=>unit.itemId===container.dataset.rackSelectedItem))delete container.dataset.rackSelectedItem;
 const hasReserve=rackLayout(units,preferred,carried).reserve.length>0;
 const canEdit=units.length>0&&units.every(u=>Number.isSafeInteger(u.serial)&&u.serial>0)&&new Set(units.map(u=>u.serial)).size===units.length;
 const station=room.querySelector('button[data-depot-station="weapons"]');
 const counter=stockNode(hasReserve&&!canEdit?'button':'span','depot-rack-count');
 if(canEdit&&station){
  station.dataset.rackEditorEntry='true';
  station.title='Editar la exposición del bastidor principal';
  station.setAttribute('aria-controls','depot-shelf-weapons depot-inline-editor');
  station.setAttribute('aria-expanded','false');
  station.onclick=()=>{selectDepotStation(container,'weapons');if(editing)finishEdit();else startEdit();};
 }
 if(hasReserve&&!canEdit){
  counter.type='button';counter.classList.add('depot-rack-reserve-link');
  counter.onclick=()=>{
   selectDepotStation(container,'weapons');
   reserve.open=true;reserveHeading.scrollIntoView({block:'nearest'});reserveHeading.focus({preventScroll:true});
  };
 }else counter.setAttribute('aria-live','polite');
 const picker=stockNode('select','depot-rack-picker');picker.setAttribute('aria-label','Inspeccionar arma del bastidor');
 const reserve=stockNode('details','depot-reserve');reserve.dataset.depotReserve='true';
 reserve.open=container.dataset.rackReserveOpen==='true';
 reserve.ontoggle=()=>{container.dataset.rackReserveOpen=String(reserve.open);if(!reserve.open&&pending!==null)closeSwap(false);};
 const reserveHeading=stockNode('summary','depot-reserve-heading');
 const reserveBody=stockNode('div','depot-reserve-body');reserveBody.tabIndex=-1;
 const shutCrate=()=>{clearCrateInspection(container);reserve.open=false;reserveHeading.focus({preventScroll:true});};
 const crateClose=stockNode('button','depot-crate-close','Cerrar');crateClose.type='button';crateClose.onclick=shutCrate;
 reserve.onkeydown=event=>{if(event.key==='Escape'&&reserve.open){event.preventDefault();event.stopPropagation();shutCrate();}};
 // Over the room, a click anywhere outside the crate puts it back.
 // Escape goes back one step: out of the inspection first, then the crate, then the room.
 if(!container.escapeGuard&&container.ownerDocument?.addEventListener){container.escapeGuard=true;container.ownerDocument.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.defaultPrevented||event.isComposing)return;
  const doc=container.ownerDocument,clear=container.querySelector('.depot-inspection-clear');
  if(!clear||clear.hidden||!clear.getClientRects().length||doc.querySelector('.rack-menu,dialog[open]:not(#squad-stock),[popover]:popover-open'))return;
  event.preventDefault();event.stopPropagation();clear.click();
 },true);}
 if(!container.crateGuard){container.crateGuard=true;(container.closest?.('dialog')??container).addEventListener('click',event=>{
  const open=openBox(container);
  if(!open||open.contains(event.target)||event.target.closest('[role=menu],dialog:not(#squad-stock)')||getComputedStyle(open.querySelector('.depot-reserve-body')??open).position!=='fixed')return;
  // The way out of the room still works; the crate is simply put away first.
  if(container.contains(event.target)||!event.target.closest('button')){event.preventDefault();event.stopPropagation();}
  open.querySelector('.depot-crate-close').click();
 },true);}
 const reserveSlots=stockNode('div','depot-reserve-slots');reserveSlots.setAttribute('role','group');reserveSlots.setAttribute('aria-label','Armas de reserva');
 const pager=stockNode('div','depot-reserve-pager');
 const previous=stockNode('button','depot-rack-page','Anterior'),next=stockNode('button','depot-rack-page','Siguiente');
 previous.type=next.type='button';previous.setAttribute('aria-label','Bastidor secundario anterior');next.setAttribute('aria-label','Bastidor secundario siguiente');
 const position=stockNode('span','depot-reserve-position');position.setAttribute('aria-live','polite');
 pager.append(previous,position,next);
 const swapPanel=stockNode('div','depot-swap-panel');swapPanel.hidden=true;
 const swapStatus=stockNode('p','depot-swap-status');swapStatus.setAttribute('role','status');
 reserveBody.append(crateClose,swapPanel,swapStatus,reserveSlots,pager);reserve.append(reserveHeading,reserveBody);
 const editor=stockNode('section','depot-inline-editor');editor.hidden=true;editor.id='depot-inline-editor';editor.setAttribute('aria-label','Editar bastidor principal');
 const editHead=stockNode('div','depot-edit-head'),editTitle=stockNode('h3','','Editar bastidor principal');
 const done=stockNode('button','depot-edit-done','Terminar edición');done.type='button';editHead.append(editTitle,done);
 const editSlots=stockNode('div','depot-edit-slots');editSlots.setAttribute('role','group');editSlots.setAttribute('aria-label','Posiciones del bastidor');
 const editPrompt=stockNode('p','depot-edit-prompt','Elige un arma o una posición.');
 const editActions=stockNode('div','depot-edit-actions');
 const editFacts=stockNode('div','depot-edit-facts');editFacts.hidden=true;
 const sourceBySerial=new Map((group?.items??[]).flatMap(item=>(item.instances??[]).map(unit=>[unit.serial,unit])));
 const remove=stockNode('button','depot-edit-done depot-edit-remove','Retirar a reserva');remove.type='button';remove.hidden=true;
 editActions.append(editPrompt,remove,editFacts);
 const editStatus=stockNode('p','depot-edit-status');editStatus.setAttribute('role','status');
 const editChoices=stockNode('div','depot-edit-choices');
 const search=stockNode('input','depot-edit-search');search.type='search';search.placeholder='Buscar arma o número de serie…';search.setAttribute('aria-label','Buscar arma para exponer');
 const matches=stockNode('div','depot-edit-matches');matches.setAttribute('role','group');matches.setAttribute('aria-label','Armas disponibles para la posición');
 editChoices.append(search,matches);editor.append(editHead,editActions,editSlots,editChoices,editStatus);
 let editing=false,editSlot=null,selectedSerial=null,pending=null,dragged=null;
 const canSwap=canEdit;
 let reservePage=0;
 let current=rackLayout(units,preferred,carried);
 reservePage=rackPage(current.reserve,container.dataset.rackReservePage).index;
 const labelFor=unit=>rackUnitLabel(unit,owners.get(unit.serial));
 const weaponButton=(unit,isReserve=false)=>{
  const button=stockNode('button','depot-rack-unit'+(isReserve?' depot-reserve-unit':''));button.type='button';button.dataset.rackItem=unit.itemId;
  if(unit.serial!==null)button.dataset.rackSerial=String(unit.serial);
  const caliber=weaponDefinition(unit.visibleModel)?.caliber;if(caliber)button.dataset.caliber=caliber;
  const name=labelFor(unit);
  button.setAttribute('aria-label','Inspeccionar '+name);button.title=name+' · clic derecho: acciones';
  button.setAttribute('aria-pressed',String(unit.serial!==null&&String(unit.serial)===container.dataset.rackSelectedSerial));
  const identity=rackVisualIdentity(unit.visibleModel);
  const sprite=stockNode('span','depot-rack-sprite');sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';sprite.setAttribute('aria-hidden','true');
  if(identity.model)sprite.dataset.visibleModel=identity.model;
  mountRackDisplayArt(sprite,identity,ownedAppearanceSeed(unit),unit.serviceUses,gunLook(unit),undefined,unit.serial===null?null:options.kit?.holder(unit.serial)?.accessory??null);
  const label=stockNode('span','depot-rack-tag',unit.serial!==null?'#'+unit.serial:'—');
  const binding=owners.get(unit.serial);
  if(binding){const mark=stockNode('span','depot-rack-owner',binding.name==='Vega'?'V':'E');mark.setAttribute('aria-hidden','true');label.append(mark);}
  const mount=stockNode('span','depot-rack-mount');mount.setAttribute('aria-hidden','true');mount.dataset.family=unit.family;
  button.append(mount,sprite,label);
  if(unit.itemId.startsWith('unknown-')){
   const mark=stockNode('span','depot-rack-unknown','?');mark.title='Sin analizar';mark.setAttribute('aria-hidden','true');button.append(mark);
  }
  if(isReserve)button.append(stockNode('span','depot-reserve-unit-name',unit.name.replace(/ · Sin analizar$/,'')));
  else label.prepend(stockNode('span','depot-rack-model-name',unit.nickname?'«'+unit.nickname+'»':rackPlaqueLabel(unit)));
  if(unit.quality){const q=stockNode('span','depot-rack-quality',unit.quality==='tuned'?'▲':'▼');q.dataset.quality=unit.quality;q.title=unit.quality==='tuned'?'Piezas mejoradas':'Piezas con defectos';label.append(q);}
  if(unit.tag){button.dataset.tag=unit.tag;const chip=weaponTag(unit.tag);if(chip)button.style.setProperty('--tag',chip.color);}
  button.onclick=event=>{
   if(editing&&!isReserve){chooseSlot(current.slots.indexOf(unit));return;}
   // First onto the bench; inspecting, repairs and sale start from there.
   if(!isReserve&&container.layOnBench?.(unit)){
    if(container.dataset.rackSelectedSerial){clearRackSelection(container);updateWeaponInspection(container);}
    if(event.detail===0)container.querySelector('.depot-bench-actions button')?.focus({preventScroll:true});
    return;
   }
   inspectRackUnit(container,unit,isReserve?'reserve':'main');
  };
  button.oncontextmenu=event=>{
   event.preventDefault();if(editing)return;
   showUnitMenu(container,unit,binding,button,event,isReserve?'reserve':'main',wallet,options);
  };
  if(editing&&!isReserve){
   button.setAttribute('aria-label','Editar posición '+(current.slots.indexOf(unit)+1)+': '+name);
   button.setAttribute('aria-pressed',String(editSlot===current.slots.indexOf(unit)));
  }
  if(canSwap&&isReserve){
   button.draggable=true;
   button.ondragstart=event=>{dragged=unit.serial;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',String(unit.serial));rack.dataset.dragActive='true';};
   button.ondragend=()=>{dragged=null;delete rack.dataset.dragActive;};
  }else if(canSwap){
   button.ondragover=event=>{if(dragged!==null){event.preventDefault();event.dataTransfer.dropEffect='move';}};
   button.ondrop=event=>{if(dragged===null)return;event.preventDefault();const incoming=dragged;dragged=null;delete rack.dataset.dragActive;commitSwap(incoming,unit.serial);};
  }
  return button;
 };
 const drawReserve=()=>{
  const page=rackPage(current.reserve,reservePage);reservePage=page.index;container.dataset.rackReservePage=String(page.index);
  reserveSlots.replaceChildren(...page.units.map(unit=>{
   const cell=stockNode('div','depot-reserve-cell');
   cell.append(weaponButton(unit,true));
   if(canSwap){
    const expose=stockNode('button','depot-expose','Colgar en el bastidor');expose.type='button';
    expose.dataset.exposeSerial=String(unit.serial);
    expose.setAttribute('aria-label','Exponer en bastidor principal: '+labelFor(unit));
    expose.setAttribute('aria-expanded',String(pending===unit.serial));
    expose.onclick=()=>openSwap(unit.serial);cell.append(expose);
   }
   return cell;
  }));
  // Two rows at most: the guns shrink to the crate, never the other way round.
  const shown=page.units.length;reserveSlots.style.setProperty('--across',shown>8?5:shown>4?Math.ceil(shown/2):Math.max(3,shown));reserveSlots.style.setProperty('--rows',shown>4?2:1);
  position.textContent='Bastidor secundario '+(page.index+1)+' de '+page.pages;
  previous.disabled=page.index===0;next.disabled=page.index===page.pages-1;pager.hidden=page.pages===1;
 };
 previous.onclick=()=>{closeSwap(false);reservePage--;drawReserve();};next.onclick=()=>{closeSwap(false);reservePage++;drawReserve();};
 const closeSwap=(restoreFocus=true)=>{
  const prior=pending;pending=null;swapPanel.hidden=true;swapPanel.replaceChildren();
  for(const button of reserveSlots.querySelectorAll('.depot-expose'))button.setAttribute('aria-expanded','false');
  if(restoreFocus)(reserveSlots.querySelector('[data-expose-serial="'+prior+'"]')??reserveHeading).focus();
 };
 const commitSwap=(incoming,outgoing)=>{
  const slot=outgoing===null?current.slots.indexOf(null):current.slots.findIndex(u=>u?.serial===outgoing);
  if(!current.reserve.some(u=>u.serial===incoming))return;
  const serials=planRackLayout(units,preferred,slot,incoming,carried);
  if(!serials)return;
  if(!writeRackLayout(options.rackStorage,serials)){
   swapStatus.textContent='No se pudo guardar el cambio. El bastidor sigue intacto.';return;
  }
  preferred=serials;current=rackLayout(units,preferred,carried);
  if(container.dataset.rackSelectedSerial===String(incoming))container.dataset.rackInspectionOrigin='main';
  if(container.dataset.rackSelectedSerial===String(outgoing))container.dataset.rackInspectionOrigin='reserve';
  closeSwap(false);draw();
  swapStatus.textContent=labelFor(units.find(u=>u.serial===incoming))+' expuesta en el bastidor principal.';
  reserveHeading.focus({preventScroll:true});
 };
 const openSwap=incoming=>{
  if(pending===incoming){closeSwap();return;}
  const unit=current.reserve.find(u=>u.serial===incoming);if(!unit)return;
  // A free pair of hooks needs no question.
  if(current.slots.includes(null)){commitSwap(incoming,null);return;}
  pending=incoming;swapStatus.textContent='';swapPanel.replaceChildren();swapPanel.hidden=false;
  for(const button of reserveSlots.querySelectorAll('.depot-expose'))button.setAttribute('aria-expanded',String(button.dataset.exposeSerial===String(incoming)));
  const title=stockNode('p','depot-swap-title',labelFor(unit)+' sube. ¿Cuál baja al cajón?');
  const choices=stockNode('div','depot-swap-choices');
  for(const displayed of current.main.filter(u=>!carried.includes(u.serial))){
   const replace=stockNode('button','depot-swap-choice');replace.type='button';
   const sprite=stockNode('span','depot-rack-sprite'),identity=rackVisualIdentity(displayed.visibleModel);
   sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';sprite.setAttribute('aria-hidden','true');
   if(identity.model)sprite.dataset.visibleModel=identity.model;
   mountRackDisplayArt(sprite,identity,ownedAppearanceSeed(displayed),displayed.serviceUses,gunLook(displayed));
   replace.append(sprite,stockNode('span','depot-swap-name',labelFor(displayed)));
   replace.dataset.replaceSerial=String(displayed.serial);
   replace.setAttribute('aria-label','Sustituir '+labelFor(displayed));
   replace.onclick=()=>commitSwap(incoming,displayed.serial);choices.append(replace);
  }
  const cancel=stockNode('button','depot-swap-cancel','Cancelar');cancel.type='button';cancel.onclick=()=>closeSwap();
  swapPanel.append(title,choices,cancel);
  swapPanel.onkeydown=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeSwap();}};
  swapPanel.scrollIntoView({block:'nearest'});choices.firstElementChild?.focus({preventScroll:true});
 };
 const drawCandidates=()=>{
  const query=search.value.trim().toLocaleLowerCase('es');
  const displayed=editSlot===null?null:current.slots[editSlot];
  const candidates=[...current.reserve,...current.main.filter(u=>u!==displayed)];
  const filtered=candidates.filter(u=>labelFor(u).toLocaleLowerCase('es').includes(query));
  matches.replaceChildren(...filtered.map(unit=>{
   const other=current.slots.indexOf(unit);
   const button=stockNode('button','depot-edit-candidate');button.type='button';button.dataset.editCandidate=String(unit.serial);
   button.setAttribute('aria-pressed',String(selectedSerial===unit.serial));
   const sprite=stockNode('span','depot-rack-sprite');const identity=rackVisualIdentity(unit.visibleModel);
   sprite.dataset.family=identity.family;sprite.dataset.artState='family-fallback';sprite.setAttribute('aria-hidden','true');
   if(identity.model)sprite.dataset.visibleModel=identity.model;
   mountRackDisplayArt(sprite,identity,ownedAppearanceSeed(unit),unit.serviceUses,gunLook(unit));
   const description=stockNode('span','depot-edit-candidate-copy');
   const name=stockNode('span','',labelFor(unit));
   if(unit.itemId.startsWith('unknown-')){
    const mark=stockNode('span','depot-edit-unknown',' ?');mark.title='Sin analizar';name.append(mark);
   }
   description.append(name,stockNode('small','',other>=0?'Expuesta · posición '+(other+1):'En reserva'));
   button.append(sprite,description);
   button.onclick=()=>{
    if(editSlot!==null){placeUnit(unit.serial);return;}
    selectedSerial=selectedSerial===unit.serial?null:unit.serial;drawEditor();
    matches.querySelector('[data-edit-candidate="'+unit.serial+'"]')?.focus({preventScroll:true});
   };return button;
  }));
  if(!filtered.length)matches.append(stockNode('p','','No hay armas que coincidan.'));
 };
 const drawEditor=()=>{
  if(!editing)return;
  editSlots.replaceChildren(...current.slots.map((unit,index)=>{
   const button=stockNode('button','depot-edit-slot');button.type='button';button.dataset.editSlot=String(index);
   button.setAttribute('aria-pressed',String(index===editSlot));
   button.append(stockNode('small','','Posición '+(index+1)),stockNode('span','',unit?labelFor(unit):'Hueco libre'));
   button.onclick=()=>chooseSlot(index);return button;
  }));
  const selected=editSlot===null?null:current.slots[editSlot];
  const incoming=units.find(u=>u.serial===selectedSerial);
  remove.hidden=!selected||carried.includes(selected.serial);
  const inspected=selected??incoming;
  editFacts.hidden=!inspected;
  editFacts.replaceChildren();
  if(inspected)editFacts.append(renderRackFacts(sourceBySerial.get(inspected.serial),wallet));
  editPrompt.textContent=editSlot!==null?'Posición '+(editSlot+1)+' · '+(selected?labelFor(selected)+' · elige otra arma o retírala':'Hueco libre · elige un arma'):incoming?'Seleccionada: '+labelFor(incoming)+' · pulsa un hueco o arma del bastidor.':'Elige un arma de la lista o pulsa una posición del bastidor.';
  drawCandidates();
 };
 const chooseSlot=index=>{
  if(!editing||!Number.isInteger(index)||index<0||index>=MAIN_RACK_CAPACITY)return;
  if(selectedSerial!==null){editSlot=index;if(current.slots[index]?.serial===selectedSerial){selectedSerial=null;drawEditor();for(const [i,button] of [...slots.children].entries())button.setAttribute('aria-pressed',String(i===index));return;}placeUnit(selectedSerial);return;}
  editSlot=index;search.value='';editStatus.textContent='';drawEditor();
  for(const [i,button] of [...slots.children].entries())button.setAttribute('aria-pressed',String(i===index));
  if(!editSlots.getClientRects().length)search.focus({preventScroll:true});
  else{editChoices.scrollIntoView({block:'nearest'});matches.querySelector('button:not(:disabled)')?.focus({preventScroll:true});}
 };
 const placeUnit=incoming=>{
  if(!editing||editSlot===null)return;
  const serials=planRackLayout(units,preferred,editSlot,incoming,carried);
  if(!serials){if(carried.includes(current.slots[editSlot]?.serial))editStatus.textContent='Esa la llevan encima: se queda en el bastidor.';return;}
  if(!writeRackLayout(options.rackStorage,serials)){
   editStatus.textContent='No se pudo guardar. El bastidor sigue intacto.';return;
  }
  const position=editSlot;
  preferred=serials;current=rackLayout(units,preferred,carried);
  clearRackSelection(container);updateWeaponInspection(container);
  editSlot=null;selectedSerial=null;search.value='';draw();
  editStatus.textContent='Posición '+(position+1)+(incoming===null?' · arma retirada a reserva.':' actualizada.')+' Cambio guardado.';
  const target=editSlots.getClientRects().length?editSlots.querySelector('[data-edit-slot="'+position+'"]'):slots.children[position];
  target?.focus({preventScroll:true});
 };
 const startEdit=()=>{
  if(!canEdit)return;
  closeSwap(false);clearRackSelection(container);updateWeaponInspection(container);
  editing=true;editSlot=null;selectedSerial=null;search.value='';editStatus.textContent='';editor.hidden=false;container.dataset.rackEditing='true';
  draw();
  const target=editSlots.getClientRects().length?editSlots.firstElementChild:slots.firstElementChild;
  target?.focus({preventScroll:true});
  if(editSlots.getClientRects().length)editor.scrollIntoView({block:'nearest'});
  else room.scrollIntoView({block:'nearest'});
 };
 const finishEdit=(restoreFocus=true)=>{
  if(!editing)return;
  editing=false;editSlot=null;selectedSerial=null;editor.hidden=true;delete container.dataset.rackEditing;draw();
  if(restoreFocus)(station??counter).focus({preventScroll:true});
 };
 done.onclick=()=>finishEdit();remove.onclick=()=>placeUnit(null);
 search.oninput=drawCandidates;
 const escapeEdit=event=>{if(editing&&event.key==='Escape'){event.preventDefault();event.stopPropagation();finishEdit();}};
 editor.onkeydown=escapeEdit;rack.onkeydown=escapeEdit;counter.onkeydown=escapeEdit;picker.onkeydown=escapeEdit;
 if(canEdit&&station)station.onkeydown=escapeEdit;
 editor.addEventListener('depot-close-editor',()=>finishEdit(false));
 const draw=()=>{
  slots.replaceChildren(...current.slots.map((unit,index)=>{
   if(unit){const button=weaponButton(unit);button.dataset.rackSlot=String(index);return button;}
   const empty=stockNode(editing?'button':'span','depot-rack-unit depot-rack-empty');empty.dataset.rackSlot=String(index);
   if(editing){
    empty.type='button';empty.textContent='+';empty.setAttribute('aria-label','Editar posición '+(index+1)+': hueco libre');empty.setAttribute('aria-pressed',String(index===editSlot));empty.onclick=()=>chooseSlot(index);
   }else{empty.setAttribute('aria-hidden','true');}
   return empty;
  }));
  picker.replaceChildren();
  const placeholder=stockNode('option','','Inspeccionar arma…');placeholder.value='';picker.append(placeholder);
  current.slots.forEach((unit,index)=>{if(!unit&&!editing)return;const option=stockNode('option','',unit?labelFor(unit):'Posición '+(index+1)+' · Hueco libre');option.value=String(index);picker.append(option);});
  picker.disabled=!editing&&!current.main.length;picker.value='';
  picker.setAttribute('aria-label',editing?'Elegir posición del bastidor':'Inspeccionar arma del bastidor');
  picker.onchange=()=>{if(picker.value!==''){const index=Number(picker.value);if(editing)chooseSlot(index);else if(current.slots[index])inspectRackUnit(container,current.slots[index]);}picker.value='';};
  counter.textContent=current.reserve.length?current.main.length+' expuestas · '+current.reserve.length+' en reserva'+(canEdit?'':' ↘'):units.length+' armas';
  if(canEdit&&station)station.setAttribute('aria-expanded',String(editing));
  else if(hasReserve)counter.setAttribute('aria-label','Abrir el resto de armas: '+current.reserve.length+' armas en reserva, '+current.main.length+' expuestas');
  reserve.hidden=!current.reserve.length;const label=stockNode('span','depot-reserve-label','Resto de armas');label.append(stockNode('i','',' · '),stockNode('small','',current.reserve.length+' en reserva'));reserveHeading.replaceChildren(label);
  drawReserve();drawEditor();
 };
 rack.append(slots);room.append(rack);
 const controls=stockNode('div','depot-rack-controls');if(canEdit&&station)controls.dataset.stationEditor='true';controls.append(counter,picker);draw();
 return {reserve,editor,controls};
}
// The painted containers are scenery. These inventory tags reflect only
// owned lots and accessories; one tag per type, with the actual quantity.
const SUPPLY_ART=Object.freeze({suppressor:'suppressor',optic:'optic','extended-mag':'magazine'});
const SUPPLY_TAG_LABELS={optic:'Óptica','extended-mag':'Cargador'};
function openSupplyItem(container,groupId,itemId){
 selectDepotStation(container,groupId);
 const shelf=[...container.querySelectorAll('.depot-shelf')].find(node=>node.dataset.stockGroup===groupId);
 const row=[...(shelf?.querySelectorAll('[data-stock-item]')??[])].find(node=>node.dataset.stockItem===itemId);
 const details=row?.querySelector('details');
 if(!details){shelf?.scrollIntoView({block:'nearest'});return;}
 for(const other of shelf.querySelectorAll('details[open]'))if(other!==details)other.open=false;
 details.open=true;details.scrollIntoView({block:'nearest'});
 details.querySelector('summary')?.focus({preventScroll:true});
}
// Which part can go on the weapon lying on the bench, said on the part itself.
function refreshMounts(container,unit,options){
 const kit=options.kit;if(!kit)return;
 for(const button of container.querySelectorAll('[data-supply-group=accessories] .depot-supply-tag')){
  const id=button.dataset.supplyItem,plan=unit?kit.plan(unit.serial,id):{ok:false,reason:'none'},name=ACCESSORIES.find(a=>a.id===id)?.name??id;
  button.dataset.mount=plan.ok?'ready':plan.reason;
  button.title=name+': '+accessoryEffects(id).map(e=>e.text).join(' · ')+(MOUNT_REASONS[plan.reason]?' — '+MOUNT_REASONS[plan.reason]:'');
  button.setAttribute('aria-label',(plan.ok?'Montar ':'')+name+' · '+button.querySelector('strong').textContent+(MOUNT_REASONS[plan.reason]?' · '+MOUNT_REASONS[plan.reason]:''));
 }
}
const GIVE_REASONS={'last-weapon':'Su compañero se quedaría sin arma',slot:'No le cabe otra arma así',sealed:'Operación en curso'};
const MOUNT_REASONS={unassigned:'Dale antes el arma a alguien',stock:'Está montado en otra arma',unfit:'No encaja en esta arma',unchanged:'Ya está montado',sealed:'Operación en curso'};
function renderSupplyTags(room,container,group,mount=null){
 if(!group)return;
 const tags=stockNode('div','depot-supply-tags');tags.dataset.supplyGroup=group.id;
 tags.setAttribute('role','group');tags.setAttribute('aria-label',ROOM_LABELS[group.id]+' · existencias');
 if(!group.items.length){
  tags.append(stockNode('span','depot-supply-empty','Sin existencias'));
 }
 for(const item of group.items){
  const button=stockNode('button','depot-supply-tag');button.type='button';
  button.dataset.supplyItem=item.id;
  const quantity=item.quantity+' '+(item.unit??'lotes');
  button.setAttribute('aria-label','Inspeccionar '+item.name+' · '+quantity);
  button.title=item.name+' · '+quantity;
  // A drawing that fails to load leaves the name in its place, never a bare number.
  const picture=stockNode('img','depot-supply-picture');picture.alt='';picture.decoding='async';
  const drawing=isSuppressor(item.id)?item.id:SUPPLY_ART[item.id];if(drawing)pictureWithRetry(picture,'/art/depot/'+drawing+'.webp',()=>{button.dataset.artMissing='true';});else button.dataset.artMissing='true';
  button.append(picture,stockNode('span','',SUPPLY_TAG_LABELS[item.id]??accessoryDefinition(item.id)?.short??item.name),stockNode('strong','','×'+item.quantity));
  button.onclick=()=>{if(!mount?.(item.id))openSupplyItem(container,group.id,item.id);};
  tags.append(button);
 }
 room.append(tags);
}
function renderDepotRoom(container,groups,options,wallet){
 const room=stockNode('nav','depot-room');
 room.setAttribute('aria-label','Estaciones del almacén');
 const motel=wallet?.away?.city&&MOTELS[wallet.away.city];
 if(motel){room.dataset.depotArt='motel';room.style.setProperty('--motel-room','url("'+assetUrl('/art/motel/'+motel+'-v1.webp')+'")');room.setAttribute('aria-label','Equipo en el motel de '+wallet.away.city);}else mountDepotArt(room);
 const stations=stockNode('div','depot-stations');
 for(const group of groups){
  const button=stockNode('button','depot-station');button.type='button';
  button.append(stockNode('span','depot-station-label',motel?({weapons:'Armas del equipaje',accessories:'Accesorios del equipaje',ammo:'Munición del equipaje'}[group.id]??ROOM_LABELS[group.id]):ROOM_LABELS[group.id]));
  button.dataset.depotStation=group.id;
  button.setAttribute('aria-controls','depot-shelf-'+group.id);
  button.onclick=()=>{selectDepotStation(container,group.id);const shelf=openBox(container);if(shelf&&group.id!=='weapons'&&getComputedStyle(shelf).position==='fixed')shelf.focus({preventScroll:true});};
  stations.append(button);
 }
 room.append(stations);
 const {reserve,editor,controls}=renderLiveRack(room,container,groups.find(group=>group.id==='weapons'),options,wallet);
 // Ammunition stands on its shelf as crates; accessories hang from the pegboard.
 const kit=options.kit,onBench=()=>rackDisplayUnits(groups.find(group=>group.id==='weapons')).find(unit=>String(unit.serial)===container.dataset.benchSerial);
 const tell=(text)=>{const status=container.querySelector('.depot-rack-notice');if(status)status.textContent=text;};
 // Laid out narrow there is no bench, and a part only opens its own sheet.
 const canMount=()=>kit&&container.querySelector('.depot-bench')?.getClientRects().length>0;
 const mount=(unit,id,off=false)=>{const done=options.kit.mount(unit.serial,id,off);if(done.ok)tell(off?'Desmontado':'Montado');return done;};
 renderSupplyTags(room,container,groups.find(group=>group.id==='accessories'),id=>{
  const unit=onBench();if(!unit||!canMount())return false;
  const plan=mount(unit,id);if(!plan.ok&&MOUNT_REASONS[plan.reason])tell(MOUNT_REASONS[plan.reason]);
  return plan.ok||!!MOUNT_REASONS[plan.reason];
 });
 const notice=stockNode('p','depot-rack-notice');notice.setAttribute('role','status');
 const scene=stockNode('div','depot-rack-scene');
 const glance=renderAmmoGlance(ammoGlance(wallet?.ammoStock,rackDisplayUnits(groups.find(group=>group.id==='weapons'))),id=>openSupplyItem(container,'ammo',id));
 const armory=groups.find(group=>group.id==='weapons'),crew=crewGuns(armory,kit),binding=unit=>crew.get(unit.serial);
 const {bench,lay}=renderDepotBench(container,rackDisplayUnits(armory),{wallet,label:unit=>rackUnitLabel(unit,binding(unit)),
  inspect:unit=>inspectRackUnit(container,unit),actions:(unit,anchor,event)=>showUnitMenu(container,unit,binding(unit),anchor,event,'main',wallet,options),
  onLay:unit=>refreshMounts(room,unit,options),
  kit:kit&&{...kit,mount,
   give:(unit,index)=>{const done=kit.give(unit.serial,index);tell(done.ok?kit.names[index]+' la lleva':GIVE_REASONS[done.reason]??'No se puede cambiar ahora');}}});
 container.layOnBench=lay;
 const vests=kit?.armor?renderVestRail(wallet,{...kit,change:kit.armor},text=>tell(text)):null;
 scene.append(room,notice,bench,glance,...(vests?[vests]:[]),controls,editor);linkCalibers(scene);
 container.append(scene,reserve);markBenched(container);
}
function selectDepotStation(container,id){
 if(id!=='weapons'&&container.dataset.rackEditing==='true')container.querySelector('.depot-inline-editor')?.dispatchEvent(new Event('depot-close-editor'));
 container.dataset.depotStation=id;
 for(const button of container.querySelectorAll('button[data-depot-station]'))button.setAttribute('aria-pressed',String(button.dataset.depotStation===id));
 for(const section of container.querySelectorAll('.depot-shelf'))section.hidden=section.dataset.stockGroup!==id;
 const reserve=container.querySelector('[data-depot-reserve]');if(reserve)reserve.dataset.stationActive=String(id==='weapons');
}
export function renderSquadStock(container,wallet,choices={},options={}){
 options={...options,caliberChoices:[choices,options.savedChoices??{}]};
 const focused=container.ownerDocument.activeElement;
 const serviceFocus=container.contains(focused)?focused.closest('[data-identify-serial],[data-maintain-serial]'):null;
 const serial=serviceFocus?.dataset.identifySerial??serviceFocus?.dataset.maintainSerial;
 const inside=container.contains(focused);
 const inspected=inside?focused.closest('[data-stock-item]')?.dataset.stockItem:null;
 const stationFocus=inside?focused.closest('[data-depot-station]')?.dataset.depotStation:null;
 const openItems=new Set(Array.from(container.querySelectorAll('.depot-item[open]')).map(node=>node.closest('[data-stock-item]')?.dataset.stockItem));
 const groups=squadStock(wallet,choices);
 const active=groups.some(group=>group.id===container.dataset.depotStation)?container.dataset.depotStation:'weapons';
 delete container.dataset.rackEditing;
 closeRackMenu();
 container.replaceChildren();
 renderDepotRoom(container,groups,options,wallet);
 for(const group of groups){
  const [number,heading,subtitle]=DEPOT_LABELS[group.id];
  const section=stockNode('section','stock-group depot-shelf');section.dataset.stockGroup=group.id;section.id='depot-shelf-'+group.id;
  const title=stockNode('h3','depot-shelf-heading');
  if(group.id!=='weapons'){
   const shut=()=>{selectDepotStation(container,'weapons');container.querySelector('button[data-depot-station="'+group.id+'"]')?.focus({preventScroll:true});};
   const close=stockNode('button','depot-crate-close','Cerrar');close.type='button';close.onclick=shut;section.append(close);section.tabIndex=-1;
   section.onkeydown=event=>{if(event.key==='Escape'&&getComputedStyle(section).position==='fixed'){event.preventDefault();event.stopPropagation();shut();}};
  }
  title.append(stockNode('span','depot-index',number),stockNode('span','',heading),stockNode('small','depot-shelf-subtitle',subtitle));section.append(title);
  if(group.id==='weapons'&&group.items.length){
   const toolbar=stockNode('div','depot-inspection-toolbar');
   const serialLabel=stockNode('strong','depot-inspection-serial');serialLabel.hidden=true;
   const toggle=stockNode('button','depot-list-toggle','Hoja de inventario');toggle.type='button';
   toggle.onclick=()=>{const wasList=container.dataset.rackList==='true';clearRackSelection(container);container.dataset.rackList=String(!wasList);updateWeaponInspection(container);};
   const clear=stockNode('button','depot-inspection-clear','Cerrar inspección');clear.type='button';clear.hidden=true;
   clear.onclick=()=>{
    const selectedSerial=container.dataset.rackSelectedSerial;
    const selectedItem=container.dataset.rackSelectedItem;
    const rackButtons=[...container.querySelectorAll('.depot-rack-unit')];
    const target=rackButtons.find(button=>(selectedSerial?button.dataset.rackSerial===selectedSerial:button.dataset.rackItem===selectedItem)&&button.getClientRects().length>0);
    const fromReserve=container.dataset.rackInspectionOrigin==='reserve';
    clearRackSelection(container);updateWeaponInspection(container);
    // Reserve slots are already full-size controls, including on mobile.
    // If the original unit is no longer visible, return to its section heading.
    const picker=container.querySelector('.depot-rack-picker');
    const mobile=picker&&picker.getClientRects().length>0;
    const reserveHeading=container.querySelector('.depot-reserve-heading');
    const reserveTarget=reserveHeading&&reserveHeading.getClientRects().length>0?reserveHeading:null;
    const destination=target?.classList.contains('depot-reserve-unit')?target
     :fromReserve&&!target?reserveTarget
     :mobile?picker:target;
    (destination??container.querySelector('button[data-depot-station="weapons"]')??toggle).focus({preventScroll:true});
   };
   const actions=stockNode('button','depot-inspection-actions','Acciones');actions.type='button';actions.hidden=true;
   actions.setAttribute('aria-haspopup','menu');actions.setAttribute('aria-expanded','false');
   actions.onclick=event=>{
    const unit=rackDisplayUnits(group).find(unit=>String(unit.serial)===container.dataset.rackSelectedSerial);
    if(unit)showUnitMenu(container,unit,group.confirmedAssignments?.get(unit.serial),actions,event,container.dataset.rackInspectionOrigin,wallet,options);
   };
   toolbar.append(serialLabel,actions,toggle,clear);section.append(toolbar);
   section.append(stockNode('p','depot-inspection-prompt','Selecciona un arma del bastidor para inspeccionarla.'));
  }
  if(!group.items.length){const empty=stockNode('div','depot-empty');empty.append(stockNode('span','depot-crate'),stockNode('small','','Sin existencias'));section.append(empty);}
  else{
   const list=stockNode('ul','depot-slots');
   for(const item of stockDisplayItems(group)){
    const row=stockTile(item,group,wallet,options);
    if(openItems.has(item.id))row.querySelector('details').open=true;
    list.append(row);
   }
   section.append(list);
  }
  container.append(section);
 }
 selectDepotStation(container,active);
 // Identification may move the selected serial to a different model row.
 // renderLiveRack has reconciled its item ID against the fresh stock.
 updateWeaponInspection(container);
 // Rebuilding a serviced row removes its button from the document. Return
 // focus to the same action if still available, or to the serviced item's
 // record (identification moves an unknown unit into its named model row).
 if(!serial&&(inspected||stationFocus)){
  const shelf=[...container.querySelectorAll('.depot-shelf')].find(node=>node.dataset.stockGroup===active);
  const item=inspected?[...(shelf?.querySelectorAll('[data-stock-item]')??[])].find(node=>node.dataset.stockItem===inspected):null;
  (item&&!item.closest('[hidden]')?item.querySelector('summary'):container.querySelector('button[data-depot-station][aria-pressed="true"]'))?.focus({preventScroll:true});
 }
 if(serial){
  const actionKey=serviceFocus.hasAttribute('data-identify-serial')?'identify-serial':'maintain-serial';
  const same=container.querySelector('[data-'+actionKey+'="'+serial+'"]:not(:disabled)');
  const record=container.querySelector('[data-stock-serial="'+serial+'"]')?.closest('.depot-item')
   ??container.querySelector('[data-stock-item="unknown-'+serial+'"] .depot-item');
  if(same&&!same.closest('[hidden]'))same.focus();
  else if(record&&!record.closest('[hidden]')){record.open=true;record.querySelector('summary')?.focus();}
  else container.querySelector('[data-depot-station][aria-pressed="true"]')?.focus();
 }
}
