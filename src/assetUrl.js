import {PUBLISHED_ART,REMOTE_ART} from './publishedArt.js';
// Published drawings and sounds come straight from the public bucket and never
// travel with a built game. While developing, the originals in public/ are used,
// except for the drawings that are kept only in the bucket.
export const PUBLISHED_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/game/v1/';
const remote=new Set(REMOTE_ART),BUILT=import.meta.env?.PROD===true;
export function publishedUrl(name){
 const dot=name.lastIndexOf('.');return PUBLISHED_BASE+name.slice(0,dot)+'.'+PUBLISHED_ART[name]+name.slice(dot);
}
export function assetUrl(url,built=BUILT){
 if(typeof url!=='string'||url.includes(':'))return url;
 const name=url.replace(/^\//,'');
 return Object.hasOwn(PUBLISHED_ART,name)&&(built||remote.has(name))?publishedUrl(name):url;
}
// A later attempt asks under a slightly different address, so a refused answer
// kept by the browser is not simply handed back.
export const attemptUrl=(url,n)=>n?url+(url.includes('?')?'&':'?')+'retry='+n:url;
