import test from 'node:test';
import assert from 'node:assert/strict';
import {damagePops,popFrame,POP_SECONDS} from '../src/combatFx.js';
const shot=(more)=>({to:{x:2,y:3},targetIndex:0,hostile:false,actualDamage:18,...more});
test('only rounds that hurt show a number, stacked by target, and a critical says so',()=>{
 const pops=damagePops([shot(),shot({actualDamage:0}),shot({critical:true,actualDamage:29}),shot({hostile:true,actualDamage:7})],5);
 assert.deepEqual(pops.map(p=>[p.text,p.order,p.critical]),[['18',0,false],['¡CRÍTICO! 29',1,true],['7',0,false]]);assert.deepEqual(damagePops(null,0),[]);
});
test('a number waits for the bullet, rises and goes away',()=>{
 const [pop]=damagePops([shot()],1);assert.equal(popFrame(pop,1).alpha,0);const a=popFrame(pop,1.2),b=popFrame(pop,1.6);assert.equal(a.alpha,1);assert.ok(b.rise>a.rise);assert.equal(popFrame(pop,1.1+POP_SECONDS).done,true);
});
test('a new figure never lands on one still in the air',async()=>{
 const {stackPops}=await import('../src/combatFx.js'),live=[{x:3,y:3,at:1,order:0}],pop={x:3.1,y:3,at:1.3,order:0};
 assert.deepEqual(stackPops([pop,{...pop}],live).map(p=>p.order),[1,2]);assert.equal(stackPops([{...pop,at:9}],live)[0].order,0);assert.equal(stackPops([{...pop,x:8}],live)[0].order,0);
});
