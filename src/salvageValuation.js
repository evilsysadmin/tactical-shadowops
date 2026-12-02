import {weaponResalePrice} from './armoryEconomy.js';
import {accessoryResalePrice} from './accessoryCatalog.js';

// Nominal in-game resale value, not credits granted or a promise of availability.
export function salvageResaleValue(items){
 if(!Array.isArray(items))return null;
 let total=0;
 for(const entry of items){
  const {group,id,quantity}=entry??{};
  const price=group==='weapons'?weaponResalePrice(id):group==='accessories'?accessoryResalePrice(id):null;
  if(!Number.isSafeInteger(price)||price<0||!Number.isSafeInteger(quantity)||quantity<=0)return null;
  const subtotal=price*quantity;
  if(!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(total+subtotal))return null;
  total+=subtotal;
 }
 return total;
}
