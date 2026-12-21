import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';
import {normalizeWeaponNickname} from './weaponNickname.js';
import {validWeaponTag} from './weaponTag.js';
export function planWeaponNickname(wallet,serial,value,expected=''){
 const reject=reason=>({accepted:false,reason,record:wallet});
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 if(wallet.issued!==wallet.settled)return reject('deployed');
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!isWeaponIdentified(unit))return reject('unknown-unit');
 if((unit.nickname??'')!==expected)return reject('stale');
 const nickname=normalizeWeaponNickname(value);
 if(nickname===null)return reject('invalid-name');
 if(nickname===expected)return {accepted:true,record:wallet};
 const updated={...unit};if(nickname)updated.nickname=nickname;else delete updated.nickname;
 return {accepted:true,record:{...wallet,weaponInstances:{...ledger,items:ledger.items.map(i=>i.serial===serial?updated:i)}}};
}
// Colour tag on one unit; '' removes it. Unidentified units can be tagged
// too: the tag is how a player keeps two unknown pieces apart.
export function planWeaponTag(wallet,serial,tag,expected=''){
 const reject=reason=>({accepted:false,reason,record:wallet});
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 if(wallet.issued!==wallet.settled)return reject('deployed');
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!unit)return reject('unknown-unit');
 if((unit.tag??'')!==expected)return reject('stale');
 if(tag!==''&&!validWeaponTag(tag))return reject('invalid-tag');
 if(tag===expected)return {accepted:true,record:wallet};
 const updated={...unit};if(tag)updated.tag=tag;else delete updated.tag;
 return {accepted:true,record:{...wallet,weaponInstances:{...ledger,items:ledger.items.map(i=>i.serial===serial?updated:i)}}};
}
