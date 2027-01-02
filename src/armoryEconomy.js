import {RESALE_PERCENT} from './tradePolicy.js';
import {ARMORY,weaponDefinition,STARTER_WEAPON,isStreetWeapon} from './loadout.js';
// Fictional in-game prices. A purchase unlocks a weapon model for the squad,
// not a physical copy, and never modifies a deployed operative's ammunition.
export const WEAPON_PRICES=Object.freeze({
 // Joaquim is expensive on purpose: a crew is funded by what it loots and must
 // save for anything good. Resale of looted units follows these values.
 service:1500,sidearm:450,kyonshang:0,glock17:600,p226:1050,usp:1350,mp5:1950,uzi:1500,p90:2550,mp7:2250,r870:1250,makarov:240,ppk:380,cz82:330,'beretta-84':290,p38:420,hipower:540,'astra-600':460,p22:210,'lcp-380':260,'cz-p10':900,p99:1050,'usp-compact':1300
});
// Two initial sidearms. Joaquim accepts surplus starter units as scrap; they
// are never a free purchasable market item.
export const STARTER_WEAPON_QUANTITY=2;
export const STARTER_SCRAP_PRICE=15;
export const starterUnitsSold=value=>Number.isSafeInteger(value)&&value>=0&&value<=STARTER_WEAPON_QUANTITY?value:0;
const starter=Object.freeze([STARTER_WEAPON.id]);
export function weaponPrice(id){
 return weaponDefinition(id)&&Object.hasOwn(WEAPON_PRICES,id)?WEAPON_PRICES[id]:null;
}
// "Hierro": street salvage. Joaquim never stocks or sells it; it only buys units
// back as scrap, valued from this fictional reference like any other unit.
export const STREET_WEAPON_VALUES=Object.freeze({'cobre-9':90,'torque-38':110,'rata-9':180,'star-bm':130,'beretta-81':120,'zabala-12':170,tt33:150,'beretta-950':95,'baby-25':100,'sw-10':160,detective:135,cz52:165,'mustang-380':115,'bersa-380':125,'mark-2':105,webley:165,fn1910:120,'sw-36':140,'star-s':130,'astra-cub':95,'mab-d':115,'beretta-70':125,'zastava-70':120,'ballester':165,'llama-38':150,'taurus-82':145});
// Army surplus and collectors' pieces: worth good money, never on Joaquim's shelves.
export const SURPLUS_WEAPON_VALUES=Object.freeze({ak47:2100,'scar-l':3900,'five-seven':1750,'ruger-57':1450,aps:720,ppsh:980,ucp:1550,cpw:1900,m4a1:3200,g36c:3400,sks:1300,vz58:1900,spas12:1700,m1911:900,p220:1150,glock21:1200,'python-357':1800,gp100:1300,'sw-19':980,'sw-29':1950,redhawk:1700,'deagle-44':2900,luger:1600,c96:620,saa:1150,glock19:640,p320:1250,hk45:1550,cz75:820,px4:980,fn509:1350,p365:1150});
export function weaponReferenceValue(id){
 if(typeof id==='string'&&Object.hasOwn(SURPLUS_WEAPON_VALUES,id))return SURPLUS_WEAPON_VALUES[id];
 if(id==='beretta-92fs-22')return WEAPON_PRICES.sidearm;
 if(id==='glock17-22')return WEAPON_PRICES.glock17;
 return weaponPrice(id)??(isStreetWeapon(id)&&Object.hasOwn(STREET_WEAPON_VALUES,id)?STREET_WEAPON_VALUES[id]:null);
}
// The engine armory is not the merchant's assortment. Only explicitly priced
// models appear in Joaquim's catalog; owned equipment can exist independently.
export const NEXO_WEAPON_CATALOG=Object.freeze(ARMORY.filter(w=>weaponPrice(w.id)!==null));
export function normalizeWeaponLicenses(owned,legacyChoices={}){

 const ids=new Set(starter);
 if(Array.isArray(owned)){for(const id of owned)if(weaponDefinition(id))ids.add(id);}
 else if(legacyChoices&&typeof legacyChoices==='object'){
  // One-time migration: only models actually assigned in a legacy loadout.
  for(const name of ['Vega','Echo'])for(const slot of ['primary','secondary']){
   const id=legacyChoices[name]?.[slot];if(weaponDefinition(id))ids.add(id);
  }
 }
 return ARMORY.filter(w=>ids.has(w.id)).map(w=>w.id);
}
export function weaponPurchasePlan(wallet,id){
 const price=weaponPrice(id),owned=normalizeWeaponLicenses(wallet?.ownedWeapons);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 const reason=price===null?'unknown':owned.includes(id)?'owned':balance===null?'invalid-balance':balance<price?'funds':null;
 return {ok:reason===null,reason,price,owned,balance};
}
export function purchaseWeapon(wallet,id){
 const plan=weaponPurchasePlan(wallet,id);
 if(!plan.ok)return {accepted:false,reason:plan.reason,record:wallet};
 return {accepted:true,reason:null,price:plan.price,record:{...wallet,balance:plan.balance-plan.price,ownedWeapons:normalizeWeaponLicenses([...plan.owned,id])}};
}

// Resale of fictional squad model licenses: fixed depreciation, no price arbitrage.
export {RESALE_PERCENT} from './tradePolicy.js';
export function weaponResalePrice(id){
 const price=weaponReferenceValue(id);
 return price===null||starter.includes(id)?null:Math.floor(price*RESALE_PERCENT/100);
}
export function weaponSalePlan(wallet,id,...choiceSets){
 const price=weaponPrice(id),refund=weaponResalePrice(id),owned=normalizeWeaponLicenses(wallet?.ownedWeapons);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 const equipped=choiceSets.some(choices=>['Vega','Echo'].some(name=>['primary','secondary'].some(slot=>choices?.[name]?.[slot]===id)));
 const reason=price===null?'unknown':starter.includes(id)?'starter':!owned.includes(id)?'not-owned':equipped?'equipped':balance===null?'invalid-balance':balance>Number.MAX_SAFE_INTEGER-refund?'overflow':null;
 return {ok:reason===null,reason,refund,owned,balance};
}
export function sellWeapon(wallet,id,...choiceSets){
 const plan=weaponSalePlan(wallet,id,...choiceSets);
 if(!plan.ok)return {accepted:false,reason:plan.reason,record:wallet};
 return {accepted:true,reason:null,refund:plan.refund,record:{...wallet,balance:plan.balance+plan.refund,ownedWeapons:normalizeWeaponLicenses(plan.owned.filter(w=>w!==id))}};
}
