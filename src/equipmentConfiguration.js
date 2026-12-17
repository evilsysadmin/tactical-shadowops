import {validateWeaponInstances,isWeaponIdentified} from './weaponInstances.js';
import {validWeaponConfiguration,visibleWeaponConfiguration,sameWeaponConfiguration,DEFAULT_WEAPON_CONFIGURATION} from './weaponConfiguration.js';
// Persistence contract only. This is not yet a purchasable feature: no UI
// invokes it until the fictional balance, stock and deployment share a contract.
export function planWeaponConfiguration(wallet,serial,next,expected){
 const reject=reason=>({accepted:false,reason,record:wallet});
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return reject('invalid-ledger');
 if(wallet.issued!==wallet.settled)return reject('deployed');
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!isWeaponIdentified(unit))return reject('unknown-unit');
 if(!validWeaponConfiguration(next)||!validWeaponConfiguration(expected))return reject('invalid-configuration');
 const current=visibleWeaponConfiguration(unit);
 if(!sameWeaponConfiguration(current,expected))return reject('stale');
 if(sameWeaponConfiguration(current,next))return {accepted:true,record:wallet};
 const updated={...unit};
 if(sameWeaponConfiguration(next,DEFAULT_WEAPON_CONFIGURATION))delete updated.configuration;
 else updated.configuration={version:1,caliber:next.caliber,magazine:next.magazine};
 const nextLedger={...ledger,items:ledger.items.map(i=>i.serial===serial?updated:i)};
 if(!validateWeaponInstances(wallet.equipmentUnits.weapons,nextLedger))return reject('invalid-ledger');
 return {accepted:true,record:{...wallet,weaponInstances:nextLedger}};
}
