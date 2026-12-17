import test from 'node:test';
import assert from 'node:assert/strict';
import {RACK_MATERIAL_URLS,rackMaterialFits,mountRackMaterials} from '../src/rackMaterials.js';
const sizes={steel:[384,384],pegboard:[512,510],hook:[80,219],plaque:[320,158]};
function fixture(){
 const images=[];
 const doc={createElement(){const image={handlers:{},addEventListener(key,fn){this.handlers[key]=fn;}};images.push(image);return image;}};
 const target=()=>({dataset:{},ownerDocument:doc,style:{values:{},setProperty(key,value){this.values[key]=value;}}});
 return {room:target(),reserve:target(),images};
}
function load(image,key){[image.naturalWidth,image.naturalHeight]=sizes[key];image.handlers.load();}
test('versioned authored assets activate atomically after all correct crops load',()=>{
 const {room,reserve,images}=fixture();
 assert.equal(mountRackMaterials(room,reserve).length,4);
 const keys=Object.keys(RACK_MATERIAL_URLS);
 for(let i=0;i<3;i++){load(images[i],keys[i]);assert.equal(room.dataset.rackMaterials,'fallback');}
 load(images[3],keys[3]);
 for(const target of [room,reserve]){
  assert.equal(target.dataset.rackMaterials,'ready');
  assert.equal(Object.keys(target.style.values).length,4);
  assert.match(target.style.values['--rack-material-hook'],/rack-hook-v1\.webp/);
 }
});
test('failed or incorrectly sized asset keeps every surface on its procedural fallback',()=>{
 for(const failure of ['error','load']){
  const {room,reserve,images}=fixture();mountRackMaterials(room,reserve);
  images[0].naturalWidth=1;images[0].naturalHeight=5;images[0].handlers[failure]();
  Object.keys(RACK_MATERIAL_URLS).slice(1).forEach((key,i)=>load(images[i+1],key));
  assert.equal(room.dataset.rackMaterials,'fallback');
  assert.equal(reserve.dataset.rackMaterials,'fallback');
  assert.deepEqual(room.style.values,{});
 }
 assert.equal(rackMaterialFits('hook',80,219),true);
 assert.equal(rackMaterialFits('hook',219,80),false);
 const {room,reserve}=fixture();assert.deepEqual(mountRackMaterials(room,reserve,null),[]);
 assert.deepEqual(mountRackMaterials(room,reserve,{...RACK_MATERIAL_URLS,hook:'http://example.test/a.webp'}),[]);
});
