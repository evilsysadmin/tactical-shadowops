import {assetUrl} from './assetUrl.js';
// Maps with a whole painted floor plan: real surfaces, furniture that spans
// its tiles and the room's own lamps, in one picture over the floor. Walls and
// doors are transparent in it. Without the picture the drawn map is still there.
export const PAINTED_SETS=Object.freeze({'villa-v1':'villa','warehouse-v1':'warehouse','biker-club-v1':'biker-club','bank-v1':'bank','hotel-v1':'hotel','lab-v1':'lab','consulate-v1':'consulate','docks-v1':'docks','garage-v1':'garage','biker-den-v1':'biker-den','mall-v1':'mall','black-envelope':'black-envelope','barracks-v1':'barracks','desert-town-v1':'desert-town','mountain-fort-v1':'mountain-fort','radio-station-v1':'radio-station','rail-yard-v1':'rail-yard','sahel-mine-v1':'sahel-mine','warehouse-expanded-v1':'warehouse-expanded','coast-road-v1':'coast-road','night-train-v1':'night-train','smugglers-cove-v1':'smugglers-cove','mountain-pass-v1':'mountain-pass'});
export const SET_TILE=80;
const KEY='painted-set';
export const paintedSet=id=>typeof id==='string'&&Object.hasOwn(PAINTED_SETS,id)?'art/sets/'+PAINTED_SETS[id]+'.webp':null;
export function preloadPaintedSet(scene,id,base='/'){
 const path=paintedSet(id);if(path)scene.load.image(KEY,assetUrl(base.replace(/\/?$/,'/')+path));
}
// Only a picture of this very plan will do. The first map's night carries no name.
export function addPaintedSet(scene,sim,S){
 if(!paintedSet(sim.scenario??'black-envelope')||!scene.textures.exists(KEY))return null;
 const image=scene.textures.get(KEY).getSourceImage();if(image.width!==sim.w*SET_TILE||image.height!==sim.h*SET_TILE)return null;
 return scene.add.image(0,0,KEY).setOrigin(0,0).setDisplaySize(sim.w*S,sim.h*S).setDepth(-.7);
}
