import test from 'node:test';
import assert from 'node:assert/strict';
import {crewWording,streetCrew} from '../src/crewWording.js';
import {makeSim,MAP} from '../src/sim.js';
const street=[{profile:{id:'thug'}},{profile:{id:'lieutenant'}}],pro=[{profile:{id:'patrol'}}];

test('street encounters say pandillero; professional sites keep vigilante',()=>{
 assert.equal(streetCrew(street),true);assert.equal(streetCrew(pro),false);assert.equal(streetCrew(null),false);
 assert.equal(crewWording('Un vigilante restablece la luz.',street),'Un pandillero restablece la luz.');
 assert.equal(crewWording('Vigilante fuera de combate.',street),'Pandillero fuera de combate.');
 assert.equal(crewWording('Alarma general: todos los vigilantes acuden.',street),'Alarma general: todos los pandilleros acuden.');
 assert.equal(crewWording('Control de radio: un vigilante no responde. Envían a un compañero a su puesto.',street),'La banda llama a uno de los suyos y no contesta. Mandan a alguien a buscarlo.');
 assert.equal(crewWording('Un vigilante restablece la luz.',pro),'Un vigilante restablece la luz.');
 assert.equal(crewWording(null,street),null);
});

test('the simulation names the crew in its field messages',()=>{
 const s=makeSim(MAP,{mode:'turns',encounterTier:'street'}),a=s.state.agents[0];
 s.state.guards=[{...s.state.guards[0],x:5.5,y:1.5,hp:100}];a.x=2.5;a.y=1.5;
 const p=s.previewMove(8.5,1.5);
 assert.equal(p.obstacles.at(-1).action,'Pandillero en la ruta');
 assert.equal(s.order(8.5,1.5),false);assert.match(s.state.message,/pandillero bloquea/);
 assert.match(s.state.events.at(-1).msg,/pandillero bloquea/);
});

test('reconnaissance counts pandilleros on a street site',async()=>{
 const {reconFacts}=await import('../src/reconnaissance.js');
 assert.deepEqual(reconFacts({guards:street},1),['Pandilleros del escenario: 2']);
 assert.deepEqual(reconFacts({guards:pro},1),['Vigilantes del escenario: 1']);
});
