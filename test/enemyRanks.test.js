import test from 'node:test';
import assert from 'node:assert/strict';
import {RANKS,rollRank,reflexFactor,paceFactor,coverShift,extraNerve,rankFacts,rivalLabel} from '../src/enemyRanks.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';
const make=(seed,tier='private')=>Array.from({length:5},(_,i)=>createEnemyProfile(i,{tier,seed}));
test('a seeded crew has stable individual ranks and abilities; seed 0 stays average',()=>{
 assert.deepEqual(make(42),make(42));
 for(const g of make(42)){assert.ok(RANKS.some(r=>r.id===g.rank));for(const v of Object.values(g.ability))assert.ok(Number.isInteger(v)&&v>=5&&v<=95);}
 for(const g of make(0)){assert.equal(g.rank,undefined);assert.equal(reflexFactor(g),1);assert.equal(paceFactor(g),1);assert.equal(coverShift(g),0);assert.equal(extraNerve(g),0);}
});
test('higher ranks are better at everything, and two of one rank still differ',()=>{
 const profile={level:2,attributes:{marksmanship:50,intelligence:50,resistance:50}},byRank={};
 for(let n=0;n<400;n++){const r=rollRank(profile,salt=>(Math.imul(n+1,2654435761)>>>(salt*3))>>>0);(byRank[r.rank]??=[]).push(r.ability);}
 const mean=(rank,key)=>byRank[rank].reduce((s,a)=>s+a[key],0)/byRank[rank].length;
 for(const key of ['marksmanship','reflexes','mobility','nerve'])assert.ok(mean('rookie',key)<mean('veteran',key)&&mean('veteran',key)<mean('elite',key),key);
 for(const list of Object.values(byRank))assert.ok(new Set(list.map(a=>a.marksmanship)).size>1);
});
test('top-level rivals are never rookies and the dossier counts ranks',()=>{
 for(let n=0;n<100;n++)assert.notEqual(rollRank({level:4},()=>n).rank,'rookie');
 assert.deepEqual(rankFacts([{rank:'rookie'},{rank:'elite'},{rank:'rookie'},{}]),['Novatos: 2','Élite: 1']);
});
test('a rival is labelled by kind and rank, or just kind without a seed',()=>{
 assert.equal(rivalLabel({profile:{name:'Motero'},rank:'rookie'}),'Motero · Novato');assert.equal(rivalLabel({profile:{name:'Motero'}}),'Motero');assert.equal(rivalLabel(undefined),'');
});
test('the tactical detail has far fewer rookies than a street gang',()=>{
 const rookies=tier=>Array.from({length:120},(_,n)=>make((n+1)*7919,tier)).flat().filter(g=>g.rank==='rookie').length;
 assert.ok(rookies('professional')*2<rookies('street'));
});
