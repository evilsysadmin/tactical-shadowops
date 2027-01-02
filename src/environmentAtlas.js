import {assetUrl} from './assetUrl.js';
import {WALL_ATLAS_KEY,WALL_ATLAS_PATH} from './wallStyles.js';
// Approved generated 4x3 material atlas, independently cropped to 80px cells.
// Only the baked renderer consumes this artwork; gameplay never sees its pixels.
export const ENVIRONMENT_ATLAS_KEY='environment-materials-v1';
export const ENVIRONMENT_ATLAS_PATH='art/environment/materials-v1.webp';
export const MATERIAL_CELL=80;
export const SITE_ATLAS_KEY='environment-site-materials-v1';
export const SITE_ATLAS_PATH='art/environment/site-materials-v1.webp';
export const SITE_CELL=160;
export const SITE_MATERIALS=Object.freeze({garageConcrete:0,warehouseConcrete:1,hotelCarpet:2,consulateMarble:3,labVinyl:4,barracksConcrete:5,radioSteel:6,desertEarth:7});
export const MATERIALS=Object.freeze({concrete:0,hazard:1,office:2,archive:3,datacenter:4,cleanroom:5,service:6,grille:7,wallConcrete:8,wallMetal:9,wallOffice:10,threshold:11});
export function atlasRect(index,part=[0,0,1,1]){
 if(!Number.isInteger(index)||index<0||index>=12)return null;
 const [x,y,w,h]=part;
 if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1||y+h>1)return null;
 return [(index%4+x)*MATERIAL_CELL,(Math.floor(index/4)+y)*MATERIAL_CELL,w*MATERIAL_CELL,h*MATERIAL_CELL];
}
export function floorMaterial(kind,x,y,door=false){
 if(door)return MATERIALS.threshold;
 // Open ground is painted: the atlas only has indoor floors.
 if(kind==='sand')return null;
 if(kind==='datacenter'&&(x+y)%3===0)return MATERIALS.grille;
 return ['concrete','office','archive','datacenter','cleanroom','service'].includes(kind)?MATERIALS[kind]:MATERIALS.concrete;
}
export function wallMaterial(kind){
 return kind==='office'?MATERIALS.wallOffice:['service','datacenter','cleanroom'].includes(kind)?MATERIALS.wallMetal:MATERIALS.wallConcrete;
}
// Contextual surface appearance; the room category and its light/visibility rules stay authoritative.
export function siteFloorMaterial(site,kind){
 if(typeof site!=='string')return null;
 const hard=kind==='concrete'||kind==='service';
 if(site.startsWith('garage-')&&hard)return SITE_MATERIALS.garageConcrete;
 if(/^(warehouse|docks|rail-yard|biker)-/.test(site)&&hard)return SITE_MATERIALS.warehouseConcrete;
 if(site.startsWith('hotel-')&&kind==='office')return SITE_MATERIALS.hotelCarpet;
 if(/^(bank|consulate)-/.test(site)&&kind==='office')return SITE_MATERIALS.consulateMarble;
 if(/^(lab-|datacenter-)/.test(site)&&(kind==='cleanroom'||kind==='service'))return SITE_MATERIALS.labVinyl;
 if(/^(barracks|mountain-fort|sahel-mine|desert-town)-/.test(site)&&hard)return SITE_MATERIALS.barracksConcrete;
 if(site.startsWith('radio-station-')&&kind==='service')return SITE_MATERIALS.radioSteel;
 if(/^(sahel-mine|desert-town)-/.test(site)&&kind==='sand')return SITE_MATERIALS.desertEarth;
 return null;
}
export function preloadEnvironmentAtlas(scene,base='/'){
 const root=base.replace(/\/?$/,'/');
 scene.load.image(ENVIRONMENT_ATLAS_KEY,assetUrl(root+ENVIRONMENT_ATLAS_PATH));
 scene.load.image(WALL_ATLAS_KEY,assetUrl(root+WALL_ATLAS_PATH));
 scene.load.image(SITE_ATLAS_KEY,assetUrl(root+SITE_ATLAS_PATH));
}
// Adapter for the four existing environment drawing primitives. The atlas and
// the authored light/contact-shadow overlays are composited into one texture.
export function canvasMaterialGraphics(ctx,image,siteImage=null){
 const hex=color=>'#'+color.toString(16).padStart(6,'0');
 let fill='#000000',fillAlpha=1,line='#000000',lineAlpha=1,lineWidth=1;
 return {
  fillStyle(color,alpha=1){fill=hex(color);fillAlpha=alpha;},
  fillRect(x,y,w,h){ctx.fillStyle=fill;ctx.globalAlpha=fillAlpha;ctx.fillRect(x,y,w,h);},
  lineStyle(width,color,alpha=1){lineWidth=width;line=hex(color);lineAlpha=alpha;},
  strokeRect(x,y,w,h){ctx.strokeStyle=line;ctx.globalAlpha=lineAlpha;ctx.lineWidth=lineWidth;ctx.strokeRect(x,y,w,h);},
  lineBetween(x,y,u,v){ctx.strokeStyle=line;ctx.globalAlpha=lineAlpha;ctx.lineWidth=lineWidth;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();},
  // Same contract as Phaser Graphics.fillEllipse: centre plus full width and height.
  fillEllipse(x,y,w,h){ctx.fillStyle=fill;ctx.globalAlpha=fillAlpha;ctx.beginPath();ctx.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);ctx.fill();},
  siteMaterial(site,kind,x,y,w,h,alpha=1){
   const index=siteFloorMaterial(site,kind);if(index===null||!siteImage)return false;
   ctx.globalAlpha=alpha;ctx.drawImage(siteImage,index%4*SITE_CELL,Math.floor(index/4)*SITE_CELL,SITE_CELL,SITE_CELL,x,y,w,h);return true;
  },
  material(index,x,y,w,h,alpha=1,part){
   const src=atlasRect(index,part);if(!src)return false;
   ctx.globalAlpha=alpha;ctx.drawImage(image,...src,x,y,w,h);return true;
  }
 };
}
export function bakeMaterialEnvironment(scene,sim,S,draw){
 const key='environment-material-bake-v1';
 if(!scene.textures.exists(ENVIRONMENT_ATLAS_KEY))return null;
 let texture;
 try{
  const image=scene.textures.get(ENVIRONMENT_ATLAS_KEY).getSourceImage();
  if(image.width!==4*MATERIAL_CELL||image.height!==3*MATERIAL_CELL)return null;
  const candidate=scene.textures.exists(SITE_ATLAS_KEY)?scene.textures.get(SITE_ATLAS_KEY).getSourceImage():null;
  const siteImage=candidate?.width===4*SITE_CELL&&candidate?.height===2*SITE_CELL?candidate:null;
  texture=scene.textures.createCanvas(key,sim.w*S,sim.h*S);
  if(!texture)return null;
  const ctx=texture.getContext();
  draw(canvasMaterialGraphics(ctx,image,siteImage),sim,S,{materials:true});
  ctx.globalAlpha=1;texture.refresh();
  const layer=scene.add.image(0,0,key).setOrigin(0,0).setDepth(-1);
  return {layer,baked:true,materials:true};
 }catch{
  if(texture)scene.textures.remove(key);
  return null;
 }
}
