import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {DISGUISE} from '../src/noise.js';
// Vega in the west corridor with a downed guard at her feet and a live guard
// 3 tiles east facing her.
function scene(mode='turns'){
 const s=makeSim(MAP,{mode});s.sealDeployment();const a=s.state.agents[0],[down,g]=s.state.guards;
 a.x=2.5;a.y=4.5;s.state.agents[1].x=1.5;s.state.agents[1].y=1.5;
 Object.assign(down,{hp:0,mode:'down',route:[],x:3.2,y:4.5});
 Object.assign(g,{x:5.5,y:4.5,angle:Math.PI,points:[[5,4]],route:[]});
 return {s,a,down,g};
}
test('wearing a downed guard\'s uniform hides you beyond close range',()=>{
 const {s,a,down,g}=scene();assert.equal(s.sees(g,a),true);
 const plan=s.previewDisguise(0);assert.equal(plan.ok,true);assert.equal(plan.ap,2);
 assert.equal(s.disguise(0),true);assert.equal(a.disguised,true);assert.equal(down.stripped,true);assert.equal(a.ap,4);
 assert.equal(s.sees(g,a),false);
 a.x=g.x-DISGUISE.close+.2;assert.equal(s.sees(g,a),true,'close look gives you away');
});
test('suspicious behaviour gives the disguise away',()=>{
 const {s,a,g}=scene();s.disguise(0);assert.equal(s.sees(g,a),false);
 a.dragging=0;assert.equal(s.sees(g,a),true,'dragging a body');a.dragging=null;
 s.state.carrier=0;assert.equal(s.sees(g,a),true,'carrying the dossier');s.state.carrier=null;
 a.hack={kind:'terminal',id:'x',remaining:1,total:1};assert.equal(s.sees(g,a),true,'hacking');
});
test('one uniform per body, one per operative',()=>{
 const {s}=scene();s.disguise(0);assert.equal(s.previewDisguise(0).reason,'already');
 s.state.agents[1].x=2.5;s.state.agents[1].y=5.2;assert.equal(s.previewDisguise(1).reason,'none');
});
test('firing blows the disguise',()=>{
 const {s,a,g}=scene();s.disguise(0);s.state.agents[0].ap=6;
 assert.ok(s.attack(1));assert.equal(a.disguised,false);
});
