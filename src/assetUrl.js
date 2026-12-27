import {PUBLISHED_ART} from './publishedArt.js';
import {STAGING_HOST} from './stagingSession.js';
// On the live site every file served with the game costs one identity check,
// and there are only so many a minute. Published art and sounds come straight
// from the public bucket; everything else, and every other host, stays local.
export const PUBLISHED_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/game/v1/';
export function assetUrl(url,host=globalThis.location?.hostname){
 if(host!==STAGING_HOST||typeof url!=='string'||url.includes(':'))return url;
 const name=url.replace(/^\//,'');if(!Object.hasOwn(PUBLISHED_ART,name))return url;
 const dot=name.lastIndexOf('.');return PUBLISHED_BASE+name.slice(0,dot)+'.'+PUBLISHED_ART[name]+name.slice(dot);
}
