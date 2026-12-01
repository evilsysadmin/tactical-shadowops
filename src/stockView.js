import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
import {buyAmmoLots,sellAmmoLots,normalizeAmmoStock} from './ammunitionStock.js';
import {RESALE_PERCENT} from './tradePolicy.js';

export function stockRows(wallet){
 const stock=normalizeAmmoStock(wallet?.ammoStock);
 return AMMO_LOTS.map(l=>{
  const profile=ammoLotProfile(l.id);
  const purchase=buyAmmoLots(wallet,l.id),sale=sellAmmoLots(wallet,l.id);
  return {id:l.id,label:l.label,quality:profile.qualityName,price:profile.price,refund:Math.floor(profile.price*RESALE_PERCENT/100),count:stock[l.id]??0,
   buy:purchase.accepted,sell:sale.accepted,shortfall:purchase.reason==='funds'?profile.price-wallet.balance:null,buyReason:purchase.reason??null,sellReason:sale.reason??null};
 });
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
export function createStockView({getWallet,canTrade,buy,sell,onChange}){
 const panel=document.getElementById('market-stock'),list=document.getElementById('market-stock-list'),total=document.getElementById('market-stock-total'),status=document.getElementById('market-stock-status');
 let signature='';
 function refresh(){
  const wallet=getWallet(),allowed=canTrade(),rows=stockRows(wallet),stamp=JSON.stringify([allowed,wallet.balance,rows]);if(stamp===signature)return;signature=stamp;
  const count=rows.reduce((sum,r)=>sum+r.count,0);
  total.textContent='Compra y venta · '+count+(count===1?' lote':' lotes');
  const focused=document.activeElement,previous=list.contains(focused)?{id:focused.dataset.stockBuy??focused.dataset.stockSell,kind:focused.dataset.stockBuy?'buy':'sell'}:null;
  const target=stockFocusTarget(rows,previous,allowed);
  let focusButton=null;
  list.replaceChildren();
  for(const row of rows){
   const card=document.createElement('article');card.className='market-stock-item';
   const name=document.createElement('strong');name.textContent=row.label;
   const quality=document.createElement('small');quality.textContent=row.quality;
   const quantity=document.createElement('span'),count=document.createElement('b');count.dataset.stockCount=row.id;count.textContent=String(row.count);quantity.append('Existencias: ',count);
   const actions=document.createElement('div');actions.className='market-stock-actions';
   for(const kind of ['buy','sell']){
    const b=document.createElement('button');b.type='button';b.dataset[kind==='buy'?'stockBuy':'stockSell']=row.id;
    b.textContent=kind==='buy'?'Comprar · '+row.price+' CR':'Vender · '+row.refund+' CR';
    b.disabled=!allowed||!row[kind];
    b.title=!allowed?'Comercio no disponible':kind==='buy'&&row.shortfall!==null?'Te faltan '+row.shortfall+' CR':kind==='sell'&&row.sellReason==='stock'?'Sin existencias para vender':b.disabled?'Transacción no disponible':'';
    if(target?.id===row.id&&target.kind===kind)focusButton=b;
    b.onclick=()=>{if(!canTrade())return;const result=(kind==='buy'?buy:sell)(row.id);status.textContent=result.accepted?(kind==='buy'?'Compra registrada: −'+result.price:'Venta registrada: +'+result.refund)+' CR':({funds:'Fondos insuficientes',stock:'Sin existencias',storage:'No se pudo guardar la operación'}[result.reason]||'Operación no disponible');signature='';onChange();refresh();};
    actions.append(b);
   }
   card.append(name,quality,quantity,actions);
   if(allowed&&row.shortfall!==null){const hint=document.createElement('small');hint.className='stock-trade-hint';hint.textContent='Te faltan '+row.shortfall+' CR para comprar';card.append(hint);}
   list.append(card);
  }
  if(previous){if(focusButton)focusButton.focus({preventScroll:true});else panel.querySelector('summary')?.focus({preventScroll:true});}
 }
 panel.addEventListener('toggle',()=>{if(panel.open)refresh();});
 document.getElementById('fixer-market').addEventListener('close',()=>{status.textContent='';});
 return {refresh};
}
