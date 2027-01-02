import test from 'node:test';
import assert from 'node:assert/strict';
import {crewLine} from '../src/sheetCrew.js';
const agent={hp:80,maxHp:100,loadout:{slots:{primary:{weapon:'kyonshang',magazine:7,reserve:7}}}};
test('the sheet says the rounds there are, not the ones that would fit',()=>{
 assert.equal(crewLine(agent).rounds,14);assert.equal(crewLine(agent,0).rounds,0);assert.equal(crewLine(agent,5).rounds,5);assert.equal(crewLine({hp:1,maxHp:1,loadout:{slots:{}}},3).rounds,null);
});
