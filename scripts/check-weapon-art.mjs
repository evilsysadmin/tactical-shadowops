import {pathToFileURL} from 'node:url';
import {probeWebp} from './probe-webp.mjs';
export async function probeWeaponArt(url,fetcher=globalThis.fetch){
 if(!new URL(url,'https://example.invalid').pathname.endsWith('.png'))return probeWebp(url,fetcher);
 try{
  const response=await fetcher(url,{signal:AbortSignal.timeout(6000)});
  if(!response.ok){await response.body?.cancel();return {url,ok:false,reason:'HTTP '+response.status};}
  const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if(type!=='image/png'){await response.body?.cancel();return {url,ok:false,reason:'Content-Type '+(type||'missing')};}
  const data=Buffer.from(await response.arrayBuffer());
  if(data.length<8||!data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {url,ok:false,reason:'Invalid PNG signature'};
  return {url,ok:true,bytes:data.length};
 }catch(error){return {url,ok:false,reason:error.cause?.code||error.message||String(error)};}
}
import {ACCESSORIES} from '../src/accessoryCatalog.js';
import {ARMORY} from '../src/loadout.js';
import {weaponArt,equippedWeaponArt,accessoryArt,medkitArtUrl,supplyArtTargets,DEFAULT_WEAPON_ART_BASE} from '../src/weaponArt.js';

export function weaponArtTargets(base=DEFAULT_WEAPON_ART_BASE){
 const remoteUrl=art=>art?.modelIllustration&&!art?.remoteModelIllustration?null:art?.url;
 return [...new Set([...ARMORY.flatMap(w=>[remoteUrl(weaponArt(w.id,base)),...ACCESSORIES.map(a=>remoteUrl(equippedWeaponArt(w.id,a.id,base)))]),...ACCESSORIES.map(a=>accessoryArt(a.id,base)?.url),medkitArtUrl(base),...supplyArtTargets(base)].filter(Boolean))];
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
