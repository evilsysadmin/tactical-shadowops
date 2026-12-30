import {HOME} from './worldMap.js';
// Some jobs bring home something nobody ordered. It lies on the table until
// the crew decides, and the client remembers what they did with it.
const END=(client,art,find,options)=>Object.freeze({client,art,find,options:Object.freeze(options.map(Object.freeze))});
export const LOOSE_ENDS=Object.freeze({
 'rook-docks':END('Rook','envelope','Pegado bajo el manifiesto venía un sobre. Dentro, billetes y una foto de Rook abrazado a un jefe de aduanas. Los dos sonríen demasiado.',[
  {id:'back',label:'Devolverle el sobre',money:0,reputation:2,after:'Rook lo pesa en la mano. Mira el cierre. No dice nada, y se le nota.'},
  {id:'keep',label:'Quedarnos el dinero',money:180,reputation:0,after:'Ciento ochenta euros. La foto arde bien.'},
  {id:'squeeze',label:'Venderle la foto',money:320,reputation:-3,after:'Rook paga sin regatear. Eso, viniendo de Rook, no es buena señal.'}]),
 'iris-consulate':END('Iris','passport','Entre los papeles de la valija hay un pasaporte con la cara de Iris, más joven, y un nombre que no es Iris.',[
  {id:'back',label:'Dárselo, sin preguntas',money:0,reputation:2,after:'Iris lo guarda sin abrirlo. «Gracias por no leerlo en voz alta.»'},
  {id:'keep',label:'Venderlo por ahí',money:240,reputation:0,after:'Un pasaporte limpio siempre tiene novio. Ya no está en la mesa.'},
  {id:'squeeze',label:'Ponerle precio a su nombre',money:450,reputation:-3,after:'El sobre llega a la hora exacta. Sin nota. Sin adiós.'}]),
 'cipher-bank-intel':END('Cipher','drive','En la caja había además una memoria con una cinta de carrocero: «NO BORRAR». Es la voz de Cipher. Sin distorsionar. Cantando.',[
  {id:'back',label:'Devolverla sin comentarios',money:0,reputation:2,after:'«¿La habéis escuchado?» «No.» «Bien.» Una pausa. «Era un cumpleaños.»'},
  {id:'keep',label:'Venderla a un curioso',money:260,reputation:0,after:'Alguien en algún foro acaba de tener el mejor día de su vida.'},
  {id:'squeeze',label:'Cobrar por el silencio',money:500,reputation:-3,after:'La transferencia llega en cuatro segundos. La línea se queda abierta otros diez.'}]),
 'ferran-package':END('Ferran','photo','En la carpeta hay una foto de una cena de Navidad. El tercero por la izquierda es Ferran, con más pelo. Por detrás, a bolígrafo: «Comisaría, 2009. Todos.»',[
  {id:'back',label:'Guardarla y no decir nada',money:0,reputation:0,heat:-20,after:'La foto vuelve a la carpeta. Ferran cuenta las hojas delante de vosotros. Las cuenta dos veces.'},
  {id:'keep',label:'Vender su nombre',money:1400,reputation:-2,heat:45,after:'Pagan en billetes usados. A la semana, su teléfono ya no existe. El vuestro no para de sonar.'},
  {id:'squeeze',label:'Enseñársela',money:450,reputation:0,after:'Ferran la mira un rato largo. Paga. «Salgo bien», dice.'}])
});
const words=Object.freeze({
 Rook:{back:'Me llegó el sobre. Cerrado. Eso ya no lo hace nadie. Sentaos, que hay trabajo.',keep:'En el muelle faltaba un sobre. Se caería al agua, ¿no? Pues eso. Al agua.',squeeze:'Pagué la foto. Espero que la hayáis quemado. Vamos a lo nuestro.'},
 Iris:{back:'Hay cosas que no se olvidan, y lo del pasaporte es una. Tengo algo para vosotros.',keep:'Me han enseñado un pasaporte que me sonaba mucho. No hace falta que digáis nada.',squeeze:'Ya no os debo nada. Leed las condiciones y ceñíos a ellas.'},
 Ferran:{back:'En aquella carpeta faltaba o no faltaba algo. No lo quiero saber. Tengo otra cosa.',keep:'...',squeeze:'Ya os pagué.'},
 Cipher:{back:'No habéis vuelto a mencionar la grabación. Se agradece. Siguiente asunto.',keep:'Circula una canción por la red. Voy a hacer como que no sé de dónde ha salido.',squeeze:'Esta conversación se está grabando. Como la otra. Empecemos.'}
});
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
export function normalizeLooseEnds(value){
 const out={};if(value&&typeof value==='object'&&!Array.isArray(value))for(const id of Object.keys(LOOSE_ENDS))if(has(value,id)&&LOOSE_ENDS[id].options.some(o=>o.id===value[id]))out[id]=value[id];
 return out;
}
// Only what last night's job brought home; it does not wait for ever.
export function looseEnd(wallet){
 if(!wallet||wallet.issued!==wallet.settled)return null;
 const id=Object.keys(LOOSE_ENDS).find(k=>{const c=wallet.mercenary?.closed?.[k];return c?.success===true&&c.run===wallet.settled&&!has(wallet.looseEnds??{},k);});
 return id?{id,...LOOSE_ENDS[id]}:null;
}
function warmer(heat,by){const next={...heat},v=Math.max(0,Math.min(100,(next[HOME.city]??0)+by));if(v)next[HOME.city]=v;else delete next[HOME.city];return next;}
export function settleLooseEnd(wallet,id,choice){
 const end=looseEnd(wallet),option=end?.id===id?end.options.find(o=>o.id===choice):null;
 if(!option)return {accepted:false,reason:'gone',record:wallet};
 const reputation=Math.max(0,Math.min(100,(wallet.mercenary.reputation??0)+option.reputation));
 return {accepted:true,after:option.after,money:option.money,record:{...wallet,balance:wallet.balance+option.money,mercenary:{...wallet.mercenary,reputation,...(option.heat?{heat:warmer(wallet.mercenary.heat,option.heat)}:{})},looseEnds:{...wallet.looseEnds,[id]:choice}}};
}
// The first thing that client says the next time, while it is still fresh.
export function looseEndWord(wallet,client,lastJob){
 const choice=has(LOOSE_ENDS,lastJob)&&LOOSE_ENDS[lastJob].client===client?wallet?.looseEnds?.[lastJob]:null;
 return choice&&has(words,client)?words[client][choice]??null:null;
}
