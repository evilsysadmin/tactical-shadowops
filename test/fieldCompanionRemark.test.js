import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldCompanionRemark} from '../src/fieldCompanionRemark.js';
const accepted={accepted:true};
const state=()=>({phase:'won',agents:[{name:'Vega',serviceId:'merc-marea',hp:100,maxHp:100,record:{}},{name:'Echo',serviceId:'Echo',hp:100,maxHp:100,record:{}}]});
test('carried zero-HP teammate is not a death and only the rescuer speaks',()=>{
 const s=state();s.agents[0].carrying=1;Object.assign(s.agents[1],{hp:0,downed:true,carriedBy:0,bleed:2});
 const report={success:true,ghost:true,rank:'S'},before=JSON.stringify(s);
 const remark=fieldCompanionRemark(s,report,accepted);
 assert.equal(remark.speaker,'Marea');assert.equal(remark.event,'carry');assert.match(remark.text,/Echo/);
 assert.equal(JSON.stringify(s),before);
 assert.equal(fieldCompanionRemark(s,report,{accepted:false}),null);
 s.agents[1].carriedBy=null;
 assert.equal(fieldCompanionRemark(s,report,accepted),null);
});
test('loss requires actual finalized evidence and a conscious survivor',()=>{
 const s=state();s.phase='failed';Object.assign(s.agents[1],{hp:0,downed:false,bleed:null});
 const report={success:false,serviceLosses:[{serviceId:'Echo',reason:'confirmed-death'}]};
 assert.equal(fieldCompanionRemark(s,report,accepted).event,'loss');
 assert.equal(fieldCompanionRemark(s,{success:false},accepted),null);
 s.agents[1].downed=true;s.agents[1].bleed=2;
 assert.equal(fieldCompanionRemark(s,report,accepted),null);
 s.aborted=true;s.agents[0].hp=0;
 assert.equal(fieldCompanionRemark(s,report,accepted),null);
});
test('successful revives and exceptional results trigger one remark, routine outcomes stay silent',()=>{
 const s=state(),report={success:true};
 assert.equal(fieldCompanionRemark(s,report,accepted),null);
 s.agents[1].record.revives=1;
 assert.equal(fieldCompanionRemark(s,report,accepted).speaker,'Marea');
 s.agents[1].record.revives=0;s.agents[0].hp=20;
 assert.equal(fieldCompanionRemark(s,report,accepted).event,'wounded');
 s.agents[0].hp=100;
 assert.equal(fieldCompanionRemark(s,{...report,ghost:true,rank:'S'},accepted).event,'ghost');
 s.phase='active';assert.equal(fieldCompanionRemark(s,report,accepted),null);
});
