import {recruitmentContacts,normalizeRecruitment} from './mercenaryRecruitment.js';
import {validateRoster} from './operativeRoster.js';
import {operativeCareer,rankFor} from './career.js';
// Character copy is attached to a person, never to a reused squad slot.
const FOUNDERS=Object.freeze({
 Vega:Object.freeze({tag:'Equipo fundador',history:'Cerraba la marcha en convoyes de evacuación. Sigue contando a los suyos antes de dar una salida por segura.'}),
 Echo:Object.freeze({tag:'Equipo fundador',history:'Aprendió a escuchar frecuencias en una radio portuaria. Dejó el puesto cuando le ordenaron ignorar una llamada de auxilio.'})
});

export function personnelIdentity(row){
 const founder=Object.hasOwn(FOUNDERS,row.serviceId)?FOUNDERS[row.serviceId]:null;
 return {name:row.slot,tag:founder?.tag??'Relevo de escuadra',history:founder?.history??null};
}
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
// Read-only contact directory: a signed contract is not proof of readiness,
// assignment or survival. Never derive such lifecycle states from a fee.
export function personnelContactDirectory(wallet){
 const issued=wallet?.issued;
 const valid=Number.isSafeInteger(issued)&&issued>=0;
 const ledger=valid?(Object.hasOwn(wallet,'recruitment')?normalizeRecruitment(wallet.recruitment,issued):{version:1,hired:[]}):null;
 const signed=new Set(ledger?.hired.map(row=>row.id)??[]);
 return recruitmentContacts.map(profile=>({...profile,contractStatus:!ledger?'unknown':signed.has(profile.id)?'signed':'unsigned'}));
}
export function createPersonnelView(el,read){
 const dialog=el('personnel-archive');
 const make=(row,fallen)=>{
  const doc=dialog.ownerDocument,article=doc.createElement('article');
  article.className='personnel-file';article.dataset.serviceId=row.serviceId;
  const title=doc.createElement('h4'),stamp=doc.createElement('small'),career=doc.createElement('p'),origin=doc.createElement('p');
  const identity=personnelIdentity(row);title.textContent=identity.name;
  stamp.textContent=fallen?'CAÍDO':'EN SERVICIO';
  career.textContent=row.rank+' · '+row.xp+' XP · '+row.successes+'/'+row.missions+' operaciones completadas';
  origin.className='personnel-origin';origin.textContent=identity.tag;
  article.append(stamp,title,origin,career);
  if(identity.history){const history=doc.createElement('p');history.textContent=identity.history;article.append(history);}
  if(fallen){const operation=doc.createElement('p');operation.textContent='Baja registrada en: '+row.operation;article.append(operation);}
  return article;
 };
 const contacts=el('personnel-contacts');
 const renderContacts=wallet=>{
 contacts.replaceChildren();
 for(const profile of personnelContactDirectory(wallet)){
  const doc=dialog.ownerDocument,file=doc.createElement('details'),label=doc.createElement('summary'),history=doc.createElement('p'),terms=doc.createElement('p');
  file.className='personnel-file personnel-contact';file.dataset.contact=profile.id;
  const name=doc.createElement('strong'),trade=doc.createElement('small');
  name.textContent=profile.alias+(profile.name?' · '+profile.name:'');trade.textContent=profile.trade;label.append(name,trade);
  const contract=doc.createElement('small');contract.dataset.contractStatus=profile.contractStatus;
  contract.textContent=profile.contractStatus==='signed'?'Contrato registrado':profile.contractStatus==='unsigned'?'Firma prevista: '+profile.fee+' CR':'Estado del contrato no disponible';label.append(contract);
  history.textContent=profile.history;terms.className='personnel-origin';terms.textContent=profile.terms;
  file.append(label,history,terms);contacts.append(file);
 }
 };
 return {open(){
  const {roster,career,wallet}=read(),archive=personnelArchive(roster,career);
  const active=el('personnel-active'),fallen=el('personnel-fallen'),status=el('personnel-status');
  active.replaceChildren();fallen.replaceChildren();renderContacts(wallet);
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
