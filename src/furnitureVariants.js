import {FURNITURE_ART_FRAMES} from './furnitureArtFrames.js';

// A visual substitution only: the authored object and its collision bounds stay the same.
const ROOM_ART=Object.freeze({
 lab:{desk:['labBench'],cabinet:['labCabinet','labCabinet','recordsCabinet'],server:['dataRack',null],crate:['shippingCrate',null]},
 data:{desk:['monitorDesk','officeDesk'],cabinet:['recordsCabinet','labCabinet'],server:['dataRack','dataRack','radioRack']},
 office:{desk:['officeDesk','officeDesk','monitorDesk'],largeDesk:['officeDesk'],cabinet:['recordsCabinet'],server:['dataRack',null]},
 hotel:{desk:['officeDesk','monitorDesk'],cabinet:['hotelCabinet','recordsCabinet'],lowCabinet:['hotelCabinet',null]},
 industrial:{desk:['workbench','monitorDesk'],cabinet:['locker','recordsCabinet'],crate:['shippingCrate','shippingCrate',null],server:['radioRack','dataRack']},
 field:{desk:['workbench','monitorDesk'],cabinet:['locker','recordsCabinet'],lowCabinet:['locker',null],crate:['fieldCrate','fieldCrate','shippingCrate'],server:['radioRack']},
 radio:{desk:['monitorDesk','workbench'],cabinet:['locker','recordsCabinet'],lowCabinet:['locker',null],crate:['fieldCrate','shippingCrate'],server:['radioRack','dataRack']}
});
function setting(site){
 if(site.startsWith('lab-'))return 'lab';
 if(site.startsWith('datacenter-')||site==='black-envelope')return 'data';
 if(/^(bank|consulate)-/.test(site))return 'office';
 if(/^(hotel|villa|mall)-/.test(site))return 'hotel';
 if(/^(warehouse|garage|docks|rail-yard|biker)-/.test(site))return 'industrial';
 if(/^(sahel-mine|mountain-fort|desert-town|barracks)-/.test(site))return 'field';
 if(site.startsWith('radio-station-'))return 'radio';
 return null;
}
export function furnitureVariant(site,prop,seed=0){
 const group=setting(typeof site==='string'?site:''),choices=ROOM_ART[group]?.[prop?.frame];
 if(!Array.isArray(choices))return null;
 const n=((Math.trunc(prop.x)*73856093)^(Math.trunc(prop.y)*19349663)^(Number.isSafeInteger(seed)?seed:0))>>>0;
 return choices[n%choices.length];
}
export function registerFurnitureArt(scene,image){
 if(image.naturalWidth!==1024||image.naturalHeight!==768)return false;
 const texture=scene.textures.addImage('premium-furniture-variants',image);if(!texture)return false;
 for(const [name,[x,y,w,h]] of Object.entries(FURNITURE_ART_FRAMES))texture.add(name,0,x,y,w,h);
 return true;
}
export function loadFurnitureArt(scene,url,onReady){
 const image=new Image();image.crossOrigin='anonymous';
 image.onload=()=>{try{if(registerFurnitureArt(scene,image))onReady();}catch(error){console.warn('[sprites] furniture:',error);}};
 image.onerror=()=>console.warn('[sprites] unavailable: furniture variants');image.src=url;
}
