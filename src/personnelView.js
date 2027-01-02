import {hasLeft,moodWords,shareQuote,trustOf} from './loyalty.js';
import {recruitmentContacts,normalizeRecruitment} from './mercenaryRecruitment.js';
import {portraitUrl} from './squadArt.js';
import {validateRoster} from './operativeRoster.js';
import {companyDeployment,validateCompanyRoster} from './companyRoster.js';
import {operativeCareer,rankFor} from './career.js';
import {SKILLS,baseSkills,SKILL_BASE} from './skills.js';
// Character copy is attached to a person, never to a reused squad slot.
const FOUNDERS=Object.freeze({
 Vega:Object.freeze({tag:'Equipo fundador',history:'Cerraba la marcha en convoyes de evacuación. Sigue contando a los suyos antes de dar una salida por segura.'}),
 Echo:Object.freeze({tag:'Equipo fundador',history:'Aprendió a escuchar frecuencias en una radio portuaria. Dejó el puesto cuando le ordenaron ignorar una llamada de auxilio.'})
});

export function personnelIdentity(row){
 const founder=Object.hasOwn(FOUNDERS,row.serviceId)?FOUNDERS[row.serviceId]:null;
 const hire=recruitmentContacts.find(profile=>'merc-'+profile.id===row.serviceId);
 return {name:row.callsign??row.slot,tag:founder?.tag??hire?.trade??'Relevo de escuadra',history:founder?.history??hire?.history??null};
}
// Resolve the exact partner, including archived people, never the current
// occupant of their old seat. Unknown identities get an explicit label.
export function personnelCompanions(service,knownPeople){
 const people=new Map(knownPeople.map(row=>[row.serviceId,row]));
 return (service.companions??[]).map(row=>{
  const person=people.get(row.serviceId),identity=person?personnelIdentity(person):null;
  return {...row,name:identity?.name??'Compañero no identificado',fallen:person?.fallen===true};
 });
}
// Read-only projection of the canonical roster. Never infer deaths from a
// journal or transfer service history from a callsign to its replacement.
export function personnelArchive(roster,career,wallet){
 const current=validateRoster(roster);
 if(!current)return null;
 let knownPeople=[];
 const file=row=>{
  const service=operativeCareer(career,row);
  return {...row,rank:rankFor(service.xp).name,xp:service.xp,missions:service.missions,successes:service.successes,companions:personnelCompanions(service,knownPeople)};
 };
 // An explicit company checkpoint is authoritative. A corrupt or stale
 // checkpoint must not resurrect the obsolete two-seat legacy roster.
 if(Object.hasOwn(wallet??{},'companyCheckpoint')){
  const checkpoint=wallet.companyCheckpoint;
  if(!checkpoint||checkpoint.legacyRevision!==current.revision)return null;
  const company=validateCompanyRoster(checkpoint.roster);
  if(!company||company.revision<=current.revision)return null;
  const lineup=companyDeployment(company);
  knownPeople=[...company.members,...company.fallen.map(row=>({...row,fallen:true}))];
  return {active:[...lineup.deployed.filter(row=>row.serviceId!==null).map(file),...lineup.reserve.map(row=>file({...row,reserve:true}))],
   fallen:company.fallen.map(file).reverse()};
 }
 knownPeople=[...current.active,...current.fallen.map(row=>({...row,fallen:true}))];
 return {active:current.active.map(file),fallen:current.fallen.map(file).reverse()};
}
// Read-only contact directory: a signed contract is not proof of readiness,
// assignment or survival. Never derive such lifecycle states from a fee.
export function contactStartingAptitudes(contactId){
 if(!recruitmentContacts.some(profile=>profile.id===contactId))return [];
 const levels=baseSkills('merc-'+contactId);
 return SKILLS.filter(({id})=>levels[id]>SKILL_BASE).map(({id,name,effect})=>({id,name,effect,value:levels[id],bonus:levels[id]-SKILL_BASE})).sort((a,b)=>b.bonus-a.bonus);
}
export function personnelContactDirectory(wallet){
 const issued=wallet?.issued;
 const valid=Number.isSafeInteger(issued)&&issued>=0;
 const ledger=valid?(Object.hasOwn(wallet,'recruitment')?normalizeRecruitment(wallet.recruitment,issued):{version:1,hired:[]}):null;
 const signed=new Set(ledger?.hired.map(row=>row.id)??[]);
 return recruitmentContacts.map(profile=>({...profile,aptitudes:contactStartingAptitudes(profile.id),contractStatus:!ledger?'unknown':signed.has(profile.id)?'signed':'unsigned'}));
}
// Explain the transaction's actual result without reimplementing eligibility.
export function recruitmentBlockMessage(reason){
 switch(reason){
  case 'funds':return 'Fondos insuficientes para la firma.';
  case 'deployed':return 'Finaliza la misión activa antes de fichar.';
  case 'already-hired':case 'already-member':return 'Este mercenario ya tiene un contrato o pertenece a la compañía.';
  case 'fallen':return 'Este mercenario consta como baja.';
  case 'capacity':return 'La compañía ha alcanzado su capacidad.';
  case 'stale':return 'Las condiciones han cambiado. Revisa la ficha antes de confirmar.';
  case 'storage':return 'No se ha podido guardar el contrato.';
  case 'invalid-roster':case 'invalid-company':case 'invalid-wallet':case 'invalid-recruitment':case 'roster-changed':case 'legacy-contracts':
   return 'No se puede verificar la plantilla o sus contratos.';
  default:return 'Contratación no disponible en este momento.';
 }
}
export function createPersonnelView(el,read,actions){
 const dialog=el('personnel-archive');
 const make=(row,fallen)=>{
  const doc=dialog.ownerDocument,article=doc.createElement('article');
  article.className='personnel-file';article.dataset.serviceId=row.serviceId;
  if(row.reserve)article.classList.add('personnel-reserve-file');
  const title=doc.createElement('h4'),stamp=doc.createElement('small'),career=doc.createElement('p'),origin=doc.createElement('p');
  const identity=personnelIdentity(row);title.textContent=identity.name;
  stamp.textContent=fallen?'CAÍDO':row.reserve?'EN RESERVA':'EN SERVICIO';
  career.textContent=row.rank+' · '+row.xp+' XP · '+row.successes+'/'+row.missions+' operaciones completadas';
  origin.className='personnel-origin';origin.textContent=identity.tag;
  article.append(stamp,title,origin,career);
  const url=portraitUrl(String(row.serviceId).replace(/^merc-/,''));let photo=null;
  if(url){photo=doc.createElement('img');photo.alt='';photo.src=url;photo.onerror=()=>photo.remove();}else photo=actions.photo?.(row.serviceId);
  if(photo){photo.className='personnel-photo';article.prepend(photo);}
  if(!fallen&&actions.share&&String(row.serviceId).startsWith('merc-')){
   const wallet=read().wallet,quote=shareQuote(wallet,row.serviceId),mood=doc.createElement('p'),name=identity.name;
   mood.className='personnel-mood';mood.dataset.trust=String(trustOf(wallet,row.serviceId));mood.append(moodWords(wallet,row.serviceId));
   if(hasLeft(wallet,row.serviceId)){article.classList.add('personnel-gone');stamp.textContent='YA NO ESTÁ';}
   career.before(mood);
   if(!['rival','happy','unknown'].includes(quote.reason)){
    const give=doc.createElement('button');give.type='button';give.className='secondary';give.dataset.share=row.serviceId;give.disabled=!quote.ok;
    give.textContent=quote.reason==='shared'?'Ya tiene su parte':(quote.back?'Pedirle que vuelva':'Darle su parte')+' · '+quote.cost+' €';
    give.onclick=()=>{const r=actions.share(row.serviceId,quote.cost);render(undefined,r.accepted?r.back?name+' ha vuelto':name+' se guarda el sobre':'No se ha podido pagar');};career.before(give);
   }
  }
  if(identity.history){const history=doc.createElement('p');history.textContent=identity.history;article.append(history);}
  if(fallen){const operation=doc.createElement('p');operation.textContent='Baja registrada en: '+row.operation;article.append(operation);}
  if(row.companions.length){
   const details=doc.createElement('details'),summary=doc.createElement('summary'),list=doc.createElement('div');
   details.className='personnel-companions';summary.textContent='Historial compartido · '+row.companions.length;
   for(const companion of row.companions){
    const sheet=doc.createElement('section'),name=doc.createElement('strong'),operations=doc.createElement('p');
    sheet.dataset.companion=companion.serviceId;
    name.textContent=companion.name+(companion.fallen?' · Caído':'');
    operations.textContent=companion.operations+' operaciones compartidas · '+companion.successes+' completadas';
    sheet.append(name,operations);
    const facts=[['Reanimaciones realizadas',companion.revived],['Reanimaciones recibidas',companion.revivedBy],['Extracciones de compañero',companion.carriedOut],['Extraído por el compañero',companion.carriedBy]].filter(([,n])=>n>0);
    for(const [label,n] of facts){const fact=doc.createElement('p');fact.textContent=label+': '+n;sheet.append(fact);}
    list.append(sheet);
   }
   details.append(summary,list);article.append(details);
  }
  return article;
 };
 const contacts=el('personnel-contacts');
 const renderContacts=(wallet,openContact)=>{
 contacts.replaceChildren();
 for(const profile of personnelContactDirectory(wallet)){
  const doc=dialog.ownerDocument,file=doc.createElement('details'),label=doc.createElement('summary'),history=doc.createElement('p'),terms=doc.createElement('p');
  file.className='personnel-file personnel-contact';file.dataset.contact=profile.id;
  file.setAttribute('name','personnel-recruitment-contacts');
  const name=doc.createElement('strong'),trade=doc.createElement('small');
  name.textContent=profile.alias+(profile.name?' · '+profile.name:'');trade.textContent=profile.trade;label.append(name,trade);
  const photo=portraitUrl(profile.id);if(photo){const img=doc.createElement('img');img.className='personnel-photo';img.alt='';img.loading='lazy';img.src=photo;img.onerror=()=>img.remove();label.prepend(img);}
  const contract=doc.createElement('small');contract.dataset.contractStatus=profile.contractStatus;
  contract.textContent=profile.contractStatus==='signed'?'Contrato registrado':profile.contractStatus==='unsigned'?'Firma prevista: '+profile.fee+' €':'Estado del contrato no disponible';label.append(contract);
  history.textContent=profile.history;terms.className='personnel-origin';terms.textContent=profile.terms;
  file.append(label,history,terms);
  if(profile.aptitudes.length){
   const heading=doc.createElement('p'),list=doc.createElement('dl');
   heading.className='personnel-origin';heading.textContent='Aptitudes de partida';
   list.className='personnel-aptitudes';list.dataset.contactAptitudes=profile.id;
   for(const aptitude of profile.aptitudes){
    const term=doc.createElement('dt'),value=doc.createElement('dd');
    term.textContent=aptitude.name;value.textContent=aptitude.value+' (+ '+aptitude.bonus+')';value.title=aptitude.effect;
    list.append(term,value);
   }
   file.append(heading,list);
  }
  if(actions&&profile.contractStatus==='unsigned'){
   const quote=actions.quote(profile.id);
   const button=doc.createElement('button');button.type='button';button.className='secondary';
   button.dataset.hireContact=profile.id;button.textContent='Fichar · '+profile.fee+' €';button.disabled=!quote.ok;
   // Keep the offer within its dossier, and sign only the exact quote shown.
   // Opening or cancelling never changes the wallet or roster.
   const panel=doc.createElement('section'),title=doc.createElement('strong'),terms=doc.createElement('p'),controls=doc.createElement('div');
   panel.className='personnel-hire-confirm';panel.id='personnel-hire-confirm-'+profile.id;panel.hidden=true;
   panel.setAttribute('role','group');title.id=panel.id+'-title';panel.setAttribute('aria-labelledby',title.id);
   title.textContent='Firma con '+profile.alias;controls.className='personnel-hire-actions';
   const cancel=doc.createElement('button'),sign=doc.createElement('button');
   cancel.type=sign.type='button';cancel.className='secondary personnel-hire-cancel';sign.className='secondary';
   cancel.textContent='Cancelar';cancel.dataset.cancelHire=profile.id;sign.dataset.confirmHire=profile.id;
   controls.append(cancel,sign);panel.append(title,terms,controls);
   button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
   let pending=null;
   const discard=(focus=false)=>{
    pending=null;panel.hidden=true;button.hidden=false;button.setAttribute('aria-expanded','false');
    if(focus&&dialog.open&&file.open)button.focus();
   };
   file.addEventListener('toggle',()=>{if(!file.open)discard();});
   cancel.onclick=()=>discard(true);
   button.onclick=()=>{
    if(!dialog.open||!file.open||pending)return;
    const current=actions.quote(profile.id);
    if(!current.ok){
     render(profile.id,'No se ha fichado ni cobrado. '+recruitmentBlockMessage(current.reason));
     contacts.querySelector('[data-contact="'+profile.id+'"] summary')?.focus();
     return;
    }
    pending=current;
    terms.textContent='Entrará en reserva. Saldo tras la firma: '+(current.balance-current.cost)+' €.';
    sign.textContent='Firmar · '+current.cost+' €';
    panel.hidden=false;button.hidden=true;button.setAttribute('aria-expanded','true');
    cancel.focus();
   };
   sign.onclick=()=>{
    if(!dialog.open||!file.open||panel.hidden||!pending)return;
    const expected=pending;discard();
    const result=actions.hire(profile.id,expected);
    render(profile.id,result.accepted?profile.alias+' entra en reserva · Saldo: '+result.record.balance+' €':'No se ha fichado ni cobrado. '+recruitmentBlockMessage(result.reason));
    contacts.querySelector('[data-contact="'+profile.id+'"] summary')?.focus();
   };
   file.append(button,panel);
   if(!quote.ok){
    const reason=doc.createElement('p');reason.className='personnel-origin';reason.dataset.hireUnavailable=profile.id;
    reason.textContent=recruitmentBlockMessage(quote.reason);file.append(reason);
   }
  }
  file.open=profile.id===openContact;contacts.append(file);
 }
 };
 function render(openContact,message){
  const {roster,career,wallet}=read(),archive=personnelArchive(roster,career,wallet);if(wallet)actions.onFunds?.(wallet.balance);
  const active=el('personnel-active'),reserve=el('personnel-reserve'),fallen=el('personnel-fallen'),status=el('personnel-status');
  active.replaceChildren();reserve.replaceChildren();fallen.replaceChildren();renderContacts(wallet,openContact);
  if(!archive){status.textContent='Registro de personal no disponible. Revisa el guardado.';}
  else{
   const deployed=archive.active.filter(row=>!row.reserve),reserves=archive.active.filter(row=>row.reserve);const here=reserves.filter(row=>!hasLeft(wallet,row.serviceId)).length;
   status.textContent=(message?message+' · ':'')+deployed.length+' en servicio · '+here+' en reserva · '+archive.fallen.length+' bajas registradas';
   const renderGroup=(container,rows,empty,isFallen=false)=>{
    if(rows.length)container.append(...rows.map(row=>make(row,isFallen)));
    else{
     const note=dialog.ownerDocument.createElement('p');note.className='personnel-empty';note.textContent=empty;container.append(note);
    }
   };
   renderGroup(active,deployed,'No hay operativos en servicio.');
   renderGroup(reserve,reserves,'Todavía no tienes operativos en reserva.');
   renderGroup(fallen,archive.fallen,'No hay bajas registradas.',true);
  }
 }
 return {open(){render();dialog.showModal();}};
}
