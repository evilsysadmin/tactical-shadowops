import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {intimidateChance,givesUp,intimidateLabel,INTIMIDATE} from '../src/intimidate.js';
import {weaponDefinition} from '../src/loadout.js';
const guard=(id,rank='veteran',hp=100)=>({profile:{id,name:id},rank,hp});
const scene=({profile='private-guard',rank='rookie',seed=1}={})=>{const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];s.state.combatRollSeed=seed;s.state.guards.slice(1).forEach(o=>{o.hp=0;o.discovered=true;});g.x=a.x+1.5;g.y=a.y;g.profile={...g.profile,id:profile,name:'Vigilante'};g.rank=rank;s.state.selected=0;return {s,a,g};};
const attempt=(want,options)=>{for(let seed=1;seed<300;seed++){const d=scene({...options,seed});if(d.s.intimidate(0)&&!!d.g.surrendered===want)return d;}return null;};

test('the odds follow who it is, how hurt and how alone',()=>{
 const p=(g,o={})=>intimidateChance({guard:g,weapon:weaponDefinition('glock17'),companions:1,...o});
 assert.ok(p(guard('private-guard'))>p(guard('biker')));assert.ok(p(guard('thug','rookie'))>p(guard('thug','elite')));
 assert.ok(p(guard('thug','veteran',30))>p(guard('thug')));assert.ok(p(guard('thug'),{companions:0})>p(guard('thug')));
 assert.ok(p(guard('thug'),{armed:2})>p(guard('thug')));assert.ok(p(guard('thug'),{weapon:weaponDefinition('r870')})>p(guard('thug')));
 for(const id of ['zealot','warlord','lieutenant','bodyguard','veteran']){assert.ok(!givesUp(guard(id)));assert.equal(p(guard(id)),0);}
 assert.equal(givesUp(null),false);assert.ok(p(guard('private-guard','rookie',5),{armed:2,companions:0,shaken:true})<=80);
});
test('a rival who gives up is out of the fight without a shot, and can be searched',()=>{
 const d=attempt(true);assert.ok(d);assert.equal(d.a.ap,d.a.apMax-INTIMIDATE.ap);assert.equal(d.s.state.playerShots,0);
 assert.equal(d.s.state.surrenders,1);assert.equal(d.s.state.neutralized,1);assert.equal(d.a.record.takedowns,1);assert.equal(d.s.state.compromised,false);
 d.s.tick(.5);d.a.x=d.g.x-.8;assert.equal(d.s.previewSearch(0)?.guard,0);
});
test('a refusal starts the fight and cannot be repeated or undone',()=>{
 const d=attempt(false);assert.ok(d);assert.ok(d.g.defiant&&d.g.engaged&&d.s.state.compromised);
 for(let i=0;i<20&&d.s.state.turn.stage!=='player';i++)d.s.tick(.1);
 assert.equal(d.s.previewIntimidate(0).reason,'defiant');assert.equal(d.s.undo(),false);
});
test('it needs a loaded gun, a clear view and to be close; some never yield',()=>{
 const d=scene();assert.ok(d.s.previewIntimidate(0).ok);assert.match(intimidateLabel(d.s.previewIntimidate(0)),/% de que se rinda · 2 AP/);
 d.a.loadout.magazine=0;assert.equal(d.s.previewIntimidate(0).reason,'ammo');
 const z=scene({profile:'zealot'});assert.equal(z.s.previewIntimidate(0).reason,'never');assert.equal(z.s.intimidate(0),false);
 const f=scene();f.g.x=f.a.x+6;assert.ok(['range','blocked'].includes(f.s.previewIntimidate(0).reason));
 assert.equal(makeSim(MAP).previewIntimidate(0),null);
});
const nextRound=s=>{for(let i=0;i<30&&s.state.turn.stage!=='player';i++)s.tick(.1);const r=s.state.turn.round;for(let n=0;n<4&&s.state.turn.round===r;n++){s.endTurn();for(let i=0;i<60&&s.state.turn.stage!=='player';i++)s.tick(.1);}};
const mates=d=>{d.s.state.agents.slice(1).forEach(o=>{o.x=d.a.x;o.y=d.a.y+1;});};
test('he stays down while watched, and cannot be dragged awake',()=>{
 const d=attempt(true);mates(d);nextRound(d.s);assert.equal(d.g.hp,0);assert.ok(d.g.surrendered);d.a.x=d.g.x-.8;assert.equal(d.s.previewDrag(0).reason,'none');
 assert.ok(d.s.previewKnockout(0).ok);assert.ok(d.s.knockout(0));assert.equal(d.g.surrendered,undefined);assert.equal(d.s.state.surrenders,1);for(let i=0;i<9;i++)d.s.tick(.1);assert.ok(d.s.previewDrag(0).ok);
 d.s.state.agents.forEach(o=>{o.x=18.5;o.y=10.5;});nextRound(d.s);assert.equal(d.g.hp,0,'out cold he stays there');
});
test('left alone he gets up armed; without his weapon he only shouts',()=>{
 const d=attempt(true);d.s.state.agents.forEach(o=>{o.x=18.5;o.y=10.5;});const snap=JSON.parse(JSON.stringify(d.s.snapshot()));nextRound(d.s);
 assert.ok(d.g.hp>0);assert.equal(d.g.surrendered,undefined);assert.ok(d.g.engaged&&d.g.defiant);assert.equal(d.s.state.neutralized,0);assert.equal(d.s.state.surrenders,0);assert.equal(d.a.record.takedowns,0);
 const t=scene();assert.ok(t.s.restore(snap));const g=t.s.state.guards[0];g.inventory.equipment=g.inventory.equipment.filter(e=>e.group!=='weapons');delete g.steel;const heard=t.s.state.noiseCount??0;nextRound(t.s);assert.equal(g.hp,0);assert.ok(g.surrendered);assert.ok((t.s.state.noiseCount??0)>heard);
});
