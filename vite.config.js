import {createHash} from 'node:crypto';
import {existsSync,readFileSync,readdirSync,rmSync,rmdirSync} from 'node:fs';
import {join} from 'node:path';
import {defineConfig} from 'vite';
import {PUBLISHED_ART} from './src/publishedArt.js';
import {publishedUrl} from './src/assetUrl.js';
// The heavy drawings and sounds live in the public bucket. `vite` serves the
// local originals while drawing; a build points at the bucket and leaves the
// copies out of the package.
export const bucketCss=css=>css.replace(/url\((['"]?)\/((?:art|audio)\/[^'")]+)\1\)/g,(whole,q,name)=>Object.hasOwn(PUBLISHED_ART,name)?'url("'+publishedUrl(name)+'")':whole);
function dropEmpty(dir){
 for(const e of readdirSync(dir,{withFileTypes:true}))if(e.isDirectory())dropEmpty(join(dir,e.name));
 if(!readdirSync(dir).length)rmdirSync(dir);
}
export function dropPublished(out){
 let files=0;
 for(const [name,mark] of Object.entries(PUBLISHED_ART)){
  const copy=join(out,name);if(!existsSync(copy))continue;
  if(createHash('sha256').update(readFileSync(copy)).digest('hex').slice(0,10)!==mark)throw Error(name+' changed after it was published: run scripts/publish-art.py');
  rmSync(copy);files++;
 }
 for(const dir of ['art','audio'])if(existsSync(join(out,dir)))dropEmpty(join(out,dir));
 return files;
}
function artFromBucket(){
 let out='dist';
 return {name:'art-from-bucket',apply:'build',enforce:'pre',
  configResolved(config){out=join(config.root,config.build.outDir);},
  transform(code,id){return /\.css(\?|$)/.test(id)?{code:bucketCss(code),map:null}:null;},
  closeBundle(){dropPublished(out);}};
}
const mongo=process.env.TACTICAL_LOCAL_MONGO;
export default defineConfig(async()=>({plugins:[artFromBucket(),...(mongo?[(await import(new URL('./scripts/local-account.mjs',import.meta.url).href)).localAccountPlugin(mongo)]:[])]}));
