import test from 'node:test';
import assert from 'node:assert/strict';
import {drawRaisedDoor,paintRaised,raiseScene,wallSquares,wholePieces} from '../src/raisedView.js';
import {LEVELS} from '../src/levels.js';
import {scenarioById} from '../src/scenarios.js';
const make=id=>scenarioById(id).make({mode:'turns'});
const pen=()=>{const calls=[];return {calls,fillRect:(...a)=>calls.push(a),drawImage(){},createLinearGradient:()=>({addColorStop(){}})};};
test('every plan can be raised, and looking at it changes nothing in the night',()=>{
 for(const {id} of LEVELS){
  const sim=make(id),before=JSON.stringify(sim.snapshot()),c=pen(),made=paintRaised(c,sim,48,{set:{width:sim.w*80}});
  assert.ok(made.walls>0||['coast-road-v1','smugglers-cove-v1'].includes(id),id);assert.ok(c.calls.every(a=>a.every(Number.isFinite)&&a[2]>=0&&a[3]>=0),id);assert.equal(JSON.stringify(sim.snapshot()),before,id);
 }
});
test('a wall keeps its front inside its own square; open country has no wall around it; thin partitions stay thin',()=>{
 const bank=make('bank-v1');for(const w of wallSquares(bank))if(w.face)assert.notEqual(bank.cell(w.x,w.y+1),'#');
 assert.ok(wallSquares(make('coast-road-v1')).every(w=>w.edge));assert.ok(wallSquares(make('mountain-pass-v1')).some(w=>!w.edge));
 const envelope=make('black-envelope'),panels=envelope.geometry.obstacles.filter(o=>o.kind==='partition');assert.ok(panels.length);
 for(const o of panels)assert.ok(!wallSquares(envelope).some(w=>w.x===Math.floor(o.x+o.w/2)&&w.y===Math.floor(o.y+o.h/2)));
});
test('a table over several squares is one piece, and an odd shape is cut by rows',()=>{
 const sq=(x,y)=>({x:x+.05,y:y+.05,w:.9,h:.9});assert.equal(wholePieces([sq(0,0),sq(1,0),sq(0,1),sq(1,1)]).length,1);assert.equal(wholePieces([sq(0,0),sq(1,0),sq(0,1)]).length,2);assert.equal(wholePieces([sq(0,0),sq(3,0)]).length,2);assert.deepEqual(wholePieces([]),[]);
});
test('doors draw in every state and direction; without a canvas the plan is simply flat',()=>{
 for(const vertical of [true,false])for(const state of ['open','opening','closed']){const c=[];drawRaisedDoor({fillStyle(){},fillRect:(...a)=>c.push(a)},{x:1,y:2,vertical,state,length:state==='open'?0:20,color:1},48);assert.ok(c.length>4);assert.ok(c.every(a=>a.every(Number.isFinite)&&a[2]>=0&&a[3]>=0));}
 assert.equal(raiseScene({textures:{exists:()=>false,createCanvas:()=>null}},make('bank-v1'),48),null);
});
