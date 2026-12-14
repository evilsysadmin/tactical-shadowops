import test from 'node:test';
import assert from 'node:assert/strict';
import {sessionLocked,suspendedRetryDelay,mayResumeSession} from './src/sessionSuspension.js';
const doc=dataset=>({documentElement:{dataset}});
test('expired or suspended session always locks gameplay',()=>{
 const now=()=>100000;
 assert.equal(sessionLocked(doc({}),now),false);
 assert.equal(sessionLocked(doc({sessionCheck:'verified',sessionExpiresAt:'101'}),now),false);
 assert.equal(sessionLocked(doc({sessionCheck:'retrying',sessionExpiresAt:'100'}),now),true);
 assert.equal(sessionLocked(doc({sessionCheck:'suspended',sessionExpiresAt:'101'}),now),true);
 assert.equal(sessionLocked(doc({sessionCheck:'blocked',sessionExpiresAt:'101'}),now),true);
});
test('resume requires a fresh lease for exactly the same account',()=>{
 const previous={subject:'a',expiresAt:90};
 assert.equal(mayResumeSession(previous,{subject:'a',expiresAt:101},100),true);
 assert.equal(mayResumeSession(previous,{subject:'b',expiresAt:101},100),false);
 assert.equal(mayResumeSession(previous,{subject:'a',expiresAt:100},100),false);
 assert.equal(mayResumeSession(previous,null,100),false);
});
test('suspended recovery backs off with a finite ceiling',()=>{
 assert.deepEqual([1,2,3,4,5,6,40].map(suspendedRetryDelay),[1000,2000,4000,8000,16000,30000,30000]);
});
