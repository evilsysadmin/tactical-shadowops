import {REGIONS} from '../src/localGuns.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemyProfile,STREET_ENEMY_PROFILES,STREET_CONDITION,STREET_LIEUTENANT_HIERRO,STREET_PRIZE_CHANCE,streetEquipmentCondition,streetLieutenantArmed,BOSS_PRIZES,BUDGET_WEAPONS,BUDGET_CONDITION} from '../src/enemyProfiles.js';
import {encounterTier,encounterSeed,STREET_REPUTATION_LIMIT,BUDGET_REPUTATION_LIMIT} from '../src/encounterTier.js';
import {STREET_WEAPON_IDS,weaponDefinition} from '../src/loadout.js';
import {makeSim,MAP} from '../src/sim.js';
import {makeOperation} from '../src/operation.js';
import {scenarioById} from '../src/scenarios.js';
import {recoveredWeaponConditions} from '../src/missionSalvage.js';
import {unanalysedWeaponLabel} from '../src/equipmentMarkings.js';
import {weaponPrice,weaponResalePrice} from '../src/armoryEconomy.js';
import {ordinaryWeaponValuation} from '../src/nexoValuation.js';
import {equipmentUnitTradePlan} from '../src/equipmentUnitTrade.js';
import {readEconomy,ECONOMY_KEY,sellEquipmentUnit} from '../src/economy.js';
import {marketInventory} from '../src/marketInventory.js';
import {guardShaken,consumePatrolHesitation} from '../src/guardMorale.js';
import {reconProfileFacts} from '../src/reconnaissance.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';

const conditionOf=p=>Object.values(p.inventory.weaponConditions)[0][0];
const modelOf=p=>p.inventory.equipment[0].id;

test('a nobody faces street rivals; the campaign and senior work stay professional',()=>{
 assert.equal(encounterTier(),'street');
 assert.equal(encounterTier({reputation:STREET_REPUTATION_LIMIT-1}),'street');
 assert.equal(encounterTier({reputation:STREET_REPUTATION_LIMIT}),'professional:budget');
 assert.equal(encounterTier({reputation:BUDGET_REPUTATION_LIMIT-1}),'professional:budget');
 assert.equal(encounterTier({reputation:BUDGET_REPUTATION_LIMIT}),'professional');
 assert.equal(encounterTier({campaignStage:0}),'professional');
 assert.equal(encounterTier({followup:'cipher'}),'professional');
 assert.equal(encounterTier({sideJob:{tier:'street'},reputation:90}),'street');
 assert.equal(encounterTier({sideJob:{},reputation:40}),'professional');
 assert.equal(encounterSeed('warehouse-v1',0,3),encounterSeed('warehouse-v1',0,3));
 assert.notEqual(encounterSeed('warehouse-v1',0,3),encounterSeed('warehouse-v1',0,4));
 assert.notEqual(encounterSeed('warehouse-v1',0,3),encounterSeed('docks-v1',0,3));
 assert.ok(Number.isSafeInteger(encounterSeed(undefined,null,-1)));
 assert.deepEqual(SIDE_JOBS.filter(j=>j.tier==='street').map(j=>j.id),['rook-warehouse','rook-docks','iris-garage-rescue','rook-warehouse-audit','rook-docks-debt','rook-warehouse-stash','rook-docks-radio','rook-docks-nephew','rook-dock-ledger','rook-dock-ledger-followup','rook-garage-witness','cipher-garage-witness','rook-club-papers','rook-club-lights','rook-den-strongbox','rook-brute-warehouse','rook-brute-club','rook-brute-docks','rook-brute-last','rook-gentle-papers','rook-message-docks','rook-again-gentle','rook-again-loud','rook-warehouse-mark','rook-club-locked','rook-docks-burn','rook-gift-noise','rook-gift-drawer','rook-big-brother','rook-other-mess','rook-den-catch','ferran-box','ferran-folder','ferran-witness']);
});

test('street rivals carry hierro in poor condition; only an armed lieutenant carries a decent piece',()=>{
 const ids=STREET_ENEMY_PROFILES.map(p=>p.id);let armed=0,lieutenants=0;
 for(let seed=0;seed<60;seed++)for(let i=0;i<8;i++){
  const p=createEnemyProfile(i,{tier:'street',seed});
  assert.deepEqual(p,createEnemyProfile(i,{tier:'street',seed}));
  assert.ok(ids.includes(p.profile.id));
  if(p.steel){assert.equal(p.inventory.equipment.length,0);assert.notEqual(p.profile.id,'lieutenant');continue;}
  assert.equal(p.inventory.equipment.length,1,'no accessories');
  const condition=conditionOf(p);
  if(p.profile.id==='lieutenant'){
   lieutenants++;
   assert.equal(p.inventory.medkits,1);assert.equal(p.inventory.keycards,1);
   if(streetLieutenantArmed(i,seed)){
    armed++;assert.ok(BOSS_PRIZES.includes(modelOf(p)));
    assert.equal(condition,streetEquipmentCondition(i,'lieutenant',seed));assert.ok(condition>=68&&condition<=80,'good hierro, never new');
   }else{
    assert.ok(STREET_WEAPON_IDS.includes(modelOf(p)));
    assert.ok(condition>=STREET_LIEUTENANT_HIERRO.min&&condition<=STREET_LIEUTENANT_HIERRO.max&&condition<80);
   }
  }else{
   const band=STREET_CONDITION[p.profile.id];
   assert.equal(condition,streetEquipmentCondition(i,p.profile.id,seed));
   assert.ok(condition>=band.min&&condition<=band.max);
   assert.ok(STREET_WEAPON_IDS.includes(modelOf(p))&&modelOf(p)!=='star-bm');assert.ok(condition<60,'nobody on the street looks after a gun');
   assert.equal(p.inventory.medkits,0);assert.equal(p.inventory.keycards,0);
   assert.ok(p.inventory.rounds<12);
  }
  assert.equal(p.bodySlots.consumables.jammer,undefined);
 }
 // The prize is a reward, not a certainty: roughly hits/draws of lieutenants.
 const expected=lieutenants*STREET_PRIZE_CHANCE.hits/STREET_PRIZE_CHANCE.draws;
 assert.ok(armed>expected*.6&&armed<expected*1.4,armed+' of '+lieutenants);
 assert.deepEqual([0,1,2,3].map(i=>createEnemyProfile(i,{tier:'street'}).profile.id),['thug','gang-soldier','thug','lieutenant']);
 assert.equal(createEnemyProfile(0,{tier:'street',seed:1.5}),null);
 const reinforcement=createEnemyProfile(4,{tier:'street',role:'reinforcement'});
 assert.equal(reinforcement.profile.id,'gang-soldier');assert.equal(modelOf(reinforcement),'rata-9');
 assert.equal(createEnemyProfile(0,{tier:'unknown'}),null);
});

test('the professional tier is the unchanged original encounter',()=>{
 for(let i=0;i<12;i++)assert.deepEqual(createEnemyProfile(i,{tier:'professional'}),createEnemyProfile(i));
 const plain=makeOperation(4821,{mode:'turns',security:'reinforced'}),explicit=makeOperation(4821,{mode:'turns',security:'reinforced',encounterTier:'professional'});
 assert.deepEqual(explicit.state.guards.map(g=>g.inventory),plain.state.guards.map(g=>g.inventory));
});

test('a new deployment varies the crew; the same seed rebuilds the same crew',()=>{
 const crew=seed=>makeOperation(4821,{mode:'turns',encounterTier:'street',encounterSeed:seed}).state.guards.map(g=>g.inventory);
 assert.deepEqual(crew(7),crew(7));
 assert.ok([8,9,10,11,12].some(seed=>JSON.stringify(crew(seed))!==JSON.stringify(crew(7))));
 const level=seed=>scenarioById('warehouse-v1').make({mode:'turns',encounterTier:'street',encounterSeed:seed}).state.guards.map(g=>g.inventory);
 assert.deepEqual(level(3),level(3));
});

test('every mission factory honours the street tier and a restored snapshot keeps it',()=>{
 const sim=makeSim(MAP,{mode:'turns',encounterTier:'street'});
 assert.ok(sim.state.guards.every(g=>STREET_ENEMY_PROFILES.some(p=>p.id===g.profile.id)));
 assert.ok(sim.state.guards.every(g=>!g.inventory.jammers));
 const op=makeOperation(4821,{mode:'turns',security:'reinforced',encounterTier:'street'}),extra=op.state.guards.at(-1);
 assert.equal(extra.profile.id,'gang-soldier');assert.equal(modelOf(extra),'rata-9');
 const restored=makeOperation(4821,{mode:'turns',security:'reinforced'});assert.ok(restored.restore(op.snapshot()));
 assert.deepEqual(restored.state.guards.map(g=>g.profile.id),op.state.guards.map(g=>g.profile.id));
 const level=scenarioById('warehouse-v1').make({mode:'turns',encounterTier:'street'});
 assert.ok(level.state.guards.length>0);
 assert.ok(level.state.guards.every(g=>STREET_ENEMY_PROFILES.some(p=>p.id===g.profile.id)));
});

test('searched street bodies yield hierro with its real hidden condition',()=>{
 const sim=makeSim(MAP,{mode:'turns',encounterTier:'street'}),a=sim.state.agents[0],g=sim.state.guards[0];
 const condition=conditionOf(g),model=modelOf(g);
 assert.ok(STREET_WEAPON_IDS.includes(model));
 Object.assign(g,{x:a.x+.2,y:a.y,hp:0,mode:'down'});
 assert.deepEqual(recoveredWeaponConditions(0,g),[{model,condition}]);
 assert.ok(sim.searchBody(0));
});

test('unanalysed hierro shows its make and model; only its condition is unknown',()=>{
 for(const id of STREET_WEAPON_IDS){
  assert.equal(unanalysedWeaponLabel(id),weaponDefinition(id).name+' · Sin analizar');
  assert.equal(unanalysedWeaponLabel(id,'none'),weaponDefinition(id).name+' · Sin analizar');
 }
 assert.equal(unanalysedWeaponLabel('invented','none'),'Arma sin identificar');
});

test('Joaquim never sells hierro but buys it back as scrap valued by condition',()=>{
 for(const id of STREET_WEAPON_IDS){assert.equal(weaponPrice(id),null);assert.ok(weaponResalePrice(id)>0);}
 const shelf={vendorStock:{weapons:{}},nexoReputation:{version:1,wins:10,recent:[3,3,3,3,3],legacy:false}};
 const worn=ordinaryWeaponValuation(shelf,{model:'torque-38',serial:9,condition:20}),used=ordinaryWeaponValuation(shelf,{model:'torque-38',serial:9,condition:60});
 assert.ok(worn>0&&used>worn);
 assert.ok(used<ordinaryWeaponValuation(shelf,{model:'sidearm',serial:9,condition:60}));
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const base=readEconomy(storage);
 const ledger={version:1,nextSerial:4,items:[...base.weaponInstances.items,{serial:3,model:'torque-38',condition:30}]};
 storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,...base,balance:100,equipmentUnits:{weapons:{kyonshang:2,'torque-38':1},accessories:{}},weaponInstances:ledger}));
 const before=readEconomy(storage);
 assert.equal(equipmentUnitTradePlan(before,'weapons','torque-38','buy').reason,'unknown');
 const quote=equipmentUnitTradePlan(before,'weapons','torque-38','sell',{});
 assert.equal(quote.ok,true);assert.equal(quote.serial,3);
 assert.deepEqual(marketInventory(before,'pistols').filter(w=>STREET_WEAPON_IDS.includes(w.id)),[],'street iron is never on his shelf');
 assert.deepEqual(marketInventory(before,'pistols','owned').filter(w=>STREET_WEAPON_IDS.includes(w.id)).map(w=>w.id),['torque-38']);
 const sold=sellEquipmentUnit(storage,'weapons','torque-38',{},quote);
 assert.equal(sold.accepted,true,sold.reason);
 const after=readEconomy(storage);
 assert.equal(after.balance,100+quote.refund);
 assert.equal(after.equipmentUnits.weapons['torque-38'],undefined);
 assert.deepEqual(after.vendorStock,before.vendorStock,'scrap never reaches the shelf');
});

test('thugs break like a patrol; a visible lieutenant steadies the gang',()=>{
 const fallen={hp:0},visible=()=>true,thug=()=>({hp:100,profile:{id:'thug'}});
 assert.equal(guardShaken(thug(),[fallen],visible),true);
 assert.equal(guardShaken(thug(),[fallen,{hp:100,profile:{id:'lieutenant'}}],visible),false);
 assert.equal(guardShaken({hp:100,profile:{id:'gang-soldier'}},[fallen],visible),false);
 assert.equal(guardShaken({hp:100,profile:{id:'gang-soldier'}},[fallen,{hp:0}],visible),true);
 assert.equal(guardShaken({hp:100,profile:{id:'lieutenant'}},[fallen,{hp:0},{hp:0}],visible),false);
 assert.equal(consumePatrolHesitation(thug(),1,{shaken:true}),true);
});

test('reconnaissance classifies street rivals by name',()=>{
 const guards=[0,1,2,3].map(i=>createEnemyProfile(i,{tier:'street'}));
 assert.deepEqual(reconProfileFacts(guards),['Matón: 2','Soldado de banda: 1','Lugarteniente: 1']);
});

test('Joaquim appraises and patches up hierro for less, without revealing more than its label',async()=>{
 const {identificationQuote,IDENTIFICATION_COST,STREET_IDENTIFICATION_COST}=await import('../src/equipmentIdentification.js');
 const {maintenanceQuote}=await import('../src/equipmentMaintenance.js');
 const wallet={balance:500,issued:0,settled:0,equipmentUnits:{weapons:{'torque-38':1,mp5:1}},weaponInstances:{version:1,nextSerial:3,items:[{serial:1,model:'torque-38',condition:30,identified:false},{serial:2,model:'mp5',condition:30,identified:false}]}};
 assert.equal(identificationQuote(wallet,1).cost,STREET_IDENTIFICATION_COST);
 assert.equal(identificationQuote(wallet,2).cost,IDENTIFICATION_COST);
 assert.ok(STREET_IDENTIFICATION_COST<IDENTIFICATION_COST);
 assert.equal(maintenanceQuote(wallet,1).cost,47);assert.ok(maintenanceQuote(wallet,2).cost>maintenanceQuote(wallet,1).cost*10);
});

test('the briefing names an underworld crew without inventorying it',async()=>{
 const {threatAssessment,STREET_OPPOSITION_NOTE}=await import('../src/briefingView.js');
 const street=threatAssessment(makeOperation(4821,{mode:'turns',encounterTier:'street'}).state);
 assert.equal(street.opposition,'street');assert.ok(street.note.startsWith(STREET_OPPOSITION_NOTE));
 const professional=threatAssessment(makeOperation(4821,{mode:'turns'}).state);
 assert.equal(professional.opposition,undefined);assert.ok(!professional.note.includes('bajos fondos'));
});

test('street rivals bark like a gang; professionals keep their lines',async()=>{
 const {barkFor,BARKS,STREET_BARKS}=await import('../src/barks.js');
 for(const id of ['thug','gang-soldier','lieutenant'])assert.ok(STREET_BARKS.combat.includes(barkFor('patrol','combat',1,id)));
 assert.ok(BARKS.combat.includes(barkFor('patrol','combat',1,'patrol')));
 assert.ok(BARKS.combat.includes(barkFor('patrol','combat',1)));
 assert.equal(barkFor('patrol','patrol',1,'thug'),null);
});

test('street iron: real old guns with odd calibers, each rival carries rounds for its own gun',()=>{
 assert.deepEqual(STREET_WEAPON_IDS.map(id=>[weaponDefinition(id).name,weaponDefinition(id).caliber]),[
  ['Jennings J-22','.22 LR'],['Rossi 68','.38 Special'],['Škorpion vz. 61','.32 ACP'],['Star BM','9 × 19 mm'],['Beretta 81','.32 ACP'],['Zabala recortada','Cal. 12'],['Tokarev TT-33','7,62 × 25 mm'],['Beretta 950 Jetfire','.25 ACP'],['Baby Browning','.25 ACP'],['S&W Model 10','.38 Special'],['Colt Detective Special','.38 Special'],['CZ 52','7,62 × 25 mm'],['Colt Mustang','.380 ACP'],['Bersa Thunder 380','.380 ACP'],['Ruger Mark II','.22 LR'],['Webley Mk IV','.38 Special'],['FN 1910','.380 ACP'],['S&W Model 36','.38 Special'],['Star Model S','.380 ACP'],['Astra Cub','.25 ACP'],['MAB Model D','.32 ACP'],['Beretta 70','.32 ACP'],['Zastava M70','.32 ACP'],['Ballester-Molina','.45 ACP'],['Llama Martial','.38 Special'],['Taurus 82','.38 Special']]);
 // The .22 is the weakest round; the others keep the street balance.
 assert.deepEqual(['cobre-9','torque-38','rata-9'].map(id=>[weaponDefinition(id).damage,weaponDefinition(id).range]),[[17,2],[32,3.27],[28,3.67]]);
 const seen=new Set();
 for(let seed=0;seed<400;seed++)for(let index=0;index<8;index++){
  const inv=createEnemyProfile(index,{tier:'street',seed}).inventory;if(!inv.equipment.length)continue;const model=inv.equipment[0].id;
  seen.add(model);assert.equal(inv.roundsCaliber,weaponDefinition(model).caliber);
 }
 // The sawn-off belongs to the biker clubs.
 for(let seed=0;seed<40;seed++)seen.add(createEnemyProfile(0,{tier:'bikers',seed}).inventory.equipment[0]?.id??'cobre-9');
 // Regional iron only turns up where it was made.
 for(const id of ['star-s','mab-d','zastava-70','taurus-82'])assert.ok(!seen.has(id),id);
 for(const name of Object.keys(REGIONS))for(let seed=1;seed<400;seed++)for(let index=0;index<4;index++)seen.add(createEnemyProfile(index,{tier:'street@'+name,seed}).inventory.equipment[0]?.id??'cobre-9');
 for(const id of STREET_WEAPON_IDS)assert.equal(seen.has(id),id!=='star-bm',id);
 for(const id of seen)assert.notEqual(weaponDefinition(id).caliber,'9 × 19 mm','no 9 × 19 mm in early street work');
});
test('the first corporate rivals carry poor worn modern guns; good ones wait for a known name',()=>{
 const cheap=[...BUDGET_WEAPONS.pistols,...BUDGET_WEAPONS.long],good=['mp5','veil-4','p226','usp'];
 for(const tier of ['professional','private','hotel','consulate','garrison']){let seen=new Set();
  for(let seed=1;seed<60;seed++)for(let i=0;i<4;i++)for(const role of ['baseline','reinforcement']){
   const poor=createEnemyProfile(i,{tier:tier+':budget',seed,role}),full=createEnemyProfile(i,{tier,seed,role}),id=modelOf(poor);
   assert.equal(poor.profile.id,full.profile.id,'same people, worse guns');assert.ok(cheap.includes(id)&&!good.includes(id));seen.add(id);
   assert.ok(conditionOf(poor)>=BUDGET_CONDITION.min&&conditionOf(poor)<=BUDGET_CONDITION.max);
   assert.equal(poor.inventory.roundsCaliber,weaponDefinition(id).caliber);assert.ok(poor.bodySlots.equipment['weapons:'+id]);
   assert.deepEqual(createEnemyProfile(i,{tier:tier+':budget',seed,role}),poor);
  }
  assert.ok(seen.size>=3,tier);
 }
 for(const id of BOSS_PRIZES)assert.notEqual(weaponDefinition(id).caliber,'9 × 19 mm');
 assert.equal(createEnemyProfile(0,{tier:'nobody:budget',seed:3}),null);
});
