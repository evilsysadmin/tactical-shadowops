import {BROKERS,brokerKnown,brokerCities} from './brokers.js';
import {brokerRequestCatalog,matchBrokerRequest,sanitizeRequestText,requestMessages,requestTrust,requestedOffer} from './brokerRequests.js';
import './brokerBbs.css';
const kinds=[['magazine','Cargadores'],['ammo','Munición'],['weapon','Armas'],['accessory','Accesorios']];
const NEXO={id:'nexo',name:'Joaquim',markup:1.3,condition:[45,85]};
export function createBrokerBbs({wallet,quote,order,dismiss,read,openBroker,openCasebook,readCasebook,focus,doc=document}){
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const dialog=make('dialog',null,'broker-bbs'),shell=make('article',null,'bbs'),header=make('header',null,'bbs-bar'),close=make('button','Cerrar'),body=make('div',null,'broker-bbs-body');dialog.id='broker-bbs';dialog.setAttribute('aria-label','Portátil BBS');close.type='button';close.onclick=()=>dialog.close();header.append(make('strong','SHADOW BBS'),make('span','NODO PRIVADO · 2400 bps'),close);shell.append(header,body);dialog.append(shell);doc.body.append(dialog);
 let selected='nexo',kind='magazine',requestText='',message='';
 const button=(label,action)=>{const b=make('button',label);b.type='button';b.onclick=action;return b;};
 const go=id=>{dialog.close();openBroker(id);};dialog.addEventListener('close',()=>focus?.());
 function render(){
  const w=wallet(),contacts=[NEXO,...BROKERS.filter(b=>!b.desk&&b.known(w))],messages=requestMessages(w),story=selected==='operations'&&readCasebook,broker=contacts.find(b=>b.id===selected)??contacts[0];if(!story)selected=broker.id;
  const rooms=make('nav',null,'bbs-rooms');rooms.setAttribute('aria-label','Contactos BBS');
  for(const contact of contacts){const b=button(contact.name,()=>{selected=contact.id;requestText='';message='';render();});b.setAttribute('aria-pressed',String(selected===contact.id));rooms.append(b);}
  if(readCasebook){const b=button('Canal de operaciones',()=>{selected='operations';render();});b.setAttribute('aria-pressed',String(!!story));rooms.append(b);}
  if(brokerKnown(w,'quiroga'))rooms.append(button('betran · La Garita',()=>go('quiroga')));
  else rooms.append(make('small','betran · Sin conexión'));
  const thread=make('section',null,'broker-bbs-thread');
  if(story){const book=readCasebook();thread.append(make('h3','/join operaciones'),make('p','<'+book.main.title+'> '+book.main.text));for(const group of book.cases){const row=group.rows.find(r=>r.state==='available');if(row)thread.append(make('p','<'+group.title+'> '+row.title+' · '+row.text));}for(const fallout of book.fallouts)thread.append(make('p','<'+fallout.title+'> '+fallout.text));if(openCasebook)thread.append(button('Abrir expedientes',()=>{dialog.close();openCasebook();}));}
  else{thread.append(make('h3','/msg '+broker.name));
  const history=messages.filter(m=>m.broker===broker.id);
  for(const m of history){if(m.message)thread.append(make('p','<tú> '+m.message));const p=make('p',null,'broker-bbs-message');p.append(make('b',m.found?'OK':'KO',m.found?'bbs-ok':'bbs-ko'),make('span',`<${broker.name}> ${m.found?'Lo tengo. Pasa por el mostrador.':'No lo he conseguido.'} ${m.label}. · Operación ${m.requested+1}`));thread.append(p);}
  const pending=w.supplyRequests?.active?.[broker.id],found=requestedOffer(w,broker.id);
  if(pending&&!found){if(pending.message)thread.append(make('p','<tú> '+pending.message));const item=brokerRequestCatalog(w,broker).find(o=>o.kind===pending.kind&&o.id===pending.item);thread.append(make('p','<'+broker.name+'> Te lo busco. Después del próximo golpe te digo algo.'),make('p',(pending.quantity??1)+' × '+(item?.label??pending.item)+' · Búsqueda pagada: '+pending.fee+' €'));}
  if(found){thread.append(make('p',found.label+' · reservado por '+found.price+' €'),button('Ir al mostrador de '+broker.name,()=>go(broker.id)),button('Renunciar al material',()=>{dismiss(broker.id);render();}));}
  if(!pending){
   const eligible=requestTrust(w,broker)>=(broker.id==='nexo'?2:1);
   if(!eligible)thread.append(make('p','<'+broker.name+'> Todavía no te conozco lo suficiente para buscarte cosas.'));
   else{
    const form=make('div',null,'broker-bbs-order'),categories=make('select'),input=make('input'),quantity=make('select'),label=make('p'),send=button('Enviar petición',()=>{});
    categories.setAttribute('aria-label','Tipo de material');input.setAttribute('aria-label','Mensaje al broker');input.placeholder='Escribe el nombre o modelo que buscas…';input.maxLength=160;input.value=requestText;quantity.setAttribute('aria-label','Cantidad');for(let n=1;n<=(kind==='weapon'?1:3);n++)quantity.append(new Option(String(n)+' unidad(es)',String(n)));quantity.hidden=kind==='weapon';
    for(const [id,title] of kinds)categories.append(new Option(title,id));categories.value=kind;
    function update(){requestText=sanitizeRequestText(input.value);const found=matchBrokerRequest(w,broker,kind,requestText),q=found?quote(broker.id,kind,found.id,Number(quantity.value)):null;label.textContent=q?.fee?`<${broker.name}> ${found.label}. Búsqueda ${q.fee} € · Si aparece, ${q.price} €. Sin garantías. Respuesta tras el próximo encargo.`:requestText?`<${broker.name}> No reconozco esa pieza. Dime el modelo exacto.`:'Escribe qué material estás buscando.';send.disabled=!q?.ok;send.onclick=()=>{if(!q?.ok)return;const result=order(broker.id,kind,found.id,{...q,message:requestText});message=result.accepted?'Petición enviada.':'No se ha podido enviar la petición.';if(result.accepted)requestText='';render();};}
    categories.onchange=()=>{kind=categories.value;render();};input.oninput=update;quantity.onchange=update;update();form.append(categories,input,quantity,label,send);thread.append(form);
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
