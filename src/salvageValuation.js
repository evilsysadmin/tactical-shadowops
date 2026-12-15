import {accessoryResalePrice} from './accessoryCatalog.js';

// Only public report rows are accepted. Recovered weapons are unanalysed,
// so their hidden identities/prices are never used as an information leak.
// The current market uses fixed accessory prices, not an appraisal model.
export function salvageResalePreview(rows){
 if(!Array.isArray(rows))return null;
 let credits=0,knownUnits=0,pendingUnits=0;
 for(const row of rows){
  const n=row?.quantity;
  if(!Number.isSafeInteger(n)||n<=0)return null;
  if(row.group==='weapons'){
   if(!Number.isSafeInteger(pendingUnits+n))return null;
   pendingUnits+=n;continue;
  }
  if(row.group!=='accessories')return null;
  const price=accessoryResalePrice(row.artId);
  if(!Number.isSafeInteger(price)||price<0||!Number.isSafeInteger(price*n)||!Number.isSafeInteger(credits+price*n)||!Number.isSafeInteger(knownUnits+n))return null;
  credits+=price*n;knownUnits+=n;
 }
 return {credits,knownUnits,pendingUnits};
}
