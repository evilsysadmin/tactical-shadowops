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
// Reserve once at launch. Only a matching active allocation can return stock.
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

const validAllocation=value=>Array.isArray(value)&&value.length===2&&value.every(v=>typeof v==='boolean');
export function normalizeJammerDeployment(value,issued,settled){
 if(!Number.isSafeInteger(issued)||issued<=0||issued<=settled||value?.run!==issued||!validAllocation(value.allocation)||!value.allocation.some(Boolean))return null;
 return {run:issued,allocation:[...value.allocation]};
}
export function jammerRecoveryEvidence(state){
 if(state?.phase!=='won'||state?.mode!=='turns'||!Array.isArray(state.agents)||state.agents.length!==2)return [false,false];
 return state.agents.map(a=>a?.hp>0&&!a.downed&&a.jammers===1&&a.jammerLootSource===undefined);
}
// Looted charges have a distinct source and cannot also be returned as purchased.
export function lootedJammerRecovery(state){
 if(state?.phase!=='won'||state?.mode!=='turns'||!Array.isArray(state.agents)||state.agents.length!==2)return [false,false];
 const seen=new Set();
 return state.agents.map(a=>{
  const index=a?.jammerLootSource,g=state.guards?.[index];
  if(!(a?.hp>0)||a.downed||a.jammers!==1||!Number.isSafeInteger(index)||index<0||seen.has(index)||g?.hp!==0||g.searched!==true||g.jammerRecoveredBy!==(a.serviceId??a.name))return false;
  seen.add(index);return true;
 });
}
// Successful extraction returns only intact charges from the exact purchased
// allocation. Legacy/free charges and superseded deployments are ineligible.
export function recoverJammers(wallet,id,report){
 const stock=normalizeGadgetStock(wallet.gadgetStock),deployment=normalizeJammerDeployment(wallet.jammerDeployment,wallet.issued,wallet.settled);
 const purchased=report?.success===true&&deployment?.run===id&&validAllocation(report.jammerRecovery)?deployment.allocation.map((assigned,i)=>assigned&&report.jammerRecovery[i]):[false,false];
 const looted=report?.success===true&&validAllocation(report.lootedJammers)?report.lootedJammers:[false,false];
 const recovered=purchased.filter((v,i)=>v||looted[i]).length;
 if(!valid(stock.jammers+recovered))return {ok:false};
 return {ok:true,recovered,stock:{...stock,jammers:stock.jammers+recovered}};
}
