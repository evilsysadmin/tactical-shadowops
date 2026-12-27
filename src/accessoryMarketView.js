import {renderStockCounts} from './stockCountsView.js';
import {visibleSupplyRows,sellingSide,supplyBuyLabel,supplyVendorLabel,restoreSupplyFocus} from './marketOfferPresentation.js';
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
 let signature='';
 function refresh(){
  if(!panel.open)return;
  const wallet=getWallet(),allowed=canTrade(),selling=sellingSide(),rows=visibleSupplyRows(accessoryMarketRows(wallet,getChoices(),getSavedChoices(),sort?.value),'owned',selling),stamp=JSON.stringify([selling,allowed,wallet.balance,rows]);
  if(signature===stamp)return;signature=stamp;
  const focused=document.activeElement,previous=list.contains(focused)&&focused.dataset.accessoryId?{id:focused.dataset.accessoryId,kind:focused.dataset.accessoryAction}:null;
  const previousCard=list.contains(focused)?focused.closest('[data-accessory-offer]')?.dataset.accessoryOffer:null;
  const target=stockFocusTarget(rows,previous,allowed);let focusButton=null;
  list.replaceChildren();
  list.dataset.catalog='grid';
  if(!rows.length){const empty=document.createElement('p');empty.className='briefing-note';empty.textContent=selling?'No tienes accesorios que vender.':'Hoy no hay accesorios a la venta.';list.append(empty);}
  for(const row of rows){
   const card=document.createElement('article');card.className='market-stock-item';card.dataset.accessoryOffer=row.id;card.tabIndex=-1;card.setAttribute('aria-label',row.name);card.dataset.marketUnavailable=String(!row.sell&&(selling||!row.buy));card.dataset.buyBlocked=row.buyReason??'';
   const name=document.createElement('strong');name.textContent=row.name;
   const stock=document.createElement('small');stock.className='nexo-accessory-owned';renderStockCounts(stock,[row.owned+' en propiedad',row.assigned+' asignadas',row.available+' libres']);
   const actions=document.createElement('div');actions.className='market-stock-actions';
   for(const kind of selling?['sell']:['buy','sell']){
    const b=document.createElement('button');b.type='button';b.dataset.accessoryId=row.id;b.dataset.accessoryAction=kind;
    b.disabled=!allowed||!row[kind];b.textContent=kind==='buy'?supplyBuyLabel(row):'Vender · '+row.refund+' CR';
    if(kind==='buy'&&row.buyReason==='reputation')b.title='Nexo exige más confianza para este material';
    if(kind==='buy'&&row.buyReason==='funds')b.title='Fondos insuficientes';
    if(kind==='sell'&&row.sellReason==='equipped')b.title='No quedan unidades libres para vender';
    if(target?.id===row.id&&target.kind===kind)focusButton=b;
    b.onclick=()=>{if(!canTrade())return;const result=(kind==='buy'?buy:sell)(row.id);showFixerReaction(panel.closest('dialog'),fixerTradeReply(result,kind,row.name),result);
     status.textContent=result.accepted?(kind==='buy'?'Compra registrada: −'+result.price:'Venta registrada: +'+result.refund)+' CR':({reputation:'Material reservado por Nexo',funds:'Fondos insuficientes',equipped:'No quedan unidades libres',storage:'No se pudo guardar la operación'}[result.reason]||'Operación no disponible');
     signature='';onChange();refresh();};
    actions.append(b);
   }
   const supply=document.createElement('small');supply.className='market-vendor-stock';supply.textContent=supplyVendorLabel(row);card.append(name);const art=createAccessoryArt(row.id);if(art)card.append(art);card.append(...(selling?[]:[marketPriceLabel(row.id,row.price),supply]),stock,actions);const effect=createAccessoryEffectNote(row.id);if(effect)card.append(effect);
   list.append(card);
  }
  if(previous||previousCard){
   const card=[...list.querySelectorAll('[data-accessory-offer]')].find(c=>c.dataset.accessoryOffer===(previous?.id??previousCard));
   restoreSupplyFocus(list,card,focusButton,'accessories');
  }
 }
 sort?.addEventListener('change',refresh);document.getElementById('market-filter')?.addEventListener('change',refresh);
 panel.addEventListener('toggle',refresh);
 panel.closest('dialog')?.addEventListener('close',()=>{status.textContent='';});
 return {refresh,panel};
}
