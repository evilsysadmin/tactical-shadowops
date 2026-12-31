import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {MELEE,meleeOdds,resolveMelee,oddsText} from '../src/melee.js';
import {meleeFromCareer,attributeUpgradeQuote} from '../src/skills.js';
import {makeLevel,LEVELS} from '../src/levels.js';
const rival=(rank,extra={})=>({x:6,y:1.5,angle:0,rank,profile:{name:'Matón',attributes:{resistance:50}},...extra});
const back={x:5.2,y:1.5,melee:50},side={x:6,y:2.4,melee:50};
test('odds depend on the rival, the side and the trained hand, and are explained',()=>{
 const at=(rank,a)=>meleeOdds(a,rival(rank)).chance;
 assert.deepEqual([at('rookie',back),at('veteran',back),at('elite',back)],[82,66,52]);
 assert.deepEqual([at('rookie',side),at('elite',side)],[62,32]);
 assert.ok(at('elite',{...back,melee:85})>at('elite',back)+20);assert.ok(meleeOdds(back,rival('veteran',{profile:{attributes:{resistance:70}}})).chance<66);
 assert.equal(oddsText(meleeOdds(back,rival('elite'))),'Por la espalda +20 · Élite −18');
 assert.ok(meleeOdds({...back,melee:100},rival('rookie')).chance<=MELEE.max,'never a certainty');
});
test('over many rolls the result matches the shown odds',()=>{
 const n=4000,count={clean:0,scuffle:0,fail:0};for(let i=0;i<n;i++)count[resolveMelee(60,12345,i).result]++;
 assert.ok(Math.abs(count.clean/n-.6)<.03);assert.ok(Math.abs(count.scuffle/n-.15)<.03);assert.ok(Math.abs(count.fail/n-.25)<.03);
});
function scene(want){
 for(let seed=1;seed<400;seed++){
  const s=makeSim(MAP,{mode:'turns'}),g={...s.state.guards[0],...rival('elite'),mode:'patrol',route:[],engaged:false,hp:100};s.state.guards=[g];
  const a=s.state.agents[0];Object.assign(a,back);Object.assign(s.state.agents[1],{x:1.5,y:4.5});s.select(0);s.state.paused=false;s.state.combatRollSeed=seed;
  if(resolveMelee(s.previewTakedown(0).chance,seed,1).result===want)return {s,g,a};
 }
}
test('a failed takedown costs health, wakes the rival and cannot be repeated',()=>{
 const {s,g,a}=scene('fail'),ap=a.ap;assert.ok(s.takedown(0));
 assert.equal(g.hp,100);assert.equal(g.engaged,true);assert.equal(s.state.compromised,true);assert.ok(a.hp<=100-MELEE.blow[0]&&a.hp>=100-MELEE.blow[1]);assert.ok(a.ap<ap);
 assert.equal(a.record.takedowns??0,0);assert.equal(s.previewTakedown(0).reason,'aware');assert.match(s.state.message,/derribo fallido/);
});
test('a scuffle still drops the rival but is heard further away',()=>{
 const {s,g,a}=scene('scuffle');assert.ok(s.takedown(0));assert.equal(g.hp,0);assert.equal(a.hp,100);assert.equal(a.record.takedowns,1);
 assert.equal(s.state.noises.find(n=>n.kind==='takedown').radius,MELEE.scuffle);
});
test('a blow never drops the operative by itself',()=>{const {s,a}=scene('fail');a.hp=3;s.takedown(0);assert.equal(a.hp,1);});
test('people learn it by doing, and can train it',()=>{
 assert.equal(meleeFromCareer({},'Vega'),50);assert.equal(meleeFromCareer({takedowns:9},'Vega'),53);assert.ok(meleeFromCareer({},'merc-brick')>50);
 assert.equal(attributeUpgradeQuote({xp:100},'melee','Vega').ok,true);
});
test('in real missions no rival is a sure thing',()=>{
 for(const l of LEVELS){const s=makeLevel(l,makeSim,{mode:'turns',encounterTier:'street',encounterSeed:9});for(const g of s.state.guards){assert.ok(g.rank||g.dog,l.id);assert.ok(meleeOdds(back,g).chance<100);}}
});
