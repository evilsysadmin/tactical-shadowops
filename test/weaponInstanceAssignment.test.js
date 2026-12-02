import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeWeaponInstances,wearWeaponInstance} from '../src/weaponInstances.js';
import {planWeaponInstanceAssignments} from '../src/weaponInstanceAssignment.js';
const counts={starter:2,compact:2};
const choices={Vega:{primary:'starter',secondary:'compact'},Echo:{primary:'starter',secondary:null}};
test('legacy assignments resolve to unique stable units, retaining existing bindings first',()=>{
 const ledger=initializeWeaponInstances(counts).ledger;
 const initial=planWeaponInstanceAssignments(counts,ledger,choices);
 assert.equal(initial.ok,true);
 assert.deepEqual(initial.assignments,{Vega:{primary:3,secondary:1},Echo:{primary:4,secondary:null}});
 const previous={Echo:{primary:3}};
 const next=planWeaponInstanceAssignments(counts,ledger,choices,previous);
 assert.equal(next.assignments.Echo.primary,3);
 assert.equal(next.assignments.Vega.primary,4);
 assert.deepEqual(planWeaponInstanceAssignments(counts,ledger,choices,next.assignments),next);
});
test('condition remains on the serial rather than the slot or model',()=>{
 const ledger=initializeWeaponInstances(counts).ledger;
 const worn=wearWeaponInstance(counts,ledger,3,100,81).ledger;
 const result=planWeaponInstanceAssignments(counts,worn,choices,{Echo:{primary:3}});
 assert.equal(result.ok,true);
 assert.equal(worn.items.find(i=>i.serial===result.assignments.Echo.primary).condition,19);
 assert.equal(worn.items.find(i=>i.serial===result.assignments.Vega.primary).condition,100);
 assert.equal(ledger.items.find(i=>i.serial===3).condition,100);
});
test('invalid saved binding and stock over-allocation are rejected without reassigning',()=>{
 const ledger=initializeWeaponInstances(counts).ledger;
 assert.equal(planWeaponInstanceAssignments(counts,ledger,choices,{Vega:{primary:3},Echo:{primary:3}}).reason,'duplicate-unit');
 assert.equal(planWeaponInstanceAssignments(counts,ledger,choices,{Vega:{primary:99}}).reason,'missing-unit');
 assert.equal(planWeaponInstanceAssignments(counts,ledger,{Vega:{primary:'starter',secondary:'starter'},Echo:{primary:'starter'}}).reason,'insufficient-stock');
 assert.equal(planWeaponInstanceAssignments(counts,ledger,{Vega:{primary:'unknown'}}).reason,'unknown-model');
 assert.equal(planWeaponInstanceAssignments(counts,null,choices).reason,'invalid-ledger');
});
test('changing model releases the previous serial, leaving other bindings intact',()=>{
 const ledger=initializeWeaponInstances(counts).ledger;
 const old=planWeaponInstanceAssignments(counts,ledger,choices).assignments;
 const next=planWeaponInstanceAssignments(counts,ledger,{Vega:{primary:'compact',secondary:null},Echo:{primary:'starter'}},old);
 assert.equal(next.ok,true);
 assert.equal(next.assignments.Echo.primary,4);
 assert.equal(next.assignments.Vega.primary,1);
 assert.equal(next.assignments.Vega.secondary,null);
});
