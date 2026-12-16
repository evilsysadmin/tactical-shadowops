import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
import {RESALE_PERCENT} from './tradePolicy.js';
import {changeVendorStock,vendorAccess} from './vendorStock.js';

// Abstract consumable lot units for the fictional game economy. The stock
// ledger is separate from individual weapon licenses and mission loadouts.
const validCount=n=>Number.isSafeInteger(n)&&n>=0;
export function normalizeAmmoStock(value){
 const result={};
 if(!value||typeof value!=='object'||Array.isArray(value))return result;
 for(const lot of AMMO_LOTS){
  const n=Object.hasOwn(value,lot.id)?value[lot.id]:0;
  if(validCount(n)&&n>0)result[lot.id]=n;
 }
 return result;
}
function trade(wallet,id,quantity,selling){
 const lot=ammoLotProfile(id),stock=normalizeAmmoStock(wallet?.ammoStock),balance=wallet?.balance;
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(!lot)return reject('unknown');
 if(!validCount(quantity)||quantity===0)return reject('quantity');
 if(!validCount(balance))return reject('invalid-balance');
 const unit=selling?Math.floor(lot.price*RESALE_PERCENT/100):lot.price;
 const total=unit*quantity,count=stock[id]??0;
 if(!Number.isSafeInteger(total))return reject('overflow');
 if(selling){
  if(count<quantity)return reject('stock');
  if(balance>Number.MAX_SAFE_INTEGER-total)return reject('overflow');
  stock[id]=count-quantity;
 }else{
  if(!vendorAccess(wallet,'ammo',id))return reject('reputation');
  if(balance<total)return reject('funds');
  if(count>Number.MAX_SAFE_INTEGER-quantity)return reject('overflow');
  stock[id]=count+quantity;
 }
 const vendorStock=changeVendorStock(wallet?.vendorStock,'ammo',id,selling?quantity:-quantity);
 if(!vendorStock)return reject(selling?'overflow':'sold-out');
 const record={...wallet,balance:balance+(selling?total:-total),ammoStock:normalizeAmmoStock(stock),vendorStock};
 return {accepted:true,quantity,...(selling?{refund:total}:{price:total}),record};
}
export const buyAmmoLots=(wallet,id,quantity=1)=>trade(wallet,id,quantity,false);
export const sellAmmoLots=(wallet,id,quantity=1)=>trade(wallet,id,quantity,true);

// Reserve abstract game consumables as a single transaction. Invalid selections
// never partially debit the ledger, and no credits are created or consumed.
export function reserveAmmoLots(wallet,selection={}){
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(!selection||typeof selection!=='object'||Array.isArray(selection)||![Object.prototype,null].includes(Object.getPrototypeOf(selection)))return reject('quantity');
 const stock=normalizeAmmoStock(wallet?.ammoStock),reserved={};
 for(const [id,n] of Object.entries(selection)){
  if(!ammoLotProfile(id))return reject('unknown');
  if(!validCount(n))return reject('quantity');
  if(n>(stock[id]??0))return reject('stock');
  if(n>0){reserved[id]=n;stock[id]-=n;}
 }
 return {accepted:true,reserved,record:{...wallet,ammoStock:normalizeAmmoStock(stock)}};
}
