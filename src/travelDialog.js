import {gameNow,hoursWords} from './gameClock.js';
import {dayWords,localDate,roadDelay,roadHours,skyIn} from './localSky.js';
import {wordsOf} from './weather.js';
import {gunLook} from './weaponWear.js';
import {assetUrl} from './assetUrl.js';
import {HOME_ZONE,MAX_BAGS,ZONES,awayFrom,cityPhoto,localTime,cheapestTrip,travelPasses,travelQuote} from './travel.js';
import {tripChance} from './borderStop.js';
import {concealWords,concealmentOf} from './concealment.js';
import {conditionWords,gripWords,reachWords,roundsWords} from './weaponSketch.js';
import {damageFigure} from './weaponConditionEffects.js';
import {rackCatalogueFacts,rackInspectionFacts} from './squadStockView.js';
import {MAX_CRATE,knownCarriers,parcelQuote} from './courier.js';
import {cityRoutes} from './jobExpenses.js';
import {destinations} from './destinations.js';
import {HOME_CITY} from './brokers.js';
import {papersButton} from './papersButton.js';
import {papersWorn} from './passports.js';
import {heatMark} from './heatMark.js';
import {WANTED_AT,crossingRisk} from './heat.js';
import {weaponDefinition} from './loadout.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import './borderStop.css';
import './travel.css';
const PASS=Object.freeze({open:['Por la aduana','A la vista, y que haya suerte'],bribe:['Untar en la aduana','Más hierro, más caro'],hidden:['Paso oculto','De noche y por el monte. El guía cobra fijo']});
const PER_PAGE=6,REPLIES=Object.freeze({funds:'No os llega para el billete.',stale:'El equipaje ha cambiado.',deployed:'Hay una operación en curso.',homeward:'Antes hay que cruzar la frontera.'});
// The departures board of a night station: pick a town, pack, go.
export function openTravel(record,{city=null,carried=[],craft=50,meet,go,papers=null,done=()=>{}},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const from=awayFrom(record),owned=record.weaponInstances?.items??[],serials=new Set(from?owned.map(g=>g.serial):carried.filter(s=>owned.some(g=>g.serial===s)).slice(0,MAX_BAGS)),crate=new Set(),carriers=knownCarriers(record),places=from?[]:destinations(record),shown=from?[HOME_CITY]:places.map(d=>d.city);
 let carrier=carriers[0].id,packing='bag';
 let pass='bribe',to=from?HOME_CITY:shown.includes(city)?city:shown[0],page=0;
 const dialog=make('dialog','border-scene');dialog.id='travel';dialog.setAttribute('aria-labelledby','travel-title');dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/hall-v1.webp')+'")');
 const copy=make('div','border-copy'),head=make('header','travel-head'),title=make('h2','',from?'Volver a casa':'Salidas'),shut=make('button','travel-shut','Cerrar'),board=make('ol','travel-board'),view=make('section','travel-view'),customs=make('div','travel-customs'),pack=make('section','travel-pack'),bags=make('div','travel-bags'),pager=make('nav','travel-pager'),where=make('div','travel-where'),post=make('div','travel-post'),foot=make('footer','travel-foot'),sum=make('p','travel-sum'),leave=make('button','travel-go');
 title.id='travel-title';shut.type=leave.type='button';leave.dataset.travelGo='';sum.setAttribute('role','status');shut.onclick=()=>dialog.close();head.append(title,make('p','travel-purse',record.balance+' €'),shut);
 // How they go: the usual way until somebody picks another, town by town.
 const chosen=new Map(),wayTo=town=>chosen.get(town)??cityRoutes(from??town)[0]?.way??null;
 const rows=shown.map(name=>{
  const li=make('li'),b=make('button','travel-row'),zone=from?HOME_ZONE:ZONES[name],quote=travelQuote(from??name),there=places.find(d=>d.city===name);
  b.type='button';b.dataset.city=name;
  b.append(make('strong','',name),make('b','',(from?Math.min(record.balance,cheapestTrip(from,true)):cheapestTrip(name))+' €'));
  b.onclick=()=>{to=name;sum.dataset.trouble='';paint();};li.append(b);board.append(li);return {b,name,zone,there,quote};
 });
 const order=[...owned].sort((a,b)=>Number(serials.has(b.serial))-Number(serials.has(a.serial))),pages=Math.max(1,Math.ceil(order.length/PER_PAGE));
 if(!shown.length)board.append(make('li','travel-none','Nadie os espera en ninguna parte.'));
 const crated=()=>owned.filter(g=>crate.has(g.serial)).map(g=>g.model),parcelNow=id=>crate.size?parcelQuote(id,from??to,crated(),{heat:record.mercenary?.heat?.[from??to]??0,craft}):null;
 const bagged=()=>owned.filter(g=>serials.has(g.serial)).map(g=>g.model),passes=()=>!to||from||!bagged().length||!travelQuote(to,[],craft,pass,wayTo(to)).watch?[]:travelPasses(to,!!places.find(d=>d.city===to)?.broker,wayTo(to));
 const tripNow=()=>from?{total:Math.min(record.balance-(parcelNow(carrier)?.price??0),travelQuote(from,[],craft,'bribe',wayTo(to)).back)}:!to?{total:0}:travelQuote(to,bagged(),craft,pass,wayTo(to));
 const quoteNow=()=>{const trip=tripNow(),sent=parcelNow(carrier);return {...trip,total:Math.max(0,trip.total)+(sent?.price??0)};};
 // The place itself, with whoever waits there. A gun under the pointer lays its tag on top.
 function paintView(){
  const row=rows.find(r=>r.name===to);view.replaceChildren();view.hidden=!row;if(!row)return;
  view.style.setProperty('--place','url("'+assetUrl(cityPhoto(to))+'")');
  const line=make('div','travel-line'),host=make('div','travel-host'),broker=row.there?.broker;const heat=record.mercenary?.heat?.[from??to]??0,roads=cityRoutes(from??to);
  line.setAttribute('role','group');line.setAttribute('aria-label','Transporte');line.append(...roads.map(r=>{
   const b=make('button','travel-way'),q=travelQuote(from??to,[],craft,'bribe',r.way),risk=from?bagged().length?crossingRisk({watch:r.watch,heat},bagged(),craft,papersWorn(record)):0:tripChance(to,bagged(),{heat,craft,pass,cover:papersWorn(record),way:r.way});
   b.type='button';b.dataset.way=r.way;b.setAttribute('aria-pressed',String(r.way===wayTo(to)));
   const mark=make('em','',risk+' %');mark.dataset.level=risk>=30?'high':risk>=12?'some':'low';mark.setAttribute('aria-label','Riesgo de que os paren: '+risk+' %');
   b.append(make('strong','',r.way),make('span','',hoursWords(roadHours(record,from??to,r.way))+(roadDelay(record,from??to,r.way)?' con retraso':'')+' · '+(from?Math.min(record.balance,q.back):q.total)+' €'),mark);
   b.onclick=()=>{chosen.set(to,r.way);sum.dataset.trouble='';paint();[...view.querySelectorAll('[data-way]')].find(n=>n.dataset.way===r.way)?.focus();};return b;
  }));
  if(broker){const face=make('img');face.alt='';face.src=assetUrl('/art/brokers/'+broker.id+'.webp');face.onerror=()=>face.remove();host.append(face,make('strong','',broker.name));}
  if(row.there?.job)host.append(make('em','','Hay trabajo'));const wanted=heatMark(record.mercenary?.heat?.[to]??0,doc);if(wanted)host.append(wanted);
  row.shown=make('time','',localTime(row.zone,gameNow(record)));view.append(make('strong','travel-city',to),row.shown,make('span','travel-sky',dayWords(localDate(to,gameNow(record)))+' · '+wordsOf(skyIn(to,gameNow(record)))),...(host.childNodes.length?[host]:[]),line);
 }
 function tagGun(gun=null){
  view.querySelector('.travel-tag')?.remove();if(!gun)return;
  const facts=rackInspectionFacts(gun,record),seen=facts??rackCatalogueFacts(gun);if(!seen)return;
  const tag=make('div','travel-tag'),list=make('dl'),hit=make('b','travel-hit');hit.append(facts?damageFigure(facts.damage,facts.condition,doc,gun.model):'?');
  for(const [k,v] of [['Estado',facts?conditionWords(facts.condition):'Sin analizar'],['Calibre',seen.caliber],['Alcance',reachWords(seen.range)],['Cargador',roundsWords(seen.capacity)],...(facts?[['Manejo',gripWords(facts.handling,facts.recoil)]]:[]),['En la bolsa',concealWords(concealmentOf(gun.model))]]){const row=make('div');row.append(make('dt','',k),make('dd','',v));list.append(row);}
  const damage=make('span','travel-damage','Daño');damage.append(hit);tag.append(make('strong','',gun.nickname||weaponDefinition(gun.model).name),damage,list);view.append(tag);
 }
 function paintCustoms(){
  const ways=passes(),heat=record.mercenary?.heat?.[to]??0;if(!ways.includes(pass))pass='bribe';const abroad=!!to&&travelQuote(from??to,[],craft,'bribe',wayTo(to)).watch>0,who=papers&&abroad?papersButton(record,id=>{const r=papers(id);if(r.accepted)record=r.record;sum.dataset.trouble='';paint();customs.querySelector('.papers-button')?.focus();},doc):null;customs.hidden=!ways.length&&!who;
  customs.replaceChildren(...(who?[who]:[]),...ways.map(id=>{
   const b=make('button','travel-pass'),cost=travelQuote(to,bagged(),craft,id,wayTo(to)).hiding,chance=tripChance(to,bagged(),{heat,craft,pass:id,cover:papersWorn(record),way:wayTo(to)});b.type='button';b.dataset.pass=id;b.setAttribute('aria-pressed',String(id===pass));b.title=PASS[id][1];
   const risk=make('em','',chance+' %');risk.dataset.level=chance>=30?'high':chance>=12?'some':'low';risk.setAttribute('aria-label','Riesgo de que os paren: '+chance+' %');
   b.append(make('strong','',PASS[id][0]),make('span','',cost?cost+' €':'Gratis'),risk);b.onclick=()=>{pass=id;sum.dataset.trouble='';paint();customs.querySelector('[data-pass='+id+']')?.focus();};return b;
  }));
 }
 function paintBags(){
  bags.replaceChildren(...order.slice(page*PER_PAGE,(page+1)*PER_PAGE).map(g=>{
   const b=make('button','travel-gun'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model),on=(packing==='bag'?serials:crate).has(g.serial),other=(packing==='bag'?crate:serials).has(g.serial);b.type='button';b.dataset.serial=String(g.serial);b.setAttribute('aria-pressed',String(on));b.dataset.in=serials.has(g.serial)?'bag':crate.has(g.serial)?'crate':'';b.disabled=from?packing==='bag'?on:!on&&crate.size>=MAX_CRATE:!on&&(packing==='bag'?serials.size>=MAX_BAGS:crate.size>=MAX_CRATE);
   art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0,gunLook(g),g.serial);
   b.onpointerenter=b.onfocus=()=>tagGun(g);b.onpointerleave=b.onblur=()=>tagGun();b.append(art,make('strong','',g.nickname||weaponDefinition(g.model).name));b.onclick=()=>{const mine=packing==='bag'?serials:crate,rest=packing==='bag'?crate:serials;if(on){mine.delete(g.serial);if(from)rest.add(g.serial);}else{mine.add(g.serial);if(other)rest.delete(g.serial);}sum.dataset.trouble='';paint();bags.querySelector('[data-serial="'+g.serial+'"]')?.focus();};return b;
  }));
  where.replaceChildren(...[['bag',from?'A mano':'Equipaje',serials.size,MAX_BAGS],['crate','Por transportista',crate.size,MAX_CRATE]].map(([id,text,n,most])=>{const b=make('button','',text);b.type='button';b.dataset.pack=id;b.setAttribute('aria-pressed',String(packing===id));b.append(make('b','',from&&id==='bag'?String(n):n+'/'+most));b.onclick=()=>{packing=id;paint();where.querySelector('[data-pack='+id+']')?.focus();};return b;}));
  post.hidden=packing!=='crate'||!order.length;post.replaceChildren(...carriers.map(c=>{const b=make('button','travel-carrier'),q=parcelNow(c.id);b.type='button';b.dataset.carrier=c.id;b.setAttribute('aria-pressed',String(carrier===c.id));b.append(make('strong','',c.name),make('span','',q?q.price+' €':'—'),make('em','',q?q.risk+' %':'—'));b.title='Coste y riesgo de que abran la caja';b.onclick=()=>{carrier=c.id;paint();post.querySelector('[data-carrier='+c.id+']')?.focus();};return b;}));
  if(!order.length)bags.append(make('p','travel-none','Ni un hierro que llevar.'));
  const step=(text,label,d)=>{const b=make('button','',text);b.type='button';b.setAttribute('aria-label',label);b.disabled=page+d<0||page+d>=pages;b.onclick=()=>{page+=d;paintBags();};return b;};
  pager.replaceChildren(...(pages>1?[step('‹','Anteriores',-1),make('span','',page+1+'/'+pages),step('›','Siguientes',1)]:[]));
 }
 function paint(){
  for(const r of rows)r.b.setAttribute('aria-pressed',String(r.name===to));
  const quote=quoteNow(),short=record.balance<quote.total,hot=(record.mercenary?.heat?.[from??to]??0)>=WANTED_AT;
  sum.textContent=sum.dataset.trouble||(short?REPLIES.funds:from?hot?'Allí os buscan.':'':serials.size||crate.size?'':'Sin armas. Ya encontraréis algo allí.');sum.toggleAttribute('data-alert',!!sum.dataset.trouble||short||hot);
  leave.disabled=short||!to;leave.hidden=!to;leave.replaceChildren(make('strong','',(from?'Volver a ':'Viajar a ')+to),make('span','',quote.total+' €'));paintCustoms();paintView();paintBags();
 }
 const depart=choice=>{
  const r=go(from?null:to,[...serials],crate.size?{carrier,serials:[...crate]}:null,{pass:passes().length?pass:'bribe',choice,way:wayTo(to)});if(r.accepted){dialog.close();return;}
  if(r.reason==='stopped'&&!choice&&meet){meet(r.stop,depart);return;}
  sum.dataset.trouble=REPLIES[r.reason]??'Hoy no sale.';paint();
 };
 leave.onclick=()=>depart(null);
 const tick=setInterval(()=>{for(const r of rows)if(r.shown)r.shown.textContent=localTime(r.zone,gameNow(record));},15000);
 dialog.addEventListener('close',()=>{clearInterval(tick);dialog.remove();done();});
 pack.append(where,bags,pager,post);const left=make('div','travel-left');left.append(view,board);board.hidden=shown.length===1;foot.append(customs,sum,leave);copy.append(head,left,pack,foot);dialog.append(copy);doc.body.append(dialog);dialog.dataset.back=String(!!from);paint();dialog.showModal();(rows.find(r=>r.name===to)?.b??leave).focus();return dialog;
}
// The bad news waiting at the other end.
export function openedCrate(parcel,done=()=>{},doc=document){
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const dialog=make('dialog','border-scene'),copy=make('div','border-copy'),ok=make('button','travel-go','Mala suerte'),title=make('h2','','La caja no ha llegado');dialog.id='opened-crate';title.id='opened-crate-title';dialog.setAttribute('aria-labelledby',title.id);
 dialog.style.setProperty('--border-scene','url("'+assetUrl('/art/border/hall-v1.webp')+'")');ok.type='button';ok.onclick=()=>dialog.close();
 const guns=make('ul','opened-guns');guns.append(...parcel.lost.map(g=>{const li=make('li'),art=make('span','depot-rack-sprite'),identity=rackVisualIdentity(g.model);art.dataset.family=identity.family;art.dataset.artState='family-fallback';art.setAttribute('aria-hidden','true');mountRackDisplayArt(art,identity,null,0,gunLook(g),g.serial);li.append(art,make('strong','',g.nickname||weaponDefinition(g.model).name));return li;}));
 copy.append(title,make('p','',parcel.carrier+': alguien la abrió por el camino.'+(parcel.heat?' Una de ellas ya la buscaban.':'')),guns,ok);dialog.append(copy);dialog.addEventListener('close',()=>{dialog.remove();done();});doc.body.append(dialog);dialog.showModal();ok.focus();return dialog;
}
