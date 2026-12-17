import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,quoteStoredCompanyHire,signStoredCompanyHire,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
const setup=()=>{
 const data=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:200,issued:0,settled:0})]]);
 const writes=[];
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes.push(k);data.set(k,v);}};
 assert.ok(signStoredCompanyHire(storage,'marea',quoteStoredCompanyHire(storage,'marea')).accepted);
 return {storage,writes};
};
const agents=[{name:'Vega',serviceId:'merc-marea'},{name:'Echo',serviceId:'Echo'}];
const launch=(storage,companyRevision)=>beginEconomyRunWithStock(storage,{},0,undefined,0,undefined,undefined,undefined,
 {companyRevision,selectedIds:['merc-marea','Echo']});
test('launch persists the selected company lineup and exact issued identity in one write',()=>{
 const {storage,writes}=setup();
 assert.equal(launch(storage,0).reason,'personnel-stale');
 assert.equal(writes.length,1);
 assert.ok(launch(storage,1).accepted);
 const wallet=readEconomy(storage);
 assert.equal(writes.length,2);
 assert.equal(wallet.personnelDeployment.companyRevision,2);
 assert.equal(wallet.personnelDeployment.run,1);
 assert.equal(wallet.personnelDeployment.positions[0].serviceId,'merc-marea');
 assert.equal(wallet.companyCheckpoint.roster.deployed[0].serviceId,'merc-marea');
});
test('company settlement requires bound identities and keeps the original mercenary untouched',()=>{
 const {storage,writes}=setup();
 assert.ok(launch(storage,1).accepted);
 const report={success:false,operation:'Helix',personnelCasualties:['merc-marea']};
 assert.equal(settleEconomyRun(storage,1,report,null,undefined,[{name:'Vega',serviceId:'Vega'},agents[1]]).accepted,false);
 assert.equal(settleEconomyRun(storage,1,{success:false},null,undefined,agents).accepted,false);
 assert.equal(settleEconomyRun(storage,1,{...report,personnelCasualties:['Vega']},null,undefined,agents).accepted,false);
 assert.equal(writes.length,2);
 assert.ok(settleEconomyRun(storage,1,report,null,undefined,agents).accepted);
 assert.equal(writes.length,3);
 const wallet=readEconomy(storage),company=wallet.companyCheckpoint.roster;
 assert.equal(wallet.settled,1);
 assert.equal(wallet.personnelDeployment,undefined);
 assert.ok(company.members.some(row=>row.serviceId==='Vega'));
 assert.equal(company.fallen[0].serviceId,'merc-marea');
 assert.equal(company.deployed[0].serviceId,null);
});
