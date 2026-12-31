import test from 'node:test';
import assert from 'node:assert/strict';
import {coordinatesGang,gangMeleeContact,gangCoveringFire} from '../src/gangCoordination.js';
import {guardIntent} from '../src/guardThreatVisual.js';
const target={x:5.5,y:5.5,hp:100},other={x:6.5,y:4.5,hp:100};
const blade={x:7.5,y:5.5,hp:80,engaged:true,profile:{id:'thug'},steel:'navaja',inventory:{equipment:[]},lastSeen:{...target}};
const gun=(x,y)=>({x,y,hp:80,engaged:true,profile:{id:'gang-soldier'},lastSeen:{...target},inventory:{equipment:[{group:'weapons',id:'glock17',quantity:1}]}});
const sees=()=>true,sight=()=>true,covered=()=>false;
test('only organised gangs coordinate, preserving debut and odd jobs',()=>{
 for(const t of ['street','street@iberia','bikers'])assert.ok(coordinatesGang(t));for(const t of ['debut','odd','professional','private:budget'])assert.equal(coordinatesGang(t),false);
});
test('a melee guard favours an in-sight contact occupied by a gunner, without knowing hidden enemies',()=>{
 const ally=gun(3.5,5.5);assert.equal(gangMeleeContact(blade,[other,target],[blade,ally],{sees,sight}),target);
 assert.equal(gangMeleeContact(blade,[other,{...target,hidden:0}],[blade,ally],{sees,sight}),other);
 assert.equal(gangMeleeContact(blade,[other,target],[blade,ally],{sees:(_,a)=>a!==target,sight}),other);
});
test('only one gunner holds the lane and wounded exposed gunners retain their escape choice',()=>{
 const near=gun(3.5,5.5),far=gun(2.5,5.5),mates=[near,far,blade];assert.equal(gangCoveringFire(near,target,mates,{sight,covered}),true);assert.equal(gangCoveringFire(far,target,mates,{sight,covered}),false);
 near.hp=40;assert.equal(gangCoveringFire(near,target,mates,{sight,covered}),false);assert.equal(gangCoveringFire(far,target,mates,{sight,covered}),true);
 assert.equal(gangCoveringFire(far,target,[far,{...blade,lastSeen:other}],{sight:()=>false,covered}),false);
});
test('observed gang intentions explain actual last tactics without exposing hidden targets',()=>{
 assert.equal(guardIntent({...blade,stalk:{wait:true}},2),'Espera al acecho');assert.equal(guardIntent({...blade,stalk:{wait:false}},2),'Busca el costado');assert.equal(guardIntent({...gun(3,3),supportRound:2},3),'Cubre a sus compañeros');assert.equal(guardIntent({...gun(3,3),supportRound:1},3),'');
});

test('a real enemy phase combines the same ordinary gunshot with two closing blades',async()=>{
 const {makeSim}=await import('../src/sim.js');const map=['##############',...Array.from({length:10},()=> '#............#'),'##############'];const s=makeSim(map,{mode:'turns',patrols:[[[3,5]],[[8,5]],[[8,6]]],encounterTier:'street',encounterSeed:17,objectiveTile:{x:12,y:10},exitTile:{x:1,y:1}});
 Object.assign(s.state.agents[0],{x:5.5,y:5.5});Object.assign(s.state.agents[1],{x:2.5,y:2.5});const [a,b,c]=s.state.guards;
 Object.assign(a,gun(3.5,5.5),{rank:'veteran',angle:0,hp:100,alerted:true,tacticalRound:0});for(const [i,g] of [b,c].entries())Object.assign(g,blade,{x:8.5,y:5.5+i,rank:'veteran',angle:Math.PI,hp:100,alerted:true});
 s.state.combatRollSeed=123;s.endTurn();for(let i=0;i<100&&s.state.turn.stage==='enemy';i++)s.tick(.1);
 assert.equal(a.supportRound,1);assert.equal(s.state.shotCount,1,'no extra firearm attacks');assert.ok(s.state.swings>0||b.x<8.5||c.x<8.5,'blades advance during the same phase');assert.ok(b.stalk||c.stalk||s.state.swings>0);
});
