import {gameNow} from './gameClock.js';
import {accessoryFor,isSuppressor} from './accessoryCatalog.js';
import {WORN_AS,wearTier} from './weaponWear.js';
import {assetUrl} from './assetUrl.js';
import {findRows} from './valuables.js';
import {conditionWanted} from './weaponConditionEffects.js';
import {tieOf,trustLevel,TRUST_LEVELS,MAX_TRUST} from './brokerTies.js';
import {HOME_ZONE,ZONES,cityPhoto,localTime,cheapestTrip} from './travel.js';
import {bossGunWord} from './bossGun.js';
import {BROKERS,HOME_CITY,brokerCities,brokerHere,brokerOrder,brokerById,brokerWord,brokerOffers,brokerSaleRows,bladeSaleRows} from './brokers.js';
import {openHeists} from './heist.js';
import {nexoOffers,nexoSaleRows} from './nexoShelf.js';
import {nexoServiceReceipt} from './nexoWorkshop.js';
import {nexoBench} from './nexoBench.js';
import {NEXO_TRUST_LABELS,nexoTrustTier} from './nexoReputation.js';
import {fixerGreeting,fixerServiceGreeting,fixerTradeReply,fixerWorkshopReply} from './fixerDialogue.js';
import {copDesk,copSilent} from './copDesk.js';
import {copAnswers} from './heat.js';
import {magazineKind} from './magazines.js';
import {GLOVES_PICTURE} from './gloves.js';
import {MASK,MASK_PICTURE} from './balaclava.js';
import {bladeStats} from './blades.js';
import {PEOPLE,paperBurn} from './passports.js';
import {armorGear} from './squadArmor.js';
import {weaponConditionLabel} from './weaponInstances.js';
import {weaponDefinition} from './loadout.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {pageCounter} from './counterPages.js';
import {supplyArtUrl} from './weaponArt.js';
import {pictureWithRetry} from './artRetry.js';
const SUPPLY_ART=Object.freeze({suppressor:'suppressor',optic:'optic','extended-mag':'magazine'});
const REPLIES=Object.freeze({hush:'Sin conexión.',watched:'Por hoy no busca más números.',funds:'No os llega.','sold-out':'Eso ya no está.',stale:'El precio ha cambiado. Míralo otra vez.',deployed:'Volved cuando terminéis la operación en curso.','minimum-kit':'No os compro la última arma.',refused:'Eso no lo compro.','armor-full':'No os cabe otro chaleco en el almacén.','no-order':'Ese encargo ya no está en pie.',storage:'No se ha podido guardar. No se ha cerrado el trato.'});
const DESK_SAYS=Object.freeze({'check-gun':'Número consultado.','name-owner':'Titular consultado.','police-file':'Archivo recibido.','road-file':'Archivo recibido.','site-file':'Planos recibidos.'});
// Joaquim is one more contact: he keeps his own accounts, not another window.
const NEXO=Object.freeze({id:'nexo',name:'Joaquim',trade:'Género de tercera',quirk:'Lo arregla todo en la trastienda. O casi.'});
const contact=id=>id==='nexo'?NEXO:brokerById(id);
const root=()=>(import.meta.env?.BASE_URL||'/')+'art/brokers/';
// Every contact deals over the same counter.
export function createBrokerMarket({getWallet,getSaved=()=>({}),getChoices,trade,onChange,siteName=()=>null,goToSite=()=>{},travel=()=>{},canTravel=()=>true,repair=null,doc=document}){
 const make=(tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
 const button=(text,run)=>{const b=make('button','',text);b.type='button';b.onclick=run;return b;};
 const dialog=make('dialog');dialog.id='broker-market';dialog.setAttribute('aria-labelledby','broker-title');
 const close=button('Volver',()=>dialog.close());close.setAttribute('aria-label','Cerrar mercado');
 const strip=make('nav','broker-tabs'),body=make('div','broker-body'),status=make('p','broker-status');status.setAttribute('role','status');
 strip.setAttribute('aria-label','Contactos del mercado');
 const head=make('header','broker-head');const purse=make('p','broker-purse'),cash=make('strong');purse.append(make('small','','Fondos'),cash);purse.setAttribute('role','status');head.append(make('h2','','Mercado negro'),purse,close);
 dialog.append(head,strip,body,status);doc.body.append(dialog);
 let asked=null,current=null,bench=false,said=null,pages={sells:{},buys:{}},counters=[];
 const oneScreen=()=>globalThis.matchMedia?.('(min-width:1101px) and (min-height:600px)').matches;
 const fit=()=>{if(dialog.open&&oneScreen())for(const [list,nav,state] of counters)pageCounter(list,nav,state,doc);};
 globalThis.addEventListener?.('resize',()=>{if(dialog.open)render();});
 function tabs(target,active){
  const wallet=getWallet();
  target.replaceChildren(...[NEXO,...BROKERS.filter(b=>b.known(wallet))].map(b=>{
   const tab=button('',()=>go(b.id));tab.className='broker-tab';tab.dataset.broker=b.id;tab.setAttribute('aria-pressed',String(b.id===active));
   const near=brokerHere(wallet,b.id);if(!near&&b.id==='nexo')tab.disabled=true;tab.toggleAttribute('data-far',!near);tab.append(make('strong','',b.name),make('small','',near?b.trade:'En '+brokerCities(b.id)[0]));return tab;
  }));
 }
 function go(id){status.textContent='';said=null;
  if(id!=='nexo'&&!brokerById(id)?.known(getWallet()))return;if(id!==current)pages={sells:{},buys:{}};current=id;asked=null;bench=false;render();if(!dialog.open){dialog.showModal();fit();}}
 function deal(action,id,expected,label){
  const result=trade(action,current,id,expected);
  status.dataset.ok=String(result.accepted);const did=action==='repair'||action==='analyse'?nexoServiceReceipt(result,id,action==='analyse'?'identify':'maintain'):null;
  status.textContent=did?did:result.accepted&&DESK_SAYS[action]?DESK_SAYS[action]:result.accepted?action==='promise'?'Trato hecho: '+label+'.':(result.order?'Encargo cumplido: ':action==='buy'?'Comprado: ':'Vendido: ')+label+(action==='promise'?'':' · '+expected+' €'):REPLIES[result.reason]??'No hay trato.';
  if(current==='nexo')said=action==='repair'||action==='analyse'?fixerWorkshopReply(result,action==='analyse'?'identify':'maintain'):fixerTradeReply(result,action,label);
  if(result.accepted)onChange();
  // Whoever deals with the keyboard stays on the same boards.
  const at=doc.activeElement,shelves=()=>[...body.querySelectorAll('.broker-list')],shelf=shelves().findIndex(l=>l.contains(at)),place=at?.closest?.('.broker-row'),key=place?.dataset.offer??place?.dataset.sale;
  render();if(shelf<0)return;const deals=[...shelves()[shelf]?.querySelectorAll('.broker-row:not([hidden]) button:not(.broker-ask):not(:disabled)')??[]];
  (deals.find(b=>key&&[b.closest('.broker-row').dataset.offer,b.closest('.broker-row').dataset.sale].includes(key))??deals[0]??close).focus({preventScroll:true});
 }
 // Pieces lie on the counter with a paper price tag.
 function pieceArt({model,condition,serial,magazine,accessory,armor,blade,find,lot,jammer,papers,bundle,mask,gloves}){
  if(gloves){const img=make('img','broker-item');img.src=GLOVES_PICTURE;img.alt='';return img;}
  if(mask){const img=make('img','broker-item');img.src=MASK_PICTURE;img.alt='';return img;}
  if(bundle){const crate=make('span','broker-bundle');crate.dataset.guns=String(bundle.length);crate.append(...bundle.map((g,n)=>pieceArt({model:g.model,condition:WORN_AS[wearTier(g.condition)],serial:n})));return crate;}
  if(model){
   const identity=rackVisualIdentity(model),art=make('span','broker-weapon');art.dataset.family=identity.family;art.setAttribute('aria-hidden','true');
   mountRackDisplayArt(art,identity,undefined,0,condition,serial);return art;
  }
  const url=magazine?'/art/gear/mag-'+magazineKind(magazine)+'.webp':accessory&&(isSuppressor(accessory)||SUPPLY_ART[accessory])?'/art/depot/'+(isSuppressor(accessory)?accessory:SUPPLY_ART[accessory])+'.webp':armor?'/art/gear/'+armor+'.webp':blade||find?'/art/gear/'+(blade??find)+'.webp':papers?'/art/gear/pasaporte.webp':jammer?supplyArtUrl('jammer'):lot?'/art/depot/'+(lot.endsWith('-surplus')?'ammo-box':'ammo-can')+'.webp':null;
  if(!url)return null;const img=make('img');img.alt='';return pictureWithRetry(img,url,()=>img.remove());
 }
 function row(label,detail,price,action,run,{art={},disabled=false,note='',word=null,id=null,offer=null,sale=null,kind='weapon'}={}){
  const li=make('li','broker-row'),copy=make('div'),b=button('',run);b.disabled=disabled;b.setAttribute('aria-label',action+' '+label+' por '+price+' euros');
  b.append(make('span','',action),make('strong','',price+' €'));
  copy.append(make('strong','',label),make('small','',detail));if(note)copy.append(make('em','broker-note',note));
  const stage=make('div','broker-piece'),piece=pieceArt(art);
  if(word){
   // Ask about the piece by picking it up: one answer at a time.
   const ask=button('',()=>{asked=asked===id?null:id;render();[...body.querySelectorAll('.broker-ask')].find(n=>n.dataset.offer===id)?.focus({preventScroll:true});});
   ask.className='broker-ask';ask.dataset.offer=id;ask.setAttribute('aria-label','Preguntar por '+label);ask.setAttribute('aria-expanded',String(asked===id));if(piece)ask.append(piece);stage.append(ask);
   if(asked===id){const says=make('div','broker-says'),hit=make('p','broker-hit');hit.append(make('small','','Daño'),make('b','',String(word.damage)));says.append(hit,make('p','broker-state',word.state),make('small','',word.facts));copy.append(says);}
  }else if(piece)stage.append(piece);
  li.dataset.kind=kind;if(offer)li.dataset.offer=offer;if(sale)li.dataset.sale=sale;
  if(art.armor)li.title=armorGear(art.armor).note;li.append(stage,copy,b);return li;
 }
 // The order hangs on the counter as a handwritten note.
 function orderNote(wallet,broker){
  const order=brokerOrder(wallet,current);if(!order)return null;
  const note=make('aside','broker-order'),runs=order.left===1?'1 operación':order.left+' operaciones',ready=order.promised&&brokerSaleRows(wallet,current,getChoices()).some(r=>r.order);
  note.append(make('h4','',order.promised?'Le debéis una':'Busca algo'),make('p','broker-plea',order.plea),make('p','broker-want',order.label+' · como poco, «'+conditionWanted(order.min).toLowerCase()+'»'),make('p','','Paga hasta '+order.upTo+' €.'+(order.promised?' Os quedan '+runs+'.':' Desde que aceptéis, '+runs+' para traerla.')));
  const tip=order.promised&&!ready?openHeists(wallet).find(h=>h.broker===current):null,place=tip&&siteName(tip.site);
  if(place){
   const go=button('Ir a quitársela',()=>{dialog.close();goToSite(tip.site);});go.disabled=wallet.issued>wallet.settled;
   note.append(make('p','broker-ready','Soplo: en «'+place+'» hay quien lleva una encima.'),go);
  }else if(order.promised)note.append(make('p','broker-ready',ready?'La tenéis. Entregádsela en «Te compra».':'Todavía no tenéis ninguna libre que le sirva.'));
  else{const take=button('Dar la palabra',()=>deal('promise',null,null,order.label));take.disabled=wallet.issued>wallet.settled;note.append(take);}
  return note;
 }
 function render(){
  const wallet=getWallet(),broker=contact(current),nexo=current==='nexo';tabs(strip,current);if(!broker)return;
  const tie=nexo?null:tieOf(wallet,current),level=nexo?nexoTrustTier(wallet.nexoReputation):trustLevel(tie.trust);dialog.dataset.room=nexo&&bench?'bench':'counter';
  const face=make('img','broker-face');face.alt='';face.width=face.height=384;face.src=assetUrl(root()+(nexo&&bench?'nexo-taller':broker.id)+'.webp');face.onerror=()=>face.remove();
  const intro=make('section','broker-intro'),talk=make('div'),title=make('h3','',broker.name+' · '+broker.trade);title.id='broker-title';
  talk.append(title,make('p','broker-greet',nexo?said??(bench?fixerServiceGreeting(wallet,'maintain'):fixerGreeting(wallet)):bossGunWord(current,wallet)??(tie.missed?broker.late:level>1?broker.warm:broker.greet)),make('p','broker-quirk',broker.quirk));cash.textContent=wallet.balance+' €';intro.append(face,talk);
  const trust=make('div','broker-trust'),beads=make('span','broker-beads'),tier=nexo?{name:NEXO_TRUST_LABELS[level]}:TRUST_LEVELS[level],most=nexo?NEXO_TRUST_LABELS.length-1:MAX_TRUST,held=nexo?level:tie.trust;beads.setAttribute('aria-hidden','true');
  for(let n=0;n<most;n++){const bead=make('i');bead.dataset.on=String(n<held);beads.append(bead);}
  trust.append(make('strong','',tier.name),beads);if(!nexo&&tier.factor<1)trust.append(make('small','',Math.round((1-tier.factor)*100)+' % menos y género apartado'));talk.append(trust);
  const near=brokerHere(wallet,current);
  if(!near){
   const city=brokerCities(current)[0],home=city===HOME_CITY,far=make('section','broker-far');
   if(cityPhoto(city))far.style.setProperty('--place','url("'+assetUrl(cityPhoto(city))+'")');
   far.append(make('strong','',city.toUpperCase()),make('time','',localTime(home?HOME_ZONE:ZONES[city],gameNow(wallet))));
   // From abroad every road goes through home first.
   if(wallet.away)far.append(button('Volver a casa · desde '+Math.min(wallet.balance,cheapestTrip(wallet.away.city,true))+' €',()=>travel()));
   else far.append(button('Preparar viaje · desde '+cheapestTrip(city)+' €',()=>travel(city)));
   // Halfway through preparing a job nobody leaves town.
   if(!canTravel())far.querySelector('button').remove();
   body.removeAttribute('data-line');if(broker.desk){face.remove();talk.querySelector('.broker-greet').textContent='Aquí la línea no es segura. Desde casa.';}body.replaceChildren(intro,far);counters=[];return;
  }
  // The police never sit at a counter: an old board, two aliases and no faces.
  body.toggleAttribute('data-line',!!broker.desk);
  if(broker.desk&&!copAnswers(wallet)){body.replaceChildren(copSilent(make));counters=[];return;}
  if(broker.desk){
   const desk=copDesk({wallet,make,button,pieceArt,pages:pages.sells,greet:level>1?broker.warm:broker.greet,check:g=>deal('check-gun',g.serial,g.price,''),who:g=>deal('name-owner',g.serial,g.price,''),file:price=>deal('police-file',null,price,''),road:price=>deal('road-file',null,price,''),site:(id,price)=>deal('site-file',id,price,'')});
   body.replaceChildren(desk.view);counters=desk.counters;fit();return;
  }
  if(nexo||repair&&['chata','bastian'].includes(current)){
   const door=button('',()=>{bench=!bench;said=null;status.textContent='';pages={sells:{},buys:{}};render();body.querySelector('.broker-door')?.focus({preventScroll:true});});door.className='broker-door';door.dataset.nexoRoom=bench?'counter':'bench';
   door.style.setProperty('--door','url("'+assetUrl(root()+(bench?current:'nexo-taller')+'.webp')+'")');door.append(make('strong','',bench?'Al mostrador':'Al taller'),make('small','',bench?'Compra y vende':nexo?'Arregla y analiza':'Os las arregla'));intro.append(door);intro.dataset.order='false';
   if(bench){const view=nexoBench({wallet,make,row,pages,shop:current,repair:r=>repair?.(r.serial,current,()=>{onChange();render();}),analyse:!nexo?null:r=>deal('analyse',r.serial,r.cost,r.label)});body.replaceChildren(intro,view.view);counters=view.counters;fit();return;}
  }
  const note=nexo?null:orderNote(wallet,broker);if(note)intro.append(note);if(!nexo)intro.dataset.order=String(!!note);
  const sells=make('section'),offers=nexo?nexoOffers(wallet):brokerOffers(wallet,current),list=make('ul','broker-list');const sellNav=make('nav','broker-pages'),sellHead=make('header','broker-side');sellNav.setAttribute('aria-label','Páginas de lo que vende');sellHead.append(make('h4','','Hoy vende'),sellNav);sells.append(sellHead,list);
  // Identical boxes read as one line with a count; each click takes one.
  const lines=nexo?offers.map(o=>({offer:o,left:o.left})):[];if(!nexo)for(const o of offers){const same=o.kind==='ammo'?lines.find(l=>l.offer.lot===o.lot):o.kind==='magazine'&&lines.find(l=>l.offer.kind==='magazine'&&l.offer.model===o.model&&!!l.offer.request===!!o.request);if(same)same.left++;else lines.push({offer:o,left:1});}
  // What was put aside and the bargain go in front.
  lines.sort((a,b)=>Number(!!(b.offer.aside||b.offer.bargain))-Number(!!(a.offer.aside||a.offer.bargain)));
  for(const {offer:o,left} of lines)list.append(row(o.label,o.kind==='weapon'?weaponDefinition(o.model).caliber:o.kind==='magazine'?weaponDefinition(o.model).capacity+' balas · '+weaponDefinition(o.model).caliber+' · '+(left===1?'queda 1':'quedan '+left):o.kind==='armor'?(o.condition<50?'Muy tocado':o.condition<80?'Usado':'Como nuevo'):o.kind==='ammo'?(left===1?'Queda 1 caja':'Quedan '+left+' cajas'):o.kind==='bundle'?o.guns.map(g=>weaponDefinition(g.model).name).join(' · '):o.kind==='blade'?bladeStats(o.blade):o.kind==='mask'?MASK.note:o.kind==='papers'?PEOPLE[o.papers].cover+' · '+paperBurn(o.burn):o.kind==='jammer'?'Tres turnos · quedan '+left:accessoryFor(o.item),o.price,'Comprar',()=>deal('buy',o.id,o.price,o.label),{art:{bundle:o.guns,model:o.kind==='magazine'?null:o.model,condition:o.kind==='weapon'&&Number.isFinite(o.condition)?WORN_AS[wearTier(o.condition)]:null,magazine:o.kind==='magazine'?o.model:null,accessory:o.item,armor:o.armor,blade:o.blade,mask:o.kind==='mask',gloves:o.kind==='gloves',papers:o.papers,lot:o.lot,jammer:o.kind==='jammer'},word:o.kind==='weapon'?brokerWord(o.yours&&o.yours.identified!==false?{...broker,blind:false}:broker,o):null,id:o.id,offer:o.id,kind:o.kind,disabled:wallet.balance<o.price,note:o.kind==='bundle'?'Con su munición. Sin preguntas.':o.special?'Ejemplar único':o.yours?'Esta era vuestra':o.bargain?'Chollo · '+o.bargain:o.aside?'Apartado para vosotros':''}));
  if(!lines.length)list.append(make('li','broker-empty','Hoy no le queda nada.'));
  const buys=make('section'),mine=nexo?nexoSaleRows(wallet,getSaved(),getChoices()):brokerSaleRows(wallet,current,getChoices()),sale=make('ul','broker-list');const buyNav=make('nav','broker-pages'),buyHead=make('header','broker-side');buyNav.setAttribute('aria-label','Páginas de lo que te compra');buyHead.append(make('h4','','Te compra'),buyNav);buys.append(buyHead,sale);
  for(const r of mine)sale.append(row(r.label,r.kind&&r.kind!=='weapon'?(r.kind==='ammo'?(r.left===1?'1 caja':r.left+' cajas'):r.left===1?'Tenéis 1':'Tenéis '+r.left):weaponConditionLabel(r.condition),r.refund,r.order?'Entregar':'Vender',()=>deal('sell',r.serial,r.refund,r.label),{art:{model:r.model,condition:r.condition,serial:r.serial,accessory:r.item,lot:r.lot,jammer:r.kind==='jammer'},sale:r.kind&&r.kind!=='weapon'?r.serial:r.model,kind:r.kind,note:r.order?'Es la que busca':''}));
  const finds=nexo?[]:findRows(wallet,broker);for(const f of finds)sale.append(row(f.label,(f.cooling?'Se enfría':'De bolsillo')+(f.left>1?' · tenéis '+f.left:''),f.refund,'Vender',()=>deal('sell-find',f.id,f.refund,f.label),{art:{find:f.kind}}));
  const blades=nexo?[]:bladeSaleRows(wallet,current);for(const blade of blades)sale.append(row(blade.label,'Hoja usada',blade.refund,'Vender',()=>deal('sell-blade',blade.id,blade.refund,blade.label),{art:{blade:blade.kind},sale:'blade-'+blade.id,kind:'blade'}));
  if(!mine.length&&!finds.length&&!blades.length)sale.append(make('li','broker-empty',nexo||broker.pays?'Nada tuyo le interesa ahora mismo.':broker.refuses));
  const columns=make('div','broker-columns');columns.append(sells,buys);body.replaceChildren(intro,columns);counters=[[list,sellNav,pages.sells],[sale,buyNav,pages.buys]];fit();
 }
 return {go,refresh(){if(dialog.open)render();},dialog};
}
