import {weaponDefinition} from '../src/loadout.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {NOISE,MOVE_SPEED,heardAt,NOISE_MUFFLE,NOISE_MUFFLE_FURNITURE,shotNoise} from '../src/noise.js';
import {effectiveAccessoryStats} from '../src/accessoryCatalog.js';
import {activeWeapon} from '../src/loadout.js';
// One patrolling guard looking away from the operative.
function setup(mode='realtime'){
 const s=makeSim(MAP,{mode}),g={...s.state.guards[0],x:6,y:1.5,angle:0,mode:'patrol',route:[],engaged:false,hp:100};
 s.state.guards=[g];const a=s.state.agents[0];a.x=2.5;a.y=1.5;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;s.select(0);s.state.paused=false;return {s,g,a};
}
const run=(s,a,t=4)=>{for(let i=0;i<t/.05&&a.route.length;i++)s.tick(.05);};
test('crouched movement is markedly slower than running',()=>{assert.ok(MOVE_SPEED.sneak/MOVE_SPEED.run<.4);});
test('running footsteps behind a guard make it investigate; sneaking does not',()=>{
 // The operative runs up behind a guard walking away from it.
 const loud=setup();assert.ok(loud.s.order(7.2,1.5));for(let i=0;i<80&&loud.g.mode==='patrol';i++)loud.s.tick(.05);
 assert.equal(loud.g.mode,'investigate');const step=loud.s.state.noises.find(n=>n.kind==='step'&&n.id===loud.g.heard);assert.ok(step);assert.equal(step.radius,NOISE.step);
 const quiet=setup();quiet.a.crouch=true;assert.ok(quiet.s.order(7.2,1.5));run(quiet.s,quiet.a,8);
 assert.equal(quiet.g.mode,'patrol');assert.equal(quiet.s.state.noises.length,0);
});
test('a shot draws distant guards; walls muffle the bubble; busy guards ignore it',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[shooter]=s.state.agents;shooter.x=2.5;shooter.y=4.5;
 const target=s.state.guards[0];target.hp=100;
 const far={...s.state.guards[1],x:9.5,y:4.5,mode:'patrol',engaged:false,hp:100,route:[]};
 const busy={...s.state.guards[1],x:4.5,y:3.5,mode:'combat',engaged:true,hp:100,route:[]};
 s.state.guards=[target,far,busy];s.select(0);assert.ok(s.attack(0));
 const shot=s.state.noises.find(n=>n.kind==='shot');assert.ok(shot);assert.equal(shot.radius,NOISE.pistol);
 assert.equal(far.mode,'investigate');assert.deepEqual(far.lastSeen,{x:shot.x,y:shot.y});assert.equal(busy.mode,'combat');
 assert.equal(heardAt(9,6,true),true);assert.equal(heardAt(9,6,false),9*NOISE_MUFFLE>=6);
});
test('noise bubbles fade from the state after a moment',()=>{
 const {s,a}=setup();assert.ok(s.order(5,1.5));run(s,a);const last=s.state.noises.length;
 for(let i=0;i<40;i++)s.tick(.05);assert.ok(s.state.noises.length<=last);assert.equal(s.state.noises.filter(n=>s.state.time-n.time>1.2).length,0);
});
test('low furniture muffles noise half as much as a wall',()=>{
 assert.equal(NOISE_MUFFLE_FURNITURE,1-(1-NOISE_MUFFLE)/2);
 assert.equal(heardAt(4,3.5,'clear'),true);assert.equal(heardAt(4,3.5,'furniture'),4*NOISE_MUFFLE_FURNITURE>=3.5);assert.equal(heardAt(4,3,'wall'),4*NOISE_MUFFLE>=3);
 const s=makeSim(MAP),geo=s.geometry,shape=geo.obstacles.find(o=>o.kind==='furniture'),wall=geo.obstacles.find(o=>o.kind==='wall'&&o.x>0&&o.y>0&&o.x<s.w-1&&o.y<s.h-1);
 assert.ok(shape&&wall);
 const across=(o,dx,dy)=>[{x:o.x+o.w/2-dx,y:o.y+o.h/2-dy},{x:o.x+o.w/2+dx,y:o.y+o.h/2+dy}];
 const [f1,f2]=across(shape,shape.w/2+.2,0);assert.equal(geo.soundPath(f1,f2),'furniture');
 assert.equal(geo.soundPath(f1,f1),'clear');
});


test('loud shots carry across substantially more of the game map while suppressed shots stay local',()=>{
 const s=makeSim(MAP,{mode:'turns'}),weapon=weaponDefinition('mp5');
 const suppressed=effectiveAccessoryStats(weapon,'obsidian-9');
 for(const category of ['pistols','smgs']){
  const radius=shotNoise({weaponCategory:category,hostile:false});
  assert.ok(radius>=16);assert.ok(radius*suppressed.noiseScale<=4.5);
  assert.equal(heardAt(radius,7,'wall'),true);
  assert.equal(heardAt(radius*suppressed.noiseScale,7,'clear'),false);
  assert.equal(heardAt(radius*suppressed.noiseScale,2,'clear'),true);
 }
 assert.equal(shotNoise({hostile:true}),NOISE.hostile);
});
test('camera gunfire uses the same loud noise budget as other shots',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];
 s.state.security.sensors=[{id:'noise-test',x:a.x+.5,y:a.y,active:true}];
 assert.ok(s.shootCamera(0,'noise-test'));
 assert.equal(s.state.noises.at(-1).radius,NOISE.pistol);
});
