import {ACCESSORIES,accessoryDefinition,accessoryResalePrice,fittedParts} from './accessoryCatalog.js';
// Model licenses are shared across the squad, like weapon licenses.
// No accessories are granted to legacy wallets: none previously existed.
export function normalizeAccessoryLicenses(owned){
 const ids=new Set(Array.isArray(owned)?owned:[]);
 return ACCESSORIES.filter(a=>ids.has(a.id)).map(a=>a.id);
}
const validBalance=b=>Number.isSafeInteger(b)&&b>=0;
export function accessoryPurchasePlan(wallet,id){
 const a=accessoryDefinition(id),owned=normalizeAccessoryLicenses(wallet?.ownedAccessories),balance=wallet?.balance;
 const reason=!a?'unknown':owned.includes(id)?'owned':!validBalance(balance)?'invalid-balance':balance<a.price?'funds':null;
 return {ok:reason===null,reason,price:a?.price??null,owned,balance};
}
export function purchaseAccessory(wallet,id){
 const p=accessoryPurchasePlan(wallet,id);
 if(!p.ok)return {accepted:false,reason:p.reason,record:wallet};
 return {accepted:true,price:p.price,record:{...wallet,balance:p.balance-p.price,ownedAccessories:normalizeAccessoryLicenses([...p.owned,id])}};
}
export function accessorySalePlan(wallet,id,...choices){
 const a=accessoryDefinition(id),refund=accessoryResalePrice(id),owned=normalizeAccessoryLicenses(wallet?.ownedAccessories),balance=wallet?.balance;
 // Deployment choice contract for the later assignment slice.
 const assigned=choices.some(c=>['Vega','Echo'].some(name=>['primaryAccessory','secondaryAccessory'].some(slot=>fittedParts(c?.[name]?.[slot]).includes(id))));
 const reason=!a?'unknown':!owned.includes(id)?'not-owned':assigned?'equipped':!validBalance(balance)?'invalid-balance':balance>Number.MAX_SAFE_INTEGER-refund?'overflow':null;
 return {ok:reason===null,reason,refund,owned,balance};
}
export function sellAccessory(wallet,id,...choices){
 const p=accessorySalePlan(wallet,id,...choices);
 if(!p.ok)return {accepted:false,reason:p.reason,record:wallet};
 return {accepted:true,refund:p.refund,record:{...wallet,balance:p.balance+p.refund,ownedAccessories:p.owned.filter(a=>a!==id)}};
}
