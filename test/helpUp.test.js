import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {HELP_UP,helperFor,sleeps,standUp} from '../src/helpUp.js';

const night=(more={})=>{
 const sim=makeSim(MAP,{mode:'turns',...more}),s=sim.state,a=s.agents[0],g=s.guards[0],mate=s.guards[1];
 for(const o of s.guards.slice(2)){o.hp=0;o.dead=true;o.stashed=true;}
 s.agents[1].x=1.5;s.agents[1].y=1.5;a.x=4.5;a.y=4.5;g.x=5.5;g.y=4.5;g.angle=0;g.route=[];g.patrol=[];g.mode='patrol';mate.x=20.5;mate.y=1.5;mate.route=[];
 return {sim,s,a,g,mate};
};
const round=sim=>{const was=sim.state.turn.round;sim.endTurn();for(let i=0;i<900&&sim.state.turn.round===was&&sim.state.phase==='active';i++)sim.tick(.05);};
const sleep=n=>{for(let i=0;i<40&&n.g.hp>0;i++){n.a.ap=6;n.s.turn.stage='player';n.g.engaged=false;n.g.mode='patrol';n.g.angle=0;n.a.x=n.g.x-1;n.a.y=n.g.y;if(!n.sim.takedown(0))break;for(let k=0;k<60&&n.s.turn.stage!=='player';k++)n.sim.tick(.05);}return n.g.hp===0;};

test('only who was put to sleep without a shot can be woken, and only once',()=>{
 const g={hp:0,asleep:true};assert.equal(sleeps(g),true);
 for(const k of ['dog','shotDown','dead','finished','surrendered','stashed','released','woken'])assert.equal(sleeps({...g,[k]:true}),false,k);
 assert.equal(sleeps({...g,draggedBy:0}),false);assert.equal(sleeps({...g,hp:10}),false);assert.equal(sleeps({hp:0}),false);assert.equal(sleeps({...g,face:{duel:true}}),false);
});
test('whoever fights, looks at the squad or is far away wakes nobody',()=>{
 const g={x:5,y:5,hp:0},near={x:6,y:5,hp:80,mode:'investigate'},sight=()=>true;
 assert.equal(helperFor(g,[g,near],{sight}),near);assert.equal(helperFor(g,[g,near],{sight,busy:()=>true}),null);assert.equal(helperFor(g,[g,near],{sight:()=>false}),null);
 for(const more of [{engaged:true},{mode:'combat'},{x:9},{hp:0},{dog:true},{dozing:true}])assert.equal(helperFor(g,[g,{...near,...more}],{sight}),null,JSON.stringify(more));
});
test('he gets up sore, with his gun, or with bare hands if he was searched',()=>{
 const gun=[{group:'weapons',id:'sidearm',quantity:1}],kept={hp:0,maxHp:100,asleep:true,inventory:{equipment:gun}},robbed={hp:0,maxHp:100,asleep:true,searched:true,steel:'machete',inventory:{equipment:[]}};
 assert.equal(standUp(kept),false);assert.equal(kept.hp,HELP_UP.hp);assert.equal(kept.steel,undefined);assert.equal(kept.woken,true);
 assert.equal(standUp(robbed),true);assert.equal(robbed.steel,HELP_UP.fists);
});
const passes=n=>{const {g,mate,a}=n;a.x=1.5;a.y=2.5;a.crouch=true;Object.assign(mate,{hp:100,x:g.x+2.6,y:g.y,angle:Math.PI,route:[],mode:'patrol',engaged:false});};
test('whoever passes by sees him, comes over, shakes him, and the count is put right',()=>{
 const n=night();assert.ok(sleep(n));assert.equal(n.g.asleep,true);assert.equal(n.s.neutralized,1);passes(n);
 let shaken=false,rounds=0;while(n.g.hp===0&&rounds<6){round(n.sim);rounds++;shaken||=Number.isInteger(n.g.shaken);}
 assert.ok(shaken,'there is a round to do something about it');assert.ok(rounds>=2);assert.equal(n.g.hp,HELP_UP.hp);assert.equal(n.g.alerted,true);assert.equal(n.s.neutralized,0,'squad count');assert.equal(n.a.record.takedowns,0,'takedowns');assert.equal(n.a.record.neutralizations,0,'own');assert.equal(n.s.bodiesFound,1,'found');assert.match(n.s.message,/vuelve en sí/);
});
test('hidden away nobody finds him, and left alone he sleeps on',()=>{
 const hid=night();assert.ok(sleep(hid));hid.g.stashed=true;passes(hid);for(let i=0;i<4;i++)round(hid.sim);assert.equal(hid.g.hp,0);
 const far=night();assert.ok(sleep(far));far.a.x=1.5;far.a.y=2.5;far.mate.hp=0;for(let i=0;i<3;i++)round(far.sim);assert.equal(far.g.hp,0);assert.equal(far.g.shaken,undefined);
});
test('the neighbourhood kids of the first jobs have no idea what to do with him',()=>{
 const n=night({encounterTier:'debut'});assert.ok(sleep(n));passes(n);for(let i=0;i<5;i++)round(n.sim);assert.equal(n.g.hp,0);assert.equal(n.g.shaken,undefined);
});
