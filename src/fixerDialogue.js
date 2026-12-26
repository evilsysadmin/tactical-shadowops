import {specialOfferAccessible,SPECIAL_EDITION} from './nexoSpecialEdition.js';
import {weaponDefinition} from './loadout.js';
import {normalizeNexoReputation,nexoTrustTier,nexoAccessTier} from './nexoReputation.js';
// Fictional character dialogue based exclusively on the current game wallet
// and actual transaction results. No network, randomness or fabricated history.
// Reputation copy uses only recorded outcomes and the canonical access policy.
// A good greeting is not a promise of stock or an invented delivery.
export function fixerReputationGreeting(wallet){
 if(wallet?.nexoReputation?.version!==1)return null;
 const state=normalizeNexoReputation(wallet.nexoReputation),tier=nexoTrustTier(state),access=nexoAccessTier(state);
 if(state.legacy&&state.recent.length<5&&access===3)return '«Mantengo las condiciones comerciales por ahora. Veremos cómo salen los próximos encargos.»';
 const recent=state.recent,failures=recent.filter(n=>n===0).length;
 if(failures>=3)return '«'+failures+' operaciones fallidas de las últimas '+recent.length+'. No voy a comprometer mis contactos por una mala racha. Primero recuperad mi confianza.»';
 if(!recent.length)return '«Todavía no sé cómo trabajáis. De momento, os lleváis lo básico. Los contactos buenos no se regalan.»';
 if(recent.at(-1)===0)return '«La última operación salió mal. Quiero resultados, no explicaciones. El material reservado tendrá que esperar si esto sigue así.»';
 if(recent.at(-1)===1)return '«Habéis salido de una operación complicada. Bien. Pero necesito algo más que sobrevivir para abrir ciertas puertas.»';
 if(tier===3)return '«Con vuestra trayectoria puedo llamar a proveedores más discretos. Mirad qué tengo hoy; lo bueno no siempre llega.»';
 if(tier===2)return '«Ya sé que puedo contar con vosotros. Consultad el mostrador; puedo mover material más especializado.»';
 if(tier===1)return '«Empezáis a demostrar que sabéis trabajar. Voy ampliando las opciones, según lo que consiga.»';
 return '«Un buen resultado es un comienzo, no una garantía. Seguid así y hablaremos de otro material.»';
}
export function fixerGreeting(wallet){
 const balance=wallet?.balance;
 if(!Number.isSafeInteger(balance)||balance<0)return '«El terminal no confirma el saldo. Primero las cuentas, luego hablamos.»';
 if(balance===0)return '«Tu tesorería ha alcanzado un nivel de sigilo admirable. Ni un crédito a la vista.»';
 if(specialOfferAccessible(wallet)){
  const weapon=weaponDefinition(wallet.nexoSpecialOffer.model),counter=weapon?.category==='smgs'?'subfusiles':'pistolas';
  if(weapon)return '«Tengo un '+weapon.name+' · '+SPECIAL_EDITION.name+' en el mostrador de '+counter+'. Un solo ejemplar. Esto no me llega todos los días.»';
 }
 const reputationLine=fixerReputationGreeting(wallet);if(reputationLine)return reputationLine;
 if(balance<150)return '«Presupuesto ajustado. A estas alturas, hasta el café es una inversión estratégica.»';
 if(balance>=1500)return '«Veo que hay fondos. No confundas poder comprar con necesitar comprar.»';
 return '«Género de los setenta y los ochenta. Más kilómetros que un utilitario del 72, pero arranca. Casi siempre.»';
}
export function fixerTradeReply(result,kind,name){
 if(result?.accepted===true){
  if(kind==='sell')return '«'+name+': venta registrada. La depreciación no entiende de sentimentalismos.»';
  if(kind==='buy')return '«'+name+': compra registrada. Ya figura en tu inventario.»';
 }
 if(result?.reason==='reputation')return '«No es cuestión de créditos. Ese material pasa por contactos que no arriesgo con cualquiera.»';
 if(result?.reason==='sold-out')return '«No queda en el mostrador. No te prometo una fecha para la próxima entrega.»';
 if(result?.reason==='funds')return '«La contabilidad acaba de neutralizar tu solicitud.»';
 if(result?.reason==='storage')return '«No puedo confirmar el registro. No se ha cerrado la operación.»';
 if(result?.reason==='rare-unit')return '«Ese ejemplar merece una tasación individual. No voy a meterlo en un lote de material corriente.»';
 if(result?.reason==='minimum-kit')return '«No os voy a comprar la última dotación útil. Necesito clientes que vuelvan de sus encargos.»';
 if(result?.reason==='equipped')return '«Está asignado a la escuadra. Retíralo del equipo primero.»';
 return '«Operación no disponible. Revisa el inventario.»';
}

/** Service-specific lines never guess at hidden equipment, clients or outcomes. */
export function fixerServiceGreeting(wallet,mode,rows){
 if(mode==='trade')return fixerGreeting(wallet);
 if(!Number.isSafeInteger(wallet?.balance)||wallet.balance<0)return fixerGreeting(wallet);
 if(mode==='contracts')return wallet.balance===0
  ?'«Sin créditos, un contrato puede ser una oportunidad. Lee las condiciones antes de firmar.»'
  :'«Tengo clientes que pagan por resolver problemas. Otros pagan por crearlos. Lee la letra pequeña.»';
 if(mode!=='identify'&&mode!=='maintain')return fixerGreeting(wallet);
 const inspecting=mode==='identify';
 if(!Array.isArray(rows))return inspecting?'«Déjalo sobre la mesa. Primero, averigüemos qué es.»':'«El desgaste se paga aquí o sobre el terreno.»';
 if(rows.length===0)return inspecting?'«Nada pendiente en el banco de análisis. Tráeme algo interesante.»':'«Nada pendiente de mantenimiento. El banco de trabajo agradece el descanso.»';
 if(rows.every(row=>row.reason==='funds'))return '«Tengo el equipo y las herramientas. Parece que nos falta un pequeño detalle: los créditos.»';
 return inspecting?'«Déjalo sobre la mesa. Primero, averigüemos qué es. Las suposiciones salen caras.»':'«Vamos a revisar ese material. Sale más barato que descubrir una avería en mitad de un encargo.»';
}

// Local to the open market. A completed interaction owns the visible line
// until the player changes destination or closes the market.
const reactions=new WeakMap();
export function currentFixerReaction(dialog){return dialog?reactions.get(dialog)??null:null;}
export function clearFixerReaction(dialog){
 if(!dialog)return;
 reactions.delete(dialog);delete dialog.dataset.nexoReaction;
}
export function showFixerReaction(dialog,line,result){
 if(!dialog?.open||typeof line!=='string'||!line)return;
 const tone=result?.accepted===true?'confirmed':'refused';
 reactions.set(dialog,line);dialog.dataset.nexoReaction=tone;
 const copy=dialog.querySelector('.fixer-terminal p:not([hidden])');
 if(copy&&copy.textContent!==line)copy.textContent=line;
}
export function fixerWorkshopReply(result,mode){
 if(result?.accepted===true){
  if(mode==='identify')return '«Análisis terminado. Ahora sabes lo que tienes entre manos.»';
  if(mode==='maintain'&&result?.botched)return '«Se ha partido una pieza. Pasa. La factura es la misma.»';
 if(mode==='maintain')return '«Restauración terminada. Prefiero arreglar el material aquí que recogerlo del suelo.»';
 }
 if(result?.reason==='funds')return '«Las herramientas están listas. La caja, por lo visto, no.»';
 if(result?.reason==='storage')return '«No puedo confirmar el registro del servicio. Comprueba el material antes de insistir.»';
 if(result?.reason==='deployed')return '«Ese material está reservado para una operación.»';
 return '«No he podido completar el servicio. Revisa el material.»';
}
