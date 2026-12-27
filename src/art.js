import {assetUrl} from './assetUrl.js';
// Illustrated backdrops for the selection and briefing screens.
export const PREDEPLOYMENT_ART={selection:'art/start-bg.webp',briefing:'art/briefing-bg.webp'};
export function predeploymentArtUrl(phase){
 const file=PREDEPLOYMENT_ART[phase];
 if(!file)return null;
 const base=import.meta.env?.BASE_URL??'/';
 return assetUrl(base.replace(/\/?$/,'/')+file);
}

// Optional static market illustration: no canvas, WebGL or animation loop.
// Keep the asset version independent of the application release.
export const DEFAULT_MARKET_ART='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1/market-bg.webp';
export function marketArtUrl(base=import.meta.env?.BASE_URL??'/',override=import.meta.env?.VITE_MARKET_ART_URL){
 return override||(base.endsWith('/')?base:base+'/')+'art/market-bg.webp';
}
export function marketArtCandidates(base=import.meta.env?.BASE_URL??'/',override=import.meta.env?.VITE_MARKET_ART_URL){
 return [...new Set([override||DEFAULT_MARKET_ART,marketArtUrl(base,'')])];
}
export function loadMarketBackdrop(dialog,url=marketArtCandidates(),makeImage=()=>new Image()){
 // Retry a transient outage on the next explicit room entry only.
 if(dialog.dataset.artState==='loading'||dialog.dataset.artState==='ready')return;
 dialog.dataset.artState='loading';
 const candidates=Array.isArray(url)?url:[url];
 function attempt(index){
  if(index>=candidates.length){dialog.dataset.artState='fallback';return;}
  const source=candidates[index],image=makeImage();
  image.onload=()=>{image.onload=image.onerror=null;dialog.style.setProperty('--market-art','url('+JSON.stringify(source)+')');dialog.dataset.artState='ready';};
  image.onerror=()=>{image.onload=image.onerror=null;attempt(index+1);};
  image.src=source;
 }
 attempt(0);
}
