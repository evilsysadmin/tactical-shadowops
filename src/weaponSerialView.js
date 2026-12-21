import {weaponTrait} from './weaponTraits.js';
import {chooseDeploymentSerial,deploymentSerialOptions,captureDeployment} from './deploymentLoadout.js';
import {planWeaponInstanceAssignments} from './weaponInstanceAssignment.js';
import {SPECIAL_EDITION} from './nexoSpecialEdition.js';
import {ownedAppearanceSeed} from './lootAppearance.js';
import {weaponAppearancePreview,mountWeaponAppearanceImages} from './weaponPatina.js';
import {weaponDefinition} from './loadout.js';
import {weaponConfigurationLabel,sameWeaponConfiguration,DEFAULT_WEAPON_CONFIGURATION,validWeaponConfiguration} from './weaponConfiguration.js';
import {configuredWeaponProfile} from './configuredWeaponProfile.js';
// Use only the exact serial and approved fallback geometry. An unanalysed
// unit must never leak its model or cosmetic details via this preview.
export function serialAppearancePreview(unit,model){
 if(!unit?.identified)return null;
 const family=weaponDefinition(model)?.category;
 return weaponAppearancePreview(model,family,ownedAppearanceSeed(unit),unit.serviceUses);
}

// Only reveal characteristics of analysed units.
export function serialOptionLabel(unit){
 if(!unit.identified)return 'Unidad #'+unit.serial+' · Pendiente de análisis';
 return 'Unidad #'+unit.serial+(unit.nickname?' «'+unit.nickname+'»':'')+' · '+unit.condition+'/100'+(unit.edition?.id===SPECIAL_EDITION.id?' · '+SPECIAL_EDITION.name:'')+(Array.isArray(unit.traits)?unit.traits.map(weaponTrait).filter(Boolean).map(t=>' · '+t.effect).join(''):'');
}
export function serialConfigurationLabel(unit){
 return unit?.identified===true?weaponConfigurationLabel(unit.configuration):null;
}
// Pure RPG preview: compare the recorded profile with current factory balance
// and the same selected accessory. Never present these numbers as active stats.
export function serialGameProfilePreview(unit,model,accessory=null){
 if(unit?.identified!==true||!validWeaponConfiguration(unit.configuration)||
    sameWeaponConfiguration(unit.configuration,DEFAULT_WEAPON_CONFIGURATION))return null;
 const baseline=configuredWeaponProfile({serial:unit.serial,model},accessory);
 if(!baseline)return null;
 const recorded=configuredWeaponProfile({...unit,model},accessory);
 if(!recorded)return 'Vista previa no disponible con el accesorio seleccionado.';
 const fields=[['Daño de juego','damage'],['Capacidad','capacity'],['Reserva inicial','initialReserve']];
 const changes=fields.filter(([,key])=>baseline.stats[key]!==recorded.stats[key])
  .map(([label,key])=>label+' '+baseline.stats[key]+' → '+recorded.stats[key]);
 return 'Vista previa de balance (no activa): '+(changes.length?changes.join(' · '):'Sin cambios en estos valores.');
}
export function createWeaponSerialView({anchor,getSim,getIndex,getWallet,getKey,onChange}){
 const panel=document.createElement('details');panel.id='armory-serials';panel.className='dossier-journal';panel.hidden=true;
 const summary=document.createElement('summary'),label=document.createElement('label'),select=document.createElement('select'),note=document.createElement('small');
 select.id='armory-serial-select';label.htmlFor=select.id;label.textContent='Ejemplar de la ranura';
 note.className='briefing-note';note.setAttribute('role','status');
 const preview=document.createElement('span');preview.className='armory-serial-preview';preview.hidden=true;preview.setAttribute('aria-hidden','true');
 panel.append(summary,label,select,preview,note);anchor.after(panel);
 let signature='';
 function refresh(){
  const sim=getSim(),index=getIndex(),key=getKey(),wallet=getWallet(),agent=sim.state.agents[index],slot=agent?.loadout?.slots?.[key];
  const options=deploymentSerialOptions(sim,wallet,index,key),selected=slot?.preferredSerial??null,allowed=sim.canConfigureArmory();
  const binding=planWeaponInstanceAssignments(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances,captureDeployment(sim),wallet?.weaponDeployment?.assignments);
  const automatic=binding.ok?binding.assignments[agent?.name]?.[key]:null;
  const show=!!slot?.weapon&&options.length>0;
  panel.hidden=!show;
  if(!show){panel.open=false;signature='';return;}
  const stamp=JSON.stringify([agent?.name,key,slot.weapon,slot.accessory??null,options,selected,allowed,automatic]);
  if(signature===stamp)return;signature=stamp;
  const actual=options.find(u=>u.serial===(selected??automatic));
  summary.textContent='Ejemplar · '+(actual?serialOptionLabel(actual):'Asignación automática');
  select.replaceChildren();
  const auto=document.createElement('option');auto.value='';auto.textContent='Asignación automática';select.append(auto);
  for(const unit of options){
   const option=document.createElement('option');option.value=String(unit.serial);option.disabled=!unit.available;option.textContent=serialOptionLabel(unit)+(unit.available?'':' · No disponible');select.append(option);
  }
  select.value=selected===null?'':String(selected);select.disabled=!allowed||!options.length;
  const visual=serialAppearancePreview(actual,slot.weapon);
  preview.replaceChildren();preview.hidden=!visual;
  if(visual)mountWeaponAppearanceImages(preview,visual,{baseClass:'armory-serial-base',overlayClass:'armory-serial-overlay'});
  const appearance=visual?.label??'';
  const configuration=serialConfigurationLabel(actual);
  const projected=serialGameProfilePreview(actual,slot.weapon,slot.accessory??null);
  note.textContent=(allowed?'El ejemplar elegido conserva su estado y se reserva al desplegar.':'Operación iniciada: selección bloqueada.')+(appearance?' · '+appearance:'')+(configuration?' · '+configuration:'')+(projected?' · '+projected:'');
 }
 select.addEventListener('change',()=>{
  const value=select.value,serial=value===''?null:Number(value);
  if(!chooseDeploymentSerial(getSim(),getWallet(),getIndex(),getKey(),serial)){signature='';refresh();note.textContent='Ejemplar no disponible. Revisa las asignaciones.';return;}
  signature='';onChange();refresh();
 });
 return {refresh};
}
