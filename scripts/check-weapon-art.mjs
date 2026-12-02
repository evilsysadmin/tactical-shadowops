import {pathToFileURL} from 'node:url';
import {ACCESSORIES} from '../src/accessoryCatalog.js';
import {ARMORY} from '../src/loadout.js';
import {weaponArt,equippedWeaponArt,accessoryArt,medkitArtUrl,DEFAULT_WEAPON_ART_BASE} from '../src/weaponArt.js';

export function weaponArtTargets(base=DEFAULT_WEAPON_ART_BASE){
 return [...new Set([...ARMORY.flatMap(w=>[weaponArt(w.id,base)?.url,...ACCESSORIES.map(a=>equippedWeaponArt(w.id,a.id,base)?.url)]),...ACCESSORIES.map(a=>accessoryArt(a.id,base)?.url),medkitArtUrl(base)].filter(Boolean))];
}

// HTML img does not require CORS for display. Verify the actual response rather
// than treating an absent ACAO header or a successful HEAD as proof of artwork.
export async function probeWeaponArt(url,fetcher=globalThis.fetch){
 try{
  const response=await fetcher(url,{signal:AbortSignal.timeout(6000)});
  if(!response.ok){await response.body?.cancel();return {url,ok:false,reason:'HTTP '+response.status};}
  const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if(type!=='image/webp'){await response.body?.cancel();return {url,ok:false,reason:'Content-Type '+(type||'missing')};}
  const data=Buffer.from(await response.arrayBuffer());
  if(data.length<16||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WEBP')return {url,ok:false,reason:'Invalid WebP signature'};
  return {url,ok:true,bytes:data.length};
 }catch(error){return {url,ok:false,reason:error.cause?.code||error.message||String(error)};}
}
export async function checkWeaponArt({base=DEFAULT_WEAPON_ART_BASE,fetcher=globalThis.fetch}={}){
 return Promise.all(weaponArtTargets(base).map(url=>probeWeaponArt(url,fetcher)));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const results=await checkWeaponArt({base:process.env.WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE});
 for(const result of results)console.log(result.ok?'OK':'UNAVAILABLE',result.url,result.ok?result.bytes+' bytes':result.reason);
 if(!results.length||results.some(r=>!r.ok)){
  console.warn('Weapon artwork not fully verified; the game uses its existing visual fallback.');
  if(!process.argv.includes('--informational'))process.exitCode=1;
 }
}
