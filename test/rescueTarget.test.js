import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {createRescueTarget,followRescueTarget,rescueAtExit} from '../src/rescueTarget.js';

const map=['####################',...Array.from({length:11},()=> '#..................#'),'####################'];
const config={id:'witness',name:'Testigo',x:3.5,y:1.5};
const sim=()=>makeSim(map,{mode:'turns',patrols:[],rescue:config});
test('escort is an AP action independent of the two operative slots and can be undone',()=>{
 const game=sim(),a=game.state.agents[0],ap=a.ap;
 assert.equal(game.state.agents.length,2);
 assert.equal(game.state.rescue.released,false);
 const plan=game.previewRescue(0);
 assert.equal(plan.ok,true);
 assert.equal(game.escortRescue(0),true);
 assert.equal(a.ap,ap-plan.ap);
 assert.equal(game.state.rescue.leader,0);
 assert.equal(game.escortRescue(0),false);
 assert.equal(game.undo(),true);
 assert.equal(game.state.rescue.released,false);
 assert.equal(game.state.agents[0].ap,ap);
});
test('escort cannot start out of reach, without AP or during enemy turn',()=>{
 const game=sim(),a=game.state.agents[0],ap=a.ap;
 a.x=8.5;assert.equal(game.escortRescue(0),false);
 a.x=2.5;a.ap=0;assert.equal(game.escortRescue(0),false);
 a.ap=ap;game.endTurn();assert.equal(game.escortRescue(0),false);
});
test('following is incremental, respects obstruction and releases an unavailable leader',()=>{
 const target={...createRescueTarget(config),released:true,leader:0},agents=[{x:6.5,y:1.5,hp:100}];
 followRescueTarget(target,agents,.4,()=>false);
 assert.equal(target.x,3.5);
 followRescueTarget(target,agents,.4,()=>true);
 assert.ok(Math.abs(target.x-3.9)<1e-8);
 agents[0].downed=true;followRescueTarget(target,agents,.4,()=>true);
 assert.equal(target.leader,null);
 assert.equal(rescueAtExit(target,agents,target),false);
});
test('snapshot persists escort state and rejects missing or mismatched rescue identity',()=>{
 const game=sim();assert.equal(game.escortRescue(0),true);
 const saved=game.snapshot(),next=sim();
 assert.equal(next.restore(saved),true);
 assert.equal(next.state.rescue.leader,0);
 const missing=structuredClone(saved);delete missing.state.rescue;
 assert.equal(next.restore(missing),false);
 const wrong=structuredClone(saved);wrong.state.rescue.id='different';
 assert.equal(next.restore(wrong),false);
 const ordinary=makeSim(map,{mode:'turns',patrols:[]});
 assert.equal(ordinary.restore(saved),false);
});
test('rescue extraction additionally requires a released target with a living escort at the exit',()=>{
 const game=sim();
 for(const a of game.state.agents){a.x=game.exit.x;a.y=game.exit.y;}
 game.state.carrier=0;
 game.state.turn.stage='action';game.state.turn.remaining=.3;
 game.tick(.1);assert.equal(game.state.phase,'active');
 Object.assign(game.state.rescue,{x:game.exit.x,y:game.exit.y,released:true,leader:0});
 game.tick(.1);assert.equal(game.state.phase,'won');
});
test('ordinary operations do not acquire a rescue dependency',()=>{
 const game=makeSim(map,{mode:'turns',patrols:[]});
 assert.equal(game.state.rescue,undefined);
 for(const a of game.state.agents){a.x=game.exit.x;a.y=game.exit.y;}
 game.state.carrier=0;game.state.turn.stage='action';game.state.turn.remaining=.3;
 game.tick(.1);assert.equal(game.state.phase,'won');
});
