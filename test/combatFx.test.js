import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGeometry} from '../src/geometry.js';
import {resolveShotImpact} from '../src/shotImpact.js';
import {makeCombatFx,shotFrame,drawCombatFx,actorCombatFrame} from '../src/combatFx.js';
test('miss continues straight to nearest wall, not the target',()=>{
 const geo=makeGeometry(12,8,[{x:8,y:0,w:1,h:8},{x:5,y:0,w:1,h:8}]);
 assert.deepEqual(resolveShotImpact(geo,{x:2,y:3},{x:4,y:3},{range:9}),{kind:'surface',point:{x:5,y:3}});
 const hit=resolveShotImpact(geo,{x:2,y:3},{x:4,y:3},{hit:true,range:9});
 assert.deepEqual(hit,{kind:'actor',point:{x:4,y:3}});
 assert.deepEqual(resolveShotImpact(geo,{x:2,y:3},{x:4,y:3},{range:2}),{kind:'none',point:{x:4,y:3}});
});
test('diagonal miss stays collinear and stops on obstacle boundary',()=>{
 const geo=makeGeometry(12,8,[{x:5,y:0,w:.25,h:8}]),r=resolveShotImpact(geo,{x:2,y:1},{x:3,y:2},{range:8});
 assert.equal(r.kind,'surface');assert.ok(Math.abs(r.point.x-5)<1e-8);assert.ok(Math.abs(r.point.y-4)<1e-8);
});
test('shot events survive frozen simulation, deduplicate and expire in visual time',()=>{
 const q=makeCombatFx(),shot={id:1,from:{x:1,y:1},to:{x:3,y:1},impact:'actor'};
 q.capture([shot],0);q.capture([shot],.05);assert.equal(q.active(.1).length,1);
 const f=shotFrame(q.active(.1)[0],.1);assert.ok(f.impact>0);assert.equal(q.active(.5).length,0);
 q.capture([shot],.6);assert.equal(q.active(.6).length,0);
 q.reset();q.capture([shot],1);assert.equal(q.active(1).length,1);
 const g=new Proxy({}, {get:()=> (...args)=>assert.ok(args.every(Number.isFinite))});
 drawCombatFx(g,q.active(1.1),48,1.1);
});

test('recoil and death use actual event identities and expire with visual time',()=>{
 const shot={id:1,sourceIndex:0,targetIndex:1,hostile:false,from:{x:1,y:1},to:{x:4,y:1},actualDamage:50,downed:true,born:0};
 const firing=actorCombatFrame([shot],0,false,.05);assert.equal(firing.shooting,true);assert.ok(firing.dx<0);
 const beforeImpact=actorCombatFrame([shot],1,true,.05);assert.equal(beforeImpact.hit,0);assert.equal(beforeImpact.fall,0);
 const target=actorCombatFrame([shot],1,true,.15);assert.ok(target.hit>0&&target.dx>0);assert.ok(target.fall>0&&target.fall<1);
 assert.equal(actorCombatFrame([shot],0,true,.15).hit,0);
 assert.equal(actorCombatFrame([shot],1,true,.4).fall,1);
 const reduced=actorCombatFrame([shot],1,true,.15,true);assert.equal(reduced.dx,0);assert.equal(reduced.fall,1);
 const miss={...shot,actualDamage:0,downed:false};assert.equal(actorCombatFrame([miss],1,true,.15).hit,0);
 assert.equal(actorCombatFrame([],1,true,.5).fall,null);
});

test('shot tracer stays readable after impact without jumping or overshooting',()=>{
 const shot={born:0,from:{x:1,y:1},to:{x:4,y:1},impact:'surface'};
 const before=shotFrame(shot,.084),after=shotFrame(shot,.086);
 assert.ok(Math.abs(after.tail-before.tail)<.03);
 assert.equal(after.head,1);assert.ok(after.impact>0);
 assert.ok(shotFrame(shot,.16).tracerAlpha>0);
 assert.equal(shotFrame(shot,.24).tracerAlpha,0);
 const segments=[];const g=new Proxy({},{get:(_,key)=>(...args)=>{if(key==='lineBetween')segments.push(args);}});
 drawCombatFx(g,[shot],48,.16,true);
 assert.equal(segments.length,2);
 for(const [x1,y1,x2,y2] of segments){assert.ok(x1>=48&&x1<x2);assert.equal(x2,192);assert.equal(y1,48);assert.equal(y2,48);}
});
test('only hostile shots that really hurt the squad drive hit feedback',async()=>{
 const {squadHitSeverity,makeCombatFx}=await import('../src/combatFx.js');
 assert.equal(squadHitSeverity([]),0);
 assert.equal(squadHitSeverity([{hostile:false,targetIndex:0,actualDamage:30}]),0,'our own shots do not shake our camera');
 assert.equal(squadHitSeverity([{hostile:true,targetIndex:0,actualDamage:0}]),0,'a miss or absorbed shot is not a hit');
 const light=squadHitSeverity([{hostile:true,targetIndex:1,actualDamage:10}]),heavy=squadHitSeverity([{hostile:true,targetIndex:0,actualDamage:40},{hostile:true,targetIndex:1,actualDamage:40}]);
 assert.ok(light>0&&light<heavy&&heavy<=1);
 const fx=makeCombatFx(),shot={id:1,hostile:true,targetIndex:0,actualDamage:20,from:{x:0,y:0},to:{x:1,y:0}};
 assert.equal(fx.capture([shot],0).length,1);
 assert.equal(fx.capture([shot],.1).length,0,'a shot is fresh only once');
});

test('whoever is hit staggers away from the shot and the shooter rocks back, unless motion is reduced',()=>{
 const shot={id:1,hostile:true,sourceIndex:0,targetIndex:0,from:{x:1,y:1},to:{x:4,y:1},actualDamage:40,born:0};
 const hurt=actorCombatFrame([shot],0,false,.1),shooter=actorCombatFrame([shot],0,true,.02),calm=actorCombatFrame([shot],0,false,.1,true);
 assert.ok(hurt.dx>0&&hurt.tilt>0);assert.ok(shooter.dx<0&&shooter.tilt<0);assert.equal(calm.tilt,0);assert.equal(calm.dx,0);
 assert.equal(actorCombatFrame([shot],0,false,1).tilt,0);
});
test('a thrown knife crosses the field before it lands',()=>{
 const at=age=>{const pts=[],g=new Proxy({},{get:(_,k)=>(...a)=>{if(k==='moveTo'||k==='lineTo')pts.push(a);if(k==='arc')pts.push('arc');}});drawCombatFx(g,[{blow:true,thrown:true,born:0,from:{x:0,y:0},to:{x:4,y:0},actualDamage:9}],10,age,true);return pts;};
 assert.ok(at(.05).length>2&&!at(.05).includes('arc'));assert.ok(at(.3).includes('arc'));assert.deepEqual(at(2),[]);
});

test('a visible barrel supplies a stable flash and tracer origin across frames',()=>{
 const shot={id:1,from:{x:1,y:1},to:{x:4,y:1},born:0};let muzzle={x:65,y:40};
 const flashes=[];const g=new Proxy({},{get:(_,key)=>(...args)=>{if(key==='fillCircle')flashes.push(args);}});
 drawCombatFx(g,[shot],48,.02,true,()=>muzzle);assert.deepEqual(flashes[0].slice(0,2),[65,40]);
 muzzle={x:70,y:44};flashes.length=0;
 drawCombatFx(g,[shot],48,.04,true,()=>muzzle);assert.deepEqual(flashes[0].slice(0,2),[65,40]);
});

test('a melee attack lunges towards the target without firearm recoil',()=>{
 const shot={id:1,blow:true,hostile:true,sourceIndex:0,targetIndex:0,from:{x:1,y:1},to:{x:2,y:1},born:0};
 const fx=actorCombatFrame([shot],0,true,.08);assert.ok(fx.attacking&&fx.dx>0);assert.equal(fx.shooting,false);assert.equal(fx.recoil,0);
 const reduced=actorCombatFrame([shot],0,true,.08,true);assert.ok(reduced.attacking);assert.equal(reduced.dx,0);assert.equal(actorCombatFrame([shot],0,true,.3).attacking,false);
});
