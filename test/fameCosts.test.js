import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {SHARE_FROM,crewShare,expenseItems,jobExpenses,normalizeExpenses} from '../src/jobExpenses.js';
import {COVER_FROM,monthlyBill} from '../src/upkeep.js';
test('small jobs stay whole, and a better fee always leaves more in the safe',()=>{
 assert.equal(crewShare(SHARE_FROM),0);assert.equal(crewShare(60),0);let last=-1;for(let fee=10;fee<=3000;fee+=10){const kept=fee-crewShare(fee);assert.ok(kept>last,String(fee));last=kept;}
 assert.ok(crewShare(1000)>150&&crewShare(1000)<300);
 for(const j of SIDE_JOBS.filter(j=>j.odd))assert.equal(jobExpenses(j).share,0);
});
test('it is said before signing, kept in the bill and never invented',()=>{
 const job=SIDE_JOBS.find(j=>j.pay>=900),bill=jobExpenses(job);assert.ok(bill.share>0);assert.ok(expenseItems(job,bill).some(i=>/Reparto/.test(i.label)&&i.credits===-bill.share));
 assert.equal(normalizeExpenses({share:bill.share},job.pay).share,bill.share);assert.equal(normalizeExpenses({share:crewShare(job.pay)+1},job.pay),null);assert.equal(normalizeExpenses({share:-1},job.pay),null);assert.equal(normalizeExpenses({travel:10},job.pay).share,undefined);
});
test('a name costs money to keep quiet, a newcomer pays rent and nothing else',()=>{
 const month=reputation=>monthlyBill({settled:8,rentPaid:4,mercenary:{reputation}});
 assert.equal(month(0).month,75);assert.equal(month(COVER_FROM).month,75);assert.ok(month(60).month>month(45).month);assert.equal(month(100).items.find(i=>/Tapadera/.test(i.label)).cost,350);assert.equal(monthlyBill({settled:8}).month,75);
});
