import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceFile} from '../src/serviceFile.js';
import {operativeCareer,emptyCareer} from '../src/career.js';
import {baseSkills} from '../src/skills.js';
const record=(totals={})=>operativeCareer({Vega:{...emptyCareer(),...totals}},{name:'Vega'});
test('the file reads rank, next step and what is left to invest',()=>{
 const file=serviceFile(record({xp:175,missions:5,successes:4}),'Vega',baseSkills({name:'Vega'}));
 assert.equal(file.rank,'Agente');assert.equal(file.next.name,'Especialista');assert.equal(file.next.missing,75);assert.equal(file.next.share,.5);assert.equal(file.free,175);
 assert.equal(file.attributes.length,11);assert.ok(file.attributes.every(a=>a.effect&&a.share>0&&a.share<=1));
 assert.deepEqual(file.perks.map(p=>p.earned),[true,false,false,false]);
 assert.deepEqual(file.tally[0],['Misiones','4/5']);
});
test('medals count towards their threshold and the top rank has no next',()=>{
 const file=serviceFile(record({xp:950,missions:20,successes:20,takedowns:12,hacks:4}),'Vega',baseSkills({name:'Vega'}));
 assert.equal(file.next,null);
 const [silent,systems]=file.medals;assert.equal(silent.earned,true);assert.equal(silent.done,10);assert.equal(systems.earned,false);assert.equal(systems.done,4);
});
