import test from 'node:test';
import assert from 'node:assert/strict';
import {contextVentOrder} from './contextVentOrder.js';
function fixture(){
 const entry={x:2,y:3,room:'Logística'},exit={x:8,y:9,room:'Archivo'};
 let crawls=0;
 const sim={state:{vents:[{id:'v1',ends:[entry,exit]}]},previewVent:()=>({vent:'v1',entry,exit,ap:2,ok:true}),crawl:()=>{crawls++;return true}};
 return {sim,entry,exit,crawls:()=>crawls};
}
test('Use points to the exact vent and preserves the real AP blocker',()=>{
 const f=fixture();f.sim.previewVent=()=>({vent:'v1',entry:f.entry,ap:2,ok:false,reason:'budget'});
 const cmd=contextVentOrder(f.sim,0,2,3);
 assert.equal(cmd.label,'Usar');assert.equal(cmd.ok,false);assert.match(cmd.detail,/Archivo · 2 AP · AP insuficientes/);
 assert.equal(cmd.run(),false);assert.equal(f.crawls(),0);
});
test('Use rechecks the pointed entrance before committing, never substitutes the other end',()=>{
 const f=fixture(),cmd=contextVentOrder(f.sim,0,2,3);
 assert.equal(cmd.ok,true);f.sim.previewVent=()=>({vent:'v1',entry:f.exit,ok:true});
 assert.equal(cmd.run(),false);assert.equal(f.crawls(),0);
 f.sim.previewVent=()=>({vent:'v1',entry:f.entry,ok:true});
 assert.equal(cmd.run(),true);assert.equal(f.crawls(),1);
 assert.equal(contextVentOrder(f.sim,0,0,0),null);
});
