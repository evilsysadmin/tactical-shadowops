import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteCompanyHire,planCompanyHire} from '../src/companyHiring.js';
import {companyFromLegacyRoster,companyDeployment} from '../src/companyRoster.js';
import {initialRoster} from '../src/operativeRoster.js';
const company=()=>companyFromLegacyRoster(initialRoster());
const wallet=()=>({issued:2,settled:2,balance:100});
test('one plan pairs the exact signing fee with entering reserve',()=>{
 const roster=company(),funds=wallet(),before=JSON.stringify({roster,funds});
 const quote=quoteCompanyHire(roster,funds,'marea'),result=planCompanyHire(roster,funds,'marea',quote);
 assert.equal(quote.cost,70);
 assert.ok(result.ok);
 assert.equal(result.wallet.balance,30);
 assert.deepEqual(result.wallet.recruitment.hired,[{id:'marea',serviceId:'merc-marea',signedAfterRun:2}]);
 assert.deepEqual(companyDeployment(result.company).reserve.map(row=>row.serviceId),['merc-marea']);
 assert.deepEqual(result.company.deployed,roster.deployed);
 assert.equal(JSON.stringify({roster,funds}),before);
 assert.equal(planCompanyHire(result.company,result.wallet,'marea',quote).reason,'already-hired');
});
test('stale balance, run or roster cannot accept an old quote',()=>{
 const roster=company(),funds=wallet(),quote=quoteCompanyHire(roster,funds,'marea');
 for(const [a,b] of [[{...roster,revision:1},funds],[roster,{...funds,balance:95}],[roster,{...funds,issued:3,settled:3}]]){
  assert.deepEqual(planCompanyHire(a,b,'marea',quote),{ok:false,reason:'stale'});
 }
});
test('blocked admission cannot return a wallet debit',()=>{
 const roster=company(),funds=wallet();
 for(let i=0;i<62;i++)roster.members.push({serviceId:'reserve-'+i,callsign:'Reserve '+i,generation:1});
 assert.deepEqual(quoteCompanyHire(roster,funds,'marea'),{ok:false,reason:'capacity'});
 assert.deepEqual(planCompanyHire(roster,funds,'marea',{}),{ok:false,reason:'capacity'});
 assert.equal(quoteCompanyHire(company(),{...funds,settled:1},'marea').reason,'deployed');
 assert.equal(quoteCompanyHire(company(),{...funds,balance:10},'marea').reason,'funds');
 assert.equal(funds.balance,100);
});

test('an absent or malformed wallet cannot produce a quote or debit',()=>{
 for(const bad of [null,{}, {issued:1,settled:2,balance:100},{issued:0,settled:0,balance:NaN}]){
  assert.deepEqual(quoteCompanyHire(company(),bad,'marea'),{ok:false,reason:'invalid-wallet'});
 }
});
