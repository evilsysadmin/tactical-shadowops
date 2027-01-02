import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {damagePops,makeCombatFx} from '../src/combatFx.js';
const map=['##########',...Array.from({length:6},()=>'#........#'),'##########'];
function scene(){
 const s=makeSim(map,{mode:'turns',patrols:[[[5,3]]],objectiveTile:{x:8,y:5},exitTile:{x:1,y:1}}),[a]=s.state.agents,g=s.state.guards[0];
 Object.assign(a,{x:4.5,y:3.5,route:[]});Object.assign(g,{x:5.4,y:3.5,angle:0,route:[]});s.state.selected=0;s.state.combatRollSeed=1;return {s,a,g};
}
test('a takedown leaves a blow to look at, and it changes nothing else',()=>{
 const {s,g}=scene();assert.equal(s.state.blow,undefined);assert.ok(s.takedown(0));
 const b=s.state.blow;assert.ok(b.id>0);
 if(g.hp===0){assert.equal(b.hostile,false);assert.equal(b.downed,true);assert.equal(b.targetIndex,0);assert.deepEqual(damagePops([b],0).map(p=>p.text),['K.O.']);}
 else{assert.equal(b.hostile,true);assert.equal(b.targetIndex,0);}
 assert.equal(s.state.shotCount,0);assert.equal(s.state.swings,undefined,'it does not touch the dice of the rivals');
});
test('each blow is a new one for the eyes',()=>{
 const fx=makeCombatFx(),{s}=scene();s.takedown(0);const first=s.state.blow;assert.equal(fx.capture([first],0).length,1);assert.equal(fx.capture([first],0).length,0);
 s.state.swings=7;assert.equal(fx.capture([{...first,id:8}],0).length,1);
});
