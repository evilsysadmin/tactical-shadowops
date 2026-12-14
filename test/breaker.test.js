import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {SIGHT} from '../src/noise.js';
import {parseLevel} from '../src/levels.js';
import {readFileSync} from 'node:fs';
// Black Envelope: the breaker in Logística powers Dirección (office) and Archivo.
const LAMP={x:13.5,y:4.5};
function setup(){
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],b=s.state.security.breakers[0];
 Object.assign(a,{x:b.x,y:b.y-.9});s.state.agents[1].x=1.5;s.state.agents[1].y=1.5;s.select(0);return {s,a,b};
}
test('hacking the breaker puts out the lamps it powers, and crouching works again there',()=>{
 const {s,a,b}=setup();
 assert.deepEqual(b.zones,['office','archive']);assert.equal(s.lightAt(LAMP.x,LAMP.y),1);
 const plan=s.previewHack(0);assert.equal(plan.ok,true);assert.equal(plan.kind,'breaker');
 assert.ok(s.hack(0));assert.equal(b.hacked,true);assert.equal(s.state.blackouts,1);
 assert.equal(s.lightAt(LAMP.x,LAMP.y),0);
 const probe={x:LAMP.x,y:LAMP.y,crouch:true};assert.equal(s.detectRange(probe),SIGHT.crouch);
 assert.equal(s.lightAt(4.5,2.5),1,'other rooms keep their lamps');
});
test('an assigned guard goes to check the breaker and switches the lights back on',()=>{
 const {s,a,b}=setup();assert.ok(s.hack(0));for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.05);
 Object.assign(a,{x:1.5,y:4.5});
 const g=s.state.guards.find(o=>o.mode==='investigate');assert.ok(g,'a guard is sent');
 assert.ok(Math.hypot(g.lastSeen.x-b.x,g.lastSeen.y-b.y)<1e-9);assert.match(s.state.message,/apagón/);
 for(let r=0;r<12&&b.hacked;r++){assert.ok(s.endTurn());for(let i=0;i<60&&s.state.turn.stage!=='player';i++)s.tick(.05);}
 assert.equal(b.hacked,false,'restored');assert.equal(s.lightAt(LAMP.x,LAMP.y),1);
 assert.match(s.state.events.map(e=>e.msg).join('|'),/restablece la luz/);
});
test('a breaker must sit on floor and power zones the map has',()=>{
 const raw=JSON.parse(readFileSync(new URL('../src/maps/black-envelope.json',import.meta.url)));
 const bad=b=>()=>parseLevel({...raw,security:{...raw.security,breakers:[{...raw.security.breakers[0],...b}]}});
 assert.throws(bad({zones:['kitchen']}),/powers unknown zone kitchen/);
 assert.throws(bad({x:10.5,y:2.5}),/is not on floor/);
 assert.throws(bad({zones:[]}),/needs zones/);
});

test('a blackout preserves existing guard investigations and dispatches a free patrol',()=>{
 const {s,b}=setup();
 const free=s.state.guards.at(-1),busy=s.state.guards.slice(0,-1);
 for(const g of busy)Object.assign(g,{mode:'investigate',lastSeen:{x:g.x,y:g.y},route:[],searchTime:6});
 const before=busy.map(g=>structuredClone({mode:g.mode,lastSeen:g.lastSeen,route:g.route,searchTime:g.searchTime}));
 assert.ok(s.hack(0));assert.equal(b.hacked,true);
 assert.deepEqual(busy.map(g=>({mode:g.mode,lastSeen:g.lastSeen,route:g.route,searchTime:g.searchTime})),before);
 assert.equal(free.mode,'investigate');assert.deepEqual(free.lastSeen,{x:b.x,y:b.y});
 assert.ok(free.route.length);
});
test('a blackout still succeeds without diverting busy guards when no patrol is free',()=>{
 const {s,b}=setup();
 for(const g of s.state.guards)Object.assign(g,{mode:'investigate',lastSeen:{x:g.x,y:g.y},route:[],searchTime:6});
 const before=structuredClone(s.state.guards);
 assert.ok(s.hack(0));assert.equal(b.hacked,true);assert.equal(s.state.blackouts,1);
 assert.deepEqual(s.state.guards,before);
 assert.doesNotMatch(s.state.message,/va a revisar/);
});

test('a free specialist receives the technical incident ahead of a closer patrol',()=>{
 const {s,b}=setup();
 const patrol=s.state.guards[0],tech=s.state.guards[2];
 Object.assign(patrol,{x:6.5,y:10.5});
 Object.assign(tech,{x:7.5,y:9.5});
 assert.equal(tech.profile.id,'specialist');
 assert.ok(Math.hypot(patrol.x-b.x,patrol.y-b.y)<Math.hypot(tech.x-b.x,tech.y-b.y));
 assert.ok(s.hack(0));assert.equal(tech.mode,'investigate');assert.equal(patrol.mode,'patrol');
 assert.match(s.state.message,/especialista va a revisar/);
});
test('a busy specialist keeps the existing incident and a free patrol responds',()=>{
 const {s}=setup();
 const patrol=s.state.guards[0],tech=s.state.guards[2];
 Object.assign(patrol,{x:6.5,y:10.5});
 Object.assign(tech,{mode:'investigate',lastSeen:{x:3.5,y:8.5},route:[],searchTime:6});
 assert.ok(s.hack(0));assert.equal(patrol.mode,'investigate');
 assert.deepEqual(tech.lastSeen,{x:3.5,y:8.5});assert.equal(tech.searchTime,6);
});
