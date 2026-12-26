// Two sides of one counter: what is for sale today, or what the crew can sell.
export const sellingSide=(doc=globalThis.document)=>doc?.getElementById?.('market-filter')?.value==='owned';
export function visibleSupplyRows(rows,ownershipKey,selling=false){
 return rows.filter(row=>selling?row[ownershipKey]>0:row.vendor>0&&row.buyReason!=='reputation');
}
export function supplyBuyLabel(row){
 return row.buyReason==='reputation'?'Reservado':row.buyReason==='sold-out'?'Agotado':
  row.buyReason==='funds'&&Number.isSafeInteger(row.shortfall)&&row.shortfall>0?shortfallLabel(row.shortfall):'Comprar';
}
// A disabled purchase says what is missing instead of a greyed «Comprar».
export function shortfallLabel(credits){
 return 'Faltan '+credits+' CR';
}
export function supplyVendorLabel(row,unit='disponibles'){
 return row.buyReason==='reputation'?'Acceso reservado':row.vendor?row.vendor+' '+unit:'Agotado';
}
export function restoreSupplyFocus(list,card,button,counter){
 (button||card||list.querySelector('article')||list.closest('dialog')?.querySelector('[data-nexo-counter="'+counter+'"]'))?.focus({preventScroll:true});
}
