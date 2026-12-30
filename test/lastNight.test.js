import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {forgetLastNight,keepLastNight,lastNight,pressStory,readLastNight} from '../src/lastNight.js';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const night=(facts,more={})=>lastNight({success:true,shots:0,neutralized:0,...facts},{scenario:'warehouse-v1',run:3,...more});
test('the front page matches what happened',()=>{
 assert.equal(pressStory(night({ghost:true})).kind,'ghost');assert.equal(pressStory(night({shots:3,neutralized:2})).kind,'quiet');
 assert.equal(pressStory(night({alarm:true})).kind,'loud');assert.equal(pressStory(night({shots:14})).kind,'loud');
 assert.equal(pressStory(night({success:false})).kind,'failed');assert.equal(pressStory(night({shots:9},{police:true})).kind,'police');
 assert.match(pressStory(night({shots:3,neutralized:1})).lead,/Un hombre acabó/);assert.match(pressStory(night({shots:3,neutralized:2})).lead,/Dos hombres acabaron/);
});
test('walking away before anything happened is no news',()=>{assert.equal(night({success:false,aborted:true}),null);assert.ok(night({success:false,aborted:true,shots:2}));});
test('every job has a paper of its town',()=>{for(const job of SIDE_JOBS){const s=pressStory(night({}, {scenario:job.scenario,job}),job);assert.ok(s.paper&&s.headline&&s.lead.length<260,job.id);assert.doesNotMatch(s.headline+s.lead,/undefined|NaN/);}});
test('the paper is of last night only, and is read once',()=>{
 const s=store();assert.equal(readLastNight(s,3),null);keepLastNight(s,night({}));assert.ok(readLastNight(s,3));assert.equal(readLastNight(s,4),null);
 forgetLastNight(s);assert.equal(readLastNight(s,3),null);s.setItem('tactical-shadowops.last-night.v1','{');assert.equal(readLastNight(s,3),null);assert.equal(pressStory(null),null);
});
