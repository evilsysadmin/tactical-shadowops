import {AMMO_LOTS,AMMO_BOX_ROUNDS,AMMO_CALIBERS,LEGACY_AMMO_LOTS,QUALITY_ORDER,ammoLotId,ammoLotProfile} from './ammunitionCatalog.js';
import {RESALE_PERCENT} from './tradePolicy.js';
import {changeVendorStock,vendorAccess} from './vendorStock.js';
import {weaponDefinition,STARTER_WEAPON} from './loadout.js';

// The crew's ammunition warehouse: rounds per lot (caliber × quality).
// Operatives deploy with what it holds and bring back what they carry.
const validCount=n=>Number.isSafeInteger(n)&&n>=0;
const ordered=stock=>Object.fromEntries(AMMO_LOTS.filter(l=>stock[l.id]>0).map(l=>[l.id,stock[l.id]]));
const add=(stock,id,n)=>{
 if(!id||!validCount(n)||n===0)return true;
 const total=(stock[id]??0)+n;if(!Number.isSafeInteger(total))return false;
 stock[id]=total;return true;
};
export function normalizeAmmoStock(value){
 const result={};
 if(!value||typeof value!=='object'||Array.isArray(value))return result;
 for(const lot of AMMO_LOTS){const n=Object.hasOwn(value,lot.id)?value[lot.id]:0;if(validCount(n)&&n>0)result[lot.id]=n;}
 // Caliber-less lots from older saves become boxes of 9 mm rounds.
 for(const [legacy,quality] of Object.entries(LEGACY_AMMO_LOTS)){
  const n=Object.hasOwn(value,legacy)?value[legacy]:0;
  if(validCount(n)&&n>0)add(result,ammoLotId('9 × 19 mm',quality),Math.min(n,Math.floor(Number.MAX_SAFE_INTEGER/AMMO_BOX_ROUNDS))*AMMO_BOX_ROUNDS);
 }
 return ordered(result);
}
// A new crew: a few boxes of junk rounds for its two old Ravens.
export const starterAmmoStock=()=>({[ammoLotId(STARTER_WEAPON.caliber,'surplus')]:40});
// Saves from before the warehouse deployed with a free full load every time.
// They keep one full load of service rounds per weapon they own.
export function legacyAmmoGrant(weapons){
 const stock={};
 for(const [id,n] of Object.entries(weapons??{})){
  const w=weaponDefinition(id);
  if(w&&validCount(n)&&n>0)add(stock,ammoLotId(w.caliber,'standard'),Math.min(n,99)*(w.capacity+w.initialReserve));
 }
 return ordered(stock);
}
export const mergeAmmoStock=(a,b)=>{const stock=normalizeAmmoStock(a);for(const [id,n] of Object.entries(normalizeAmmoStock(b)))add(stock,id,n);return ordered(stock);};
export const ammoRoundsByCaliber=value=>{
 const out={};
 for(const [id,n] of Object.entries(normalizeAmmoStock(value))){const c=ammoLotProfile(id).caliber;out[c]=(out[c]??0)+n;}
 return out;
};

// Joaquim trades whole boxes.
function trade(wallet,id,quantity,selling){
 const lot=ammoLotProfile(id),stock=normalizeAmmoStock(wallet?.ammoStock),balance=wallet?.balance;
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(!lot)return reject('unknown');
 if(!validCount(quantity)||quantity===0)return reject('quantity');
 if(!validCount(balance))return reject('invalid-balance');
 const unit=selling?Math.floor(lot.price*RESALE_PERCENT/100):lot.price;
 const total=unit*quantity,rounds=quantity*AMMO_BOX_ROUNDS,count=stock[id]??0;
 if(!Number.isSafeInteger(total)||!Number.isSafeInteger(rounds))return reject('overflow');
 if(selling){
  if(count<rounds)return reject('stock');
  if(balance>Number.MAX_SAFE_INTEGER-total)return reject('overflow');
  stock[id]=count-rounds;
 }else{
  if(!vendorAccess(wallet,'ammo',id))return reject('reputation');
  if(balance<total)return reject('funds');
  if(!add(stock,id,rounds))return reject('overflow');
 }
 const vendorStock=changeVendorStock(wallet?.vendorStock,'ammo',id,selling?quantity:-quantity);
 if(!vendorStock)return reject(selling?'overflow':'sold-out');
 const record={...wallet,balance:balance+(selling?total:-total),ammoStock:ordered(stock),vendorStock};
 return {accepted:true,quantity,rounds,...(selling?{refund:total}:{price:total}),record};
}
export const buyAmmoLots=(wallet,id,quantity=1)=>trade(wallet,id,quantity,false);
export const sellAmmoLots=(wallet,id,quantity=1)=>trade(wallet,id,quantity,true);

// Plan which rounds each weapon takes, best quality first, in the order of
// the needs given. Pure: nothing is reserved until reserveAmmoLots.
export function planRoundDraw(value,needs){
 const stock=normalizeAmmoStock(value),selection={},allocated=[];
 for(const need of Array.isArray(needs)?needs:[]){
  let want=validCount(need?.rounds)?need.rounds:0,got=0;
  for(const q of QUALITY_ORDER){
   const id=ammoLotId(need?.caliber,q);if(!id||want===0)break;
   const take=Math.min(want,stock[id]??0);
   if(take>0){stock[id]-=take;selection[id]=(selection[id]??0)+take;want-=take;got+=take;}
  }
  allocated.push(got);
 }
 return {selection:ordered(selection),allocated};
}
// Reserve rounds as a single transaction. Invalid selections never
// partially debit the warehouse, and no credits are created or consumed.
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
 return {accepted:true,reserved,record:{...wallet,ammoStock:ordered(stock)}};
}
// Rounds carried home go back to the warehouse. Evidence is per caliber,
// either by quality ({surplus:n,...}, from weapons that kept a record of
// their rounds) or a bare count (older missions: the best of what was drawn
// comes back). A quality never comes back in larger numbers than it went
// out; anything beyond that was picked up in the field: junk.
export function returnCarriedRounds(value,drawn,carried){
 const stock=normalizeAmmoStock(value),pool=normalizeAmmoStock(drawn);let returned=0;
 if(!carried||typeof carried!=='object'||Array.isArray(carried))return {ok:true,stock:ordered(stock),returned};
 const put=(id,n)=>{if(!add(stock,id,n))return false;returned+=n;return true;};
 for(const [caliber,row] of Object.entries(carried)){
  if(!Object.hasOwn(AMMO_CALIBERS,caliber))continue;
  const byQuality=validCount(row)?null:row&&typeof row==='object'&&!Array.isArray(row)?row:undefined;
  if(byQuality===undefined)continue;
  let junk=0;
  if(byQuality){
   for(const q of QUALITY_ORDER){
    const n=validCount(byQuality[q])?byQuality[q]:0,id=ammoLotId(caliber,q),take=Math.min(n,pool[id]??0);
    if(take>0){if(!put(id,take))return {ok:false};pool[id]-=take;}
    junk+=n-take;
   }
  }else{
   let left=row;
   for(const q of QUALITY_ORDER){
    const id=ammoLotId(caliber,q),take=Math.min(left,pool[id]??0);
    if(take>0){if(!put(id,take))return {ok:false};pool[id]-=take;left-=take;}
   }
   junk=left;
  }
  if(junk>0&&!put(ammoLotId(caliber,'surplus'),junk))return {ok:false};
 }
 return {ok:true,stock:ordered(stock),returned};
}
