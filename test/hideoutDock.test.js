import test from 'node:test';
import assert from 'node:assert/strict';
import {dockSceneTarget,mountHideoutDock,paintDockAvatar} from '../src/hideoutDock.js';

test('dock entries point at their object in the hideout scene',()=>{
 assert.equal(dockSceneTarget('hub-open-operations'),'open-contract-board');
 assert.equal(dockSceneTarget('hub-open-operations'),'open-contract-board');
 for(const id of ['open-fixer-selection','open-stock-selection','open-clinic-selection','hub-vega','hub-echo'])assert.equal(dockSceneTarget(id),id);
 assert.equal(dockSceneTarget(''),null);
});
test('pointing at a dock entry lights the matching scene object until it leaves',()=>{
 const handlers={},button={id:'hub-open-operations',addEventListener:(type,fn)=>{handlers[type]=fn;}};
 const spot={dataset:{}},selectors=[];
 mountHideoutDock({querySelectorAll:()=>[button]},{querySelector:sel=>{selectors.push(sel);return spot;}});
 handlers.pointerenter();assert.ok('dockHover' in spot.dataset);
 assert.equal(selectors[0],'.hideout-hotspot[data-hideout-target="open-contract-board"]');
 handlers.pointerleave();assert.ok(!('dockHover' in spot.dataset));
 handlers.focus();assert.ok('dockHover' in spot.dataset);handlers.blur();assert.ok(!('dockHover' in spot.dataset));
});
test('a founder portrait is copied into its dock avatar',()=>{
 const calls=[],holder={dataset:{}},canvas={width:112,height:112,parentElement:holder,getContext:()=>({clearRect:()=>calls.push('clear'),drawImage:(...a)=>calls.push(a.length)})};
 assert.equal(paintDockAvatar({querySelector:()=>canvas},{}),true);
 assert.deepEqual(calls,['clear',5]);assert.equal(holder.dataset.art,'ready');
 assert.equal(paintDockAvatar(null,{}),false);
});

test('leaving with the pointer does not clear a focused highlight, or vice versa',()=>{
 const handlers={},button={id:'hub-open-operations',addEventListener:(type,fn)=>{handlers[type]=fn;}};
 const spot={dataset:{}};
 mountHideoutDock({querySelectorAll:()=>[button]},{querySelector:()=>spot});
 handlers.focus();handlers.pointerenter();handlers.pointerleave();
 assert.ok('dockHover' in spot.dataset);
 handlers.blur();assert.ok(!('dockHover' in spot.dataset));
 handlers.pointerenter();handlers.focus();handlers.blur();
 assert.ok('dockHover' in spot.dataset);
 handlers.pointerleave();assert.ok(!('dockHover' in spot.dataset));
});
