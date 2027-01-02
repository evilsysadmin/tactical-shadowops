import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {WALL_ROWS,WALL_STRIP,doorStyle,plainThreshold,wallStrip,wallStyle} from '../src/wallStyles.js';
import {drawRaisedDoor} from '../src/raisedView.js';
test('each place has walls of its own and unknown ones keep the old look',()=>{
 assert.equal(wallStyle('villa-v1'),'villa');assert.equal(wallStyle('hotel-v1','office'),'hotel');assert.equal(wallStyle('hotel-v1','service'),'block');assert.equal(wallStyle('bank-v1','concrete'),'marble');
 assert.equal(wallStyle('somewhere-else'),null);assert.equal(wallStyle(undefined),null);assert.equal(wallStrip(null,3),null);
 for(const s of WALL_ROWS){const [x,y,w,h]=wallStrip(s,5);assert.ok(x>=0&&x+w<=WALL_STRIP.w&&y+h<=WALL_STRIP.h*WALL_ROWS.length);assert.deepEqual(wallStrip(s,5),wallStrip(s,7),'it repeats every two squares');}
 assert.ok(readdirSync(new URL('../public/art/environment/',import.meta.url)).includes('wall-materials-v1.webp'));
});
test('homes get wooden doors, warehouses keep steel and its hazard plate',()=>{
 assert.ok(doorStyle('villa-v1'));assert.equal(doorStyle('warehouse-v1'),null);assert.equal(plainThreshold('hotel-v1'),true);assert.equal(plainThreshold('docks-v1'),false);
 const paint=style=>{const out=[];drawRaisedDoor({fillStyle:c=>out.push(c),fillRect:(...a)=>out.push(a.join())},{x:1,y:1,vertical:false,state:'closed',length:36,color:0xc7815b,style},48);return out;};
 assert.notDeepEqual(paint(doorStyle('villa-v1')),paint(null));assert.ok(paint(doorStyle('villa-v1')).includes(0xc7815b),'the lamp keeps telling its state');
});

test('the top of a wall is dark everywhere and of its own place',async()=>{
 const {wallTop}=await import('../src/wallStyles.js'),sites=['villa-v1','hotel-v1','bank-v1','biker-bar-v1','warehouse-v1','lab-v1','barracks-v1','sahel-mine-v1','radio-station-v1','mall-v1'];
 for(const s of sites){const [top,edge]=wallTop(s),rgb=[1,3,5].map(i=>parseInt(top.slice(i,i+2),16));assert.ok(Math.max(...rgb)<70,s);assert.match(edge,/^\d+,\d+,\d+$/);}
 assert.equal(new Set(sites.map(s=>wallTop(s)[0])).size,sites.length);assert.deepEqual(wallTop('nowhere'),wallTop(undefined));
});
