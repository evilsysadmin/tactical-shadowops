import {BETRAN_RECON_PRICE,betranReconJobs,betranReconMatches} from './betranRecon.js';
import {CHECK_PRICE,TIP_PRICE,ROAD_PRICE,RAID_AT,LOOKUPS,heatLevel,lookupsLeft,policeFile,roadFile} from './heat.js';
import {ferranNeighbour} from './ferran.js';
import {NAME_PRICE} from './framing.js';
import {knownRecord} from './economy.js';
import {HOT_RECORD} from './gunPast.js';
import {isWeaponIdentified} from './weaponInstances.js';
import {weaponDefinition} from './loadout.js';
import './copDesk.css';
// Police contacts only talk through an old bulletin board: an alias each, no
// face, and no more questions in a night than Internal Affairs would overlook.
const LINE='LA GARITA';
function board(make,state){
 const view=make('div','bbs'),bar=make('header','bbs-bar');bar.append(make('strong','',LINE),make('span','','nodo 3 · 2400 bps'),make('span','bbs-state',state));view.append(bar);return view;
}
// With the whole station after the crew, he has never logged in.
export function copSilent(make){
 const view=board(make,'sin portadora'),log=make('div','bbs-dead');
 for(const line of ['ATDT 93 ··· ·· ··','CONNECT 2400','/msg betran','*** betran no está conectado'])log.append(make('p','',line));
 log.append(make('p','bbs-mail','Buzón: 1 mensaje. Hace diez minutos.'),make('blockquote','','No escribáis aquí. Asuntos Internos ha pedido la lista de quién busca qué, y vuestra foto está en la pared. Cuando se enfríe, hablamos.'),make('p','bbs-gone','NO CARRIER'));
 view.append(log);return view;
}
export function copDesk({wallet,make,button,pieceArt,pages,greet,check,who,file,road,site}){
 const left=lookupsLeft(wallet),busy=wallet.issued>wallet.settled,view=board(make,'2 conectados'),trace=make('span','bbs-trace','rastro '+'▮'.repeat(LOOKUPS-left)+'▯'.repeat(left));
 trace.setAttribute('aria-label','Rastro: '+(LOOKUPS-left)+' de '+LOOKUPS);view.firstChild.append(trace);
 const screen=make('div','bbs-screen'),guns=make('section','bbs-numbers'),head=make('header'),nav=make('nav','broker-pages'),list=make('ul','broker-list bbs-list');
 nav.setAttribute('aria-label','Páginas de armas');head.append(make('h4','','Números de serie'),nav);
 const ask=(text,label,price,run,off=false)=>{const b=button('',run);b.className='bbs-ask';b.disabled=busy||off;b.setAttribute('aria-label',label+' por '+price+' euros');b.append(make('span','',text),make('strong','',price+' €'));return b;};
 // Newest first, and a line stays where it was once its number is known.
 const mine=(wallet.weaponInstances?.items??[]).filter(isWeaponIdentified),name=g=>g.nickname||weaponDefinition(g.model).name;
 for(const g of [...mine].sort((a,b)=>b.serial-a.serial)){
  const li=make('li','broker-row bbs-row'),stage=make('div','broker-piece'),copy=make('div'),record=knownRecord(wallet,g);stage.append(pieceArt({model:g.model,condition:g.condition,serial:g.serial}));copy.append(make('strong','',name(g)+' #'+g.serial));li.append(stage,copy);
  if(record){
   const stamp=make('b','bbs-record',record.level?record.level+'/10':'limpia');stamp.dataset.hot=String(record.level>=HOT_RECORD);stamp.setAttribute('aria-label',record.level?'Antecedentes '+record.level+' de 10':'Sin antecedentes');
   copy.append(make('p','bbs-tale',record.tale+(record.traced?' Y vuestros casquillos.':'')));li.dataset.checked='true';
   for(const clue of record.ballistics??[])copy.append(make('p','bbs-tale',clue.city+' · '+clue.left+' casquillo'+(clue.left===1?'':'s')+' relacionado'+(clue.left===1?'':'s')+' con este número.'));
   if(record.who)copy.append(make('p','bbs-owner',record.who));
   li.append(stamp);if(record.askable)li.append(ask('¿De quién era?','Preguntar de quién era '+name(g),NAME_PRICE,()=>who({serial:g.serial,price:NAME_PRICE}),!left));
  }else li.append(ask('Buscar','Buscar el número de '+name(g),CHECK_PRICE,()=>check({serial:g.serial,price:CHECK_PRICE}),!left));
  list.append(li);
 }
 if(!mine.length)list.append(make('li','broker-empty','Sin números que buscar.'));
 guns.append(head,list);
 const talk=make('section','bbs-talk'),rooms=make('nav','bbs-rooms'),thread=make('div','bbs-thread');rooms.setAttribute('aria-label','Conversaciones');thread.setAttribute('role','log');
 const says=(from,text)=>{const p=make('p');p.append(make('b','','<'+from+'>'),make('span','',' '+text));return p;};
 const sheet=(title,rows)=>{const box=make('div','bbs-file');box.append(make('h5','',title));for(const [k,v] of rows){const p=make('p');p.append(make('b','',k),make('span','',v));box.append(p);}return box;};
 const night=wallet.settled>0,abroad=roadFile(wallet);
 const talks={
  betran(){
   const out=[says('betran',greet)];
   if(night&&wallet.mercenary?.tip===wallet.settled){
    const f=policeFile(wallet);out.push(sheet('BCN_DILIGENCIAS.TXT',[
     ['Interés',f.level?f.level+' de 10':'Ninguno. Nadie pregunta por vosotros.'],
     ['Entrada',f.raid?'Orden firmada. '+f.raid+' % de que vengan cada noche que volváis así.':f.heat?'Sin orden. El juez la firma a partir de '+heatLevel(RAID_AT)+'.':'Sin motivo.'],
     ['Peritajes pendientes',String((wallet.ballisticEvidence??[]).filter(row=>row.matchAt>wallet.settled).length)],
     ['Casquillos',f.cases.length?f.cases.slice(0,3).map(name).join(', ')+(f.cases.length>3?' y '+(f.cases.length-3)+' más':''):'Nada que casar.'],
     ...(f.linked?[['Mismo grupo','Han unido lo de aquí con lo de '+f.linked.join(' y ')+'.']]:[]),
     ['Se enfría',f.quiet?f.quiet===1?'Con una noche en silencio.':'Con '+f.quiet+' noches en silencio.':'Ya está fría.']]),says('betran','Leedlo y borradlo.'));
   }else if(night)out.push(says('betran','Tengo lo que hay de vosotros en Barcelona.'),ask('Descargar BCN_DILIGENCIAS.TXT','Descargar lo que saben en Barcelona',TIP_PRICE,()=>file(TIP_PRICE)));
   if(site){
    const jobs=betranReconJobs(wallet),choices=make('select'),line=make('div','bbs-file');choices.setAttribute('aria-label','Emplazamiento para investigar');
    for(const job of jobs){const o=make('option','',job.title);o.value=job.id;o.disabled=betranReconMatches(wallet,job);choices.append(o);}
    if(jobs.length){line.append(make('h5','','EMPLAZAMIENTOS.TXT'),make('p','','Puedo buscar los planos de seguridad y el tiempo de respuesta de una instalación. Un vistazo, hasta vuestro próximo golpe.'),choices);const download=ask('Buscar planos','Investigar emplazamiento',BETRAN_RECON_PRICE,()=>site(choices.value,BETRAN_RECON_PRICE),!left||!choices.value);line.append(download);choices.onchange=()=>{download.disabled=busy||!left||!choices.value;};if(wallet.betranRecon)line.append(make('p','','Último archivo: '+(jobs.find(j=>j.id===wallet.betranRecon.jobId)?.title??wallet.betranRecon.scenario)));out.push(line);}
   }
   const aside=ferranNeighbour(wallet);if(aside)out.push(says('betran',aside.replace(/[«»]/g,'')));
   if(!left)out.push(says('betran','Tres números en una noche. Uno más y Asuntos Internos me pregunta para quién. Mañana.'));
   return out;
  },
  quiroga(){
   const out=[says('quiroga','Buenas noches. Guardia Civil, y hasta ahí puedo leer. Lo de fuera de Barcelona lo llevamos nosotros.')];
   if(wallet.mercenary?.road===wallet.settled)out.push(sheet('ATESTADOS.TXT',[...abroad.towns.slice(0,3).map(t=>[t.city,t.level+' de 10. '+(t.level>=7?'Los buscan de paisano.':t.level>=5?'Preguntan por ustedes.':t.level>=3?'Suenan en el cuartel.':'Un caso más en el montón.')]),['Mismo grupo',abroad.linked?'Sí. '+abroad.linked.join(' y ')+', en la misma carpeta.':'Nadie lo ha pensado todavía.']]),says('quiroga','Yo que ustedes trabajaría en otro sitio una temporada.'));
   else out.push(says('quiroga','Se habla de ustedes en '+abroad.towns.slice(0,3).map(t=>t.city).join(', ')+'.'),ask('Descargar ATESTADOS.TXT','Descargar lo que se sabe en el resto de España',ROAD_PRICE,()=>road(ROAD_PRICE)));
   return out;
  }
 };
 const open=id=>{pages.room=id;thread.replaceChildren(...talks[id](),make('i','bbs-cursor'));for(const b of rooms.children)b.setAttribute('aria-pressed',String(b.dataset.room===id));};
 for(const id of night&&abroad?['betran','quiroga']:['betran']){const b=button(id,()=>open(id));b.dataset.room=id;rooms.append(b);}
 open(pages.room==='quiroga'&&night&&abroad?'quiroga':'betran');talk.append(rooms,thread);screen.append(guns,talk);view.append(screen);
 return {view,counters:[[list,nav,pages]]};
}
