import test from 'node:test';
import assert from 'node:assert/strict';
import {hideoutCommsState} from '../src/hideoutSignal.js';
import {narrativeSignal} from '../src/mercenaryDossiers.js';
test('the terminal lights only for canonical actionable Helix developments',()=>{
 const state=wallet=>hideoutCommsState(narrativeSignal(wallet));
 assert.deepEqual(state({mercenary:{reputation:100}}),{state:'quiet',label:''});
 const wallet={settled:5,mercenary:{story:{helix:{run:4}}}};
 assert.equal(state(wallet).state,'decision');
 wallet.mercenary.story.helix.choice='cipher';
 assert.equal(state(wallet).state,'followup');
 wallet.mercenary.story.helix.completedRun=5;
 assert.equal(state(wallet).state,'quiet');
 wallet.mercenary.story.helix.run=7;
 assert.equal(state(wallet).state,'quiet');
 assert.equal(hideoutCommsState({status:'CONTINUACIÓN FALLIDA'}).state,'quiet');
});
