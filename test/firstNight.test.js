import test from 'node:test';
import assert from 'node:assert/strict';
import {GUIDE_KEY,LESSONS,nightLine,readGuide,roomLine,startNight,wordSpot,writeGuide} from '../src/firstNight.js';
import {scenarioById} from '../src/scenarios.js';
const make=()=>scenarioById('warehouse-v1').make({mode:'turns'}),on=()=>({on:true,done:[]});
test('told one thing at a time, and quiet once it is done',()=>{
 const sim=make(),s=sim.state,night=startNight(),g=on(),learnt=[],say=(o={})=>nightLine(night,g,sim,0,{learnt:k=>learnt.push(k),...o});
 assert.equal(say().key,'move');assert.equal(say().agent,s.agents[0]);s.agents[0].x+=1;assert.equal(say().key,'swap');assert.equal(say().agent,s.agents[1]);assert.deepEqual(learnt,['move']);
 s.selected=1;assert.equal(say(),null,'nothing to add');for(const a of s.agents)a.ap=1;assert.equal(say().key,'end');s.turn.round++;s.agents.forEach(a=>a.ap=6);assert.equal(say(),null);
});
test('what presses goes first, and nobody lectures in the enemy turn or to those who know',()=>{
 const sim=make(),s=sim.state,g=on(),sees=()=>true,say=()=>nightLine(startNight(),g,sim,0,{sees});
 assert.equal(say().key,'guard');s.agents[0].crouch=true;assert.notEqual(say().key,'guard');s.guards[0].mode='combat';assert.equal(say().key,'seen');
 s.turn.stage='enemy';assert.equal(say(),null);s.turn.stage='player';g.on=false;assert.equal(say(),null);
});
test('whoever clears the jam, or has heard the last word, is not told again',()=>{
 const sim=make(),s=sim.state,g=on(),n=startNight(),a=s.agents[0],slot=a.loadout.slots[a.loadout.activeSlot];slot.jammed=true;assert.equal(nightLine(n,g,sim,0).key,'jam');slot.jammed=false;nightLine(n,g,sim,1);assert.ok(g.done.includes('jam'));
 s.carrier=0;assert.equal(nightLine(n,g,sim,2).key,'got');nightLine(n,g,sim,20);assert.ok(g.done.includes('got'));assert.equal(new Set(LESSONS.map(l=>l.key)).size,LESSONS.length);
});
test('at home: the table first, then only what is missing, and it ends on its own',()=>{
 const w=(settled,issued=settled)=>({settled,issued});assert.equal(roomLine(on(),'hub',w(0)).key,'table');assert.equal(roomLine(on(),'briefing',w(0)).key,'plan');
 assert.equal(roomLine(on(),'hub',w(1),{rounds:4,hurt:true}).key,'rounds');assert.equal(roomLine({on:true,done:['rounds']},'hub',w(1),{rounds:4,hurt:true}).key,'hurt');assert.equal(roomLine(on(),'hub',w(1),{rounds:40}),null);
 assert.equal(roomLine(on(),'hub',w(3),{rounds:0}),null);assert.equal(roomLine({on:false,done:[]},'hub',w(0)),null);assert.equal(roomLine(on(),'hub',w(0,1)),null);
});
test('off unless a new game asked for it, and rubbish is off too',()=>{
 const data=new Map(),st={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};assert.equal(readGuide(st).on,false);writeGuide(st,{on:true,done:['move','move']});assert.deepEqual(readGuide(st),{on:true,done:['move']});data.set(GUIDE_KEY,'{x');assert.equal(readGuide(st).on,false);
});
test('the words never cover the other one while there is room',()=>{
 const view={x:0,y:0,w:1300,h:600},size={w:270,h:40},hit=([x,y],o)=>x<o.x&&x+size.w>o.x&&y<o.y&&y+size.h>o.y;
 for(const [dx,dy] of [[100,0],[-100,0],[0,60],[0,-60]]){const at={x:600,y:300},mate={x:600+dx,y:300+dy};assert.equal(hit(wordSpot(at,size,[mate],view,60),mate),false);}
 const [x,y]=wordSpot({x:1280,y:20},size,[],view,60);assert.ok(x+size.w<=1300&&y>=0);
});
