import {chooseDeploymentSerial,deploymentSerialOptions,captureDeployment} from './deploymentLoadout.js';
import {planWeaponInstanceAssignments} from './weaponInstanceAssignment.js';
import {SPECIAL_EDITION} from './nexoSpecialEdition.js';
import {weaponPatinaLabel} from './weaponPatina.js';

// Only reveal characteristics of analysed units.
export function serialOptionLabel(unit){
 if(!unit.identified)return 'Unidad #'+unit.serial+' · Pendiente de análisis';
 return 'Unidad #'+unit.serial+(unit.nickname?' «'+unit.nickname+'»':'')+' · '+unit.condition+'/100'+(unit.edition?.id===SPECIAL_EDITION.id?' · '+SPECIAL_EDITION.name:'');
}
export function createWeaponSerialView({anchor,getSim,getIndex,getWallet,getKey,onChange}){
 const panel=document.createElement('details');panel.id='armory-serials';panel.className='dossier-journal';panel.hidden=true;
 const summary=document.createElement('summary'),label=document.createElement('label'),select=document.createElement('select'),note=document.createElement('small');
 select.id='armory-serial-select';label.htmlFor=select.id;label.textContent='Ejemplar de la ranura';
 note.className='briefing-note';note.setAttribute('role','status');
 panel.append(summary,label,select,note);anchor.after(panel);
 let signature='';
 function refresh(){
  const sim=getSim(),index=getIndex(),key=getKey(),wallet=getWallet(),agent=sim.state.agents[index],slot=agent?.loadout?.slots?.[key];
  const options=deploymentSerialOptions(sim,wallet,index,key),selected=slot?.preferredSerial??null,allowed=sim.canConfigureArmory();
  const binding=planWeaponInstanceAssignments(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances,captureDeployment(sim),wallet?.weaponDeployment?.assignments);
  const automatic=binding.ok?binding.assignments[agent?.name]?.[key]:null;
  const show=!!slot?.weapon&&(options.length>1||options.some(u=>u.edition)||selected!==null);
  panel.hidden=!show;
  if(!show){panel.open=false;signature='';return;}
  const stamp=JSON.stringify([agent?.name,key,slot.weapon,options,selected,allowed,automatic]);
  if(signature===stamp)return;signature=stamp;
  const actual=options.find(u=>u.serial===(selected??automatic));
  summary.textContent='Ejemplar · '+(actual?serialOptionLabel(actual):'Asignación automática');
  select.replaceChildren();
  const auto=document.createElement('option');auto.value='';auto.textContent='Asignación automática';select.append(auto);
  for(const unit of options){
   const option=document.createElement('option');option.value=String(unit.serial);option.disabled=!unit.available;option.textContent=serialOptionLabel(unit)+(unit.available?'':' · No disponible');select.append(option);
  }
  select.value=selected===null?'':String(selected);select.disabled=!allowed||!options.length;
  const appearance=actual?.identified?weaponPatinaLabel(actual.serial):'';
  note.textContent=(allowed?'El ejemplar elegido conserva su estado y se reserva al desplegar.':'Operación iniciada: selección bloqueada.')+(appearance?' · '+appearance:'');
 }
 select.addEventListener('change',()=>{
  const value=select.value,serial=value===''?null:Number(value);
  if(!chooseDeploymentSerial(getSim(),getWallet(),getIndex(),getKey(),serial)){signature='';refresh();note.textContent='Ejemplar no disponible. Revisa las asignaciones.';return;}
  signature='';onChange();refresh();
 });
 return {refresh};
}
