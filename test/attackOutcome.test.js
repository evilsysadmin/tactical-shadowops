import test from 'node:test';
import assert from 'node:assert/strict';
import {attackOutcomeText} from '../src/attackOutcome.js';
test('one committed volley summarizes actual damage, unique zones and criticals',()=>{
 const shots=[{hostile:false,actualDamage:21,hitZone:'torso'},{hostile:false,actualDamage:9,hitZone:'arms',critical:true,downed:true},{hostile:false,actualDamage:0,hitZone:'head',critical:true},{hostile:true,actualDamage:99}];
 assert.equal(attackOutcomeText('Vega',shots),'Vega · 2 impactos · 30 daño · torso / brazos · Crítico · Vigilante fuera de combate');
});
test('missed attacks cannot invent zones or criticals; legacy hits remain readable',()=>{
 assert.equal(attackOutcomeText('Echo',[{hostile:false,aimed:true,actualDamage:0,hitZone:'head',critical:true}]),'Echo · Disparo localizado fallido');
 assert.equal(attackOutcomeText('Echo',[{hostile:false,actualDamage:7}]),'Echo · 1 impacto · 7 daño');
 assert.equal(attackOutcomeText('Echo',[]),'Echo · Sin impactos');
});

test('only actual surviving critical state events announce disruption',()=>{
 assert.equal(attackOutcomeText('Vega',[{hostile:false,actualDamage:25,critical:true,disrupted:true,hitZone:'torso'}]),'Vega · 1 impacto · 25 daño · torso · Crítico · Desestabilizado · 1 fase');
 assert.equal(attackOutcomeText('Vega',[{hostile:false,actualDamage:0,critical:true,disrupted:true,aimed:true}]),'Vega · Disparo localizado fallido');
});
