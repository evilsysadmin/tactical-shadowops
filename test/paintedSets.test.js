import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenarioById} from '../src/scenarios.js';
import {PAINTED_SETS,SET_TILE,addPaintedSet,paintedSet} from '../src/paintedSets.js';
import {HALO_SHAPES} from '../src/hideoutHalo.js';
const maps=Object.fromEntries(['villa','warehouse','biker-club','bank','hotel','lab','consulate','docks','garage','biker-den','mall','black-envelope','barracks','desert-town','mountain-fort','radio-station','rail-yard','sahel-mine','warehouse-expanded','coast-road','night-train','smugglers-cove','mountain-pass'].map(n=>{const m=JSON.parse(readFileSync(new URL('../src/maps/'+n+'.json',import.meta.url)));return [m.id,m];}));
test('each painted picture is the size of its plan',()=>{
 for(const id of Object.keys(PAINTED_SETS)){const f=readFileSync(new URL('../public/'+paintedSet(id),import.meta.url)),grid=maps[id].grid;assert.equal(f.toString('latin1',8,16),'WEBPVP8X');assert.deepEqual([f.readUIntLE(24,3)+1,f.readUIntLE(27,3)+1],[grid[0].length*SET_TILE,grid.length*SET_TILE],id);}
 assert.equal(paintedSet('no-such-map'),null);assert.equal(paintedSet('toString'),null);
});
test('a picture of another plan is not used',()=>{
 const scene=(w,h)=>({textures:{exists:()=>true,get:()=>({getSourceImage:()=>({width:w,height:h})})},add:{image(){const o={};for(const k of ['setOrigin','setDisplaySize','setDepth'])o[k]=()=>o;return o;}}}),sim={scenario:'villa-v1',w:20,h:15};
 assert.ok(addPaintedSet(scene(1600,1200),sim,48));assert.equal(addPaintedSet(scene(800,600),sim,48),null);assert.equal(addPaintedSet(scene(1600,1200),{...sim,scenario:'no-such-map'},48),null);
});
test('every door of the hideout has an outline inside the picture',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');for(const [,id] of html.matchAll(/data-hideout-target="([^"]+)"/g))assert.ok(HALO_SHAPES[id],id);
 for(const shape of Object.values(HALO_SHAPES))for(const p of shape.split(' ')){const [x,y]=p.split(',').map(Number);assert.ok(x>=0&&x<=1672&&y>=0&&y<=941,p);}
});
test('every map in the game has its painted set',async()=>{
 const {LEVELS}=await import('../src/levels.js');for(const level of LEVELS)assert.ok(PAINTED_SETS[level.id],level.id);
});
test('the first map shows its painted floor although its night carries no name',()=>{
 const sim=scenarioById('black-envelope').make({mode:'turns'}),image={setOrigin(){return this;},setDisplaySize(){return this;},setDepth(){return this;}};
 const of=(width,height)=>({textures:{exists:()=>true,get:()=>({getSourceImage:()=>({width,height})})},add:{image:()=>image}});
 assert.equal(addPaintedSet(of(sim.w*SET_TILE,sim.h*SET_TILE),sim,48),image);assert.equal(addPaintedSet(of(800,600),sim,48),null);
});
