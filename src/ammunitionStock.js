import {AMMO_LOTS,ammoLotProfile} from './ammunitionCatalog.js';
import {RESALE_PERCENT} from './tradePolicy.js';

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
  if(balance<total)return reject('funds');
  if(count>Number.MAX_SAFE_INTEGER-quantity)return reject('overflow');
  stock[id]=count+quantity;
 }
 const record={...wallet,balance:balance+(selling?total:-total),ammoStock:normalizeAmmoStock(stock)};
 return {accepted:true,quantity,...(selling?{refund:total}:{price:total}),record};
}
export const buyAmmoLots=(wallet,id,quantity=1)=>trade(wallet,id,quantity,false);
export const sellAmmoLots=(wallet,id,quantity=1)=>trade(wallet,id,quantity,true);
