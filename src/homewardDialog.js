import {gunLook} from './weaponWear.js';
import {assetUrl} from './assetUrl.js';
import {crossingRisk} from './heat.js';
import {homewardContact,homewardGuns,knownRecord} from './economy.js';
import {contactPrice} from './cityContacts.js';
import {weaponDefinition} from './loadout.js';
import {papersButton} from './papersButton.js';
import {papersWorn} from './passports.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import './borderStop.css';
// The last bridge before the border, with the engine running.
export function rideHome(record,{cross,craft=50,papers=null,done},doc=document){
 const home=record.mercenary.homeward,guns=homewardGuns(record),contact=homewardContact(record),fate=new Map(),fates=contact?['keep','sell','river']:['keep','river'],of=g=>fate.get(g.serial)??'keep',those=f=>guns.filter(g=>of(g)===f).map(g=>g.serial);
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const name=g=>g.nickname||weaponDefinition(g.model).name;
 const dialog=make('dialog','border-scene');dialog.id='homeward';dialog.setAttribute('aria-labelledby','homeward-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/river-v1.webp')+'")');
 const copy=make('div','border-copy'),title=make('h2','',home.heat>=20?'Os buscan en '+home.city:'Antes de salir de '+home.city),row=make('div'),risk=make('p','homeward-risk'),odds=make('b'),choices=make('div','border-choices');title.id='homeward-title';row.id='homeward-guns';
 risk.setAttribute('role','status');risk.append(odds,make('span','','de que os paren'));
 // Nobody is told their gun has a past they never looked up.
 const past=g=>{const k=knownRecord(record,g);return !k?'':k.level?'Antecedentes '+k.level+'/10':'Limpia';};
 const paint=()=>{const kept=guns.filter(g=>of(g)==='keep'),n=crossingRisk(home,kept.map(g=>g.model),craft,papersWorn(record));odds.textContent=n+' %';risk.toggleAttribute('data-safe',n===0);};
 const who=make('div');const paintWho=()=>{const b=papers&&papersButton(record,id=>{const r=papers(id);if(r.accepted)record=r.record;paintWho();paint();who.firstChild?.focus();},doc);who.replaceChildren(...(b?[b]:[]));};paintWho();
 for(const g of guns){
  const b=make('button'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model),state=make('span');b.type='button';b.dataset.serial=String(g.serial);if(g.traced)b.dataset.traced='';
  art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0,gunLook(g),g.serial);
  const show=()=>{const f=of(g);b.dataset.fate=f;state.textContent=f==='river'?'Al río':f==='sell'?contact.name+' · +'+contactPrice(g)+' €':g.traced?'Dejó casquillos':past(g);};
  b.onclick=()=>{fate.set(g.serial,fates[(fates.indexOf(of(g))+1)%fates.length]);show();paint();};b.append(art,make('strong','',name(g)),state);show();row.append(b);
 }
 const go=make('button');go.type='button';go.dataset.homeward='cross';go.append(make('strong','',home.watch?'Cruzar la frontera':'Volver a Barcelona'));
 go.onclick=()=>{
  const r=cross(those('river'),those('sell'));if(!r.accepted){dialog.close();return;}
  title.textContent=r.caught?'Os han parado':'Estáis en casa';
  const taken=r.seized.map(name).join(', '),line=make('p','border-line',r.caught?(r.hot?'«Esta pistola ya la conocemos. Sus casquillos también.»':'«Esto se queda aquí. Y ustedes, a pagar.»'):r.risk?'Nadie mira la furgoneta dos veces.':home.watch?'Os registran hasta las ruedas. No hay nada que encontrar.':'Llegáis a Barcelona sin controles de frontera.');
  if(r.hot&&weaponDefinition(r.seized.find(g=>g.hot).model).category!=='pistols')line.textContent='«Esta arma ya la conocemos. Sus casquillos también.»';
  if(r.hot&&!r.seized.some(g=>g.traced))line.textContent='«Este número tiene historia. Y no es bonita.»';
  const cost=[r.earned&&contact.name+' paga +'+r.earned+' €',taken&&'Se quedan: '+taken,r.fine&&(r.hot?'Abogado y multa':'Multa')+': −'+r.fine+' €',r.papers&&'Esos nombres ya no valen',r.hot&&'Reputación −4'].filter(Boolean).join(' · ');
  who.remove();how.remove();dialog.querySelectorAll('.homeward-call,.homeward-contact').forEach(n=>n.remove());row.replaceWith(line);risk.replaceWith(make('p','border-seen',cost));go.replaceChildren(make('strong','','Seguir'));go.onclick=()=>dialog.close();go.dataset.homeward='done';dialog.dataset.settled='';go.focus();
 };
 if(contact){const call=make('button','homeward-call','Llamar a '+contact.name),reply=make('p','homeward-contact','');call.type='button';reply.hidden=true;call.onclick=()=>{reply.hidden=false;reply.textContent=contact.name+' · '+contact.line+' Puede quedarse las armas marcadas para venta.';};copy.append(call,reply);}
 const how=make('p','homeward-contact','Pulsa cada arma para elegir si '+(contact?'la llevas, la tiras al río o se la vendes a tu contacto.':'la llevas o la tiras al río.'));copy.append(how);
 choices.append(go);dialog.addEventListener('cancel',e=>{if(!('settled' in dialog.dataset))e.preventDefault();});dialog.addEventListener('close',()=>{dialog.remove();done();});
 copy.prepend(make('small','',home.watch?'Último puente antes de la frontera':'Antes de volver a Barcelona'),title);copy.append(row,who,risk,choices);dialog.append(copy);doc.body.append(dialog);paint();dialog.showModal();go.focus();return dialog;
}
