import test from 'node:test';
import assert from 'node:assert/strict';
import {fixerGreeting,fixerTradeReply} from '../src/fixerDialogue.js';
test('NEXO greetings use verified wallet tiers with safe fallback',()=>{
 assert.match(fixerGreeting({balance:0}),/Ni un crédito/);
 assert.match(fixerGreeting({balance:100}),/Presupuesto ajustado/);
 assert.match(fixerGreeting({balance:1000}),/Bienvenido/);
 assert.match(fixerGreeting({balance:1500}),/hay fondos/);
 for(const w of [null,{}, {balance:-1},{balance:'100'}])assert.match(fixerGreeting(w),/no confirma/);
});
test('NEXO only confirms successful transactions and distinguishes failures',()=>{
 assert.match(fixerTradeReply({accepted:true},'buy','Equipo A'),/Equipo A: compra registrada/);
 assert.match(fixerTradeReply({accepted:true},'sell','Equipo A'),/Equipo A: venta registrada/);
 for(const reason of ['funds','storage','equipped','unknown'])assert.doesNotMatch(fixerTradeReply({accepted:false,reason},'buy','Equipo A'),/compra registrada/);
 assert.match(fixerTradeReply({accepted:false,reason:'storage'},'sell','Equipo A'),/No puedo confirmar/);
});
