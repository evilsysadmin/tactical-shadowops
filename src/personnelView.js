import {validateRoster} from './operativeRoster.js';
import {operativeCareer,rankFor} from './career.js';
// Read-only projection of the canonical roster. Never infer deaths from a
// journal or transfer service history from a callsign to its replacement.
export function personnelArchive(roster,career){
 const current=validateRoster(roster);
 if(!current)return null;
 const file=row=>{
  const service=operativeCareer(career,row);
  return {...row,rank:rankFor(service.xp).name,xp:service.xp,missions:service.missions,successes:service.successes};
 };
 return {active:current.active.map(file),fallen:current.fallen.map(file).reverse()};
}
export function createPersonnelView(el,read){
 const dialog=el('personnel-archive');
 const make=(row,fallen)=>{
  const doc=dialog.ownerDocument,article=doc.createElement('article');
  article.className='personnel-file';article.dataset.serviceId=row.serviceId;
  const title=doc.createElement('h4'),stamp=doc.createElement('small'),career=doc.createElement('p'),id=doc.createElement('p');
  title.textContent=row.slot+' · Generación '+row.generation;
  stamp.textContent=fallen?'CAÍDO':'EN SERVICIO';
  career.textContent=row.rank+' · '+row.xp+' XP · '+row.successes+'/'+row.missions+' operaciones completadas';
  id.textContent='Identidad de servicio: '+row.serviceId;
  article.append(stamp,title,career,id);
  if(fallen){const operation=doc.createElement('p');operation.textContent='Baja registrada en: '+row.operation;article.append(operation);}
  return article;
 };
 return {open(){
  const {roster,career}=read(),archive=personnelArchive(roster,career);
  const active=el('personnel-active'),fallen=el('personnel-fallen'),status=el('personnel-status');
  active.replaceChildren();fallen.replaceChildren();
  if(!archive){status.textContent='Registro de personal no disponible. Revisa el guardado.';}
  else{
   status.textContent=archive.active.length+' en servicio · '+archive.fallen.length+' bajas registradas';
   active.append(...archive.active.map(row=>make(row,false)));
   if(archive.fallen.length)fallen.append(...archive.fallen.map(row=>make(row,true)));
   else fallen.textContent='No hay bajas registradas.';
  }
  dialog.showModal();
 }};
}
