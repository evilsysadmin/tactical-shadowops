import {pathToFileURL} from 'node:url';
import {probeWebp} from './probe-webp.mjs';
import {DEFAULT_DEPOT_ART_URL} from '../src/depotArt.js';

// Check the canonical object keys, not cache-busted browser URLs.
const base='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/hideout';
const variants=[
 {key:'crew',url:base+'/v2/hideout-crew.webp'},
 {key:'empty',url:base+'/v1/hideout-bg.webp'},
 {key:'armory',url:DEFAULT_DEPOT_ART_URL}
];

export async function checkHideoutArt(fetcher=globalThis.fetch){
 return Promise.all(variants.map(async ({key,url})=>({key,...await probeWebp(url,fetcher)})));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const results=await checkHideoutArt();
 for(const {key,url,ok,bytes,reason} of results){
  if(ok){console.log('HIDEOUT_ART_OK',key,url,bytes+' bytes');continue;}
  console.warn('HIDEOUT_ART_UNAVAILABLE',key,url,reason);
  if(process.env.GITHUB_ACTIONS==='true'){
   const message=`${key} panorama: ${reason} (${url})`.replaceAll('%','%25').replaceAll('\r','%0D').replaceAll('\n','%0A');
   console.log('::warning title=Hideout art unavailable::'+message);
  }
  if(!process.argv.includes('--informational'))process.exitCode=1;
 }
}
