import {assetUrl} from './assetUrl.js';
import {HOME_ZONE,MAX_BAGS,ZONES,awayFrom,localTime,travelQuote} from './travel.js';
import {MAX_CRATE,knownCarriers,parcelQuote} from './courier.js';
import {destinations} from './destinations.js';
import {HOME_CITY} from './brokers.js';
import {WANTED_AT} from './heat.js';
import {weaponDefinition} from './loadout.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import './borderStop.css';
import './travel.css';
const PER_PAGE=6,REPLIES=Object.freeze({funds:'No os llega para el billete.',stale:'El equipaje ha cambiado.',deployed:'Hay una operación en curso.',homeward:'Antes hay que cruzar la frontera.'});
// The departures board of a night station: pick a town, pack, go.
export function openTravel(record,{city=null,carried=[],craft=50,go,done=()=>{}},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const from=awayFrom(record),owned=record.weaponInstances?.items??[],serials=new Set(from?owned.map(g=>g.serial):carried.filter(s=>owned.some(g=>g.serial===s)).slice(0,MAX_BAGS)),crate=new Set(),carriers=knownCarriers(record),places=from?[]:destinations(record),shown=from?[HOME_CITY]:places.map(d=>d.city);
 let carrier=carriers[0].id,packing='bag';
 let to=from?HOME_CITY:shown.includes(city)?city:shown[0],page=0;
 const dialog=make('dialog','border-scene');dialog.id='travel';dialog.setAttribute('aria-labelledby','travel-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/hall-v1.webp')+'")');
 const copy=make('div','border-copy'),head=make('header','travel-head'),title=make('h2','',from?'Volver a casa':'Salidas'),shut=make('button','travel-shut','Cerrar'),board=make('ol','travel-board'),pack=make('section','travel-pack'),bags=make('div','travel-bags'),pager=make('nav','travel-pager'),where=make('div','travel-where'),post=make('div','travel-post'),foot=make('footer','travel-foot'),sum=make('p','travel-sum'),leave=make('button','travel-go');
 title.id='travel-title';shut.type=leave.type='button';leave.dataset.travelGo='';sum.setAttribute('role','status');shut.onclick=()=>dialog.close();head.append(title,make('p','travel-purse',record.balance+' CR'),shut);
 const rows=shown.map(name=>{
  const li=make('li'),b=make('button','travel-row'),zone=from?HOME_ZONE:ZONES[name],quote=travelQuote(from??name),there=places.find(d=>d.city===name);
  b.type='button';b.dataset.city=name;const clock=make('time','',localTime(zone));
  b.append(clock,make('strong','',name.toUpperCase()),make('span','travel-who',[there?.broker?.name,there?.job&&'Encargo'].filter(Boolean).join(' · ')),make('span','travel-way',quote.way),make('b','',(from?Math.min(record.balance,quote.back):quote.total)+' CR'));
  b.onclick=()=>{to=name;sum.dataset.trouble='';paint();};li.append(b);board.append(li);return {b,name,clock,zone};
 });
 const order=[...owned].sort((a,b)=>Number(serials.has(b.serial))-Number(serials.has(a.serial))),pages=Math.max(1,Math.ceil(order.length/PER_PAGE));
 if(!shown.length)board.append(make('li','travel-none','Nadie os espera en ninguna parte.'));
 const crated=()=>owned.filter(g=>crate.has(g.serial)).map(g=>g.model),parcelNow=id=>crate.size?parcelQuote(id,from??to,crated(),{heat:record.mercenary?.heat?.[from??to]??0,craft}):null;
 const tripNow=()=>from?{total:Math.min(record.balance-(parcelNow(carrier)?.price??0),travelQuote(from).back)}:!to?{total:0}:travelQuote(to,owned.filter(g=>serials.has(g.serial)).map(g=>g.model),craft);
 const quoteNow=()=>{const trip=tripNow(),sent=parcelNow(carrier);return {...trip,total:Math.max(0,trip.total)+(sent?.price??0)};};
 function paintBags(){
  bags.replaceChildren(...order.slice(page*PER_PAGE,(page+1)*PER_PAGE).map(g=>{
   const b=make('button','travel-gun'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model),on=(packing==='bag'?serials:crate).has(g.serial),other=(packing==='bag'?crate:serials).has(g.serial);b.type='button';b.dataset.serial=String(g.serial);b.setAttribute('aria-pressed',String(on));b.dataset.in=serials.has(g.serial)?'bag':crate.has(g.serial)?'crate':'';b.disabled=from?packing==='bag'?on:!on&&crate.size>=MAX_CRATE:!on&&(packing==='bag'?serials.size>=MAX_BAGS:crate.size>=MAX_CRATE);
   art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0);
   b.append(art,make('strong','',g.nickname||weaponDefinition(g.model).name));b.onclick=()=>{const mine=packing==='bag'?serials:crate,rest=packing==='bag'?crate:serials;if(on){mine.delete(g.serial);if(from)rest.add(g.serial);}else{mine.add(g.serial);if(other)rest.delete(g.serial);}sum.dataset.trouble='';paint();bags.querySelector('[data-serial="'+g.serial+'"]')?.focus();};return b;
  }));
  where.replaceChildren(...[['bag',from?'A mano':'Equipaje',serials.size,MAX_BAGS],['crate','Por transportista',crate.size,MAX_CRATE]].map(([id,text,n,most])=>{const b=make('button','',text);b.type='button';b.dataset.pack=id;b.setAttribute('aria-pressed',String(packing===id));b.append(make('b','',from&&id==='bag'?String(n):n+'/'+most));b.onclick=()=>{packing=id;paint();where.querySelector('[data-pack='+id+']')?.focus();};return b;}));
  post.hidden=packing!=='crate'||!order.length;post.replaceChildren(...carriers.map(c=>{const b=make('button','travel-carrier'),q=parcelNow(c.id);b.type='button';b.dataset.carrier=c.id;b.setAttribute('aria-pressed',String(carrier===c.id));b.append(make('strong','',c.name),make('span','',q?q.price+' CR':'—'),make('em','',q?q.risk+' %':'—'));b.title='Coste y riesgo de que abran la caja';b.onclick=()=>{carrier=c.id;paint();post.querySelector('[data-carrier='+c.id+']')?.focus();};return b;}));
  if(!order.length)bags.append(make('p','travel-none','Ni un hierro que llevar.'));
  const step=(text,label,d)=>{const b=make('button','',text);b.type='button';b.setAttribute('aria-label',label);b.disabled=page+d<0||page+d>=pages;b.onclick=()=>{page+=d;paintBags();};return b;};
  pager.replaceChildren(...(pages>1?[step('‹','Anteriores',-1),make('span','',page+1+'/'+pages),step('›','Siguientes',1)]:[]));
 }
 function paint(){
  for(const r of rows)r.b.setAttribute('aria-pressed',String(r.name===to));
  const quote=quoteNow(),short=record.balance<quote.total,hot=(record.mercenary?.heat?.[from??to]??0)>=WANTED_AT;
  sum.textContent=sum.dataset.trouble||(short?REPLIES.funds:hot?'Allí os buscan.':quote.hiding?'Esconder el hierro: '+quote.hiding+' CR':from?'':serials.size||crate.size?'':'Sin armas. Ya encontraréis algo allí.');sum.toggleAttribute('data-alert',!!sum.dataset.trouble||short||hot);
  leave.disabled=short||!to;leave.hidden=!to;leave.replaceChildren(make('strong','',(from?'Volver a ':'Viajar a ')+to),make('span','',quote.total+' CR'));paintBags();
 }
 leave.onclick=()=>{const r=go(from?null:to,[...serials],crate.size?{carrier,serials:[...crate]}:null);if(r.accepted){dialog.close();return;}sum.dataset.trouble=REPLIES[r.reason]??'Hoy no sale.';paint();};
 const tick=setInterval(()=>{for(const r of rows)r.clock.textContent=localTime(r.zone);},15000);
 dialog.addEventListener('close',()=>{clearInterval(tick);dialog.remove();done();});
 pack.append(where,bags,pager,post);foot.append(sum,leave);copy.append(head,board,pack,foot);dialog.append(copy);doc.body.append(dialog);dialog.dataset.back=String(!!from);paint();dialog.showModal();(rows.find(r=>r.name===to)?.b??leave).focus();return dialog;
}
// The bad news waiting at the other end.
export function openedCrate(parcel,done=()=>{},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog','border-scene'),copy=make('div','border-copy'),ok=make('button','travel-go','Mala suerte'),title=make('h2','','La caja no ha llegado');dialog.id='opened-crate';title.id='opened-crate-title';dialog.setAttribute('aria-labelledby',title.id);
 dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/hall-v1.webp')+'")');ok.type='button';ok.onclick=()=>dialog.close();
 const guns=make('ul','opened-guns');guns.append(...parcel.lost.map(g=>{const li=make('li'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model);art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0);li.append(art,make('strong','',g.nickname||weaponDefinition(g.model).name));return li;}));
 copy.append(title,make('p','',parcel.carrier+': alguien la abrió por el camino.'+(parcel.heat?' Una de ellas ya la buscaban.':'')),guns,ok);dialog.append(copy);dialog.addEventListener('close',()=>{dialog.remove();done();});doc.body.append(dialog);dialog.showModal();ok.focus();return dialog;
}
