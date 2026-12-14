import test from 'node:test';
import assert from 'node:assert/strict';
import {fixerGreeting,fixerTradeReply,fixerServiceGreeting,fixerWorkshopReply,showFixerReaction,currentFixerReaction,clearFixerReaction} from '../src/fixerDialogue.js';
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

test('NEXO service greetings reflect only available service information',()=>{
 const wallet={balance:100};
 assert.equal(fixerServiceGreeting(wallet,'trade'),fixerGreeting(wallet));
 assert.match(fixerServiceGreeting(wallet,'identify',[]),/Nada pendiente en el banco/);
 assert.match(fixerServiceGreeting(wallet,'maintain',[]),/Nada pendiente de mantenimiento/);
 assert.doesNotMatch(fixerServiceGreeting(wallet,'maintain'),/Nada pendiente/);
 assert.match(fixerServiceGreeting(wallet,'identify',[{reason:'funds'}]),/créditos/);
 assert.doesNotMatch(fixerServiceGreeting(wallet,'identify',[{reason:'funds'},{ok:true}]),/falta un pequeño detalle/);
 assert.match(fixerServiceGreeting({balance:0},'contracts'),/Sin créditos/);
 assert.match(fixerServiceGreeting(wallet,'contracts'),/letra pequeña/);
 assert.match(fixerServiceGreeting(null,'identify',[]),/no confirma/);
});

test('workshop dialogue confirms only committed services',()=>{
 assert.match(fixerWorkshopReply({accepted:true},'identify'),/Análisis terminado/);
 assert.match(fixerWorkshopReply({accepted:true},'maintain'),/Restauración terminada/);
 for(const mode of ['identify','maintain'])for(const reason of ['funds','storage','deployed','stale'])assert.doesNotMatch(fixerWorkshopReply({accepted:false,reason},mode),/Análisis terminado|Restauración terminada/);
});
test('local reaction is bound to the open market and cleared explicitly',()=>{
 const copy={textContent:''},dialog={open:true,dataset:{},querySelector:()=>copy},other={open:true,dataset:{},querySelector:()=>null};
 showFixerReaction(dialog,'Confirmado',{accepted:true});
 assert.equal(currentFixerReaction(dialog),'Confirmado');
 assert.equal(copy.textContent,'Confirmado');
 assert.equal(dialog.dataset.nexoReaction,'confirmed');
 assert.equal(currentFixerReaction(other),null);
 showFixerReaction(dialog,'Error',{accepted:false,reason:'storage'});
 assert.equal(dialog.dataset.nexoReaction,'refused');
 assert.equal(copy.textContent,'Error');
 clearFixerReaction(dialog);
 assert.equal(currentFixerReaction(dialog),null);
 assert.equal(dialog.dataset.nexoReaction,undefined);
 dialog.open=false;showFixerReaction(dialog,'No visible',{accepted:true});
 assert.equal(currentFixerReaction(dialog),null);
});
