import {armorOf} from './armor.js';
import {enemyWeaponModel} from './enemyGameDamage.js';
// What an observed guard's marker says about its threat to the squad.
// 'halt': it has given the halt and holds fire until its next enemy turn.
// 'alerted': it has heard gunfire or seen a comrade shot; it fires on sight.
export function guardThreatState(guard){
 if(!guard||!(guard.hp>0))return null;
 if(guard.haltWarning)return 'halt';
 if(guard.alerted)return 'alerted';
 return null;
}
// What can be made out from where the squad stands: the kind of gun, whether
// there is a vest, and the exact model only from arm's reach. Never its range.
export const CLOSE_LOOK=2;
const KIND=Object.freeze({pistols:'Pistola',smgs:'Subfusil',shotguns:'Escopeta',rifles:'Fusil'});
export function guardLook(guard,distance=Infinity){
 const model=enemyWeaponModel(guard);if(!model)return '';
 const close=distance<=CLOSE_LOOK,armor=armorOf(guard);
 return (close?model.name:KIND[model.category]??'Arma')+(armor?' · '+(close?armor.name:'Chaleco'):'');
}
