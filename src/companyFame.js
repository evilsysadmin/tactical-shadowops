// How the trade talks about the company. Only noisy work starts a record:
// clients remember the last few operations, not every one ever run.
export const FAME_WINDOW=5,BRUTE_AT=3;
const CONDUCT=new Set(['loud','plain','quiet']);
// Seen for a moment, but nobody shot, nobody died and no alarm went off: that
// is still told as fine work. Being seen only costs the clean extraction.
export const tidy=report=>report?.clean===true||report?.success===true&&report.shots===0&&report.alarm!==true&&!(report.dead>0)&&!(report.finished>0);
export function missionConduct(report){
 const n=v=>Number.isFinite(v)&&v>0?v:0;
 // Nobody forgets who shoots people on the floor, however quietly.
 if(n(report?.finished))return 'loud';
 if(tidy(report))return 'quiet';
 return n(report?.shots)>=8||n(report?.neutralized)-n(report?.takedowns)>=3?'loud':'plain';
}
const loud=list=>list.filter(c=>c==='loud').length;
// Newest first. Once nothing noisy is left in memory, the record disappears.
export function normalizeConduct(raw){
 const list=Array.isArray(raw)?raw.filter(c=>CONDUCT.has(c)).slice(0,FAME_WINDOW):[];
 return loud(list)?list:[];
}
export const isBrute=list=>loud(normalizeConduct(list))>=BRUTE_AT;
// Fine work from somebody known for noise is news: it also wipes the two
// oldest noisy entries, so two such nights are enough to lose the name.
export function recordConduct(list,report){
 // Sent to a war as enforcers: making noise there is the job, not a habit.
 if(report?.combatZone===true||report?.siege===true)return normalizeConduct(list);
 const next=[missionConduct(report),...normalizeConduct(list)];
 if(isBrute(list)&&next[0]==='quiet')for(let i=0;i<2;i++){const at=next.lastIndexOf('loud');if(at>=0)next.splice(at,1);}
 return normalizeConduct(next);
}
// Every third settled operation somebody quieter happens to be busy.
export const redemptionDue=settled=>Number.isSafeInteger(settled)&&settled%3===2;
// The last night is still being talked about: somebody known for noise did it
// clean, or the quiet ones brought the house down. More of the same is offered
// while it is fresh.
export const ENCORE_RUNS=3;
const ENCORES=Object.freeze({gentle:['Rook','Iris','Cipher','Mantis'],loud:['Rook','Mantis']});
export function normalizeEncore(raw,settled){
 return raw&&Object.hasOwn(ENCORES,raw.kind??'')&&ENCORES[raw.kind].includes(raw.client)&&Number.isSafeInteger(raw.run)&&raw.run>0&&raw.run<=settled&&settled-raw.run<ENCORE_RUNS?{kind:raw.kind,client:raw.client,run:raw.run}:null;
}
export function encoreAfter({brute,ghosts,asked,job,report,success,run}){
 if(job?.odd||asked||report?.combatZone===true||report?.siege===true)return null;
 if(brute&&success&&tidy(report))return normalizeEncore({kind:'gentle',client:job.client,run},run);
 return ghosts&&missionConduct(report)==='loud'?{kind:'loud',client:job.client==='Mantis'?'Mantis':'Rook',run}:null;
}
const LINES=Object.freeze({
 'again-gentle':{
  Rook:['Me sorprendisteis para bien en el último encargo. No me lo esperaba de vosotros. Así que aquí tenéis más.'],
  Iris:['Os debo una disculpa: anoche no se despertó nadie. Tengo otro igual de delicado, y esta vez sois mi primera opción.'],
  Cipher:['El último dato no encajaba con vuestro historial. Me gusta. Vamos a repetir la medición.'],
  Mantis:['Se ha corregido vuestro informe. El cliente solicita al mismo equipo, con los mismos modales.']
 },
 'again-loud':{
  Rook:['Pensaba que erais finos. Ya veo que también podéis ser unos bestias. Pues ahora necesito unos bestias.'],
  Mantis:['Os teníamos archivados como discretos. Lo de anoche obliga a abrir otra carpeta. Resulta que hay demanda.']
 },
 loud:{
  Rook:['Como sois unos bestias, necesito vuestros servicios. Para esto no me sirve nadie con modales.','Me han contado cómo dejáis los sitios. Perfecto: este quiero que lo dejéis así.','Podría llamar a alguien discreto. Pero hoy no quiero discreción, os quiero a vosotros.','De otros me cuentan cómo entraron. De vosotros me cuentan cómo quedó.'],
  Mantis:['Vuestra falta de sutileza está documentada. En esta ocasión es un requisito.','El informe os describe como “desproporcionados”. Es justo el perfil que buscamos.','Hemos leído las quejas sobre vosotros. Son excelentes referencias.']
 },
 gentle:{
  Rook:['Sois unos bestias. Pero esto pide finura y no tengo a nadie más, por desgracia. ¿Sabréis comportaros? Aquí no quiero ruido.'],
  Iris:['Sé cómo trabajáis y no me gusta. Pero solo quedáis vosotros. Entrad de puntillas y habladme de otra manera a la vuelta.']
 },
 message:{
  Rook:['Ya sé que lo vuestro es que nadie se entere. Hoy no me sirve. Quiero que se enteren todos. Alto y claro. A la cabeza.'],
  Mantis:['Vuestra discreción es impecable y, en esta ocasión, un inconveniente. El cliente quiere que se note.']
 },
 redemption:{
  Rook:['No erais mi primera opción, que sois unos brutos. Pero el que sabía hacerlo está ocupado.','El fino está de viaje, así que os toca. No me rompáis nada.'],
  Mantis:['No figurabais en la lista inicial. El candidato adecuado no está disponible. Procurad no confirmar el informe.','Contratación excepcional por falta de alternativas. Se valorará la discreción.'],
  Iris:['Seré sincera: no sois mi primera opción. Quien debía hacerlo está ocupado. Demostrad que me equivoco.','Me han desaconsejado llamaros. No tengo a nadie más. Entrad y salid sin ruido.'],
  Cipher:['Los datos dicen que sois unos brutos. Mi contacto habitual no responde. Dadme un dato distinto.','Segunda opción, por descarte. Una extracción limpia corregiría vuestro historial.']
 }
});
// Two offers from one client side by side should not say the same thing.
const siblings=job=>job.line??0;
export function fameNote(record,job){
 if(!job||!job.message&&!job.encore&&!isBrute(record?.mercenary?.conduct)||job.branch||job.combat||job.plan||job.odd)return null;
 const kind=job.encore?'again-'+job.encore:job.message?'message':job.gentle?'gentle':job.brute?'loud':'redemption',lines=LINES[kind][job.client];
 return lines?{kind,text:lines[((Number.isSafeInteger(record.settled)?record.settled:0)+siblings(job))%lines.length]}:null;
}
export function fameElement(record,job,doc){
 const note=fameNote(record,job);if(!note)return null;
 const p=doc.createElement('p');p.className='contract-fame';p.dataset.fame=note.kind;p.textContent='«'+note.text+'»';return p;
}
