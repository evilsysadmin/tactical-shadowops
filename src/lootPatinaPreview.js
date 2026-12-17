import {weaponDefinition} from './loadout.js';
import {weaponAppearancePreview,mountWeaponAppearanceImages} from './weaponPatina.js';
import {validLootAppearanceSeed} from './lootAppearance.js';
export function lootPatinaPreview(choice,doc){
 if(choice?.group!=='weapons'||!validLootAppearanceSeed(choice.appearanceSeed))return null;
 const visual=weaponAppearancePreview(choice.artId,weaponDefinition(choice.artId)?.category,choice.appearanceSeed);
 if(!visual)return null;
 const host=doc.createElement('span');host.className='loot-thumbnail loot-patina-preview';host.title=visual.label;host.setAttribute('aria-hidden','true');
 mountWeaponAppearanceImages(host,visual);
 return host;
}
