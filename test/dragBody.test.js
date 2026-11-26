import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {MOVE_SPEED} from '../src/noise.js';
import {AP_COST} from '../src/turns.js';
// Vega takes down the guard at (6,1.5); a second guard far east keeps its post.
function setup(mode='realtime',{watching=false}={}){
 const s=makeSim(MAP,{mode}),base=s.state.guards[0];
 const victim={...base,x:6,y:1.5,angle:0,mode:'patrol',route:[],engaged:false,hp:100};
 const watcher={...base,x:8.6,y:1.5,angle:watching?Math.PI:0,mode:'patrol',route:[],engaged:false,hp:100};
 s.state.guards=[victim,watcher];const a=s.state.agents[0];a.x=5.2;a.y=1.5;a.crouch=true;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;
 s.select(0);s.state.paused=false;assert.ok(s.takedown(0));return {s,victim,watcher,a};
}
const hold=(watcher,angle)=>{const post={x:watcher.x,y:watcher.y,angle};return ()=>{if(watcher.mode==='patrol')Object.assign(watcher,post,{route:[]});};};
test('an operative drags a body slowly and it trails behind',()=>{
 const {s,victim,watcher,a}=setup();const keep=hold(watcher,0);
 const grab=s.previewDrag(0);assert.equal(grab.ok,true);assert.equal(grab.action,'grab');
 assert.ok(s.drag(0));assert.equal(a.dragging,0);assert.equal(victim.draggedBy,0);assert.equal(a.crouch,true);
 assert.equal(s.previewTakedown(0).reason!==null,true);
 assert.ok(s.order(2.5,1.5));const start=a.x;for(let i=0;i<20;i++){keep();s.tick(.05);}
 assert.ok(Math.abs(start-a.x-MOVE_SPEED.drag)<.15,'moves at drag speed');
 assert.ok(Math.hypot(victim.x-a.x,victim.y-a.y)<=.51);assert.ok(victim.x<6,'body moved with the operative');
 assert.equal(s.previewDrag(0).action,'drop');assert.ok(s.drag(0));assert.equal(a.dragging,null);assert.equal(victim.draggedBy,null);
 const left=victim.x;for(let i=0;i<10;i++){keep();s.tick(.05);}assert.equal(victim.x,left,'a dropped body stays put');
});
test('dragging costs more AP per tile in turns',()=>{
 const {s,a}=setup('turns');for(let i=0;i<10;i++)s.tick(.05);const sneak=s.previewMove(3.2,1.5).ap;
 assert.ok(s.drag(0));assert.equal(a.ap,a.apMax-AP_COST.takedown-AP_COST.grab);
 for(let i=0;i<10;i++)s.tick(.05);const dragged=s.previewMove(3.2,1.5).ap;assert.ok(dragged>=2*sneak-1&&dragged>sneak,`drag ${dragged} vs sneak ${sneak}`);
});
test('a guard that sees the body while it is dragged discovers it',()=>{
 const {s,victim,watcher}=setup('realtime',{watching:true});assert.ok(s.drag(0));const keep=hold(watcher,Math.PI);
 for(let i=0;i<6;i++){keep();s.tick(.05);}assert.equal(victim.discovered,true);assert.equal(s.state.bodiesFound,1);
});
