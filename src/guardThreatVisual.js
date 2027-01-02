import {armorOf} from './armor.js';
import {steelOf} from './rivalSteel.js';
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
 if(guard?.dog)return 'Perro de vigilancia · olfato';
 const model=enemyWeaponModel(guard),steel=steelOf(guard);if(!model&&!steel)return '';
 const close=distance<=CLOSE_LOOK,armor=armorOf(guard);
 return (steel?close?steel.name:steel.look:close?model.name:KIND[model.category]??'Arma')+(armor?' · '+(close?armor.name:'Chaleco'):'');
}

export function guardIntent(guard,round){
 if(!(guard?.hp>0)||guard.dog)return '';
 if(guard.alarmRun)return 'Va al panel de alarma';
 if(guard.fleeing!=null)return 'Busca refuerzos';
 if(guard.watch)return 'Espera a que os mováis';
 if(guard.stalk)return guard.stalk.wait?'Espera al acecho':'Busca el costado';
 if(guard.supportRound!=null&&guard.supportRound>=round-1)return 'Cubre a sus compañeros';
 if(guard.flank?.round>=round-1)return 'Se recoloca para flanquear';
 return '';
}
