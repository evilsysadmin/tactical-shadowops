import {weaponTrait} from './weaponTraits.js';
import {validateWeaponInstances,isWeaponIdentified,weaponConditionLabel} from './weaponInstances.js';
import {identificationQuote} from './equipmentIdentification.js';
import {maintenanceQuote,repairShop} from './equipmentMaintenance.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {weaponDefinition} from './loadout.js';
import {weaponPartsSheet} from './weaponPartsSheet.js';

// Quotes are computed by the same transaction contract as the squad store.
// Unknown units never expose hidden model or condition via maintenance pricing.
export function nexoServiceRows(wallet,mode){
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return [];
 if(mode!=='identify'&&mode!=='maintain')return [];
 return ledger.items.filter(unit=>mode==='identify'?!isWeaponIdentified(unit):isWeaponIdentified(unit)&&unit.condition<repairShop('nexo').cap).map(unit=>{
  if(mode==='identify'){
   const quote=identificationQuote(wallet,unit.serial);
   return {serial:unit.serial,label:unanalysedWeaponLabel(unit.model,unit.markingVisibility),artModel:visibleWeaponArtModel(unit.model,unit.markingVisibility),cost:quote.cost,ok:quote.ok,reason:quote.reason};
  }
  const quote=maintenanceQuote(wallet,unit.serial);
  const sheet=weaponPartsSheet(unit);
  // Restoring condition keeps the parts; list the ones that change how it shoots.
  const parts=(sheet?.rows??[]).filter(r=>!r.stock&&r.good!==null).map(r=>({label:r.state,effect:r.effect,good:r.good}));
  return {serial:unit.serial,label:weaponDefinition(unit.model)?.name??'Equipo identificado',artModel:unit.model,condition:unit.condition,to:quote.to??repairShop('nexo').cap,risk:repairShop('nexo').risk,cost:quote.cost,ok:quote.ok,reason:quote.reason,parts};
 });
}
// A failed inventory read is not an empty workbench. Keep that distinction
// in the view state so a later valid empty ledger also refreshes the panel.
export function nexoWorkbenchView(wallet,mode){
 const available=validateWeaponInstances(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances);
 const rows=available?nexoServiceRows(wallet,mode):[];
 const emptyMessage=!available?'Inventario no disponible. El material pendiente no se puede comprobar.':rows.length?null:mode==='identify'?'No hay armas pendientes de identificación.':'Nada que Joaquim pueda mejorar: de aquí no salen mejor del '+repairShop('nexo').cap+' %.';
 return {available,rows,emptyMessage};
}
// What he says he did, read only from a service that was really committed.
export function nexoServiceReceipt(result,serial,mode){
 if(!result?.accepted)return null;
 const unit=result.record?.weaponInstances?.items?.find(i=>i.serial===serial);
 if(!isWeaponIdentified(unit))return null;
 const label=weaponDefinition(unit.model)?.name??'Arma',state='«'+weaponConditionLabel(unit.condition)+'»';
 if(mode!=='identify')return (result.botched?'La han estropeado: ':'Arreglada: ')+label+', '+state+' · '+result.cost+' €';
 const traits=(unit.traits??[]).map(weaponTrait).filter(Boolean);
 return label+', '+state+' · '+(traits.length?traits.map(t=>t.label+' ('+t.effect+')').join(', '):'Todo de serie')+' · '+result.cost+' €';
}
