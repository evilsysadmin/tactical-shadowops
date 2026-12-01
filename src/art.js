// Illustrated backdrops for the selection and briefing screens.
export const PREDEPLOYMENT_ART={selection:'art/start-bg.webp',briefing:'art/briefing-bg.webp'};
export function predeploymentArtUrl(phase){
 const file=PREDEPLOYMENT_ART[phase];
 if(!file)return null;
 const base=import.meta.env?.BASE_URL??'/';
 return base.replace(/\/?$/,'/')+file;
}

// Optional static market illustration: no canvas, WebGL or animation loop.
export function marketArtUrl(base=import.meta.env?.BASE_URL??'/',override=import.meta.env?.VITE_MARKET_ART_URL){
 return override||(base.endsWith('/')?base:base+'/')+'art/market-bg.webp';
}
export function loadMarketBackdrop(dialog,url=marketArtUrl(),makeImage=()=>new Image()){
 if(dialog.dataset.artState)return;
 dialog.dataset.artState='loading';
 const image=makeImage();
 image.onload=()=>{dialog.style.setProperty('--market-art','url('+JSON.stringify(url)+')');dialog.dataset.artState='ready';};
 image.onerror=()=>{dialog.dataset.artState='fallback';};
 image.src=url;
}
