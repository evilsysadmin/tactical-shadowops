import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel} from '../src/levels.js';
import {loseNerve,mayFlank,flankRoute,FLANK,BREAK} from '../src/rivalHabits.js';
import {attackProtection} from '../src/cover.js';
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const rookie={rank:'rookie',hp:30,profile:{id:'thug'}};
test('only a rookie who is alone and hurt or scared gives in',()=>{
 assert.ok(loseNerve(rookie,{alone:true}));assert.ok(loseNerve({...rookie,hp:100},{alone:true,shaken:true}));
 assert.ok(!loseNerve(rookie,{alone:false}));assert.ok(!loseNerve({...rookie,hp:100},{alone:true}));assert.ok(!loseNerve({...rookie,rank:'veteran'},{alone:true}));
 assert.ok(!loseNerve({...rookie,defiant:true},{alone:true}));assert.ok(!loseNerve({...rookie,profile:{id:'zealot'}},{alone:true}));
});
test('the experienced flank for two rounds at most and then rest; chargers and the rest do not',()=>{
 const elite={rank:'elite',hp:100,profile:{id:'soldier'}};
 assert.ok(mayFlank(elite,3));assert.ok(!mayFlank({...elite,flank:{round:3,walks:1,done:true}},4));assert.ok(mayFlank({...elite,flank:{round:3,walks:2}},3+FLANK.rest));
 assert.ok(mayFlank({...elite,flank:{round:3,walks:1,done:false}},4),'finishes the walk');assert.ok(!mayFlank({...elite,flank:{round:3,walks:2,done:false}},4));
 assert.ok(!mayFlank({...elite,rank:'rookie'},3));assert.ok(!mayFlank({...elite,profile:{id:'biker'}},3));
});
test('a flank ends in sight of the target with its cover useless',()=>{
 const box={x:3.3,y:2.8,w:.4,h:.4},target={x:4,y:3},guard={x:1.6,y:3};
 const geometry={obstacles:[{...box,vision:true}],sight:()=>true,clearTravel:()=>true};
 assert.equal(attackProtection(geometry,guard,target).kind,'partial');
 const first=flankRoute(geometry,guard,target,p=>[p]);assert.ok(first);assert.equal(first.done,false,'a long way round takes two rounds');
 const next=flankRoute(geometry,first.route.at(-1),target,p=>[p])??{route:first.route,done:true};assert.ok(next.done);assert.equal(attackProtection(geometry,next.route.at(-1),target).kind,'none');
 assert.equal(flankRoute(geometry,guard,target,p=>[p],{occupied:()=>true}),null);assert.equal(flankRoute({...geometry,obstacles:[]},guard,target,p=>[p]),null,'nothing to go around');
});
const fight=(gap)=>{
 const s=makeLevel(levelById('biker-den-v1'),makeSim,{mode:'turns',encounterTier:'bikers',encounterSeed:5}),g=s.state.guards[0],a=s.state.agents[0];
 s.state.guards.forEach((o,i)=>{if(i>1){o.hp=0;o.discovered=true;o.missed=true;}});
 Object.assign(s.state.agents[1],{x:1.5,y:1.5});Object.assign(a,{x:1.5,y:6.5,hp:100});
 Object.assign(g,{x:1.5+gap,y:6.5,hp:30,rank:'rookie',engaged:true,alerted:true,mode:'combat',profile:{...g.profile,id:'thug',name:'Matón'},lastSeen:{x:1.5,y:6.5}});s.state.compromised=true;return {s,g,friend:s.state.guards[1]};
};
test('close to the squad the lone rookie drops the weapon and counts as neutralised',()=>{
 const {s,g,friend}=fight(BREAK.surrender-.5);friend.hp=0;friend.discovered=true;pass(s);
 assert.ok(g.surrendered);assert.equal(g.hp,0);assert.equal(s.state.surrenders,1);assert.ok(!g.shotDown);assert.equal(s.runner(),null);
});
test('further away they run once for a colleague, who comes looking',()=>{
 const {s,g,friend}=fight(4.6);friend.engaged=false;pass(s);
 assert.ok(g.fled,'ran');let n=0;for(;n<14&&s.runner()&&s.state.phase==='active';n++)pass(s);
 assert.equal(s.runner(),null);assert.ok(friend.alerted||friend.engaged);
});
