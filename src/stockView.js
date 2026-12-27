import {visibleSupplyRows,sellingSide,supplyBuyLabel,supplyVendorLabel,restoreSupplyFocus} from './marketOfferPresentation.js';
import {inventoryThumbnail} from './inventoryThumbnail.js';
import {mountSupplyArt} from './weaponArt.js';
import {fixerTradeReply,showFixerReaction} from './fixerDialogue.js';
import {AMMO_LOTS,AMMO_BOX_ROUNDS,ammoLotProfile} from './ammunitionCatalog.js';
import {buyAmmoLots,sellAmmoLots,normalizeAmmoStock} from './ammunitionStock.js';
import {RESALE_PERCENT} from './tradePolicy.js';
import {marketPriceLabel} from './marketPriceLabel.js';
import {JAMMER_MARKET} from './gadgetStock.js';
import {vendorQuantity} from './vendorStock.js';
import {sortMarketRows} from './marketSort.js';
import {pageCounter,unpageCounter} from './counterPages.js';

export function stockRows(wallet,sort='catalog'){
 const stock=normalizeAmmoStock(wallet?.ammoStock);
 return sortMarketRows(AMMO_LOTS.map(l=>{
  const profile=ammoLotProfile(l.id);
  const purchase=buyAmmoLots(wallet,l.id),sale=sellAmmoLots(wallet,l.id);
  return {id:l.id,label:l.label,caliber:l.caliber,quality:profile.qualityName,price:profile.price,refund:Math.floor(profile.price*RESALE_PERCENT/100),count:stock[l.id]??0,vendor:vendorQuantity(wallet,'ammo',l.id),
   buy:purchase.accepted,sell:sale.accepted,shortfall:purchase.reason==='funds'?profile.price-wallet.balance:null,buyReason:purchase.reason??null,sellReason:sale.reason??null};
 }),sort);
}
// Restore focus to the same action after a redraw, or its enabled sibling.
export function stockFocusTarget(rows,previous,allowed){
 if(!previous||!allowed)return null;
 const row=rows.find(r=>r.id===previous.id);
 if(!row)return null;
 const kind=previous.kind;
 if(kind!=='buy'&&kind!=='sell')return null;
 const other=kind==='buy'?'sell':'buy';
 return row[kind]?{id:row.id,kind}:row[other]?{id:row.id,kind:other}:null;
}
// Decorative representations of fictional game supplies, not product photos.
function supplyArt(doc,id){
 const surface=doc.createElement('div');surface.className='nexo-supply-art';surface.setAttribute('aria-hidden','true');
 let fallback;
 if(id==='jammer'){fallback=inventoryThumbnail('consumables','jammer',doc);surface.append(fallback);}
 else{
  const crate=doc.createElement('span');crate.className='nexo-ammo-crate';
  const profile=ammoLotProfile(id);
  if(profile)crate.dataset.ammoQuality=profile.quality;
  const grade={surplus:'EXCEDENTE',standard:'SERVICIO',hollow:'EXPANSIVA',subsonic:'SUBSÓNICA',piercing:'PERFORANTE',premium:'PREMIUM'}[profile?.quality]??'RESERVA';
  const stencil=doc.createElement('span');stencil.textContent=grade;crate.append(stencil);surface.append(crate);fallback=crate;
 }
 mountSupplyArt(surface,id,fallback);
 return surface;
}
export function createStockView({getWallet,canTrade,buy,sell,onChange}){
 const panel=document.getElementById('market-stock'),list=document.getElementById('market-stock-list'),total=document.getElementById('market-stock-total'),status=document.getElementById('market-stock-status');
 const sort=document.getElementById('market-sort');
 const jammer=document.getElementById('jammer-buy')?.closest('article');
 if(jammer){
  jammer.dataset.stockOffer='jammer';jammer.tabIndex=-1;jammer.setAttribute('aria-label','Inhibidor electrónico');
  jammer.querySelector('small').classList.add('market-vendor-stock');
  jammer.querySelector('strong').after(supplyArt(jammer.ownerDocument,'jammer'),marketPriceLabel('jammer',JAMMER_MARKET.price));
  const buyButton=jammer.querySelector('#jammer-buy');
  buyButton.textContent='Comprar';buyButton.setAttribute('aria-label','Comprar · '+JAMMER_MARKET.price+' CR · Inhibidor electrónico');
 }
 // On a desktop the crates never scroll: the rest wait on the next page.
 const nav=document.createElement('div'),pages={limit:()=>panel.getBoundingClientRect().bottom-parseFloat(getComputedStyle(panel).paddingBottom)};nav.className='broker-pages stock-pages';nav.hidden=true;list.before(nav);
 // One caliber at a time on a desktop; the choice only narrows what is on the shelf.
 const tabs=document.createElement('div');let caliber='';tabs.className='stock-calibers';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Calibre');list.before(tabs);
 const drawTabs=rows=>{
  const known=[...new Set(rows.map(r=>r.caliber))];if(!known.includes(caliber))caliber='';
  tabs.hidden=known.length<2;
  tabs.replaceChildren(...['',...known].map(value=>{const b=document.createElement('button');b.type='button';b.textContent=value||'Todos';b.dataset.stockCaliber=value;b.setAttribute('aria-pressed',String(value===caliber));b.onclick=()=>{caliber=value;pages.page=0;signature='';refresh();tabs.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});};return b;}));
 };
 const fit=()=>{if(!panel.open||!list.checkVisibility?.())return;if(globalThis.matchMedia?.('(min-width:1101px) and (min-height:600px)').matches)pageCounter(list,nav,pages,document);else unpageCounter(list,nav);};
 if(typeof ResizeObserver==='function')new ResizeObserver(fit).observe(panel);
 let signature='';
 function refresh(){
  const wallet=getWallet(),allowed=canTrade(),selling=sellingSide(),all=visibleSupplyRows(stockRows(wallet,sort?.value),'count',selling),desk=!!globalThis.matchMedia?.('(min-width:1101px) and (min-height:600px)').matches,chosen=desk&&all.some(r=>r.caliber===caliber),rows=chosen?all.filter(r=>r.caliber===caliber):all,stamp=JSON.stringify([caliber,desk,all.length,selling,allowed,wallet.balance,rows,wallet.gadgetStock]);if(stamp===signature)return;signature=stamp;
  const count=rows.reduce((sum,r)=>sum+r.count,0);
  total.textContent='Compra y venta · '+count+(count===1?' cartucho':' cartuchos');
  const focused=document.activeElement,previous=list.contains(focused)&&(focused.dataset.stockBuy||focused.dataset.stockSell)?{id:focused.dataset.stockBuy??focused.dataset.stockSell,kind:focused.dataset.stockBuy?'buy':'sell'}:null;
  const previousCard=list.contains(focused)?focused.closest('[data-stock-offer]')?.dataset.stockOffer:null;
  const jammerFocused=jammer?.contains(focused)?focused:null;
  const target=stockFocusTarget(rows,previous,allowed);
  let focusButton=null;
  drawTabs(all);
  list.dataset.catalog='grid';list.replaceChildren();
  for(const row of rows){
   const card=document.createElement('article');card.className='market-stock-item';card.dataset.stockOffer=row.id;card.tabIndex=-1;card.setAttribute('aria-label',row.label);card.dataset.marketUnavailable=String(!row.sell&&(selling||!row.buy));card.dataset.buyBlocked=row.buyReason??'';
   const name=document.createElement('strong');name.textContent=row.label;
   const quality=document.createElement('small');quality.className='nexo-supply-quality';quality.textContent=row.quality+' · caja de '+AMMO_BOX_ROUNDS;quality.title=ammoLotProfile(row.id)?.note??'';
   const quantity=document.createElement('span'),count=document.createElement('b');count.dataset.stockCount=row.id;count.textContent=String(row.count);quantity.append('Existencias: ',count,' cartuchos');
   const actions=document.createElement('div');actions.className='market-stock-actions';
   for(const kind of selling?['sell']:['buy','sell']){
    const b=document.createElement('button');b.type='button';b.dataset[kind==='buy'?'stockBuy':'stockSell']=row.id;
    b.textContent=kind==='buy'?supplyBuyLabel(row):'Vender caja · '+row.refund+' CR';
    b.setAttribute('aria-label',b.textContent+' · '+row.label);
    b.disabled=!allowed||!row[kind];
    b.title=!allowed?'Comercio no disponible':kind==='buy'&&row.buyReason==='reputation'?'Nexo exige más confianza para este material':kind==='buy'&&row.shortfall!==null?'Fondos insuficientes':kind==='sell'&&row.sellReason==='stock'?'Nexo compra cajas completas de '+AMMO_BOX_ROUNDS:b.disabled?'Transacción no disponible':'';
    if(target?.id===row.id&&target.kind===kind)focusButton=b;
    b.onclick=()=>{if(!canTrade())return;const result=(kind==='buy'?buy:sell)(row.id);showFixerReaction(panel.closest('dialog'),fixerTradeReply(result,kind,row.label),result);status.textContent=result.accepted?(kind==='buy'?'Compra registrada: −'+result.price:'Venta registrada: +'+result.refund)+' CR':({reputation:'Material reservado por Nexo',funds:'Fondos insuficientes',stock:'Sin existencias',storage:'No se pudo guardar la operación'}[result.reason]||'Operación no disponible');signature='';onChange();refresh();};
    actions.append(b);
   }
   const supply=document.createElement('small');supply.className='market-vendor-stock';supply.textContent=supplyVendorLabel(row,row.vendor===1?'caja disponible':'cajas disponibles');card.append(name,supplyArt(card.ownerDocument,row.id),...(selling?[]:[marketPriceLabel(row.id,row.price),supply]),quality,quantity,actions);
   list.append(card);
  }
  // Move the existing jammer node; never recreate its live controls or handlers.
  if(jammer){
   list.append(jammer);delete jammer.dataset.paged;jammer.hidden=selling?!(wallet.gadgetStock?.jammers>0):!(wallet.gadgetStock?.vendorJammers>0);
   for(const part of ['.market-price','.market-vendor-stock','#jammer-buy'])jammer.querySelector(part).hidden=selling;
   jammer.querySelector('#jammer-sell').hidden=!selling&&!(wallet.gadgetStock?.jammers>0);
  }
  fit();
  if(jammerFocused){
   const sibling=[...jammer.querySelectorAll('button:not(:disabled)')].find(b=>b!==jammerFocused);
   (jammerFocused.disabled?(sibling||jammer):jammerFocused).focus({preventScroll:true});
  }else if(previous||previousCard){
   const card=[...list.querySelectorAll('[data-stock-offer]')].find(c=>c.dataset.stockOffer===(previous?.id??previousCard));
   restoreSupplyFocus(list,card,focusButton,'stock');
  }
 }
 sort?.addEventListener('change',refresh);document.getElementById('market-filter')?.addEventListener('change',refresh);
 panel.addEventListener('toggle',()=>{if(panel.open)refresh();});
 panel.closest('dialog').addEventListener('close',()=>{
  status.textContent='';
  const jammerStatus=jammer?.querySelector('#jammer-market-status');
  if(jammerStatus)jammerStatus.textContent='';
 });
 return {refresh};
}
