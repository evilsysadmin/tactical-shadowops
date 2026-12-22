import test from 'node:test';
import assert from 'node:assert/strict';
import {deploymentRoundNeeds,applyDeploymentRounds,deploymentRoundSummary,carriedRoundsEvidence} from '../src/deploymentRounds.js';
import {planLoads} from '../src/magazinePlan.js';
import {weaponDefinition} from '../src/loadout.js';
const full=id=>{const w=weaponDefinition(id);return {weapon:id,magazine:w.capacity,reserve:w.initialReserve};};
const agent=(name,primary,secondary)=>({name,hp:10,loadout:{medkits:0,slots:{primary:full(primary),...(secondary?{secondary:full(secondary)}:{})}}});
test('each weapon needs its full magazine and difficulty-adjusted reserve, in roster order',()=>{
 const agents=[agent('Vega','kyonshang','sidearm'),agent('Echo','kyonshang')];
 const needs=deploymentRoundNeeds(agents,'normal');
 assert.deepEqual(needs.map(n=>[n.name,n.key,n.caliber,n.rounds]),[['Vega','primary','.25 ACP',14],['Vega','secondary','9 × 19 mm',24],['Echo','primary','.25 ACP',14]]);
 assert.deepEqual(deploymentRoundNeeds(agents,'scarce-resources').map(n=>n.reserve),[3,8,3]);
 assert.deepEqual(deploymentRoundNeeds([{loadout:{slots:{primary:{weapon:null}}}},null],'normal'),[]);
});
test('a short warehouse loads magazines first, in the planned order, and says what is missing',()=>{
 const agents=[agent('Vega','kyonshang','sidearm'),agent('Echo','kyonshang')];
 const needs=deploymentRoundNeeds(agents,'normal'),plan=planLoads({'25acp-surplus':20,'25acp-premium':1,'9mm-standard':5},needs);
 assert.deepEqual(plan.allocated,[14,5,7]);
 applyDeploymentRounds(agents,needs,plan.loads);
 assert.deepEqual(agents.map(a=>Object.values(a.loadout.slots).map(s=>[s.magazine,s.reserve])),[[[7,7],[5,0]],[[7,0]]]);
 const vega=agents[0].loadout.slots.primary;
 assert.deepEqual(vega.magazineRounds,['premium','surplus','surplus','surplus','surplus','surplus','surplus']);assert.deepEqual(vega.reserveRounds,{surplus:7});
 assert.deepEqual(deploymentRoundSummary(needs,plan.allocated),[{caliber:'.25 ACP',needed:28,loaded:21},{caliber:'9 × 19 mm',needed:24,loaded:5}]);
 // A weapon changed since planning is left alone rather than loaded with the wrong rounds.
 const swapped=[agent('Vega','glock17')];applyDeploymentRounds(swapped,needs,plan.loads);
 assert.equal(swapped[0].loadout.slots.primary.magazine,weaponDefinition('glock17').capacity);
 assert.equal(swapped[0].loadout.slots.primary.magazineRounds,undefined);
});
test('only standing operatives bring their rounds home, including field pickups',()=>{
 const vega=agent('Vega','kyonshang','sidearm'),echo=agent('Echo','kyonshang'),down={...agent('Rook','sidearm'),downed:true};
 vega.loadout.slots.primary={weapon:'torque-38',magazine:2,reserve:0,lootWeapon:{original:{weapon:'kyonshang',magazine:3,reserve:1},ammoByCaliber:{'.38 Special':4}}};
 echo.hp=0;
 assert.deepEqual(carriedRoundsEvidence([vega,echo,down,null]),{'.38 Special':{surplus:6},'.25 ACP':{surplus:4},'9 × 19 mm':{surplus:24}});
 // Tracked weapons report each round's quality.
 vega.loadout.slots.secondary={weapon:'sidearm',magazine:2,reserve:3,magazineRounds:['premium','standard'],reserveRounds:{standard:1}};
 assert.deepEqual(carriedRoundsEvidence([vega])['9 × 19 mm'],{premium:1,standard:2,surplus:2});
});
