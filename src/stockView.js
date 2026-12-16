import {inventoryThumbnail} from './inventoryThumbnail.js';
import {fixerTradeReply,showFixerReaction} from './fixerDialogue.js';
import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
import {buyAmmoLots,sellAmmoLots,normalizeAmmoStock} from './ammunitionStock.js';
import {RESALE_PERCENT} from './tradePolicy.js';
import {marketPriceLabel} from './marketPriceLabel.js';
import {vendorQuantity} from './vendorStock.js';
import {sortMarketRows} from './marketSort.js';

export function stockRows(wallet,sort='catalog'){
 const stock=normalizeAmmoStock(wallet?.ammoStock);
 return sortMarketRows(AMMO_LOTS.map(l=>{
  const profile=ammoLotProfile(l.id);
  const purchase=buyAmmoLots(wallet,l.id),sale=sellAmmoLots(wallet,l.id);
  return {id:l.id,label:l.label,quality:profile.qualityName,price:profile.price,refund:Math.floor(profile.price*RESALE_PERCENT/100),count:stock[l.id]??0,vendor:vendorQuantity(wallet,'ammo',l.id),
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
 if(id==='jammer'){surface.append(inventoryThumbnail('consumables','jammer',doc));}
 else{
  const crate=doc.createElement('span');crate.className='nexo-ammo-crate';
  const stencil=doc.createElement('span');stencil.textContent='LOTE / RESERVA';crate.append(stencil);surface.append(crate);
 }
 return surface;
}
export function createStockView({getWallet,canTrade,buy,sell,onChange}){
 const panel=document.getElementById('market-stock'),list=document.getElementById('market-stock-list'),total=document.getElementById('market-stock-total'),status=document.getElementById('market-stock-status');
 const sort=document.getElementById('market-sort');
 const jammer=document.getElementById('jammer-buy')?.closest('article');
 if(jammer){
  jammer.dataset.stockOffer='jammer';
  jammer.querySelector('strong').after(supplyArt(jammer.ownerDocument,'jammer'));
  jammer.querySelector('small').classList.add('market-vendor-stock');
 }
 let signature='',selectedId=null;
 function refresh(){
  const wallet=getWallet(),allowed=canTrade(),rows=stockRows(wallet,sort?.value),stamp=JSON.stringify([allowed,wallet.balance,rows]);if(stamp===signature)return;signature=stamp;
  const count=rows.reduce((sum,r)=>sum+r.count,0);
  total.textContent='Compra y venta · '+count+(count===1?' lote':' lotes');
  const focused=document.activeElement,previous=list.contains(focused)&&(focused.dataset.stockBuy||focused.dataset.stockSell)?{id:focused.dataset.stockBuy??focused.dataset.stockSell,kind:focused.dataset.stockBuy?'buy':'sell'}:null;
  const pickerFocused=list.contains(focused)&&focused.matches('select');
  const jammerFocused=jammer?.contains(focused)?focused:null;
  const target=stockFocusTarget(rows,previous,allowed);
  let focusButton=null;
  const offers=[...rows.map(row=>({id:row.id,label:row.label})),...(jammer?[{id:'jammer',label:'Inhibidor electrónico'}]:[])];
  if(!offers.some(row=>row.id===selectedId))selectedId=offers[0]?.id??null;
  const nav=document.createElement('nav');nav.className='nexo-showcase-nav';nav.setAttribute('aria-label','Mostrador de suministros');
  const picker=document.createElement('select');picker.setAttribute('aria-label','Elegir suministro');
  const prev=document.createElement('button'),next=document.createElement('button'),position=document.createElement('output');
  prev.type=next.type='button';prev.textContent='‹';next.textContent='›';
  prev.setAttribute('aria-label','Suministro anterior');next.setAttribute('aria-label','Suministro siguiente');position.setAttribute('aria-live','polite');
  for(const [i,row] of offers.entries()){const option=document.createElement('option');option.value=row.id;option.textContent=(i+1)+'/'+offers.length+' · '+row.label;picker.append(option);}
  nav.append(prev,picker,next,position);list.replaceChildren(nav);
  const cards=[];
  for(const row of rows){
   const card=document.createElement('article');card.className='market-stock-item';card.dataset.stockOffer=row.id;card.dataset.marketUnavailable=String(!row.buy&&!row.sell);card.dataset.buyBlocked=row.buyReason??'';
   const name=document.createElement('strong');name.textContent=row.label;
   const quality=document.createElement('small');quality.className='nexo-supply-quality';quality.textContent=row.quality;
   const quantity=document.createElement('span'),count=document.createElement('b');count.dataset.stockCount=row.id;count.textContent=String(row.count);quantity.append('Existencias: ',count);
   const actions=document.createElement('div');actions.className='market-stock-actions';
   for(const kind of ['buy','sell']){
    const b=document.createElement('button');b.type='button';b.dataset[kind==='buy'?'stockBuy':'stockSell']=row.id;
    b.textContent=kind==='buy'?(row.buyReason==='sold-out'?'Agotado':'Comprar'):'Vender · '+row.refund+' CR';
    b.disabled=!allowed||!row[kind];
    b.title=!allowed?'Comercio no disponible':kind==='buy'&&row.shortfall!==null?'Fondos insuficientes':kind==='sell'&&row.sellReason==='stock'?'Sin existencias para vender':b.disabled?'Transacción no disponible':'';
    if(target?.id===row.id&&target.kind===kind)focusButton=b;
    b.onclick=()=>{if(!canTrade())return;const result=(kind==='buy'?buy:sell)(row.id);showFixerReaction(panel.closest('dialog'),fixerTradeReply(result,kind,row.label),result);status.textContent=result.accepted?(kind==='buy'?'Compra registrada: −'+result.price:'Venta registrada: +'+result.refund)+' CR':({funds:'Fondos insuficientes',stock:'Sin existencias',storage:'No se pudo guardar la operación'}[result.reason]||'Operación no disponible');signature='';onChange();refresh();};
    actions.append(b);
   }
   const supply=document.createElement('small');supply.className='market-vendor-stock';supply.textContent=row.vendor?'Nexo: '+row.vendor+' lotes disponibles':'Nexo: agotado';card.append(name,supplyArt(card.ownerDocument,row.id),marketPriceLabel(row.id,row.price),supply,quality,quantity,actions);
   cards.push(card);list.append(card);
  }
  // Move the existing jammer node; never recreate its live controls or handlers.
  if(jammer){cards.push(jammer);list.append(jammer);}
  function show(id){
   const index=offers.findIndex(row=>row.id===id);if(index<0)return;
   selectedId=id;picker.value=id;cards.forEach((card,i)=>{card.hidden=i!==index;});
   const focused=document.activeElement;
   prev.disabled=index===0;next.disabled=index===offers.length-1;
   if((focused===prev&&prev.disabled)||(focused===next&&next.disabled))picker.focus({preventScroll:true});
   position.textContent=(index+1)+' / '+offers.length;
  }
  picker.onchange=()=>show(picker.value);
  prev.onclick=()=>show(offers[offers.findIndex(row=>row.id===selectedId)-1]?.id);
  next.onclick=()=>show(offers[offers.findIndex(row=>row.id===selectedId)+1]?.id);
  show(selectedId);
  if(previous)(focusButton||picker).focus({preventScroll:true});
  else if(pickerFocused)picker.focus({preventScroll:true});
  else if(jammerFocused)(jammerFocused.disabled?picker:jammerFocused).focus({preventScroll:true});
 }
 sort?.addEventListener('change',refresh);
 panel.addEventListener('toggle',()=>{if(panel.open)refresh();});
 document.getElementById('fixer-market').addEventListener('close',()=>{status.textContent='';});
 return {refresh};
}
