import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';

// The game's "sidearm" is a 92 FS with a compatible slide safety. Beretta's
// 90-series manual lists .22 LR conversion kits for compatible 92 variants:
// https://www.beretta.com/content/dam/beretta-usa/user-manuals/90-Series-operators-manual-rev-0003.pdf
// The game's Glock 17 is represented as Gen5; the kit maker lists that model:
// https://www.advantagearms.com/mm5/merchant.mvc?Screen=CTGY&Category_Code=FitTable
// No conversion is offered for generic families or for .45 ACP.
const OPTIONS=Object.freeze({
 sidearm:Object.freeze({target:'beretta-92fs-22',caliber:'.22 LR',cost:120}),
 'beretta-92fs-22':Object.freeze({target:'sidearm',caliber:'9 × 19 mm',cost:60}),
 glock17:Object.freeze({target:'glock17-22',caliber:'.22 LR',cost:120}),
 'glock17-22':Object.freeze({target:'glock17',caliber:'9 × 19 mm',cost:60})
});
export function caliberConversionQuote(wallet,serial,choiceSets=[]){
 const reject=(reason,cost=null)=>({ok:false,reason,serial,cost});
 const ledger=wallet?.weaponInstances,counts=wallet?.equipmentUnits?.weapons;
 if(!validateWeaponInstances(counts,ledger))return reject('invalid-ledger');
 const unit=ledger.items.find(item=>item.serial===serial);
 if(!unit||!isWeaponIdentified(unit))return reject('unknown-unit');
 const option=Object.hasOwn(OPTIONS,unit.model)?OPTIONS[unit.model]:null;
 if(!option)return reject('unsupported');
 if(unit.edition)return reject('special',option.cost);
 // The kit compatibility applies to a stock configuration. Avoid silently
 // carrying part-specific traits across a change of assembly.
 if(unit.traits?.length||unit.configuration&&(unit.configuration.caliber!=='factory'||unit.configuration.magazine!=='factory'))return reject('parts',option.cost);
 if(wallet.issued!==wallet.settled)return reject('deployed',option.cost);
 // Model-only legacy bindings can be ambiguous. Require all copies of the
 // source model to be unassigned before changing one serial.
 if(choiceSets.some(choices=>['Vega','Echo'].some(name=>['primary','secondary'].some(slot=>choices?.[name]?.[slot]===unit.model))))return reject('assigned',option.cost);
 if(!Number.isSafeInteger(wallet.balance)||wallet.balance<option.cost)return reject('funds',option.cost);
 return {ok:true,reason:null,serial,source:unit.model,...option};
}
export function planCaliberConversion(wallet,serial,expectedModel,choiceSets=[]){
 const quote=caliberConversionQuote(wallet,serial,choiceSets);
 if(!quote.ok)return {accepted:false,reason:quote.reason,record:wallet};
 if(expectedModel!==quote.source)return {accepted:false,reason:'stale',record:wallet};
 const counts={...wallet.equipmentUnits.weapons};
 counts[quote.source]--;if(!counts[quote.source])delete counts[quote.source];
 counts[quote.target]=(counts[quote.target]??0)+1;
 const ledger={...wallet.weaponInstances,items:wallet.weaponInstances.items.map(item=>item.serial===serial?{...item,model:quote.target}:item)};
 if(!validateWeaponInstances(counts,ledger))return {accepted:false,reason:'invalid-ledger',record:wallet};
 const record={...wallet,balance:wallet.balance-quote.cost,equipmentUnits:{...wallet.equipmentUnits,weapons:counts},weaponInstances:ledger};
 return {accepted:true,cost:quote.cost,record};
}
