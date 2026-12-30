import test from 'node:test';
import assert from 'node:assert/strict';
import {scenarioById} from '../src/scenarios.js';
test('two rivals never end the turn on the same square',()=>{
 const sim=scenarioById('warehouse-v1').make({mode:'turns',encounterTier:'street',encounterSeed:5}),s=sim.state,[a,b]=s.guards;
 b.x=a.x+.1;b.y=a.y;for(const g of [a,b]){g.patrol=[{x:g.x,y:g.y}];g.route=[];}
 sim.endTurn();for(let i=0;i<900&&s.turn.stage!=='player';i++)sim.tick(.1);
 const live=s.guards.filter(g=>g.hp>0&&!g.outside);
 for(const p of live)for(const q of live)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=.6);
});
