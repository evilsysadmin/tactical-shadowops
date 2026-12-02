import {STARTER_WEAPON} from './loadout.js';
import {NEXO_WEAPON_CATALOG} from './armoryEconomy.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {AMMO_LOTS} from './ammunitionCatalog.js';
// Fictional shop supply, independent of player inventory. Initial tuning only;
// no implicit replenishment on reload or mission start.
const catalogs={weapons:NEXO_WEAPON_CATALOG.filter(w=>w.id!==STARTER_WEAPON.id),accessories:ACCESSORIES,ammo:AMMO_LOTS};
const initial={weapons:3,accessories:3,ammo:8};
export function normalizeVendorStock(value){
 const result={};
 for(const [group,items] of Object.entries(catalogs)){
  const source=value?.[group],explicit=source&&typeof source==='object'&&!Array.isArray(source);
  result[group]={};
  for(const item of items){const n=explicit?(Object.hasOwn(source,item.id)?source[item.id]:0):initial[group];
   result[group][item.id]=Number.isSafeInteger(n)&&n>=0?n:0;
  }
 }
 return result;
}
export function vendorQuantity(wallet,group,id){
 if(!Object.hasOwn(catalogs,group)||!catalogs[group].some(item=>item.id===id))return 0;
 return normalizeVendorStock(wallet?.vendorStock)[group][id];
}
export function changeVendorStock(value,group,id,delta){
 if(!Object.hasOwn(catalogs,group)||!catalogs[group].some(item=>item.id===id)||!Number.isSafeInteger(delta))return null;
 const stock=normalizeVendorStock(value),n=stock[group][id]+delta;
 if(!Number.isSafeInteger(n)||n<0)return null;
 stock[group][id]=n;return stock;
}
