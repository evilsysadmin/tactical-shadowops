import test from 'node:test';
import assert from 'node:assert/strict';
import {FOG_EYES,TRACKS,fogEyes,followTracks,makeOpenAir,tread} from '../src/openSky.js';
import {squadObservesGuard} from '../src/guardKnowledge.js';
import {visibleTerrain} from '../src/explorationMemory.js';
import {scenarioById} from '../src/scenarios.js';
const load=id=>scenarioById(id).make({mode:'turns'}),all=()=>true;
test('fog shortens eyes on both sides, only under the sky',()=>{
 const sim=load('mountain-pass-v1'),a=sim.state.agents[0],g=sim.state.guards[0],free=(sim.state.agents[1].hp=0,visibleTerrain(sim).size);Object.assign(g,{x:a.x+4,y:a.y,outside:false});
 const clear=squadObservesGuard(sim,g);sim.state.sky='fog';assert.ok(sim.inFog(a,g));assert.equal(squadObservesGuard(sim,g),false);assert.ok(visibleTerrain(sim).size<free);sim.state.sky='rain';assert.equal(squadObservesGuard(sim,g),clear);assert.equal(clear,true);
 const inside=load('bank-v1');inside.state.sky='fog';assert.equal(inside.inFog(...inside.state.agents),false,'a roof is a roof');
 assert.equal(fogEyes({sky:'fog'},all,{},{}),FOG_EYES);assert.equal(fogEyes({sky:'snow'},all,{},{}),1);
});
test('open ground follows the map it is asked about',()=>{const sim=load('mountain-pass-v1'),open=makeOpenAir(()=>sim,()=>null);assert.equal(open({x:2.5,y:1.5}),true);assert.equal(open({x:23.5,y:8}),false);assert.equal(open(null),false);});
const night=()=>({sky:'snow',turn:{round:3},agents:[{x:2.5,y:2.5,hp:100}],guards:[{x:4.5,y:3.5,hp:100,mode:'patrol',route:[]}]}),help={sight:()=>true,path:(g,p)=>[{x:p.x,y:p.y}]};
test('steps in the snow are followed to where they lead, once in a while, and the snow covers them',()=>{
 const s=night();for(let x=2;x<=9;x++){s.agents[0].x=x+.5;tread(s,all);tread(s,all);}assert.equal(s.tracks.length,8);
 assert.equal(followTracks(s,help),null,'not in the same breath');s.turn.round=4;const g=followTracks(s,help);assert.equal(g,s.guards[0]);assert.equal(g.mode,'investigate');assert.ok(g.lastSeen.x>g.x+2);
 g.mode='patrol';s.turn.round=5;assert.equal(followTracks(s,help),null,'not every round');s.turn.round=4+TRACKS.rest;assert.ok(followTracks(s,help));
 s.turn.round=3+TRACKS.rounds+1;assert.equal(followTracks(s,help),null);assert.equal(s.tracks,undefined);
});
test('no snow, a roof, somebody down, or a guard busy with something else: nothing',()=>{
 const s=night();s.sky='rain';tread(s,all);s.sky='snow';tread(s,()=>false);s.agents[0].hp=0;tread(s,all);assert.equal(s.tracks,undefined);
 s.agents[0].hp=50;s.agents[0].x=4.5;tread(s,all);s.turn.round=4;for(const extra of [{mode:'combat'},{dozing:true},{hp:0},{outside:true}]){const t=structuredClone(s);Object.assign(t.guards[0],extra);assert.equal(followTracks(t,help),null,JSON.stringify(extra));}
 assert.equal(followTracks(s,{...help,path:()=>null}),null);
});
test('a night in the snow is saved and comes back the same',()=>{const sim=load('mountain-pass-v1');sim.state.sky='snow';tread(sim.state,all);const snap=sim.snapshot();assert.ok(snap.state.tracks.length);const other=load('mountain-pass-v1');assert.notEqual(other.restore(snap),false);assert.deepEqual(other.state.tracks,sim.state.tracks);});
