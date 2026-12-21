// Present the actual counter, not a catalogue of contacts Nexo is withholding.
// An owned item remains visible for resale even when buying it is restricted.
export function visibleSupplyRows(rows,ownershipKey){
 return rows.filter(row=>row.buyReason!=='reputation'||row[ownershipKey]>0);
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
 return row.buyReason==='reputation'?'Nexo: acceso reservado':row.vendor?'Nexo: '+row.vendor+' '+unit:'Nexo: agotado';
}
export function restoreSupplyFocus(list,card,button,counter){
 (button||card||list.querySelector('article')||list.closest('dialog')?.querySelector('[data-nexo-counter="'+counter+'"]'))?.focus({preventScroll:true});
}
