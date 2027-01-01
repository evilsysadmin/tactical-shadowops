import test from 'node:test';
import assert from 'node:assert/strict';
import {PRINT_MOST,STORM_EVERY,WEATHER_ON_MAP,drawWeather,lightningAt,makePrints,makeWeatherAudio,paintGround,rainSamples,skyTiles,softField,SOFT,thunderSamples} from '../src/fieldWeather.js';
import {floorKind} from '../src/environment.js';
import {LEVELS} from '../src/levels.js';
import {scenarioById} from '../src/scenarios.js';
const plan=id=>{const sim=scenarioById(id).make({mode:'turns'});return {sim,tiles:skyTiles(sim,(x,y)=>floorKind(x,y,sim.level??sim.scenario))};};
const pen=()=>{let n=0;const g=new Proxy({},{get:(_,k)=>(...v)=>{n++;assert.ok(v.every(Number.isFinite),k);return g;}});return {g,n:()=>n};};
test('it only rains where there is no roof: outdoor plans are wet, a bank is dry',()=>{
 for(const id of ['coast-road-v1','smugglers-cove-v1','mountain-pass-v1','rail-yard-v1','desert-town-v1','mountain-fort-v1','sahel-mine-v1','villa-v1','barracks-v1']){const {sim,tiles}=plan(id);assert.ok(tiles.length>15,id);assert.ok(tiles.every(([x,y])=>sim.cell(x,y)!=='#'),id);}
 for(const id of ['bank-v1','lab-v1','black-envelope','night-train-v1'])assert.equal(plan(id).tiles.length,0,id);
 const {sim,tiles}=plan('villa-v1');assert.ok(!tiles.some(([x])=>x>7),'the living room stays dry');assert.ok(sim.w>8);
});
test('every kind of weather draws on every plan without a bad number, moving or still',()=>{
 for(const {id} of LEVELS){const {tiles}=plan(id);for(const kind of [...WEATHER_ON_MAP,'clear',null])for(const reduced of [true,false]){const p=pen();paintGround(p.g,tiles,kind,48);drawWeather(p.g,tiles,kind,48,37.7,{reduced});if(tiles.length&&kind!=='fog'&&WEATHER_ON_MAP.includes(kind))assert.ok(p.n()>10,id+' '+kind);if(!WEATHER_ON_MAP.includes(kind))assert.equal(p.n(),0);}}
});
test('lightning is brief, rare and always followed by its thunder',()=>{
 let lit=0;for(let t=0;t<220;t+=.05){const b=lightningAt(t);assert.ok(b.power>=0&&b.power<=1);if(b.power>.05)lit++;assert.ok(b.thunder<STORM_EVERY+.01);}
 assert.ok(lit>20&&lit<4400*.08,String(lit));
});
test('snow keeps the footprints of whoever walks on it, and nobody else',()=>{
 const prints=makePrints(),a={x:1,y:1,hp:100},b={x:1,y:5,hp:100};
 for(let i=0;i<20;i++){a.x+=.2;b.x+=.2;prints.walk([a,b],(x,y)=>y<4,i);}
 const made=prints.walk([],()=>true,20);assert.ok(made.length>=8&&made.every(p=>p.y<2));assert.ok(new Set(made.map(p=>Math.sign(p.y-1.2))).size===2,'left and right');
 for(let i=0;i<2000;i++){a.x=i%2?2:2.5;prints.walk([a],()=>true,30);}assert.ok(prints.count()<=PRINT_MOST);
 a.x=20;const n=prints.count();prints.walk([a],()=>true,31);assert.equal(prints.count(),n,'a vent or a load leaves no trail');
 const p=pen();prints.draw(p.g,48,32);assert.ok(p.n()>10);prints.reset();assert.equal(prints.count(),0);
});
test('rain and thunder are sound without peaks or a seam, and without audio nothing breaks',()=>{
 const rain=rainSamples(8000),thunder=thunderSamples(8000,1);for(const out of [rain,thunder]){assert.ok(out.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));assert.ok(Math.max(...out.slice(0,20000).map(Math.abs))>.05);}
 assert.ok(Math.abs(rain[0]-rain.at(-1))<.8);const audio=makeWeatherAudio();assert.equal(audio.update(null,'rain'),'silent');audio.stop();
});

test('snow and fog lie softly: nothing under a roof, and less of it round whatever stands there',()=>{
 const tiles=[];for(let y=1;y<7;y++)for(let x=1;x<9;x++)tiles.push([x,y]);
 for(const kind of ['snow','fog']){
  const at=(f,x,y)=>f.data[((Math.floor(y*SOFT))*f.width+Math.floor(x*SOFT))*4+3],bare=softField(tiles,10,8,kind),round=softField(tiles,10,8,kind,{full:new Set(['4,3'])});
  assert.equal(at(bare,.5,.5),0);assert.ok(bare.data.some((v,i)=>i%4===3&&v>60),kind);if(kind==='snow'){assert.ok(at(round,4.5,3.5)<at(bare,4.5,3.5)*.6);assert.ok(at(bare,4.5,3.5)>50);}
 }
});
