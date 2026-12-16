import {fixerTradeReply,showFixerReaction} from './fixerDialogue.js';
import {createAccessoryArt} from './weaponArt.js';
import {createAccessoryEffectNote} from './accessoryGameEffects.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {equipmentUnitTradePlan} from './equipmentUnitTrade.js';
import {stockFocusTarget} from './stockView.js';
import {marketCreditShortfall} from './marketInventory.js';
import {marketPriceLabel} from './marketPriceLabel.js';
import {sortMarketRows} from './marketSort.js';

// Pure projection of fictional inventory. The transaction plan is the same
// contract used by the persistence layer, not a second affordability policy.
export function accessoryMarketRows(wallet,choices={},savedChoices={},sort='catalog'){
 return sortMarketRows(ACCESSORIES.map(item=>{
  const purchase=equipmentUnitTradePlan(wallet,'accessories',item.id,'buy');
  const sale=equipmentUnitTradePlan(wallet,'accessories',item.id,'sell',choices,savedChoices);
  return {id:item.id,name:item.name,price:purchase.price,refund:sale.refund,
   owned:sale.owned,assigned:sale.assigned,available:sale.available,vendor:purchase.vendor,
   buy:purchase.ok,sell:sale.ok,buyReason:purchase.reason,sellReason:sale.reason,
   shortfall:marketCreditShortfall(purchase)};
 }),sort);
}
export function createAccessoryMarketView({anchor,getWallet,getChoices,getSavedChoices=()=>({}),canTrade,buy,sell,onChange}){
 const panel=document.createElement('details');panel.id='market-accessories';panel.className=anchor.className;
 const summary=document.createElement('summary');summary.textContent='Accesorios';
 const status=document.createElement('p');status.className='briefing-note';status.setAttribute('role','status');
 const list=document.createElement('div');list.className='market-stock-list';
 panel.append(summary,status,list);anchor.after(panel);
 const sort=document.getElementById('market-sort');
 let signature='',selectedId=null;
 function refresh(){
  if(!panel.open)return;
  const wallet=getWallet(),allowed=canTrade(),rows=accessoryMarketRows(wallet,getChoices(),getSavedChoices(),sort?.value),stamp=JSON.stringify([allowed,wallet.balance,rows]);
  if(signature===stamp)return;signature=stamp;
  const focused=document.activeElement,previous=list.contains(focused)&&focused.dataset.accessoryId?{id:focused.dataset.accessoryId,kind:focused.dataset.accessoryAction}:null;
  const pickerFocused=list.contains(focused)&&focused.matches('select');
  const target=stockFocusTarget(rows,previous,allowed);let focusButton=null;
  list.replaceChildren();
  if(!rows.length)return;
  if(!rows.some(row=>row.id===selectedId))selectedId=rows[0].id;
  const nav=document.createElement('nav');nav.className='nexo-showcase-nav';nav.setAttribute('aria-label','Expositor de accesorios');
  const picker=document.createElement('select');picker.setAttribute('aria-label','Elegir accesorio');
  const prev=document.createElement('button'),next=document.createElement('button'),position=document.createElement('output');
  prev.type=next.type='button';prev.textContent='‹';next.textContent='›';
  prev.setAttribute('aria-label','Accesorio anterior');next.setAttribute('aria-label','Accesorio siguiente');
  position.setAttribute('aria-live','polite');
  for(const [i,row] of rows.entries()){const option=document.createElement('option');option.value=row.id;option.textContent=(i+1)+'/'+rows.length+' · '+row.name;picker.append(option);}
  nav.append(prev,picker,next,position);list.append(nav);
  const cards=[];
  for(const row of rows){
   const card=document.createElement('article');card.className='market-stock-item';card.dataset.accessoryOffer=row.id;card.dataset.marketUnavailable=String(!row.buy&&!row.sell);card.dataset.buyBlocked=row.buyReason??'';
   const name=document.createElement('strong');name.textContent=row.name;
   const stock=document.createElement('small');stock.className='nexo-accessory-owned';stock.textContent=row.owned+' en propiedad · '+row.assigned+' asignadas · '+row.available+' libres';
   const actions=document.createElement('div');actions.className='market-stock-actions';
   for(const kind of ['buy','sell']){
    const b=document.createElement('button');b.type='button';b.dataset.accessoryId=row.id;b.dataset.accessoryAction=kind;
    b.disabled=!allowed||!row[kind];b.textContent=kind==='buy'?(row.buyReason==='sold-out'?'Agotado':'Comprar'):'Vender · '+row.refund+' CR';
    if(kind==='buy'&&row.buyReason==='funds')b.title='Fondos insuficientes';
    if(kind==='sell'&&row.sellReason==='equipped')b.title='No quedan unidades libres para vender';
    if(target?.id===row.id&&target.kind===kind)focusButton=b;
    b.onclick=()=>{if(!canTrade())return;const result=(kind==='buy'?buy:sell)(row.id);showFixerReaction(panel.closest('dialog'),fixerTradeReply(result,kind,row.name),result);
     status.textContent=result.accepted?(kind==='buy'?'Compra registrada: −'+result.price:'Venta registrada: +'+result.refund)+' CR':({funds:'Fondos insuficientes',equipped:'No quedan unidades libres',storage:'No se pudo guardar la operación'}[result.reason]||'Operación no disponible');
     signature='';onChange();refresh();};
    actions.append(b);
   }
   const supply=document.createElement('small');supply.className='market-vendor-stock';supply.textContent=row.vendor?'Nexo: '+row.vendor+' disponibles':'Nexo: agotado';card.append(name);const art=createAccessoryArt(row.id);if(art)card.append(art);card.append(marketPriceLabel(row.id,row.price),supply,stock,actions);const effect=createAccessoryEffectNote(row.id);if(effect)card.append(effect);
   cards.push(card);list.append(card);
  }
  function show(id){
   const index=rows.findIndex(row=>row.id===id);if(index<0)return;
   selectedId=id;picker.value=id;cards.forEach((card,i)=>{card.hidden=i!==index;});
   prev.disabled=index===0;next.disabled=index===rows.length-1;
   position.textContent=(index+1)+' / '+rows.length;
  }
  picker.onchange=()=>show(picker.value);
  prev.onclick=()=>show(rows[rows.findIndex(row=>row.id===selectedId)-1]?.id);
  next.onclick=()=>show(rows[rows.findIndex(row=>row.id===selectedId)+1]?.id);
  show(selectedId);
  if(previous)(focusButton||picker).focus({preventScroll:true});
  else if(pickerFocused)picker.focus({preventScroll:true});
 }
 sort?.addEventListener('change',refresh);
 panel.addEventListener('toggle',refresh);
 panel.closest('dialog')?.addEventListener('close',()=>{status.textContent='';});
 return {refresh,panel};
}
