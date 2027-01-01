import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {MATERIALS,SITE_MATERIALS,siteFloorMaterial,atlasRect,floorMaterial,wallMaterial,canvasMaterialGraphics,bakeMaterialEnvironment,ENVIRONMENT_ATLAS_KEY,ENVIRONMENT_ATLAS_PATH} from '../src/environmentAtlas.js';
test('approved 12-cell atlas has the exact reviewed asset bytes and bounded source rectangles',()=>{
 const bytes=readFileSync(new URL('../public/'+ENVIRONMENT_ATLAS_PATH,import.meta.url));
 assert.equal(bytes.length,5530);assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),'a8e057532754c58b4ceb3072ea288c827d1d6989');
 assert.equal(Object.keys(MATERIALS).length,12);
 for(const index of Object.values(MATERIALS)){const [x,y,w,h]=atlasRect(index);assert.equal(w,80);assert.equal(h,80);assert.ok(x>=0&&y>=0&&x+w<=320&&y+h<=240);}
 assert.equal(atlasRect(12),null);assert.equal(atlasRect(1,[0,0,1,2]),null);
});
test('material semantics are deterministic and preserve the authored room categories',()=>{
 for(const kind of ['concrete','office','archive','cleanroom','service'])assert.equal(floorMaterial(kind,2,2),MATERIALS[kind]);
 assert.equal(floorMaterial('datacenter',1,2),MATERIALS.grille);
 assert.equal(floorMaterial('datacenter',1,1),MATERIALS.datacenter);
 assert.equal(floorMaterial('office',1,1,true),MATERIALS.threshold);
 assert.equal(wallMaterial('office'),MATERIALS.wallOffice);assert.equal(wallMaterial('concrete'),MATERIALS.wallConcrete);assert.equal(wallMaterial('datacenter'),MATERIALS.wallMetal);
});
test('atlas is sampled from only its own cell, with separate authored overlay alpha',()=>{
 const calls=[],image={width:320,height:240},ctx={drawImage(...a){calls.push(a);},fillRect(){calls.push(this.globalAlpha);}};
 const g=canvasMaterialGraphics(ctx,image);
 assert.equal(g.material(MATERIALS.office,0,0,48,48,.72),true);
 assert.deepEqual(calls[0],[image,160,0,80,80,0,0,48,48]);
 g.fillStyle(0x123456,.2);g.fillRect(0,0,48,48);assert.equal(calls[1],.2);
});
test('missing or malformed atlas falls back without creating a partial texture',()=>{
 assert.equal(bakeMaterialEnvironment({textures:{exists:()=>false}}, {},48,()=>{}),null);
 assert.equal(bakeMaterialEnvironment({textures:{exists:()=>true,get:()=>({getSourceImage:()=>({width:1,height:1})})}}, {},48,()=>{}),null);
 let removed=false;
 const scene={textures:{exists:key=>key===ENVIRONMENT_ATLAS_KEY,get:()=>({getSourceImage:()=>({width:320,height:240})}),createCanvas:()=>({getContext:()=>({})}),remove:()=>{removed=true;}}};
 assert.equal(bakeMaterialEnvironment(scene,{w:2,h:2},48,()=>{throw Error('draw failed');}),null);assert.equal(removed,true);
});

test('site-specific textures distinguish the physical location while preserving the original material fallback',()=>{
 assert.equal(siteFloorMaterial('garage-v1','concrete'),SITE_MATERIALS.garageConcrete);
 assert.equal(siteFloorMaterial('warehouse-v1','service'),SITE_MATERIALS.warehouseConcrete);
 assert.equal(siteFloorMaterial('hotel-v1','office'),SITE_MATERIALS.hotelCarpet);
 assert.equal(siteFloorMaterial('consulate-v1','office'),SITE_MATERIALS.consulateMarble);
 assert.equal(siteFloorMaterial('lab-proc-v1-123','service'),SITE_MATERIALS.labVinyl);
 assert.equal(siteFloorMaterial('radio-station-v1','service'),SITE_MATERIALS.radioSteel);
 assert.equal(siteFloorMaterial('sahel-mine-v1','sand'),SITE_MATERIALS.desertEarth);
 assert.equal(siteFloorMaterial('warehouse-v1','datacenter'),null);
 const calls=[],ctx={drawImage(...a){calls.push(a);}},base={width:320,height:240},additional={width:640,height:320};
 const g=canvasMaterialGraphics(ctx,base,additional);assert.equal(g.siteMaterial('radio-station-v1','service',0,0,48,48,.72),true);
 assert.deepEqual(calls[0],[additional,320,160,160,160,0,0,48,48]);
 assert.equal(canvasMaterialGraphics(ctx,base).siteMaterial('garage-v1','concrete',0,0,48,48),false);
});
