import test from 'node:test';
import assert from 'node:assert/strict';
import {createTouchPress,HOLD_MS} from '../src/touchPress.js';
function fixture(){
 let timer=null;const held=[];
 const press=createTouchPress({onHold:p=>held.push(p),schedule:(fn,ms)=>{assert.equal(ms,HOLD_MS);timer=fn;return 1;},unschedule:()=>{timer=null;}});
 return {press,held,expire:()=>timer?.()};
}
const point={id:1,x:80,y:90};
test('short tap returns once on release and never holds',()=>{
 const {press,held,expire}=fixture();press.begin(point);assert.equal(press.finish(1,81,91,true),point);expire();assert.deepEqual(held,[]);assert.equal(press.finish(1,80,90,true),null);
});
test('hold opens once and release never commits a tap',()=>{
 const {press,held,expire}=fixture();press.begin(point);expire();expire();assert.deepEqual(held,[point]);assert.equal(press.finish(1,80,90,true),null);
});
test('movement, outside release, cancellation and second finger invalidate gesture',()=>{
 const {press,held,expire}=fixture();
 press.begin(point);press.move(1,90,90);expire();assert.equal(press.finish(1,90,90,true),null);
 press.begin(point);assert.equal(press.finish(1,80,90,false),null);expire();
 press.begin(point);press.cancel();expire();
 press.begin(point);assert.equal(press.begin({...point,id:2}),false);expire();
 assert.deepEqual(held,[]);
});

test('camera can observe pending gesture without consuming or changing it',()=>{
 const {press,expire}=fixture();assert.equal(press.active(),false);
 press.begin(point);assert.equal(press.active(),true);press.finish(1,80,90,true);assert.equal(press.active(),false);
 press.begin(point);expire();assert.equal(press.active(),false);
 press.begin(point);press.cancel();assert.equal(press.active(),false);
});

test('swipe crosses tolerance once and hands the original anchor to the camera without a hold or tap',()=>{
 const {press,held,expire}=fixture();press.begin(point);
 assert.equal(press.move(1,84,92),null);
 assert.equal(press.move(2,120,90),null);
 assert.equal(press.move(1,99,90),point);
 assert.equal(press.move(1,120,90),null);
 expire();assert.deepEqual(held,[]);assert.equal(press.finish(1,120,90,true),null);
});
test('a completed hold cannot become a camera swipe',()=>{
 const {press,held,expire}=fixture();press.begin(point);expire();
 assert.equal(press.move(1,120,90),null);assert.deepEqual(held,[point]);
});
