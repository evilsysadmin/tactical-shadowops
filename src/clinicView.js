import {limbWords} from './limbWounds.js';
import {campaignServiceIdentity} from './campaignIdentity.js';
import {REST_PRICE,restQuote} from './restDays.js';
import {pulseTrace} from './pulseTrace.js';
const reasons={'funds':'Fondos insuficientes.','healthy':'No necesita tratamiento.','active-run':'No disponible durante una operación activa.','inactive-operative':'Operativo fuera de la plantilla.','stale':'El presupuesto ha cambiado. Revisa el expediente.','storage':'No se pudo guardar el tratamiento.'};
export function createClinicView(el,{getPatients,getWallet,quote,treat,rest=null,onChange,photo}){
 const dialog=el('mercenary-clinic'),list=el('clinic-patients'),status=el('clinic-status');
 const bed=document.createElement('button');bed.type='button';bed.id='clinic-rest';bed.textContent='Descansar dos días · '+REST_PRICE+' €';if(rest)status.before(bed);
 bed.onclick=()=>{const result=rest(restQuote(getWallet()).clock);status.textContent=result.accepted?'Dos días sin salir. Fuera, nadie ha esperado.':reasons[result.reason]??'Ahora no puede ser.';if(result.accepted)onChange();refresh();};
 function refresh(){
  if(rest){const plan=restQuote(getWallet());bed.hidden=plan.reason==='rested'||plan.reason==='active-run';bed.disabled=!plan.ok;}
  el('clinic-balance').textContent='Fondos disponibles · '+getWallet().balance+' €';
  const patients=getPatients();
  list.replaceChildren(...patients.map(patient=>{
   const id=campaignServiceIdentity(patient),offer=quote(id),sheet=document.createElement('article');
   sheet.className='clinic-file';sheet.dataset.clinicPatient=id;sheet.tabIndex=-1;
   const name=document.createElement('h3'),health=document.createElement('p'),meter=document.createElement('progress'),note=document.createElement('p');
   name.textContent=patient.name;
   sheet.dataset.condition=patient.missing>0||patient.limbs?'recovery':'ready';
   const stamp=document.createElement('span');stamp.className='clinic-stamp';stamp.textContent=patient.missing>0||patient.limbs?'EN RECUPERACIÓN':'APTO';name.append(stamp);
   health.textContent=patient.hp+'/'+patient.maxHp+' HP';
   meter.max=patient.maxHp;meter.value=patient.hp;meter.setAttribute('aria-label','Salud disponible de '+patient.name);
   note.textContent=offer.ok?'Recuperación completa · +'+offer.missing+' HP'+(offer.injury?' · '+limbWords(patient).join(', '):''):reasons[offer.reason]??'Tratamiento no disponible.';
   health.className='clinic-health';note.className='clinic-note';
   const face=photo?.(id);if(face){face.className='clinic-photo';sheet.append(face);}
   sheet.append(name,health,pulseTrace(patient.hp,patient.maxHp),meter,note);
   if(offer.ok||offer.reason==='funds'){
    const button=document.createElement('button');button.type='button';button.dataset.clinicTreat=id;
    button.textContent='Tratar · '+offer.cost+' €';button.disabled=!offer.ok;
    button.onclick=()=>{
     const result=treat(id,offer);
     status.textContent=result.accepted?patient.name+' · +'+result.healed+' HP'+(offer.injury?' · Lesiones tratadas':'')+' · '+result.cost+' € abonados.':reasons[result.reason]??'No se pudo completar el tratamiento.';
     if(result.accepted)onChange();
     refresh();
     [...list.children].find(node=>node.dataset.clinicPatient===id)?.focus({preventScroll:true});
    };
    sheet.append(button);
   }
   return sheet;
  }));
  if(!patients.length)list.textContent='Plantilla no disponible. Revisa el guardado antes de tratar a un operativo.';
 }
 return {open(){status.textContent='';refresh();dialog.showModal();}};
}
