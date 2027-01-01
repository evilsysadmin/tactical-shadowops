import test from 'node:test';
import assert from 'node:assert/strict';
import {FLASH_REACH,burningLamps,drawBurst,drawShadows,flashOf,shadowsOf} from '../src/nightLight.js';
import {LEVELS} from '../src/levels.js';
import {scenarioById} from '../src/scenarios.js';
test('a shadow falls away from the lamp, longer with distance, and not through a wall',()=>{
 const lamp={x:5,y:5,radius:5,strength:.3},[near]=shadowsOf({x:6,y:5},[lamp]),[far]=shadowsOf({x:8,y:5},[lamp]);
 assert.ok(Math.abs(near.angle)<1e-9);assert.ok(far.length>near.length&&far.power<near.power);
 assert.deepEqual(shadowsOf({x:20,y:5},[lamp]),[]);assert.deepEqual(shadowsOf({x:6,y:5},[lamp],()=>false),[]);
 assert.equal(shadowsOf({x:6,y:5},[lamp,{...lamp,y:7},{...lamp,y:3}]).length,2);
});
test('a broken lamp throws no shadow, and no plan trips over its own lamps',()=>{
 for(const level of LEVELS){const sim=scenarioById(level.id).make({mode:'turns'}),all=burningLamps(level,sim);assert.ok(all.length<=(level.lights??[]).length);
  const lamp=sim.state.security.lamps?.[0];if(!lamp)continue;lamp.hacked=true;assert.ok(!burningLamps(level,sim).some(l=>l.x===lamp.x&&l.y===lamp.y),level.id);}
});
test('a burst stops at the walls and fades at once; blows make none',()=>{
 const pts=[];drawBurst({fillStyle(){},fillPoints:p=>pts.push(...p)},{rayDistance:(x,y,a)=>Math.cos(a)>0?.5:99},{x:4,y:4},10);
 assert.ok(pts.every(p=>p.x<=45+1e-6&&Math.hypot(p.x-40,p.y-40)<=FLASH_REACH*10+1e-6));
 assert.equal(flashOf({born:1},1),1);assert.equal(flashOf({born:1},2),0);assert.equal(flashOf({born:1,blow:true},1),0);
 let n=0;drawShadows({fillStyle(){},fillPoints:p=>{n++;assert.ok(p.every(q=>Number.isFinite(q.x+q.y)));}},10,10,48,[{angle:1,length:.6,power:.5}],true);assert.equal(n,2);
});
