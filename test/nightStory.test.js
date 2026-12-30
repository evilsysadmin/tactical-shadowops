import test from 'node:test';
import assert from 'node:assert/strict';
import {nightStory,operativeStory,spell} from '../src/nightStory.js';
import {billLabel} from '../src/reportBill.js';
test('the night is told from what was measured',()=>{
 assert.equal(spell(156),'dos minutos y 36 segundos');assert.equal(spell(60),'un minuto');assert.equal(spell(1),'1 segundo');
 assert.deepEqual(nightStory({success:true,seconds:156,shots:12,headshots:1,neutralized:3,takedowns:1,alarm:true,peak:100,compromised:true}),['Dentro y fuera en dos minutos y 36 segundos.','Doce tiros, uno a la cabeza.','Cayeron tres, uno a mano.','Sonó la alarma en todo el edificio.']);
 assert.deepEqual(nightStory({success:true,seconds:60,shots:0,neutralized:0,ghost:true,peak:0}),['Dentro y fuera en un minuto.','Ni un tiro.','No cayó nadie.','Mañana nadie sabrá que estuvisteis.']);
 assert.deepEqual(nightStory({success:false,seconds:20,shots:1,neutralized:1,takedowns:0,compromised:true}).slice(0,3),['Se torció a los 20 segundos.','Un tiro.','Cayó uno.']);
 assert.deepEqual(nightStory(null),[]);
});
test('each one is told by their own actions, or by having the other\'s back',()=>{
 const a={name:'Vega',record:{takedowns:1,neutralizations:3,hacks:1}},b={name:'Echo',record:{}},state={agents:[a,b],carrier:0};
 assert.equal(operativeStory(a,0,state,{success:true}),'Salió con el expediente, tumbó a uno sin ruido, dejó a dos en el suelo y abrió un sistema.');
 assert.equal(operativeStory(b,1,state,{success:true}),'Cubrió la espalda.');
});
test('the bill names things as people do',()=>{
 assert.equal(billLabel('Contrato · Favor a un amigo'),'El encargo');assert.equal(billLabel('Viaje · Furgoneta'),'Furgoneta');assert.equal(billLabel('Chapuza'),'Chapuza');
});
