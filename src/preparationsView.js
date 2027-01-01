import {errandsFor,prepFor,prepOffers,prepQuote} from './preparations.js';
const panels=new WeakMap();
export function renderPreparations(anchor,{wallet,key,sim,job=null,visible,allowed,buy}){
 const doc=anchor.ownerDocument;let panel=panels.get(anchor);
 if(!panel){
  const details=doc.createElement('details'),summary=doc.createElement('summary'),list=doc.createElement('div'),status=doc.createElement('p');
  details.className='dossier-journal';details.id='briefing-preparations';list.className='prep-list';status.setAttribute('role','status');details.append(summary,list,status);
  (doc.getElementById('briefing-nexo-intel')??anchor).after(details);panel={details,summary,list,status,key:null};panels.set(anchor,panel);
 }
 const offers=visible?prepOffers(sim):[],mine=prepFor(wallet,key);const errands=visible?errandsFor(wallet,job):[];panel.details.hidden=!offers.length&&!mine&&!errands.length;if(panel.details.hidden)return;
 if(panel.key!==key){panel.key=key;panel.status.textContent='';}
 panel.summary.textContent='Preparar el golpe'+(mine?' · '+mine.label:'');
 const before=errands.map(e=>{const row=doc.createElement('p'),note=doc.createElement('span');row.className='prep-row';row.dataset.errand=e.id;note.textContent=e.success?'✓ '+e.label:'✗ '+e.title.split(' · ').at(-1)+' · Están sobre aviso';row.append(note);return row;});
 panel.list.replaceChildren(...before,...(mine?[mine]:offers).map(item=>{
  const row=doc.createElement('p'),note=doc.createElement('span');row.className='prep-row';note.textContent=item.note;
  if(mine){row.append(note);return row;}
  const quote=prepQuote(wallet,key,item.id),button=doc.createElement('button');button.type='button';button.dataset.prep=item.id;button.textContent=item.label+' · '+item.cost+' €';button.disabled=!allowed||!quote.ok;
  button.onclick=()=>{const result=buy(key,item.id);panel.status.textContent=result.accepted?'':({funds:'Fondos insuficientes.',stale:'La configuración ha cambiado.',complete:'Ya hay algo preparado para esta noche.'}[result.reason]||'Ahora no puede ser.');};
  row.append(button,note);return row;
 }));
}
