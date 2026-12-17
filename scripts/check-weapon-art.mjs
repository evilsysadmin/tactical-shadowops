import {pathToFileURL} from 'node:url';
import {probeWebp} from './probe-webp.mjs';
export {probeWebp as probeWeaponArt};
import {ACCESSORIES} from '../src/accessoryCatalog.js';
import {ARMORY} from '../src/loadout.js';
import {weaponArt,equippedWeaponArt,accessoryArt,medkitArtUrl,supplyArtTargets,DEFAULT_WEAPON_ART_BASE} from '../src/weaponArt.js';

export function weaponArtTargets(base=DEFAULT_WEAPON_ART_BASE){
 return [...new Set([...ARMORY.flatMap(w=>[weaponArt(w.id,base)?.url,...ACCESSORIES.map(a=>equippedWeaponArt(w.id,a.id,base)?.url)]),...ACCESSORIES.map(a=>accessoryArt(a.id,base)?.url),medkitArtUrl(base),...supplyArtTargets(base)].filter(Boolean))];
}

export async function checkWeaponArt({base=DEFAULT_WEAPON_ART_BASE,fetcher=globalThis.fetch}={}){
 return Promise.all(weaponArtTargets(base).map(url=>probeWebp(url,fetcher)));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const results=await checkWeaponArt({base:process.env.WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE});
 for(const result of results)console.log(result.ok?'OK':'UNAVAILABLE',result.url,result.ok?result.bytes+' bytes':result.reason);
 if(!results.length||results.some(r=>!r.ok)){
  console.warn('Weapon artwork not fully verified; the game uses its existing visual fallback.');
  if(!process.argv.includes('--informational'))process.exitCode=1;
 }
}
