import {recruitmentContacts} from './mercenaryRecruitment.js';
import {contactStartingAptitudes,recruitmentBlockMessage} from './personnelView.js';
import {temporaryFee} from './temporaryHire.js';
const panels=new WeakMap();
export function renderTemporaryHire(anchor,{wallet,job,visible,quote,sign,cancel}){
 let panel=panels.get(anchor);
 if(!panel){
  const doc=anchor.ownerDocument,details=doc.createElement('details'),summary=doc.createElement('summary'),label=doc.createElement('label'),select=doc.createElement('select'),note=doc.createElement('p'),action=doc.createElement('button'),status=doc.createElement('p');
  details.id='briefing-temporary-hire';details.className='dossier-journal';summary.textContent='Especialista para este encargo';label.textContent='Mercenario ';select.setAttribute('aria-label','Especialista temporal');label.append(select);action.type='button';status.setAttribute('role','status');details.append(summary,label,note,action,status);anchor.after(details);
  panel={details,summary,label,select,note,action,status,key:null};panels.set(anchor,panel);
 }
 const {details,summary,select,label,note,action,status}=panel,lease=wallet.temporaryHire;
 details.hidden=!visible||!job&&!lease;
 if(details.hidden)return;
 const key=lease?.jobId??job?.id;if(panel.key!==key){panel.key=key;status.textContent='';}
 if(lease){
  const profile=recruitmentContacts.find(p=>p.id===lease.id);summary.textContent='Especialista reservado · '+(profile?.alias??lease.id);label.hidden=true;details.open=true;
  note.textContent=job?.id===lease.jobId?'Debe ocupar una de las dos plazas. El contrato acaba al liquidar este golpe, incluso si falla.':'Reservado para otro encargo. Cancela la reserva antes de desplegar aquí.';
  action.textContent='Cancelar reserva · recuperar '+lease.cost+' €';action.disabled=wallet.issued!==wallet.settled;
  action.onclick=()=>{const result=cancel();status.textContent=result.accepted?'Reserva cancelada.':'No se pudo cancelar la reserva.';};return;
 }
 summary.textContent='Especialista para este encargo';label.hidden=false;
 const options=recruitmentContacts.map(profile=>({profile,quote:quote(profile.id)})),selected=select.value;
 select.replaceChildren(...options.map(({profile,quote})=>{const option=new Option(profile.alias+' · '+profile.trade+' · '+temporaryFee(profile)+' €',profile.id);option.disabled=!quote.ok;return option;}));
 if(options.some(o=>o.profile.id===selected&&o.quote.ok))select.value=selected;
 else select.value=options.find(o=>o.quote.ok)?.profile.id??'';
 const refresh=()=>{
  const selected=options.find(o=>o.profile.id===select.value),apt=selected&&contactStartingAptitudes(selected.profile.id);
  note.textContent=selected?'Aptitudes: '+(apt.map(a=>a.name+' '+a.value).join(' · ')||selected.profile.trade)+'. Una plaza, un encargo. El equipo sale del almacén de la compañía.':'No hay especialistas disponibles. '+recruitmentBlockMessage(options[0]?.quote.reason);
  action.textContent=selected?'Reservar · '+selected.quote.cost+' €':'Reservar';action.disabled=!selected?.quote.ok;
  action.onclick=()=>{if(!selected?.quote.ok)return;const result=sign(selected.profile.id,selected.quote);status.textContent=result.accepted?'Especialista reservado.':recruitmentBlockMessage(result.reason);};
 };select.onchange=refresh;refresh();
}
