import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeAudioPreferences,readAudioPreferences,writeAudioPreferences,audioChannelEnabled} from '../src/audioPreferences.js';
import {detectionStatus} from '../src/hud.js';
import {scoreStep,SCORE_STEPS,SCORE_INTERVAL} from '../src/stealthScore.js';
test('independent audio mutes persist without changing slider levels',()=>{
 let raw;const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};
 const p=normalizeAudioPreferences({music:40,effects:80,musicMuted:true});
 assert.equal(audioChannelEnabled(p,'music'),false);assert.equal(audioChannelEnabled(p,'effects'),true);
 assert.ok(writeAudioPreferences(storage,p));assert.deepEqual(readAudioPreferences(storage),p);
 assert.equal(audioChannelEnabled({...p,musicMuted:false,effectsMuted:true},'music'),true);
 assert.equal(audioChannelEnabled({...p,masterEnabled:false},'effects'),false);
 assert.equal(audioChannelEnabled({...p,effects:0},'effects'),false);
 assert.equal(normalizeAudioPreferences({music:NaN}).music,40);
});
test('HUD current exposure is independent of historical peak and recorded contact',()=>{
 const state={alert:.6,agents:[{hp:100,exposure:.6},{hp:100,exposure:0}],guards:[{hp:100,mode:'suspect'}]};
 assert.equal(detectionStatus(state),'Detección 60% | ALERTA ACTIVA');
 state.guards[0].hp=0;state.agents[0].exposure=0;state.compromised=true;
 assert.equal(detectionStatus(state),'Detección 0% | CONTACTO REGISTRADO');assert.equal(state.alert,.6);
 state.lockdown=true;assert.equal(detectionStatus(state),'Detección 0% | ALARMA GENERAL');
});
test('ambient suite has a long evolving form, rest sections and fixed tempo',()=>{
 assert.ok(SCORE_STEPS*SCORE_INTERVAL>=150);
 const notes=Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(i));
 assert.ok(notes.filter(n=>n.note===null).length>SCORE_STEPS*.8);
 assert.notDeepEqual(notes.slice(0,16),notes.slice(16,32));
 assert.deepEqual(scoreStep(SCORE_STEPS),scoreStep(0));
 assert.equal(scoreStep(7,0).note,scoreStep(7,1).note);
});
