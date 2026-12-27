import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {BRAWL,brawlOdds,resolveBrawl} from '../src/melee.js';
const setup=({ax=5.2,mode='combat',hp=100,seed=1,agent={}}={})=>{
 const s=makeSim(MAP,{mode:'turns'}),g={...s.state.guards[0],x:6,y:1.5,angle:Math.PI,mode,engaged:mode==='combat',route:[],hp,rank:'veteran',ability:{reflexes:50,nerve:50,mobility:50,marksmanship:50},profile:{id:'thug',name:'Matón',attributes:{resistance:50}}};
 s.state.guards=[g];const a=s.state.agents[0];Object.assign(a,{x:ax,y:1.5},agent);Object.assign(s.state.agents[1],{x:1.5,y:4.5});s.select(0);s.state.paused=false;s.state.combatRollSeed=seed;return {s,g,a};
};
const settle=s=>{for(let i=0;i<200&&s.state.turn.stage!=='player';i++)s.tick(.05);};
const seedFor=hit=>{for(let seed=1;;seed++)if(resolveBrawl(brawlOdds({},{ability:{reflexes:50}}),seed,1).hit===hit)return seed;};
test('skill lands the blow, strength makes it hurt, armour softens it',()=>{
 const g={ability:{reflexes:50}},base=brawlOdds({},g);assert.deepEqual([base.chance,base.low,base.high],[55,10,18]);
 assert.ok(brawlOdds({melee:80},g).chance>75);assert.ok(brawlOdds({strength:80},g).low>base.low+7);assert.equal(brawlOdds({strength:80},g).chance,55);
 assert.ok(brawlOdds({},{ability:{reflexes:75}}).chance<45);assert.ok(brawlOdds({},g,true).high<base.high);
});
test('an aware rival can be hit but not taken down, and an unaware one the other way round',()=>{
 for(const mode of ['combat','suspect']){const {s}=setup({mode});assert.equal(s.previewTakedown(0).reason,'aware');assert.equal(s.previewBrawl(0).ok,true);}
 const {s,g}=setup({mode:'patrol'});g.angle=0;assert.equal(s.previewTakedown(0).ok,true);assert.equal(s.previewBrawl(0),null);
});
test('a blow costs AP, hurts within the shown range and uses no rounds',()=>{
 const {s,g,a}=setup({seed:seedFor(true)}),plan=s.previewBrawl(0),ap=a.ap,rounds=a.loadout.magazine;assert.ok(s.brawl(0));
 assert.equal(a.ap,ap-BRAWL.ap);assert.ok(100-g.hp>=plan.low&&100-g.hp<=plan.high);assert.equal(a.loadout.magazine,rounds);assert.equal(s.state.playerShots,0);assert.equal(a.record.takedowns??0,0);
});
test('a miss leaves the rival whole and in the fight',()=>{const {s,g}=setup({mode:'suspect',seed:seedFor(false)});assert.ok(s.brawl(0));assert.equal(g.hp,100);assert.equal(g.mode,'combat');assert.match(s.state.message,/esquiva/);});
test('the last blow knocks the rival out',()=>{const {s,g,a}=setup({hp:5,seed:seedFor(true)});assert.ok(s.brawl(0));assert.equal(g.mode,'down');assert.equal(s.state.neutralized,1);assert.equal(a.record.neutralizations,1);});
test('from further away it walks first and pays for both; without AP it says so',()=>{
 const {s,g,a}=setup({ax:3.5,seed:seedFor(true)}),plan=s.previewBrawl(0);assert.ok(plan.ok&&plan.moveAp>0);assert.ok(s.brawl(0));assert.equal(g.hp,100);settle(s);
 assert.ok(g.hp<100);assert.equal(a.ap,a.apMax-plan.ap);assert.equal('brawl' in a,false);
 const poor=setup();poor.a.ap=1;assert.equal(poor.s.previewBrawl(0).reason,'budget');assert.equal(poor.s.brawl(0),false);
});
