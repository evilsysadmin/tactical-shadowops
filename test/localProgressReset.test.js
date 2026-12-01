import test from 'node:test';
import assert from 'node:assert/strict';
import {resetLocalProgress,isLocalProgressKey} from '../src/localProgressReset.js';
import {AUDIO_LEVELS_KEY} from '../src/audioPreferences.js';
function storage(entries,fail=null){
 const map=new Map(entries);
 return {get length(){return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem(k){if(k===fail)throw Error('blocked');map.delete(k);}};
}
test('reset removes both historic progress namespaces but retains audio and unrelated keys',()=>{
 const s=storage([['tactical-shadowops:career:v1','career'],['tactical-shadowops:economy:v1','wallet'],['tactical-shadowops.mission.v1','save'],['tactical-shadowops.black-envelope.global-best.v1','score'],[AUDIO_LEVELS_KEY,'audio'],['other-game','other'],['tactical-shadowops-extra','other']]);
 assert.deepEqual(resetLocalProgress(s),{ok:true,removed:4});
 assert.equal(s.length,3);assert.equal(s.getItem(AUDIO_LEVELS_KEY),'audio');assert.equal(s.getItem('other-game'),'other');
 assert.equal(isLocalProgressKey(null),false);
});
test('failed deletion restores removed keys and reports failure',()=>{
 const s=storage([['tactical-shadowops:career:v1','career'],['tactical-shadowops:economy:v1','wallet']],'tactical-shadowops:economy:v1');
 assert.deepEqual(resetLocalProgress(s),{ok:false,restored:true});
 assert.equal(s.getItem('tactical-shadowops:career:v1'),'career');assert.equal(s.getItem('tactical-shadowops:economy:v1'),'wallet');
 assert.equal(resetLocalProgress(null).ok,false);
});
