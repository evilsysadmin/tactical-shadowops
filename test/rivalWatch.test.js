import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {WATCH,rememberedWatches,canWatch,cornerOf,covers,holdsFire,startWatch,watching} from '../src/rivalWatch.js';
const map=['################',...Array.from({length:10},()=>'#..............#'),'################'];
const gun={inventory:{equipment:[{group:'weapons',id:'glock17',quantity:1}]},profile:{id:'security',name:'Vigilante'},rank:'veteran'};
function field(){
 const s=makeSim(map,{mode:'turns',patrols:[[[10,5]]],objectiveTile:{x:13,y:9},exitTile:{x:1,y:1}});
 const [a,b]=s.state.agents,g=s.state.guards[0];Object.assign(a,{x:6.5,y:2.5,route:[]});Object.assign(b,{x:2.5,y:9.5,route:[]});
 Object.assign(g,gun,{x:10.5,y:5.5,hp:100,angle:Math.PI,engaged:true,alerted:true,route:[]});s.state.combatRollSeed=5;s.state.selected=0;
 return {s,a,b,g};
}
const walk=(s,x,y)=>{s.order(x+.5,y+.5);assert.equal(s.state.turn.stage,'action','ordered');for(let i=0;i<200&&s.state.turn.stage==='action';i++)s.tick(.05);};
test('walking through a covered place draws one shot in the squad\'s own turn',()=>{
 const {s,a,g}=field();assert.ok(startWatch(g,{x:6.5,y:5.5},1));
 assert.equal(s.watchCrossed(a,[{x:6.5,y:5.5}],[g]).length,1,'the preview says so');
 walk(s,6,5);assert.equal(s.state.shotCount,1);assert.equal(g.watch,undefined,'one shot only');
 assert.match(s.state.message,/os esperaba/);assert.equal(s.previewUndo().ok,false,'it cannot be undone');
 walk(s,6,4);assert.equal(s.state.shotCount,1);
});
test('another way round, smoke or going low and far do not',()=>{
 {const {s,a,g}=field();startWatch(g,{x:6.5,y:5.5},1);assert.equal(s.watchCrossed(a,[{x:4.5,y:2.5}],[g]).length,0);walk(s,4,2);assert.equal(s.state.shotCount,0);assert.ok(watching(g));}
 {const {s,g}=field();startWatch(g,{x:6.5,y:5.5},1);s.state.smokes.push({x:8.5,y:5.5,r:1.6,left:3,total:3,born:0});walk(s,6,5);assert.equal(s.state.shotCount,0);}
 {const {s,a,g}=field();Object.assign(a,{x:4.9,y:3.5,crouch:true});startWatch(g,{x:5.5,y:5.5},1);walk(s,4,5);assert.equal(s.state.shotCount,0);}
});
test('standing still under the gun costs nothing and the watch ends with their turn',()=>{
 const {s,a,g}=field();Object.assign(a,{x:7.5,y:5.5});startWatch(g,a,1);const before=s.state.shotCount;assert.ok(covers(g,a,5,()=>true));
 s.state.selected=1;walk(s,3,9);assert.equal(s.state.shotCount,before);
 s.endTurn();assert.equal(g.watch,undefined);
});
test('only seasoned people with a gun do it, and only when the shot is poor and somebody presses',()=>{
 assert.equal(canWatch({...gun,hp:50}),true);assert.equal(canWatch({...gun,hp:50,rank:'rookie'}),false);assert.equal(canWatch({...gun,hp:0}),false);
 const g={...gun,hp:90,x:1,y:1,engaged:true},mate={...gun,hp:90,x:1,y:3,engaged:true},t={x:5,y:1,hp:100};
 const open={cover:()=>0};
 assert.equal(holdsFire(open,g,t,[g],3,5),false,'alone he shoots');
 assert.equal(holdsFire(open,{...g,watched:2},t,[mate],3,5),false,'not two rounds in a row');
 assert.equal(holdsFire(open,g,t,[{...mate,watch:{angle:0}}],3,5),false,'one at a time');
});
test('whoever waits round a corner looks at where they will come out',()=>{
 const g={x:0,y:0},route=[{x:1,y:0},{x:2,y:0},{x:2,y:2}];
 assert.deepEqual(cornerOf(g,route,(a,p)=>p.y===0),{x:2,y:0});assert.equal(cornerOf(g,route,()=>false),null);assert.ok(WATCH.arc<.62);
});
test('a place seen being taken is remembered, whichever way the known rivals come',()=>{
 const g={...gun,hp:90,x:1,y:1};startWatch(g,{x:3,y:1},1,true);const other={...gun,hp:90,x:5,y:5};startWatch(other,{x:3,y:1},1);
 assert.deepEqual(rememberedWatches([g,other],[]),[g]);assert.deepEqual(rememberedWatches([g,other],new Set([g])),[]);
});
