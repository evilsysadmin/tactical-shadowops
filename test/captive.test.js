import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {STIRS,TOO_MANY,advanceCaptive,captiveAwake,captiveNotice,hushCaptive,hushOdds,startCaptive,validCaptive} from '../src/captive.js';
import {planMark} from '../src/missionPlan.js';
import {missionReport} from '../src/report.js';
import {encounterTier} from '../src/encounterTier.js';
import {scenarioById} from '../src/scenarios.js';
const j=SIDE_JOBS.find(j=>j.id==='rook-den-catch');
const make=()=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:encounterTier({sideJob:j,reputation:40}),encounterSeed:7});
function pulled({surrendered=false}={}){
 const s=make(),m=planMark(s.state);for(const g of s.state.guards)if(g!==m)Object.assign(g,{hp:0,mode:'down',discovered:true,stashed:true});
 Object.assign(m,{hp:0,mode:'down',discovered:true,route:[],...(surrendered?{surrendered:true}:{})});s.state.neutralized++;
 const a=s.state.agents[0];Object.assign(a,{x:m.x,y:m.y});a.ap=a.apMax;assert.ok(s.drag(0));return {s,m,a};
}
const turn=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
test('he comes round while being pulled: a warning, then shouts, and he pulls back',()=>{
 const {s,a}=pulled();assert.equal(s.previewHush(0),null);for(let i=0;i<STIRS-1;i++)turn(s);
 assert.match(captiveNotice(s.state),/SE REMUEVE/);const before=a.ap,noises=s.state.noiseCount;assert.equal(captiveAwake(s.state),false);
 turn(s);assert.equal(captiveAwake(s.state),true);assert.match(captiveNotice(s.state),/GRITA/);assert.ok(s.state.noiseCount>noises);assert.ok(a.ap<before,a.ap+' '+before);
 const copy=make();assert.equal(copy.restore(s.snapshot()),true);assert.equal(captiveAwake(copy.state),true);
 const plan=s.previewHush(0);assert.equal(plan.ok,true);assert.equal(plan.odds,0);assert.ok(s.hush(0));assert.equal(captiveAwake(s.state),false);assert.equal(a.dragging,j.plan.guard);assert.ok(!planMark(s.state).dead);
});
test('whoever gave himself up keeps quiet',()=>{
 const {s}=pulled({surrendered:true});for(let i=0;i<STIRS+2;i++)turn(s);assert.equal(s.state.plan.captive,undefined);assert.equal(captiveNotice(s.state),'');
});
test('each blow buys less time and risks more, and a dead man is a dead man in the report',()=>{
 const {s}=pulled(),c=s.state.plan.captive,left=[];for(let n=0;n<4;n++){assert.equal(hushOdds(s.state),TOO_MANY[Math.min(n,3)]);c.calm=0;assert.equal(hushCaptive(s.state,99),'quiet');left.push(c.calm);}
 assert.deepEqual(left,[3,2,2,2]);c.calm=0;assert.equal(hushCaptive(s.state,0),'dead');s.state.phase='won';assert.equal(missionReport(s.state).capture,'dead');assert.equal(advanceCaptive(s.state),null);startCaptive(s.state);
 assert.equal(validCaptive({calm:9,blows:0}),false);assert.equal(validCaptive(undefined),true);
});
