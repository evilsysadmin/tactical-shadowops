import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyConsumablePlan} from '../src/bodyLootSelection.js';
test('typed ammunition can only be collected for a matching active caliber',()=>{
 const inventory={rounds:12,roundsCaliber:'9 × 19 mm',keycards:0,medkits:0};
 const take={rounds:4,keycards:0,medkit:false};
 assert.equal(bodyConsumablePlan(inventory,false,take,false,'9 × 19 mm').ok,true);
 const blocked=bodyConsumablePlan(inventory,false,take,false,'.25 ACP');
 assert.equal(blocked.ok,false);assert.equal(blocked.available.rounds,0);
});
import {makeSim,MAP} from '../src/sim.js';
import {carriedLoot} from '../src/carriedLoot.js';
import {collectedSalvage,collectedWeaponConditions,collectedSalvageDisplay} from '../src/missionSalvage.js';
test('two operatives can divide one source without duplication or condition loss',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),[a,b]=sim.state.agents,g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:2}],weaponConditions:{sidearm:[22,79]},rounds:0,keycards:0,medkits:0}});
 const p=sim.previewSearch(0),ids=p.choices.map(o=>o.uid);
 assert.equal(p.choices[0].condition,undefined);
 assert.ok(sim.searchBody(0,{guard:0,ids:[ids[1]]}));
 assert.equal(carriedLoot(sim.state,a)[0].quantity,1);
 assert.deepEqual(collectedWeaponConditions(sim.state),[{model:'sidearm',condition:79}]);
 Object.assign(b,{x:a.x,y:a.y});
 assert.ok(sim.searchBody(1,{guard:0,ids:[ids[0]]}));
 assert.equal(carriedLoot(sim.state,b)[0].quantity,1);
 assert.equal(collectedSalvage(sim.state)[0].quantity,2);
 assert.equal(sim.state.bodiesSearched,1);
 assert.equal(sim.searchBody(1,{guard:0,ids:[ids[0]]}),false);
});
test('partial source remains stable through reload and rejected stale requests',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'accessories',id:'optic',quantity:2}],rounds:0,keycards:0,medkits:0}});
 const ids=sim.previewSearch(0).choices.map(o=>o.uid);
 assert.equal(sim.searchBody(0,{guard:9,ids:[ids[0]]}),false);
 assert.ok(sim.searchBody(0,{guard:0,ids:[ids[0]]}));
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(fresh.previewSearch(0).choices.map(o=>o.uid),[ids[1]]);
 assert.ok(fresh.searchBody(0,{guard:0,ids:[ids[1]]}));
 assert.equal(collectedSalvage(fresh.state)[0].quantity,2);
});

test('rejected selective request preserves the source and does not spend action points',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'accessories',id:'optic',quantity:2}],rounds:0,keycards:0,medkits:0}});
 const ids=sim.previewSearch(0).choices.map(o=>o.uid),before=JSON.stringify(g),ap=a.ap;
 assert.equal(sim.searchBody(0,{guard:0,ids:[ids[0],ids[0]]}),false);
 assert.equal(JSON.stringify(g),before);assert.equal(a.ap,ap);
 assert.equal(sim.searchBody(0,{guard:0,ids:[]}),false);
 assert.equal(JSON.stringify(g),before);assert.equal(a.ap,ap);
});

test('selection exposes readable markings without disclosing technical condition',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:1},{group:'accessories',id:'optic',quantity:1}],weaponConditions:{sidearm:[42]},rounds:0,keycards:0,medkits:0}});
 const [unknown,accessory]=sim.previewSearch(0).choices;
 assert.equal(unknown.name,'Beretta 92 · Sin analizar');assert.equal(unknown.artId,'sidearm');
 assert.equal(unknown.condition,undefined);assert.equal(unknown.id,undefined);
 assert.equal(accessory.artId,'optic');assert.equal(accessory.group,'accessories');
});

test('explicit corpse selection does not redirect to a nearer body and remains stable through selection',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],[near,clicked]=sim.state.guards;
 const fixture=(g,x,id)=>Object.assign(g,{hp:0,x,y:a.y,mode:'down',searched:false,stashed:false,draggedBy:null,inventory:{equipment:[{group:'accessories',id,quantity:1}],rounds:0,keycards:0,medkits:0}});
 fixture(near,a.x+.1,'optic');fixture(clicked,a.x+.3,'extended-mag');
 assert.equal(sim.previewSearch(0).guard,0);
 const p=sim.previewSearch(0,{guard:1});assert.equal(p.guard,1);assert.ok(p.canSelect);
 assert.equal(p.choices.length,1);assert.equal(p.choices[0].artId,'extended-mag');
 assert.ok(sim.searchBody(0,{guard:1,ids:[p.choices[0].uid]}));
 assert.equal(near.searched,false);assert.equal(clicked.searched,true);
 assert.equal(sim.previewSearch(0,{guard:1}).reason,'looted');
 assert.equal(sim.previewSearch(0).guard,0);
 const ap=a.ap;assert.equal(sim.searchBody(0,{guard:1}),false);assert.equal(a.ap,ap);
});
test('targeted search cannot collect an out of reach or invalid body',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+20,y:a.y,mode:'down',inventory:{equipment:[{group:'accessories',id:'optic',quantity:1}],rounds:0,keycards:0,medkits:0}});
 for(const guard of [0,-1,999]){const p=sim.previewSearch(0,{guard});assert.equal(p.ok,false);assert.equal(p.reason,'none');assert.deepEqual(p.choices,[]);assert.equal(sim.searchBody(0,{guard}),false);}
 assert.notEqual(g.searched,true);
});

test('individual consumables and equipment can be selected independently without auto-pickup',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:1}],rounds:12,keycards:1,medkits:1}});
 const reserve=a.loadout.reserve,medkits=a.loadout.medkits,keys=sim.state.keycards,uid=sim.previewSearch(0).choices[0].uid;
 const empty={rounds:0,keycards:0,medkit:false};
 assert.equal(sim.searchBody(0,{guard:0,ids:[],consumables:empty}),false);
 assert.equal(sim.searchBody(0,{guard:0,ids:[],consumables:{...empty,rounds:13}}),false);
 assert.ok(sim.searchBody(0,{guard:0,ids:[uid],consumables:empty}));
 assert.equal(a.loadout.reserve,reserve);assert.equal(a.loadout.medkits,medkits);assert.equal(sim.state.keycards,keys);
 assert.equal(g.inventory.rounds,12);assert.equal(g.inventory.medkits,1);assert.equal(g.inventory.keycards,1);
 const resumed=makeSim(MAP,{mode:'turns'});assert.ok(resumed.restore(sim.snapshot()));
 assert.ok(resumed.previewSearch(0,{guard:0}).canSelect);
 assert.ok(resumed.searchBody(0,{guard:0,ids:[],consumables:{...empty,rounds:5}}));
 assert.equal(resumed.state.agents[0].loadout.reserve,reserve+5);assert.equal(resumed.state.guards[0].inventory.rounds,7);
 assert.ok(resumed.searchBody(0,{guard:0,ids:[],consumables:{...empty,keycards:1,medkit:true}}));
 assert.equal(resumed.state.agents[0].loadout.medkits,medkits+1);assert.equal(resumed.state.keycards,keys+1);assert.equal(resumed.state.guards[0].inventory.rounds,7);
 assert.equal(resumed.state.bodiesSearched,1);
});

test('authored individual markings follow the selected recovered object into settlement data',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:2}],weaponConditions:{sidearm:[22,79]},weaponMarkings:{sidearm:['brand','none']},rounds:0,keycards:0,medkits:0}});
 const [partial,obscured]=sim.previewSearch(0).choices;
 assert.equal(partial.name,'Beretta 92 · Sin analizar');assert.equal(partial.artId,'sidearm');
 assert.equal(obscured.name,'Beretta 92 · Sin analizar');assert.equal(obscured.artId,'sidearm');assert.equal(obscured.condition,undefined);
 assert.ok(sim.searchBody(0,{guard:0,ids:[obscured.uid]}));
 assert.deepEqual(collectedWeaponConditions(sim.state),[{model:'sidearm',condition:79,markingVisibility:'none'}]);
 const resumed=makeSim(MAP,{mode:'turns'});assert.ok(resumed.restore(sim.snapshot()));
 assert.deepEqual(resumed.previewSearch(0).choices,[partial]);
 assert.ok(resumed.searchBody(0,{guard:0,ids:[partial.uid]}));
 assert.deepEqual(collectedWeaponConditions(resumed.state),[{model:'sidearm',condition:79,markingVisibility:'none'},{model:'sidearm',condition:22,markingVisibility:'brand'}]);
});

test('debrief displays individual observable markings on success and loss without changing settlement',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:2},{group:'weapons',id:'mp5',quantity:1}],weaponConditions:{sidearm:[22,79],mp5:[38]},weaponMarkings:{sidearm:['brand','none'],mp5:['none']},rounds:0,keycards:0,medkits:0}});
 assert.ok(sim.searchBody(0));
 const before=JSON.stringify(sim.state),label=collectedSalvageDisplay(sim.state);
 assert.equal(label,'Beretta 92 · Sin analizar ×2 · H&K MP5 · Sin analizar');
 assert.doesNotMatch(label,/79|22|38/,'condition stays hidden');assert.equal(JSON.stringify(sim.state),before);
 assert.deepEqual(collectedSalvage(sim.state),[{group:'weapons',id:'sidearm',quantity:2},{group:'weapons',id:'mp5',quantity:1}]);
 for(const phase of ['won','failed']){sim.state.phase=phase;assert.equal(collectedSalvageDisplay(sim.state),label);}
});


test('specialist jammer loot is explicit, finite, usable and survives reload',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[2];
 assert.equal(g.profile.id,'specialist');assert.equal(g.inventory.jammers,1);
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down'});a.jammers=0;
 const empty={rounds:0,keycards:0,medkit:false};const p=s.previewSearch(0,{guard:2});assert.equal(p.availableConsumables.jammer,true);
 assert.equal(s.searchBody(0,{guard:2,ids:[],consumables:empty}),false);
 assert.ok(s.searchBody(0,{guard:2,ids:[],consumables:{...empty,jammer:true}}));assert.equal(a.jammers,1);assert.equal(a.jammerLootSource,2);assert.equal(g.inventory.jammers,0);assert.equal(g.jammerRecoveredBy,a.serviceId);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(s.snapshot()));assert.equal(fresh.state.agents[0].jammerLootSource,2);
 assert.equal(fresh.searchBody(0,{guard:2,ids:[],consumables:{...empty,jammer:true}}),false);
 const actor=fresh.state.agents[0];fresh.state.security.sensors=[{id:'cam',x:actor.x+.2,y:actor.y,active:true}];assert.ok(fresh.jamCamera(0,'cam'));assert.equal(actor.jammers,0);assert.equal(actor.jammerLootSource,undefined);
});


test('a jammer cannot bypass full global inventory capacity',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[2];
 a.jammers=0;a.loadout.medkits=100;
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down'});
 const selection={guard:2,ids:[],consumables:{rounds:0,keycards:0,medkit:false,jammer:true}},before=a.ap;
 assert.equal(sim.previewSearch(0,selection).reason,'capacity');assert.equal(sim.searchBody(0,selection),false);
 assert.equal(a.ap,before);assert.equal(a.jammers,0);assert.equal(g.inventory.jammers,1);
});

test('overweight preview counts selected pieces only and does not commit them',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',searched:false,inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:8}],rounds:0,keycards:0,medkits:0}});
 const initial=sim.previewSearch(0),{current,capacity}=initial.load;
 const ids=initial.choices.slice(0,Math.floor((capacity-current)/4)+1).map(o=>o.uid);
 assert.ok(ids.length<initial.choices.length);
 const selection={guard:0,ids,consumables:{rounds:0,keycards:0,medkit:false}},ap=a.ap;
 const preview=sim.previewSearch(0,selection);
 assert.equal(preview.reason,'capacity');
 assert.equal(preview.load.added,4*ids.length);
 assert.ok(preview.load.current+preview.load.added>preview.load.capacity);
 assert.equal(sim.searchBody(0,selection),false);
 assert.equal(a.ap,ap);assert.equal(g.searched,false);
 assert.equal(sim.previewSearch(0,{...selection,ids:ids.slice(1)}).ok,true);
});
