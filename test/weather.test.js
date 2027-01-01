import test from 'node:test';import assert from 'node:assert/strict';
import {SKIES,coldEnough,seasonOf,skyDelay,skyHush,slowRoads,weatherIn} from '../src/weather.js';
import {jobSky,roadHours,skyIn,zoneOf} from '../src/localSky.js';
import {tripHours} from '../src/gameClock.js';
import {callPolice,createPolice} from '../src/police.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const days=(city,month)=>Array.from({length:280},(_,i)=>weatherIn(city,new Date(2027+Math.floor(i/28),month,1+i%28,22))),mean=list=>list.reduce((n,w)=>n+w.temp,0)/list.length;
test('the seasons are the ones of each half of the world',()=>{
 assert.equal(seasonOf(41,0),'winter');assert.equal(seasonOf(41,6),'summer');assert.equal(seasonOf(-34,0),'summer');assert.equal(seasonOf(-34,6),'winter');assert.equal(seasonOf(13,7),'wet');assert.equal(seasonOf(13,0),'dry');
 assert.ok(mean(days('Barcelona',6))>mean(days('Barcelona',0))+10);assert.ok(mean(days('Buenos Aires',0))>mean(days('Buenos Aires',6))+8);
});
test('the same day has one sky, and it suits the place',()=>{
 const at=new Date(2027,0,9,22);assert.deepEqual(weatherIn('Londres',at),weatherIn('Londres',at));
 assert.ok(days('Bangkok',0).every(w=>w.kind!=='snow'));assert.ok(days('Bangkok',7).filter(w=>['rain','storm'].includes(w.kind)).length>days('Bangkok',0).filter(w=>['rain','storm'].includes(w.kind)).length);
 for(const w of days('Basilea',0)){assert.ok(SKIES[w.kind]);if(w.kind==='snow')assert.ok(w.temp<=1);}
 assert.equal(weatherIn('Ninguna',at),null);assert.equal(weatherIn('Londres',new Date(NaN)),null);assert.equal(zoneOf('Bangkok'),'Asia/Bangkok');assert.ok(coldEnough({temp:4}));assert.ok(!coldEnough({temp:24}));
});
test('rain covers noise and bad roads hold the patrol a turn',()=>{
 assert.equal(skyHush({}),1);assert.ok(skyHush({sky:'storm'})<skyHush({sky:'rain'}));const calm={police:createPolice(3,6)},foggy={police:createPolice(3,6),sky:'fog'};callPolice(calm);callPolice(foggy);assert.equal(foggy.police.left,calm.police.left+1);assert.ok(!slowRoads('rain'));
});
test('a storm keeps the plane waiting, never the train',()=>{
 assert.ok(skyDelay('storm','Vuelo')>0);assert.equal(skyDelay('storm','Tren nocturno'),0);assert.equal(skyDelay('clear','Vuelo'),0);
 let late=0;for(let d=0;d<200;d++){const at=Date.UTC(2027,0,1+d,12),h=roadHours({},'Londres','Vuelo',at),base=tripHours('Londres','Vuelo');assert.ok(h>=base);if(h>base){late++;assert.ok(['storm','snow','fog'].some(k=>[skyIn('Londres',at).kind,skyIn('Barcelona',at).kind].includes(k)));}}assert.ok(late>5&&late<120,String(late));
});
test('every job knows its sky',()=>{for(const job of SIDE_JOBS)assert.ok(jobSky({},job,Date.UTC(2027,3,2))?.kind,job.id);});
