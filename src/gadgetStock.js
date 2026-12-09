import {RESALE_PERCENT} from './tradePolicy.js';
// Fictional tactical consumables. Separate from ammunition and weapon serials.
export const JAMMER_MARKET=Object.freeze({price:60,initialVendor:6});
const valid=n=>Number.isSafeInteger(n)&&n>=0;
export function normalizeGadgetStock(value){
 const source=value&&typeof value==='object'&&!Array.isArray(value)?value:null;
 return {jammers:valid(source?.jammers)?source.jammers:0,vendorJammers:source&&Object.hasOwn(source,'vendorJammers')?(valid(source.vendorJammers)?source.vendorJammers:0):JAMMER_MARKET.initialVendor};
}
export function tradeJammers(wallet,quantity=1,selling=false){
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(!valid(quantity)||quantity===0)return reject('quantity');
 if(!valid(wallet?.balance))return reject('invalid-balance');
 const stock=normalizeGadgetStock(wallet.gadgetStock);
 const total=quantity*(selling?Math.floor(JAMMER_MARKET.price*RESALE_PERCENT/100):JAMMER_MARKET.price);
 if(!valid(total))return reject('overflow');
 if(selling){
  if(quantity>stock.jammers)return reject('stock');
  if(!valid(wallet.balance+total)||!valid(stock.vendorJammers+quantity))return reject('overflow');
 }else{
  if(quantity>stock.vendorJammers)return reject('sold-out');
  if(total>wallet.balance)return reject('funds');
  if(!valid(stock.jammers+quantity))return reject('overflow');
 }
 const direction=selling?-1:1;
 return {accepted:true,quantity,...(selling?{refund:total}:{price:total}),record:{...wallet,balance:wallet.balance-direction*total,gadgetStock:{jammers:stock.jammers+direction*quantity,vendorJammers:stock.vendorJammers-direction*quantity}}};
}
// Reserve once at launch. No implicit replenishment, no refund from an
// untrusted mission result. Actual loadout integration is a separate slice.
export function reserveJammers(wallet,quantity=0){
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(!valid(quantity)||quantity>2)return reject('quantity');
 const stock=normalizeGadgetStock(wallet?.gadgetStock);
 if(quantity>stock.jammers)return reject('stock');
 return {accepted:true,reserved:quantity,record:{...wallet,gadgetStock:{...stock,jammers:stock.jammers-quantity}}};
}

// Allocation is a briefing choice, not a second source of stock. Realtime never reserves.
export function jammerDeploymentPlan(wallet,mode,selection){
 if(mode!=='turns')return {ok:true,quantity:0,allocation:[false,false]};
 if(!Array.isArray(selection)||selection.length!==2||selection.some(v=>typeof v!=='boolean'))return {ok:false,quantity:0,allocation:[false,false]};
 const quantity=selection.filter(Boolean).length;
 return {ok:quantity<=normalizeGadgetStock(wallet?.gadgetStock).jammers,quantity,allocation:[...selection]};
}
