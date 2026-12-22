import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';
import {slotRoundsByQuality} from '../src/ammoJam.js';
import {carriedRoundsEvidence} from '../src/deploymentRounds.js';
test('what enemy rounds are worth: street junk, a lieutenant\'s service rounds, corporate service and premium',()=>{
 const q=(i,o)=>createEnemyProfile(i,o).inventory.roundsQuality;
 const street=[0,1,2,3,4,5].map(i=>createEnemyProfile(i,{tier:'street'}).profile.id+':'+q(i,{tier:'street'}));
 assert.ok(street.every(s=>s.endsWith(s.startsWith('lieutenant')?':standard':':surplus')),street.join());
 assert.equal(q(0,{tier:'street',role:'reinforcement'}),'surplus');
 assert.equal(q(0),'standard');assert.equal(q(0,{role:'reinforcement'}),'premium');
});
const searched=(roundsQuality)=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0],slot=a.loadout.slots[a.loadout.activeSlot];
 Object.assign(slot,{magazineRounds:Array(slot.magazine).fill('standard'),reserveRounds:{standard:slot.reserve}});
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[],rounds:5,roundsCaliber:'9 × 19 mm',...(roundsQuality?{roundsQuality}:{}),keycards:0,medkits:0}});
 const reserve=slot.reserve,preview=sim.previewSearch(0);
 assert.ok(sim.searchBody(0,{guard:0,ids:[],consumables:{rounds:5,keycards:0}})||sim.searchBody(0));
 return {sim,a,slot,reserve,preview};
};
test('rounds taken from a body keep their quality, in the field and at home',()=>{
 const {a,slot,reserve,preview}=searched('premium');
 assert.equal(preview.roundsQuality,'premium','the loot dialog can name them');
 assert.equal(slot.reserve,reserve+5);
 assert.equal(slotRoundsByQuality(slot).premium,5);
 assert.equal(carriedRoundsEvidence([a])['9 × 19 mm'].premium,5);
});
test('rounds of unknown worth stay junk',()=>{
 const {slot}=searched(undefined);
 assert.equal(slotRoundsByQuality(slot).surplus,5);
});
