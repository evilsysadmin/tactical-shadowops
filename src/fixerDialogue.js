// Fictional character dialogue based exclusively on the current game wallet
// and actual transaction results. No network, randomness or fabricated history.
export function fixerGreeting(wallet){
 const balance=wallet?.balance;
 if(!Number.isSafeInteger(balance)||balance<0)return '«El terminal no confirma el saldo. Primero las cuentas, luego hablamos.»';
 if(balance===0)return '«Tu tesorería ha alcanzado un nivel de sigilo admirable. Ni un crédito a la vista.»';
 if(balance<150)return '«Presupuesto ajustado. A estas alturas, hasta el café es una inversión estratégica.»';
 if(balance>=1500)return '«Veo que hay fondos. No confundas poder comprar con necesitar comprar.»';
 return '«Bienvenido. Compara el equipo, prepara la escuadra y conserva algo de margen.»';
}
export function fixerTradeReply(result,kind,name){
 if(result?.accepted===true){
  if(kind==='sell')return '«'+name+': venta registrada. La depreciación no entiende de sentimentalismos.»';
  if(kind==='buy')return '«'+name+': compra registrada. Ya figura en tu inventario.»';
 }
 if(result?.reason==='funds')return '«La contabilidad acaba de neutralizar tu solicitud.»';
 if(result?.reason==='storage')return '«No puedo confirmar el registro. No se ha cerrado la operación.»';
 if(result?.reason==='equipped')return '«Está asignado a la escuadra. Retíralo del equipo primero.»';
 return '«Operación no disponible. Revisa el inventario.»';
}
