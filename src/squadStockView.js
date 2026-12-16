import {SPECIAL_EDITION} from './nexoSpecialEdition.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {identificationQuote} from './equipmentIdentification.js';
import {maintenanceQuote} from './equipmentMaintenance.js';
import {initializeWeaponInstances,weaponConditionLabel,isWeaponIdentified} from './weaponInstances.js';
import {createCatalogWeaponArt,createAccessoryArt} from './weaponArt.js';
import {ARMORY,STARTER_WEAPON} from './loadout.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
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
export function squadStock(wallet,choices={}){
 const units=normalizeEquipmentUnits(wallet,choices);
 const ammo=normalizeAmmoStock(wallet?.ammoStock);
 const ledger=initializeWeaponInstances(units.weapons,wallet?.weaponInstances);
 return [
  {id:'weapons',name:'Armas disponibles',items:equipmentItems(ARMORY,units,choices,'weapons',['primary','secondary']).map(item=>({...item,instances:ledger.ok?ledger.ledger.items.filter(i=>i.model===item.id):null}))},
  {id:'accessories',name:'Accesorios disponibles',items:equipmentItems(ACCESSORIES,units,choices,'accessories',['primaryAccessory','secondaryAccessory'])},
  {id:'ammo',name:'Munición almacenada',items:AMMO_LOTS.filter(l=>ammo[l.id]>0).map(l=>({id:l.id,name:l.label,detail:ammoLotProfile(l.id).qualityName,quantity:ammo[l.id]}))},
  ...(normalizeGadgetStock(wallet?.gadgetStock).jammers>0?[{id:'gadgets',name:'Equipo táctico consumible',items:[{id:'jammer',name:'Inhibidor electrónico',detail:'Una carga · 3 turnos',quantity:normalizeGadgetStock(wallet.gadgetStock).jammers}]}]:[])
 ];
}
// Display-only projection: separate unknown units from known model groups.
export function stockDisplayItems(group){
 if(group.id!=='weapons')return group.items;
 return group.items.flatMap(item=>{
  if(!item.instances)return [item];
  const known=item.instances.filter(isWeaponIdentified),unknown=item.instances.filter(i=>!isWeaponIdentified(i));
  if(!unknown.length)return [item];
  const visible=known.length?[{...item,instances:known,quantity:known.length,assigned:undefined,detail:'Consultar asignaciones en armería'}]:[];
  return [...visible,...unknown.map(unit=>({id:'unknown-'+unit.serial,name:unanalysedWeaponLabel(unit.model,unit.markingVisibility),detail:'Unidad #'+unit.serial+' · Características desconocidas',quantity:1,unit:'unidad',unknownSerial:unit.serial,artModel:visibleWeaponArtModel(unit.model,unit.markingVisibility)}))];
 });
}
export function renderSquadStock(container,wallet,choices={},options={}){
 container.replaceChildren();
 for(const group of squadStock(wallet,choices)){
  const section=document.createElement('section');section.className='stock-group';section.dataset.stockGroup=group.id;
  const title=document.createElement('h3');title.textContent=group.name;section.append(title);
  if(!group.items.length){const empty=document.createElement('small');empty.textContent='Sin existencias';section.append(empty);}
  else{const list=document.createElement('ul');for(const item of stockDisplayItems(group)){const row=document.createElement('li');row.dataset.stockItem=item.id;const description=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small');name.textContent=item.name;detail.textContent=item.detail;description.append(name,document.createElement('br'),detail);if(item.assigned!==undefined){const allocation=document.createElement('small');allocation.textContent=item.assigned+' asignadas · '+item.available+' libres'+(item.assigned>item.quantity?' · Revisar asignación':'');description.append(document.createElement('br'),allocation);}if(item.unknownSerial!==undefined){const quote=identificationQuote(wallet,item.unknownSerial),button=document.createElement('button');button.type='button';button.className='secondary';button.dataset.identifySerial=String(item.unknownSerial);button.textContent='Identificar en NEXO'+(quote.cost!==null?' · '+quote.cost+' CR':'');button.disabled=!options.identify||!quote.ok;button.title=({deployed:'Reservado en una operación',funds:'Fondos insuficientes'}[quote.reason]||'Identificar sin modificar la conservación');button.onclick=()=>options.identify?.(item.unknownSerial,quote.cost);description.append(document.createElement('br'),button);}else if(group.id==='weapons'){const state=document.createElement('small');state.textContent=item.instances?item.instances.map(i=>'#'+i.serial+' · '+i.condition+'/100 · '+weaponConditionLabel(i.condition)+(i.edition?' · '+SPECIAL_EDITION.name:'' )).join(' | '):'Estado individual no disponible';description.append(document.createElement('br'),state);if(options.maintain&&item.instances){for(const unit of item.instances){if(unit.condition===100)continue;const quote=maintenanceQuote(wallet,unit.serial),button=document.createElement('button');button.type='button';button.className='secondary';button.dataset.maintainSerial=String(unit.serial);button.textContent='Mantenimiento #'+unit.serial+(quote.cost!==null?' · '+quote.cost+' CR':'');button.disabled=!quote.ok;button.title=({deployed:'Reservado en una operación',funds:'Fondos insuficientes'}[quote.reason]||'Restaurar conservación al 100 %');button.onclick=()=>options.maintain(unit.serial,unit.condition);description.append(document.createElement('br'),button);}}}if(group.id==='weapons'||group.id==='accessories'){const art=group.id==='weapons'?createCatalogWeaponArt(item.unknownSerial===undefined?item.id:item.artModel):createAccessoryArt(item.id);if(art)description.append(art);}row.append(description);if(item.quantity!==undefined){const quantity=document.createElement('strong');quantity.textContent=String(item.quantity)+' '+(item.unit??'lotes');row.append(quantity);}list.append(row);}section.append(list);}
  container.append(section);
 }
}
