import {weaponDefinition} from './loadout.js';
import {weaponPatinaSvg,weaponPatinaLabel} from './weaponPatina.js';
import {validLootAppearanceSeed} from './lootAppearance.js';
const BASE=Object.freeze({pistols:new URL('./rack-pistol.svg',import.meta.url).href,smgs:new URL('./rack-smg.svg',import.meta.url).href});
export function lootPatinaPreview(choice,doc){
 if(choice?.group!=='weapons'||!validLootAppearanceSeed(choice.appearanceSeed))return null;
 const family=weaponDefinition(choice.artId)?.category;
 if(!family||!Object.hasOwn(BASE,family))return null;
 const overlay=weaponPatinaSvg(family,choice.appearanceSeed);
 if(!overlay)return null;
 const host=doc.createElement('span');host.className='loot-thumbnail loot-patina-preview';host.title=weaponPatinaLabel(choice.appearanceSeed);host.setAttribute('aria-hidden','true');
 for(const src of [BASE[family],'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(overlay)]){const image=doc.createElement('img');image.alt='';image.src=src;host.append(image);}
 return host;
}
