import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {LISTEN,heardBeyond,heardWords} from '../src/doorListen.js';
const door={x:5,y:4},from={x:4.5,y:4.5},yes=()=>true,no=()=>false,hear=(people,sight=yes)=>heardBeyond({door,from,sideways:true,people,sight});

test('only what is behind the door is heard, and only by squares',()=>{
 assert.deepEqual(hear([{x:7.2,y:4.8,hp:80}]),[{x:7.5,y:4.5,kind:'person'}]);
 assert.deepEqual(hear([{x:3,y:4,hp:80},{x:7,y:4,hp:0},{x:7,y:4,hp:80,outside:true},{x:14,y:4,hp:80}]),[]);
});
test('round a corner it carries less',()=>{
 assert.equal(hear([{x:10.5,y:4.5,hp:80}],yes).length,1);assert.equal(hear([{x:10.5,y:4.5,hp:80}],no).length,0);assert.equal(hear([{x:7.5,y:5.5,hp:80}],no).length,1);
});
test('a dog and somebody asleep do not sound like a person',()=>{
 const marks=hear([{x:7,y:4,hp:50,dog:true},{x:8,y:4,hp:80,dozing:true},{x:7,y:5,hp:80},{x:8,y:5,hp:80}]);
 assert.equal(heardWords('Vega',marks),'Vega escucha: al otro lado, dos personas, un perro y un ronquido.');assert.match(heardWords('Echo',[]),/no se oye a nadie cerca/);
});
test('it costs a point, makes no noise, cannot be taken back and goes out of date',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),s=sim.state,d=[...sim.doors.values()].find(q=>!q.open),a=s.agents[0];sim.select(0);
 const sides=[[1,0],[-1,0],[0,1],[0,-1]].filter(([u,v])=>sim.cell(d.x+u,d.y+v)!=='#');const [u,v]=sides[0],g=s.guards[0];
 a.x=d.x+.5+u;a.y=d.y+.5+v;for(const o of s.guards){o.x=a.x+u*.1;o.y=a.y;o.hp=0;}g.hp=80;g.x=d.x+.5-u*1.2;g.y=d.y+.5-v*1.2;g.engaged=false;
 const ap=a.ap,noise=s.noiseCount??0;assert.equal(sim.previewListen(0,d.x,d.y).ok,true);assert.equal(sim.listen(0,d.x,d.y),true);
 assert.equal(a.ap,ap-LISTEN.ap);assert.equal(s.noiseCount??0,noise);assert.equal(sim.heardMarks().length,1);assert.equal(d.open,false);assert.match(s.message,/una persona/);
 assert.equal(typeof sim.undo,'function');assert.ok(!sim.undo());assert.equal(a.ap,ap-LISTEN.ap);s.turn.round+=LISTEN.lasts+1;assert.deepEqual(sim.heardMarks(),[]);
 a.x+=u*6;assert.equal(sim.previewListen(0,d.x,d.y)?.ok??false,false);d.open=true;assert.equal(sim.previewListen(0,d.x,d.y),null);
});
