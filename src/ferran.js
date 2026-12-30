import {HOME} from './worldMap.js';
// Ferran pays fair, says little and never says what he does for a living. The
// screens never say it either: only what he knows, what he cannot stand, and
// what the papers print the morning after.
export const FERRAN='Ferran',FERRAN_PHOTO='ferran-package';
export const FERRAN_JOBS=Object.freeze([
 {id:'ferran-box',scenario:'warehouse-expanded-v1',client:FERRAN,title:'Una caja que no llegó',brief:'Una caja salió de un depósito y no llegó a donde tenía que llegar. Dentro hay un expediente. No me contéis cómo lo habéis hecho. Y que no muera nadie.',minReputation:12,pay:240,tier:'street',requiresNoDead:true},
 {id:'ferran-folder',scenario:'villa-v1',client:FERRAN,title:'Veinte minutos',brief:'Una casa, un despacho, una carpeta. La patrulla pasa a y diez y no vuelve hasta la media. Entrad entonces. Todos los que hay dentro tienen que desayunar mañana.',minReputation:13,pay:270,tier:'street',requiresCompletedJob:'ferran-box',requiresNoDead:true},
 {id:'ferran-witness',scenario:'warehouse-v1',client:FERRAN,title:'El que se echó atrás',brief:'Iba a contar algo y de pronto ya no se acordaba. Lo tienen en el Archivo de un almacén. Sacadlo andando antes de que lo encuentren otros.',minReputation:14,pay:330,tier:'street',requiresCompletedJob:'ferran-folder',requiresNoDead:true,rescue:Object.freeze({id:'ferran-witness',name:'Testigo',x:17.5,y:10.5})},
 {id:FERRAN_PHOTO,scenario:'hotel-v1',client:FERRAN,title:'El paquete',brief:'En la Suite hay una carpeta. Traédmela y dejad en su sitio el paquete que os doy. Pesa un poco. No lo abráis.',minReputation:15,pay:480,requiresCompletedJob:'ferran-witness',requiresNoDead:true},
 {id:'ferran-report',scenario:'bank-v1',client:FERRAN,title:'Con mi letra',brief:'En la Cámara hay un informe con mi letra. No es lo que parece. Traedlo cerrado.',minReputation:15,pay:560,requiresCompletedJob:FERRAN_PHOTO,requiresSilence:true,requiresNoDead:true},
 {id:'ferran-last',scenario:'villa-v1',client:FERRAN,title:'El último favor',brief:'El hombre de esa casa y yo empezamos juntos. Guarda un expediente con los dos nombres. Esta vez me da igual quién desayune mañana.',minReputation:15,pay:760,requiresCompletedJob:'ferran-report',requiresSilence:true}
].map(Object.freeze));
export const ferranOffered=(job,record)=>!job.requiresSilence||record?.looseEnds?.[FERRAN_PHOTO]==='back';
// The street empties when he says it will.
export const PATROLS_LATE=3;
export const patrolsLate=job=>job?.client===FERRAN?PATROLS_LATE:0;
const FAVOUR=20,GRUDGE=35;
// Kept quiet, he loses a folder now and then. Squeezed, he may lose patience.
export function ferranHeat(heat,{job,record,run,success}){
 const choice=record?.looseEnds?.[FERRAN_PHOTO],since=record?.mercenary?.closed?.[FERRAN_PHOTO]?.run,city=HOME.city,next={...heat};let shift=0;
 if(choice==='back'&&job?.client===FERRAN&&success)shift=-FAVOUR;
 if(choice==='squeeze'&&run===since+2&&run%2===0)shift=GRUDGE;
 if(!shift)return heat;
 const v=Math.max(0,Math.min(100,(next[city]??0)+shift));if(v)next[city]=v;else delete next[city];return next;
}
// What gets printed. Nobody in it says why now.
const PRINTED=Object.freeze({
 'ferran-box':'Un juzgado de Barcelona reabre un caso archivado en primavera. Ha aparecido un expediente que se daba por perdido. Llegó en un sobre, sin remite.',
 'ferran-folder':'Detenido en su casa un conocido empresario. Los agentes llamaron a la puerta a las siete. Sabían en qué cajón mirar.',
 'ferran-witness':'El testigo que se retractó en marzo ha vuelto a declarar. En la foto, a su espalda, un hombre con gabardina azul tapa el objetivo con la mano.',
 [FERRAN_PHOTO]:'Detenido un huésped de un hotel del centro. En su habitación había un arma relacionada con dos casos antiguos. Asegura que no la ha visto en su vida.',
 'ferran-report':'Asuntos Internos cierra una investigación por falta de pruebas. No se han facilitado nombres.',
 'ferran-last':'Muere un caso de hace veinte años. El único expediente que quedaba no aparece. Un inspector se jubila mañana. No habrá acto.'
});
export const ferranPrint=(job,night)=>night?.success&&!night.police&&!(night.dead>0)&&Object.hasOwn(PRINTED,job?.id??'')?{from:'Tribunales',text:PRINTED[job.id],call:null}:null;
// Said once the photograph has been seen, by somebody who should know.
export const ferranNeighbour=record=>record?.looseEnds?.[FERRAN_PHOTO]?'«¿Ferran? Se sienta dos mesas más allá de la mía. Buen policía. Eso dice él.»':null;
