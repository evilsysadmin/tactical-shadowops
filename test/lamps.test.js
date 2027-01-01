import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../src/levels.js';
import {scenarioById} from '../src/scenarios.js';
import {pickContextDevice} from '../src/contextTarget.js';
const make=(id='hotel-v1')=>scenarioById(id).make({mode:'turns',encounterTier:'private',encounterSeed:7});
const settle=s=>{for(let i=0;i<20&&s.state.phase==='active';i++){s.tick(.05);if(s.state.turn.stage==='player')break;}};
const near=(s,l)=>{for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=Math.floor(l.x)+dx+.5,y=Math.floor(l.y)+dy+.5;if(s.cell(Math.floor(x),Math.floor(y))==='.'&&s.path(s.exit,{x,y})?.length)return {x,y};}return null;};
const smash=(s,l)=>{const a=s.state.agents[0];Object.assign(a,near(s,l),{route:[]});a.ap=a.apMax;const ok=s.hack(0,{kind:'lamp',target:l.id});settle(s);return ok;};
test('a broken lamp leaves its corner dark, is heard, and stays broken in the saved game',()=>{
 const s=make(),l=s.state.security.lamps.find(l=>near(s,l)),before=s.lightAt(l.x,l.y),noises=s.state.noiseCount;assert.ok(before>.5);
 assert.equal(pickContextDevice(s,l.x,l.y).kind,'lamp');assert.ok(smash(s,l));assert.ok(s.lightAt(l.x,l.y)<before);assert.ok(s.state.noiseCount>noises);assert.equal(smash(s,l),false,'only once');
 const t=make();assert.equal(t.lightAt(l.x,l.y),before);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));assert.equal(t.lightAt(l.x,l.y),s.lightAt(l.x,l.y));
});
test('a lamp never steals the quick key from a real device, and the desert has none',()=>{
 const s=make(),l=s.state.security.lamps.find(l=>near(s,l));Object.assign(s.state.agents[0],near(s,l));assert.notEqual(s.previewHack(0)?.kind,'lamp');
 assert.ok(LEVELS.filter(v=>make(v.id).state.security.lamps?.length).length>12);assert.ok(make('desert-town-v1').state.security.lamps.every(l=>l.zone!=='sand'));
});
test('a saved game from before the lamps still opens',()=>{
 const s=make(),old=JSON.parse(JSON.stringify(s.snapshot()));delete old.state.security.lamps;const t=make();assert.ok(t.restore(old));t.endTurn();for(let i=0;i<200&&t.state.turn.stage!=='player';i++)t.tick(.1);assert.ok(t.lightAt(3,3)>=0);
});
