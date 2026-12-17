import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,quoteMercenaryTreatment,treatMercenary,beginEconomyRun,readMercenaryClinicPatients,quoteStoredCompanyHire,signStoredCompanyHire,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {applyMercenaryMedical} from '../src/mercenaryMedical.js';
import {commitRosterReplacement} from '../src/operativeRoster.js';
const storage=(balance=100)=>{
 const data=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance,issued:1,settled:1,mercenaryWounds:{Vega:60,Echo:15}})]]);
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
};
test('clinic commits credits and medical deficit together and rejects replay',()=>{
 const s=storage(),q=quoteMercenaryTreatment(s,'Vega');
 assert.ok(q.ok);assert.equal(q.cost,40);
 const result=treatMercenary(s,'Vega',q);
 assert.ok(result.accepted);assert.equal(result.healed,40);assert.equal(readEconomy(s).balance,60);
 assert.deepEqual(readEconomy(s).mercenaryWounds,{Vega:0,Echo:15});
 assert.equal(treatMercenary(s,'Vega',q).accepted,false);
 const agents=[{name:'Vega',hp:100,maxHp:100},{name:'Echo',hp:100,maxHp:100}];
 applyMercenaryMedical(readEconomy(s),agents);assert.deepEqual(agents.map(a=>a.hp),[100,100]);
});
test('clinic rejects stale quotes, insufficient funds, active runs and failed storage',()=>{
 const s=storage(),q=quoteMercenaryTreatment(s,'Vega');
 assert.equal(treatMercenary(s,'Vega',{...q,cost:1}).reason,'stale');
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(treatMercenary(bad,'Vega',q).reason,'storage');
 assert.equal(readEconomy(s).balance,100);assert.equal(readEconomy(s).mercenaryWounds.Vega,60);
 assert.equal(quoteMercenaryTreatment(storage(39),'Vega').reason,'funds');
 assert.ok(beginEconomyRun(s));
 assert.equal(treatMercenary(s,'Vega',q).reason,'active-run');
});
test('fallen identities cannot be treated and replacements do not inherit wounds',()=>{
 const s=storage(),q=quoteMercenaryTreatment(s,'Vega');
 assert.ok(commitRosterReplacement(s,0,['Vega'],'test operation').ok);
 assert.equal(treatMercenary(s,'Vega',q).reason,'inactive-operative');
 assert.equal(quoteMercenaryTreatment(s,'op-vega-2').reason,'healthy');
 assert.equal(readEconomy(s).balance,100);
});

function hiredCompany(){
 const s=storage(300);
 assert.ok(signStoredCompanyHire(s,'marea',quoteStoredCompanyHire(s,'marea')).accepted);
 return s;
}
test('clinic serves living company members including reserve and rejects fallen identities',()=>{
 const s=hiredCompany();
 const raw=JSON.parse(s.getItem(ECONOMY_KEY));raw.mercenaryWounds['merc-marea']=55;s.setItem(ECONOMY_KEY,JSON.stringify(raw));
 const patients=readMercenaryClinicPatients(s);
 assert.deepEqual(patients.map(p=>p.name),['Vega','Echo','Marea']);
 assert.equal(patients[2].missing,35);
 const quote=quoteMercenaryTreatment(s,'merc-marea');
 assert.equal(quote.cost,35);assert.ok(treatMercenary(s,'merc-marea',quote).accepted);
 assert.equal(quoteMercenaryTreatment(s,'merc-marea').reason,'healthy');
 const next=JSON.parse(s.getItem(ECONOMY_KEY));
 const company=next.companyCheckpoint.roster;
 const fallen=company.members.find(row=>row.serviceId==='merc-marea');
 company.members=company.members.filter(row=>row!==fallen);company.fallen.push({...fallen,slot:'Vega',operation:'Helix'});
 company.revision++;next.mercenaryWounds['merc-marea']=55;
 s.setItem(ECONOMY_KEY,JSON.stringify(next));
 assert.equal(quoteMercenaryTreatment(s,'merc-marea').reason,'inactive-operative');
 assert.deepEqual(readMercenaryClinicPatients(s).map(p=>p.name),['Vega','Echo']);
 next.companyCheckpoint=null;s.setItem(ECONOMY_KEY,JSON.stringify(next));
 assert.deepEqual(readMercenaryClinicPatients(s),[]);
 assert.equal(quoteMercenaryTreatment(s,'Vega').reason,'inactive-operative');
});
test('successful rotated contract updates deployed medical deficits without healing reserve',()=>{
 const s=hiredCompany(),job={id:'rook-warehouse',scenario:'warehouse-v1'};
 const run=beginEconomyRunWithStock(s,{},1,undefined,0,undefined,job,undefined,{companyRevision:1,selectedIds:['merc-marea','Echo']});
 assert.ok(run.accepted);
 const agents=[{name:'Vega',serviceId:'merc-marea'},{name:'Echo',serviceId:'Echo'}];
 const report={success:true,funding:'salvage',operation:'Helix',personnelCasualties:[],mercenaryWounds:{'merc-marea':50,Echo:0}};
 const paid=settleEconomyRun(s,run.id,report,null,job,agents);
 assert.ok(paid.accepted);
 assert.deepEqual(readEconomy(s).mercenaryWounds,{Vega:60,Echo:0,'merc-marea':50});
 assert.equal(quoteMercenaryTreatment(s,'Vega').cost,40);
 assert.equal(quoteMercenaryTreatment(s,'merc-marea').cost,30);
});
