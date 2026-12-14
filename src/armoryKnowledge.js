import {isWeaponIdentified} from './weaponInstances.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
// A model-based briefing cannot promise which serial will be reserved.
// Catalog knowledge and an individual unit's technical analysis are distinct.
export function armoryKnowledge(wallet,id){
 const units=(wallet?.weaponInstances?.items??[]).filter(i=>i.model===id);
 const unknown=units.filter(i=>!isWeaponIdentified(i));
 const levels=['none','brand','full'];
 const markingVisibility=levels[Math.min(...unknown.map(i=>Math.max(0,levels.indexOf(i.markingVisibility??'full'))),2)];
 return {unknownOnly:units.length>0&&unknown.length===units.length,uncertain:unknown.length>0,markingVisibility,label:unanalysedWeaponLabel(id,markingVisibility),artId:visibleWeaponArtModel(id,markingVisibility)};
}
