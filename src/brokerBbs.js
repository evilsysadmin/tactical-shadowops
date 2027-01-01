import {BROKERS,brokerKnown,brokerCities} from './brokers.js';
import {brokerRequestCatalog,matchBrokerRequest,sanitizeRequestText,requestMessages,requestTrust,requestedOffer} from './brokerRequests.js';
import {RIVALS,rivalMessages,rivalsKnown,rivalsLeft} from './rivalCrew.js';
import {SIDE_JOBS} from './mercenarySideJobs.js';
import './brokerBbs.css';
const kinds=[['magazine','Cargadores'],['ammo','Munición'],['weapon','Armas'],['accessory','Accesorios']];
const NEXO={id:'nexo',name:'Joaquim',markup:1.3,condition:[45,85]};
export function createBrokerBbs({wallet,quote,order,dismiss,read,openBroker,openJobs=null,sender=()=>'',host,story,doc=document}){
 const make=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const shell=make('article',null,'bbs'),header=make('header',null,'bbs-bar'),body=make('div',null,'broker-bbs-body');shell.id='broker-bbs';shell.setAttribute('aria-label','Terminal BBS');header.append(make('strong','SHADOW BBS'),make('span','NODO PRIVADO · 2400 bps'));
 // The job thread is the page's own markup: it moves into the terminal and stays there.
 const rooms=make('nav',null,'bbs-rooms'),thread=make('section',null,'broker-bbs-thread'),jobs=make('section',null,'bbs-operations');rooms.setAttribute('aria-label','Contactos BBS');jobs.append(...story);body.append(rooms,jobs,thread);shell.append(header,body);host.prepend(shell);
 let selected='operations',kind='magazine',requestText='',message='';
 const button=(label,action)=>{const b=make('button',label);b.type='button';b.onclick=action;return b;};
 const go=id=>openBroker(id);
 function render(){
  const w=wallet(),contacts=[NEXO,...BROKERS.filter(b=>!b.desk&&b.known(w))],messages=requestMessages(w),operations=selected==='operations',others=selected==='puntuales'&&rivalsKnown(w),broker=contacts.find(b=>b.id===selected)??contacts[0];if(!operations&&!others)selected=broker.id;
  const keep=rooms.contains(doc.activeElement);rooms.replaceChildren();
  // The jobs are on the table, not in here; whoever writes about one is a contact.
  if(openJobs){const b=button('Encargos',()=>openJobs());b.dataset.room='jobs';rooms.append(b);}
  {const b=button(sender()||'Mensajes',()=>{selected='operations';render();});b.dataset.room='story';b.setAttribute('aria-pressed',String(operations));rooms.append(b);}
  for(const contact of contacts){const unread=messages.filter(m=>m.broker===contact.id&&!m.read).length,b=button(contact.name+(unread?' · '+unread:''),()=>{selected=contact.id;requestText='';message='';render();if(unread)read();});b.toggleAttribute('data-unread',unread>0);b.setAttribute('aria-pressed',String(selected===contact.id));rooms.append(b);}
  if(brokerKnown(w,'quiroga'))rooms.append(button('betran · La Garita',()=>go('quiroga')));
  const gloats=rivalsKnown(w)?rivalMessages(w,id=>SIDE_JOBS.find(j=>j.id===id)?.title):[];
  if(gloats.length||others){const b=button(RIVALS.name,()=>{selected='puntuales';message='';render();});b.toggleAttribute('data-unread',!others&&Math.floor(gloats.at(-1)?.run??-1)===w.settled);b.setAttribute('aria-pressed',String(others));rooms.append(b);}
  jobs.hidden=!operations;thread.hidden=operations;thread.replaceChildren();
  if(others){
   thread.append(make('h3','/msg '+RIVALS.name));
   for(const m of gloats){const p=make('p',null,'broker-bbs-message');p.append(make('b','<'+m.from+'>','bbs-rival'),make('span',m.text));thread.append(p);}
   thread.append(make('p',rivalsLeft(w).length?'*** No aceptan respuestas.':'*** Usuarios desconectados.','bbs-state'));
  }else if(!operations){thread.append(make('h3','/msg '+broker.name));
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
  if(keep)rooms.querySelector('[aria-pressed=true]')?.focus();
 }
 render();
 return {open(){selected='operations';render();},refresh:render};
}
