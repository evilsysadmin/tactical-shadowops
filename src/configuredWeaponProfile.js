import {weaponDefinition} from './loadout.js';
import {effectiveAccessoryStats,fittedDefinition,fittedParts} from './accessoryCatalog.js';
import {visibleWeaponConfiguration} from './weaponConfiguration.js';

// Fictional balance profiles only: no correspondence to actual calibers,
// engineering compatibility, dimensions or real equipment performance.
// Pure preview contract, not yet enabled in combat or the workshop.
const CALIBER=Object.freeze({
 factory:Object.freeze({damage:1,ammoClass:'legacy'}),
 light:Object.freeze({damage:.85,ammoClass:'light'}),
 service:Object.freeze({damage:1,ammoClass:'service'}),
 heavy:Object.freeze({damage:1.15,ammoClass:'heavy'})
});
const MAGAZINE=Object.freeze({factory:1,compact:.75,extended:1.25});

export function configuredWeaponProfile(unit,accessory=null){
 const configuration=visibleWeaponConfiguration(unit);
 const model=configuration&&weaponDefinition(unit.model);
 if(!model)return null;
 if(accessory!==null&&!fittedDefinition(accessory))return null;
 // Two representations of an extended magazine must not stack.
 if(configuration.magazine!=='factory'&&fittedParts(accessory).includes('extended-mag'))return null;
 const caliber=CALIBER[configuration.caliber];
 const total=model.capacity+model.initialReserve;
 const capacity=Math.max(1,Math.min(total,Math.round(model.capacity*MAGAZINE[configuration.magazine])));
 const base={...model,damage:Math.max(1,Math.round(model.damage*caliber.damage)),capacity,initialReserve:total-capacity};
 const stats=accessory===null?base:effectiveAccessoryStats(base,accessory);
 return {serial:unit.serial,configuration,ammoClass:caliber.ammoClass,stats};
}
