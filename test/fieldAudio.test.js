import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {makeSim,MAP} from '../src/sim.js';
import {footstepSamples,deviceSamples,makeCueTracker,makeFieldAudio,VOICE_FILES,voiceFile,RIVAL_VOICES,MAX_CUES} from '../src/fieldAudio.js';
const bounded=s=>s.length>0&&s.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)&&s[0]===0&&Math.abs(s.at(-1))<1e-3;
const energy=s=>s.reduce((e,v)=>e+v*v,0)/s.length;
test('procedural sounds are bounded, deterministic and distinct',()=>{
 const sr=16000;
 for(const k of ['agent','quiet','guard'])assert.ok(bounded(footstepSamples(sr,k)));
 assert.ok(energy(footstepSamples(sr,'quiet'))<energy(footstepSamples(sr,'agent')));
 for(const k of ['door','sensor','hack'])assert.ok(bounded(deviceSamples(sr,k)),k);
 for(const k of ['notice','spotted'])assert.ok(bounded(deviceSamples(sr,k)),k);
 assert.throws(()=>deviceSamples(sr,'nope'));
});
test('tracker primes silently, then reports real footsteps by stance',()=>{
 const s=makeSim(MAP),t=makeCueTracker(),a=s.state.agents[0];s.state.guards=[];
 a.stride=5;assert.deepEqual(t.collect(s.state),[]);
 a.stride=5.8;assert.deepEqual(t.collect(s.state).map(c=>c.kind),['step-agent']);
 assert.deepEqual(t.collect(s.state),[]);
 a.crouch=true;t.collect(s.state);a.stride+=.6;assert.deepEqual(t.collect(s.state).map(c=>c.kind),['step-quiet']);
});
test('guard voices follow actual mode changes and downs; distant steps are silent',()=>{
 const s=makeSim(MAP),t=makeCueTracker(),g=s.state.guards[0];t.collect(s.state);
 g.mode='suspect';assert.deepEqual(t.collect(s.state).map(c=>c.kind),['notice']);
 g.mode='combat';assert.deepEqual(t.collect(s.state).map(c=>c.kind),['spotted']);
 g.hp=0;assert.deepEqual(t.collect(s.state).map(c=>c.kind),['voice-down']);
 const far=s.state.guards[3];far.stride+=2;assert.deepEqual(t.collect(s.state),[]);
 const a=s.state.agents[0];a.x=far.x-1;a.y=far.y;far.stride+=1;assert.deepEqual(t.collect(s.state).map(c=>c.kind),['step-guard']);
});
test('operative pain, doors, sensors and hacks produce one cue each, capped per frame',()=>{
 const s=makeSim(MAP,{mode:'turns'}),t=makeCueTracker();t.collect(s.state);
 s.state.agents[1].hp=70;s.state.doorEvents++;s.state.security.sensors[0].alerted=true;s.state.security.terminals[0].hacked=true;
 assert.deepEqual(t.collect(s.state).map(c=>c.kind).sort(),['door','hack','sensor','voice-pain']);
 assert.deepEqual(t.collect(s.state),[]);
 for(const g of s.state.guards){g.mode='combat';}for(const a of s.state.agents)a.stride+=3;
 assert.equal(t.collect(s.state).length,MAX_CUES);
 t.reset();s.state.doorEvents++;assert.deepEqual(t.collect(s.state),[]);
});
test('player is silent when muted or suspended, caches buffers and pans positioned cues',()=>{
 let started=0,created=0,pans=[];
 const ctx={sampleRate:8000,state:'running',currentTime:0,destination:{},createBuffer(){created++;return {copyToChannel(){}};},createGain(){return {gain:{},connect(){},disconnect(){}};},createStereoPanner(){const p={pan:{},connect(){},disconnect(){}};pans.push(p);return p;},createBufferSource(){return {connect(){},disconnect(){},start(){started++;}};}};
 const audio=makeFieldAudio(),cues=[{kind:'step-agent',x:2,y:1,volume:.4},{kind:'door',x:null,y:null,volume:.4},{kind:'step-agent',x:18,y:1,volume:.4}];
 assert.equal(audio.play(cues,ctx,false),0);assert.equal(audio.play(cues,{...ctx,state:'suspended'}),0);
 assert.equal(audio.play(cues,ctx,true,c=>c.x/10-1),3);assert.equal(created,2);assert.equal(pans.length,2);assert.equal(pans[1].pan.value,.8);
});

test('reload foley has two separated accents and a finite deterministic waveform',()=>{
 const sr=16000,s=deviceSamples(sr,'reload');
 assert.ok(bounded(s));assert.deepEqual(s,deviceSamples(sr,'reload'));
 const region=(a,b)=>energy(s.slice(Math.floor(sr*a),Math.floor(sr*b)));
 assert.ok(region(.012,.04)>1e-4);
 assert.ok(region(.128,.16)>1e-4);
 assert.ok(region(.09,.11)<region(.012,.04)*.1);
});
test('reload cue follows committed reloads, not previews, loading or repeated frames',()=>{
 const g=makeSim(MAP,{mode:'turns'}),t=makeCueTracker(),a=g.state.agents[0];
 a.loadout.magazine--;
 assert.deepEqual(t.collect(g.state),[]);
 g.previewReload(0);assert.deepEqual(t.collect(g.state),[]);
 assert.ok(g.reload(0));
 assert.deepEqual(t.collect(g.state).map(c=>c.kind),['reload']);
 assert.deepEqual(t.collect(g.state),[]);
 t.reset();assert.deepEqual(t.collect(g.state),[]);
});
test('a rival hit but standing cries out in his own recorded voice, and a missing recording is silence',()=>{
 const s=makeSim(MAP),t=makeCueTracker(),g=s.state.guards[1];t.collect(s.state);
 g.hp-=10;g.mode='combat';const [first,...rest]=t.collect(s.state);assert.equal(first.kind,'voice-hit');assert.deepEqual(rest,[]);
 g.hp-=10;const second=t.collect(s.state)[0];assert.equal(second.voice,first.voice);assert.notEqual(voiceFile(second),voiceFile(first));
 for(let v=0;v<RIVAL_VOICES+2;v++)for(let n=0;n<5;n++)for(const kind of ['voice-hit','voice-down'])assert.ok(VOICE_FILES.includes(voiceFile({kind,voice:v,variant:n})));
 assert.match(voiceFile({kind:'voice-pain',voice:'vega'}),/vega/);assert.match(voiceFile({kind:'voice-pain',voice:'echo'}),/pain/);
 for(const f of VOICE_FILES)assert.ok(existsSync(new URL('../public/audio/sfx/'+f,import.meta.url)),f);
 let made=0;const ctx={sampleRate:8000,state:'running',currentTime:0,destination:{},createBuffer(){made++;return {copyToChannel(){}};}};
 assert.equal(makeFieldAudio().play([first],ctx,true),0);assert.equal(made,0);
});
test('a silent takedown is a muffled grunt, not a death cry',()=>{
 const s=makeSim(MAP),t=makeCueTracker();t.collect(s.state);
 s.state.agents[0].record.takedowns=1;s.state.guards[0].hp=0;const [cue]=t.collect(s.state);assert.equal(cue.kind,'voice-hit');assert.ok(cue.volume<.3);
 s.state.guards[1].hp=0;assert.equal(t.collect(s.state)[0].kind,'voice-down');
});
