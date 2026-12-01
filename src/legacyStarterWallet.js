import {STANDARD_WEAPON,SECONDARY_WEAPON,STARTER_WEAPON} from './loadout.js';
const obsolete=[STANDARD_WEAPON.id,SECONDARY_WEAPON.id];
const basic=new Set([...obsolete,STARTER_WEAPON.id]);
const empty=value=>value==null||(typeof value==='object'&&Object.keys(value).length===0);

// Older versions automatically equipped the service model and sidearm.
// Do not turn that default-only loadout into a free market purchase.
// Repair already migrated pristine wallets too, but never infer that
// equipment in a progressed or spent wallet was unearned.
export function repairLegacyStarterWallet(wallet,choices,startingCredits){
 if(wallet?.starterWalletRepaired===true)return wallet;
 const assigned=['Vega','Echo'].flatMap(name=>['primary','secondary'].map(slot=>choices?.[name]?.[slot])).filter(id=>id!=null);
 const owns=Array.isArray(wallet?.ownedWeapons)?wallet.ownedWeapons:assigned;
 const counts=wallet?.equipmentUnits?.weapons;
 const ids=[...owns,...(counts&&typeof counts==='object'?Object.keys(counts):[])];
 if(!ids.some(id=>obsolete.includes(id))||ids.some(id=>!basic.has(id)))return wallet;
 if(wallet!=null){
  if((wallet.balance??startingCredits)!==startingCredits||(wallet.issued??0)!==0||(wallet.settled??0)!==0)return wallet;
  if(!empty(wallet.ownedAccessories)||!empty(wallet.ammoStock)||!empty(wallet.equipmentUnits?.accessories))return wallet;
 }
 const next={...wallet,ownedWeapons:[STARTER_WEAPON.id]};
 if(wallet?.equipmentUnits!=null)next.equipmentUnits={...wallet.equipmentUnits,weapons:{[STARTER_WEAPON.id]:2}};
 return next;
}
