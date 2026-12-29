import {assetUrl} from './assetUrl.js';
import {landladyNote,monthlyBill} from './upkeep.js';
import './rentLetter.css';
// The landlady's envelope, open on the table under the lamp.
export function openRentLetter({read,pay,done=()=>{}},doc=document){
 if(doc.getElementById('rent-letter'))return null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog','rent-letter');dialog.id='rent-letter';dialog.setAttribute('aria-labelledby','rent-title');dialog.style.setProperty('--rent-table','url("'+assetUrl('/art/hideout/rent-table-v1.webp')+'")');
 const sheet=make('div','rent-sheet'),title=make('h2','','Los gastos del mes'),list=make('dl'),note=make('p','rent-note'),safe=make('p','rent-safe'),actions=make('div','rent-actions');title.id='rent-title';safe.setAttribute('role','status');
 const paint=()=>{
  const wallet=read(),bill=monthlyBill(wallet);if(!bill.months){dialog.close();return;}
  list.replaceChildren(...[...bill.items.map(i=>[i.label,i.cost]),...(bill.months>1?[[bill.months+' meses a deber','×'+bill.months]]:[]),['Total',bill.total]].flatMap(([label,cost],i,all)=>{const row=make('div',i===all.length-1?'rent-total':'');row.append(make('dt','',label),make('dd','',typeof cost==='number'?cost+' €':cost));return [row];}));
  note.textContent=landladyNote(bill.months);safe.replaceChildren(make('span','','En la caja'),make('b','',wallet.balance.toLocaleString('es-ES')+' €'));
  const offer=(months,label)=>{const cost=bill.month*months,b=make('button','rent-pay');b.type='button';b.dataset.months=String(months);b.disabled=wallet.balance<cost;b.append(make('strong','',label),make('span','',cost+' €'));b.onclick=()=>{pay(months,cost);paint();};return b;};
  const later=make('button','rent-later');later.type='button';later.append(make('strong','','Ya se lo daré'));later.onclick=()=>dialog.close();
  actions.replaceChildren(offer(bill.months,bill.months>1?'Pagar todo':'Pagar'),...(bill.months>1?[offer(1,'Pagar un mes')]:[]),later);
  (actions.querySelector('button:not(:disabled)')??later).focus();
 };
 sheet.append(title,list,note);dialog.append(sheet,safe,actions);dialog.addEventListener('close',()=>{dialog.remove();done();});doc.body.append(dialog);dialog.showModal();paint();return dialog;
}
