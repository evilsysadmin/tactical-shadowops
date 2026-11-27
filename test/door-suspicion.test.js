import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
// Acceso→Logística door at (4,6); a guard patrols Acceso just north of it, facing south.
function scene(){
 const s=makeSim(MAP,{mode:'realtime'});s.sealDeployment();s.state.paused=false;
 for(const a of s.state.agents){a.x=17.5;a.y=11.5;}
 const [g,...rest]=s.state.guards;for(const o of rest){o.hp=0;o.mode='down';o.discovered=true;o.missed=true;o.x=1.5;o.y=11.5;o.route=[];}
 Object.assign(g,{x:4.5,y:4.5,angle:Math.PI/2,points:[[4,4],[7,4]],index:0,route:[],mode:'patrol'});
 const door=[...s.doors.values()].find(d=>d.x===4&&d.y===6);
 return {s,g,door};
}
test('a door an operative left open draws a guard, who closes it on the way out',()=>{
 const {s,g,door}=scene();Object.assign(door,{open:true,openedBy:'op'});
 s.tick(.05);assert.equal(g.mode,'investigate');assert.equal(door.noticed,true);assert.match(s.state.message,/puerta abierta/);
 for(let i=0;i<400&&door.open;i++)s.tick(.1);
 assert.equal(door.open,false,'closed again');assert.equal(door.openedBy,null);assert.equal(g.closeDoor,null);
});
test('doors guards opened themselves raise nothing',()=>{
 const {s,g,door}=scene();Object.assign(door,{open:true,openedBy:'guard'});
 s.tick(.05);assert.equal(g.mode,'patrol');assert.equal(door.open,true);
});
test('the door memory survives a save and restore',()=>{
 const {s,door}=scene();Object.assign(door,{open:true,openedBy:'op',noticed:true});
 const t=makeSim(MAP,{mode:'realtime'});assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));
 const d=[...t.doors.values()].find(o=>o.x===4&&o.y===6);assert.equal(d.openedBy,'op');assert.equal(d.noticed,true);
});
