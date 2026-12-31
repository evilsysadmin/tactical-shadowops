import {BROKERS,brokerKnown,brokerCities} from './brokers.js';
import {brokerRequestCatalog,requestMessages,requestTrust,requestedOffer} from './brokerRequests.js';
import './brokerBbs.css';
const kinds=[['magazine','Cargadores'],['ammo','Munición'],['weapon','Armas'],['accessory','Accesorios']];
const NEXO={id:'nexo',name:'Joaquim',markup:1.3,condition:[45,85]};
export function createBrokerBbs({wallet,quote,order,dismiss,read,openBroker,openCasebook,readCasebook,focus,doc=document}){
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const dialog=make('dialog',null,'broker-bbs'),shell=make('article',null,'bbs'),header=make('header',null,'bbs-bar'),close=make('button','Cerrar'),body=make('div',null,'broker-bbs-body');dialog.id='broker-bbs';dialog.setAttribute('aria-label','Portátil BBS');close.type='button';close.onclick=()=>dialog.close();header.append(make('strong','SHADOW BBS'),make('span','NODO PRIVADO · 2400 bps'),close);shell.append(header,body);dialog.append(shell);doc.body.append(dialog);
 let selected='nexo',kind='magazine',selectedItem='',message='';
 const button=(label,action)=>{const b=make('button',label);b.type='button';b.onclick=action;return b;};
 const go=id=>{dialog.close();openBroker(id);};dialog.addEventListener('close',()=>focus?.());
 function render(){
  const w=wallet(),contacts=[NEXO,...BROKERS.filter(b=>!b.desk&&b.known(w))],messages=requestMessages(w),story=selected==='operations'&&readCasebook,broker=contacts.find(b=>b.id===selected)??contacts[0];if(!story)selected=broker.id;
  const rooms=make('nav',null,'bbs-rooms');rooms.setAttribute('aria-label','Contactos BBS');
  for(const contact of contacts){const b=button(contact.name,()=>{selected=contact.id;selectedItem='';message='';render();});b.setAttribute('aria-pressed',String(selected===contact.id));rooms.append(b);}
  if(readCasebook){const b=button('Canal de operaciones',()=>{selected='operations';render();});b.setAttribute('aria-pressed',String(!!story));rooms.append(b);}
  if(brokerKnown(w,'quiroga'))rooms.append(button('betran · La Garita',()=>go('quiroga')));
  else rooms.append(make('small','betran · Sin conexión'));
  const thread=make('section',null,'broker-bbs-thread');
  if(story){const book=readCasebook();thread.append(make('h3','/join operaciones'),make('p','<Black Ledger> '+book.main.text));for(const group of book.cases){const row=group.rows.find(r=>r.state==='available');if(row)thread.append(make('p','<'+group.title+'> '+row.title+' · '+row.text));}for(const fallout of book.fallouts)thread.append(make('p','<'+fallout.title+'> '+fallout.text));if(openCasebook)thread.append(button('Abrir expedientes',()=>{dialog.close();openCasebook();}));}
  else{thread.append(make('h3','/msg '+broker.name));
  const history=messages.filter(m=>m.broker===broker.id);
  for(const m of history){const p=make('p',null,'broker-bbs-message');p.append(make('b',m.found?'OK':'KO',m.found?'bbs-ok':'bbs-ko'),make('span',`<${broker.name}> ${m.found?'Lo tengo. Pasa por el mostrador.':'No lo he conseguido.'} ${m.label}. · Operación ${m.requested+1}`));thread.append(p);}
  const pending=w.supplyRequests?.active?.[broker.id],found=requestedOffer(w,broker.id);
  if(pending&&!found){const item=brokerRequestCatalog(w,broker).find(o=>o.kind===pending.kind&&o.id===pending.item);thread.append(make('p','<'+broker.name+'> Te lo busco. Después del próximo golpe te digo algo.'),make('p',(pending.quantity??1)+' × '+(item?.label??pending.item)+' · Búsqueda pagada: '+pending.fee+' €'));}
  if(found){thread.append(make('p',found.label+' · reservado por '+found.price+' €'),button('Ir al mostrador de '+broker.name,()=>go(broker.id)),button('Renunciar al material',()=>{dismiss(broker.id);render();}));}
  if(!pending){
   const eligible=requestTrust(w,broker)>=(broker.id==='nexo'?2:1);
   if(!eligible)thread.append(make('p','<'+broker.name+'> Todavía no te conozco lo suficiente para buscarte cosas.'));
   else{
    const form=make('div',null,'broker-bbs-order'),categories=make('select'),items=make('select'),quantity=make('select'),label=make('p'),send=button('Enviar petición',()=>{});
    categories.setAttribute('aria-label','Tipo de material');items.setAttribute('aria-label','Material a buscar');quantity.setAttribute('aria-label','Cantidad');for(let n=1;n<=(kind==='weapon'?1:3);n++)quantity.append(new Option(String(n)+' unidad(es)',String(n)));quantity.hidden=kind==='weapon';
    const all=brokerRequestCatalog(w,broker);for(const [id,title] of kinds)if(all.some(o=>o.kind===id))categories.append(new Option(title,id));
    if(!all.some(o=>o.kind===kind))kind=categories.options[0]?.value??'';categories.value=kind;
    for(const o of all.filter(o=>o.kind===kind))items.append(new Option(o.label,o.id));if([...items.options].some(o=>o.value===selectedItem))items.value=selectedItem;selectedItem=items.value;
    function update(){const q=quote(broker.id,kind,items.value,Number(quantity.value));label.textContent=q.fee?`Búsqueda ${q.fee} € · Si aparece, ${q.price} €. Sin garantías. Respuesta tras el próximo encargo.`:'No hay material disponible en esta categoría.';send.disabled=!q.ok;send.onclick=()=>{const result=order(broker.id,kind,items.value,q);message=result.accepted?'Petición enviada.':'No se ha podido enviar la petición.';render();};}
    categories.onchange=()=>{kind=categories.value;selectedItem='';render();};items.onchange=()=>{selectedItem=items.value;update();};quantity.onchange=update;update();form.append(categories,items,quantity,label,send);thread.append(form);
   }
  }
  if(message)thread.append(make('p',message,'bbs-state'));}
  const inbox=make('section',null,'broker-bbs-inbox');inbox.append(make('h3','Buzón'));
  for(const m of messages){const contact=contacts.find(c=>c.id===m.broker);const b=button(`${m.found?'OK':'KO'} · ${contact?.name??m.broker} · ${m.label}`,()=>{selected=m.broker;render();});b.className=m.found?'bbs-ok':'bbs-ko';inbox.append(b);}
  if(!messages.length)inbox.append(make('p','Sin mensajes todavía.'));
  body.replaceChildren(rooms,thread,inbox);
 }
 return {open(){if(dialog.open)return;read();render();dialog.showModal();},refresh(){if(dialog.open)render();},dialog};
}
