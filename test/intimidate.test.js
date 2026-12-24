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
