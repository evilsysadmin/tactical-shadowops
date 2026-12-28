import test from 'node:test';
import assert from 'node:assert/strict';
import {WEAPON_TRAITS,validWeaponTraits,traitEffects,applyWeaponTraits,rollSalvageTraits} from '../src/weaponTraits.js';
import {WEAPON_UPGRADES,upgradeQuote,planWeaponUpgrade} from '../src/weaponUpgrades.js';
import {readEconomy,upgradeEquipmentUnit,ECONOMY_KEY} from '../src/economy.js';
import {validateWeaponInstances,applySalvageConditions} from '../src/weaponInstances.js';
import {activeWeapon,weaponDefinition} from '../src/loadout.js';
import {stampDeploymentTraits} from '../src/deploymentTraits.js';
import {serialOptionLabel} from '../src/weaponSerialView.js';
import {lootAppearanceSeed} from '../src/lootAppearance.js';
const SEED=lootAppearanceSeed(5,'body:1:0');

test('traits: one per part, two at most, small effects',()=>{
 assert.ok(validWeaponTraits([])&&validWeaponTraits(['tuned-trigger','worn-barrel']));
 assert.ok(!validWeaponTraits(['tuned-trigger','heavy-trigger']),'one trait per part');
 assert.ok(!validWeaponTraits(['heavy-trigger','worn-barrel','loose-magazine']),'two at most');
 assert.ok(!validWeaponTraits(['nope']));
 assert.deepEqual(traitEffects(['tuned-trigger','fitted-barrel']),{damage:1,range:.5,capacity:0,noise:1,handling:0,recoil:0});
 for(const t of Object.values(WEAPON_TRAITS).filter(t=>!t.kind))assert.ok(Math.abs(t.damage??0)<=1&&Math.abs(t.range??0)<=.5&&Math.abs(t.capacity??0)<=1);
 const base=weaponDefinition('kyonshang'),tuned=applyWeaponTraits(base,['tuned-trigger','loose-magazine']);
 assert.equal(tuned.damage,base.damage+1);assert.equal(tuned.capacity,base.capacity-1);assert.equal(tuned.range,base.range);
 assert.equal(applyWeaponTraits(base,[]),base);
});
test('salvage rolls are deterministic, valid, and worse on worn iron',()=>{
 assert.deepEqual(rollSalvageTraits(1234,40),rollSalvageTraits(1234,40));
 let bad={worn:0,clean:0},good=0;
 for(let seed=1;seed<=600;seed++){
  for(const [c,key] of [[35,'worn'],[95,'clean']]){const t=rollSalvageTraits(seed,c);assert.ok(validWeaponTraits(t));bad[key]+=t.filter(id=>!WEAPON_TRAITS[id].good).length;if(t.includes('tuned-trigger'))good++;}
 }
 assert.ok(bad.worn>bad.clean*2,'worn iron brings more faults '+JSON.stringify(bad));
 assert.ok(good>0&&good<200,'a reworked trigger is a rare prize: '+good);
});
test('recovered units get their traits once, at extraction',()=>{
 const counts={kyonshang:2},before={version:1,nextSerial:2,items:[{serial:1,model:'kyonshang',condition:100}]};
 const after={version:1,nextSerial:3,items:[...before.items,{serial:2,model:'kyonshang',condition:100}]};
 const out=applySalvageConditions(counts,before,after,[{model:'kyonshang',condition:30,appearanceSeed:SEED}],5);
 assert.ok(out.ok);
 const unit=out.ledger.items[1];assert.deepEqual(unit.traits??[],rollSalvageTraits(SEED,30));
 assert.equal(out.ledger.items[0].traits,undefined,'stock already owned is untouched');
 assert.ok(validateWeaponInstances(counts,out.ledger));
 assert.equal(validateWeaponInstances(counts,{...out.ledger,items:[before.items[0],{...unit,traits:['bogus']}]}),false);
});
test('workshop jobs replace a fault, add an improvement, and respect the cap',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const w=readEconomy(storage),serial=w.weaponInstances.items[0].serial;
 const items=w.weaponInstances.items.map(i=>i.serial===serial?{...i,traits:['heavy-trigger','loose-magazine']}:i);
 storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...w,balance:500,weaponInstances:{...w.weaponInstances,items}}));
 let wallet=readEconomy(storage);
 assert.equal(upgradeQuote(wallet,serial,'barrel-fit').reason,'full','two traits already');
 const swap=upgradeEquipmentUnit(storage,serial,'magazine-swap',['heavy-trigger','loose-magazine']);assert.ok(swap.accepted);
 const trig=upgradeEquipmentUnit(storage,serial,'trigger-job',['heavy-trigger']);assert.ok(trig.accepted);
 wallet=readEconomy(storage);
 assert.deepEqual(wallet.weaponInstances.items.find(i=>i.serial===serial).traits,['tuned-trigger']);
 assert.equal(wallet.balance,500-swap.cost-trig.cost);
 assert.equal(upgradeQuote(wallet,serial,'trigger-job').reason,'done');
 assert.equal(upgradeEquipmentUnit(storage,serial,'barrel-fit',[]).reason,'stale');
 assert.equal(planWeaponUpgrade({...wallet,balance:0},serial,'barrel-fit',['tuned-trigger']).reason,'funds');
 assert.ok(WEAPON_UPGRADES.every(job=>job.streetCost<job.cost),'hierro is cheaper to work on');
});
test('a deployed slot fights with its unit traits',()=>{
 const slots={primary:{weapon:null,magazine:0,reserve:0},secondary:{weapon:'kyonshang',magazine:weaponDefinition('kyonshang').capacity,reserve:10}};
 const agent={name:'Vega',loadout:{weapon:'kyonshang',activeSlot:'secondary',slots}};
 const sim={state:{agents:[agent]}};
 const wallet={issued:3,settled:2,equipmentUnits:{weapons:{kyonshang:1}},weaponInstances:{version:1,nextSerial:2,items:[{serial:1,model:'kyonshang',condition:70,traits:['tuned-trigger','loose-magazine']}]},weaponDeployment:{run:3,assignments:{Vega:{primary:null,secondary:1}}}};
 const stamped=stampDeploymentTraits(sim,wallet,3);
 assert.equal(stamped,1);
 assert.deepEqual(slots.secondary.traits,['tuned-trigger','loose-magazine']);
 assert.equal(activeWeapon(agent.loadout).damage,weaponDefinition('kyonshang').damage+1);
 assert.equal(slots.secondary.magazine,weaponDefinition('kyonshang').capacity-1);
});
test('a slot with traits changes activeWeapon; a picked-up weapon does not inherit them',()=>{
 const base=weaponDefinition('kyonshang');
 const loadout={weapon:'kyonshang',activeSlot:'secondary',slots:{secondary:{weapon:'kyonshang',magazine:5,reserve:0,traits:['heavy-trigger']}}};
 assert.equal(activeWeapon(loadout).damage,base.damage-1);
 loadout.slots.secondary={weapon:'kyonshang',magazine:0,reserve:0,lootWeapon:{guard:0,id:'kyonshang',original:{traits:['heavy-trigger']}},traits:['heavy-trigger']};
 assert.equal(activeWeapon(loadout).damage,base.damage);
});
test('the briefing serial picker names each unit traits',()=>{
 assert.match(serialOptionLabel({serial:4,identified:true,condition:70,traits:['tuned-trigger']}),/\+1 daño/);
 assert.doesNotMatch(serialOptionLabel({serial:4,identified:false,traits:['heavy-trigger']}),/daño/);
});

import {traitLabel} from '../src/weaponTraits.js';
import {weaponPartsSheet} from '../src/weaponPartsSheet.js';
test('slide and bolt quirks change how loud the weapon is',()=>{
 const base=weaponDefinition('kyonshang');
 assert.equal(applyWeaponTraits(base,['loose-action']).noiseScale,1.2);
 assert.equal(applyWeaponTraits(base,['fitted-action']).noiseScale,.85);
 assert.equal(applyWeaponTraits({...base,noiseScale:.5},['fitted-action']).noiseScale,.425,'stacks with a suppressor');
 assert.ok(!validWeaponTraits(['fitted-action','loose-action']));
 assert.equal(traitLabel(WEAPON_TRAITS['loose-action'],'pistols'),'Corredera con holgura');
 assert.equal(traitLabel(WEAPON_TRAITS['loose-action'],'smgs'),'Cerrojo con holgura');
 const smg=weaponPartsSheet({serial:1,model:'mp5',condition:50,traits:['loose-action']});
 assert.equal(smg.rows.find(r=>r.part==='action').state,'Cerrojo con holgura');
 let loose=0;for(let s=1;s<=600;s++)if(rollSalvageTraits(s,35).includes('loose-action'))loose++;
 assert.ok(loose>20,'worn iron sometimes rattles: '+loose);
});
test('the workshop can fit a slide',()=>{
 const wallet=readEconomy({getItem:()=>null,setItem(){}}),serial=wallet.weaponInstances.items[0].serial;
 const w={...wallet,balance:300};
 const quote=upgradeQuote(w,serial,'action-fit');
 assert.ok(quote.ok,quote.reason);assert.deepEqual(quote.traits,['fitted-action']);
});
