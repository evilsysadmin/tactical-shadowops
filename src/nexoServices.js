import {contractConversation} from './contractConversation.js';
import {createClientHistory} from './mercenaryDossiers.js';
import {createClientPortrait} from './clientPortraits.js';
import {clientMemoryVoice} from './clientMemoryVoice.js';
import {fixerServiceGreeting} from './fixerDialogue.js';
import {contractRequirements} from './mercenaryContractRequirements.js';
import {helixDossier,HELIX_CHOICES,helixClientRelationship,HELIX_FOLLOWUPS} from './mercenaryNarrative.js';
import {advanceQuote} from './mercenaryAdvances.js';
import {sideJobOffers,sideJobQuote,sideJobClosure,closedSideJobFiles} from './mercenarySideJobs.js';
import {mercenaryBoard} from './mercenaryCampaign.js';
import {readCampaign} from './campaign.js';
import {gameStorage} from './accountStorage.js';
import {validateWeaponInstances,isWeaponIdentified,weaponConditionLabel} from './weaponInstances.js';
import {identificationQuote} from './equipmentIdentification.js';
import {maintenanceQuote} from './equipmentMaintenance.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {weaponDefinition} from './loadout.js';
import {createCatalogWeaponArt} from './weaponArt.js';

// Quotes are computed by the same transaction contract as the squad store.
// Unknown units never expose hidden model or condition via maintenance pricing.
export function nexoServiceRows(wallet,mode){
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return [];
 if(mode!=='identify'&&mode!=='maintain')return [];
 return ledger.items.filter(unit=>mode==='identify'?!isWeaponIdentified(unit):isWeaponIdentified(unit)&&unit.condition<100).map(unit=>{
  if(mode==='identify'){
   const quote=identificationQuote(wallet,unit.serial);
   return {serial:unit.serial,label:unanalysedWeaponLabel(unit.model,unit.markingVisibility),artModel:visibleWeaponArtModel(unit.model,unit.markingVisibility),cost:quote.cost,ok:quote.ok,reason:quote.reason};
  }
  const quote=maintenanceQuote(wallet,unit.serial);
  return {serial:unit.serial,label:weaponDefinition(unit.model)?.name??'Equipo identificado',artModel:unit.model,condition:unit.condition,cost:quote.cost,ok:quote.ok,reason:quote.reason};
 });
}
// The wallet provides verified settlement history. Completion measures our
// performance; it does not establish whether the client is trustworthy.
export function nexoClientHistoryLabel(wallet,client){
 const clients=wallet?.mercenary?.clients;
 const row=clients&&Object.hasOwn(clients,client)?clients[client]:null;
 if(!row||!Number.isSafeInteger(row.attempts)||row.attempts<1||
    !Number.isSafeInteger(row.completed)||row.completed<0||row.completed>row.attempts)
  return 'Sin historial registrado · Fiabilidad desconocida';
 const last=row.recent?.[0];
 const paid=last?.success===true&&Number.isSafeInteger(last.paid)&&last.paid>=0
  ?' · Último encargo: '+last.paid+' CR cobrados'
  :last?.success===false?' · Último encargo fallido':'';
 return 'Historial: '+row.completed+'/'+row.attempts+' completados'+paid+' · Fiabilidad del cliente sin evaluar';
}
const modes=[['trade','Compraventa'],['identify','Identificación'],['maintain','Mantenimiento'],['contracts','Encargos']];
const serviceScenes={
 identify:['BANCO DE ANÁLISIS','Sin identificar, el material es una incógnita.'],
 maintain:['TALLER DE NEXO','El desgaste se paga aquí o sobre el terreno.'],
 contracts:['BLACK LEDGER','Expedientes, clientes y condiciones de cada encargo.']
};
const reasons={funds:'Fondos insuficientes',deployed:'Reservado en una operación','invalid-ledger':'Inventario no disponible',stale:'El equipo ha cambiado',storage:'No se pudo guardar'};
// A receipt is derived only from a successfully committed, identified unit.
export function nexoServiceReceipt(result,serial,mode){
 if(!result?.accepted)return reasons[result?.reason]??'Servicio no disponible';
 const fallback='Servicio completado · '+result.cost+' CR';
 const wallet=result.record,ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return fallback;
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!isWeaponIdentified(unit))return fallback;
 const label=weaponDefinition(unit.model)?.name??'Equipo identificado';
 const action=mode==='identify'?'Identificado':'Restaurado';
 return action+' · '+label+' · Unidad #'+serial+' · '+unit.condition+'/100 ('+weaponConditionLabel(unit.condition)+') · '+result.cost+' CR abonados';
}
export function createNexoServices(dialog,{getWallet,allowed,identify,maintain,onChange,openMain,openSide,getRecovery,grantAdvance,cancelAdvance,recoverAdvance,chooseHelix}){
 const doc=dialog.ownerDocument,nav=doc.createElement('nav'),panel=doc.createElement('div'),status=doc.createElement('p'),list=doc.createElement('div');
 nav.className='nexo-service-nav';nav.setAttribute('aria-label','Servicios de NEXO');
 panel.className='nexo-service-panel';panel.hidden=true;
 status.className='nexo-service-status';status.setAttribute('role','status');
 list.className='nexo-service-list';
 const scene=doc.createElement('header'),sceneTitle=doc.createElement('h3'),sceneLine=doc.createElement('p');
 scene.className='nexo-scene-heading';scene.append(sceneTitle,sceneLine);
 panel.append(scene,status,list);
 dialog.querySelector('.fixer-terminal').after(nav,panel);
 // Keep trade receipts isolated from the service dialogue: armory refreshes
 // may update the original paragraph even while another service is open.
 const tradeDialogue=dialog.querySelector('.fixer-terminal p');
 const serviceDialogue=doc.createElement('p');
 serviceDialogue.hidden=true;
 serviceDialogue.setAttribute('aria-live','polite');
 tradeDialogue?.after(serviceDialogue);
 function sayService(wallet,rows){
  const line=fixerServiceGreeting(wallet,mode,rows);
  if(serviceDialogue.textContent!==line)serviceDialogue.textContent=line;
 }
 const tradeNodes=[...dialog.children].filter(e=>e.matches('.market-category-nav,#market-category,.fixer-toolbar,#market-status,#market-stock,#market-accessories,#market-list,small'));
 for(const node of tradeNodes)node.dataset.nexoTrade='';
 // Independent counters replace the expanding accordion layout. Native details
 // retain their existing toggle/refresh contract, but navigation owns open state.
 const counterNav=doc.createElement('nav');
 counterNav.className='nexo-counter-nav';counterNav.dataset.nexoTrade='';
 counterNav.setAttribute('aria-label','Mostradores de Nexo');
 panel.after(counterNav);
 const counterButtons=new Map();
 const counterPanels={accessories:dialog.querySelector('#market-accessories'),stock:dialog.querySelector('#market-stock')};
 function selectCounter(next){
  dialog.dataset.nexoCounter=next;
  for(const [id,button] of counterButtons)button.setAttribute('aria-pressed',String(id===next));
  for(const [id,details] of Object.entries(counterPanels))if(details)details.open=next===id;
 }
 for(const [id,label] of [['weapons','Armería'],['accessories','Accesorios'],['stock','Almacén']]){
  if(id!=='weapons'&&!counterPanels[id])continue;
  const button=doc.createElement('button');button.type='button';button.dataset.nexoCounter=id;button.textContent=label;
  button.onclick=()=>selectCounter(id);counterButtons.set(id,button);counterNav.append(button);
 }
 selectCounter('weapons');
 let mode='trade',signature='',selectedFile=null,contact=null,topic='brief';
 // The folder index and open document are only presentation. Keep every
 // existing authorization, quote and launch handler on its original card.
 function mountContractFiles(){
  const files=[...list.querySelectorAll('article[data-nexo-dossier]')];
  if(!files.length)return;
  const keys=files.map(file=>file.dataset.closedJob?'closed:'+file.dataset.closedJob:file.dataset.sideJob?'job:'+file.dataset.sideJob:file.dataset.nexoDossier);
  let index=keys.indexOf(selectedFile);
  if(index<0)index=Math.max(0,keys.indexOf('funding'));
  const shelf=doc.createElement('nav');shelf.className='nexo-file-index';shelf.setAttribute('aria-label','Archivo de encargos');
  const label=doc.createElement('label');label.textContent='ARCHIVO / EXPEDIENTES';
  const picker=doc.createElement('select');picker.setAttribute('aria-label','Elegir expediente');
  const prev=doc.createElement('button'),next=doc.createElement('button'),position=doc.createElement('output');
  prev.type=next.type='button';prev.textContent='‹';next.textContent='›';
  prev.setAttribute('aria-label','Expediente anterior');next.setAttribute('aria-label','Expediente siguiente');
  position.setAttribute('aria-live','polite');
  for(const [i,file] of files.entries()){
   const option=doc.createElement('option');option.value=keys[i];
   option.textContent=String(i+1).padStart(2,'0')+' · '+(file.dataset.closedJob?'ARCHIVADO · ':'')+(file.querySelector('strong')?.textContent||'Expediente');picker.append(option);
  }
  function show(i){
   if(i<0||i>=files.length)return;
   index=i;selectedFile=keys[i];picker.value=selectedFile;
   files.forEach((file,j)=>{file.hidden=i!==j;});
   prev.disabled=i===0;next.disabled=i===files.length-1;
   position.textContent=String(i+1).padStart(2,'0')+' / '+String(files.length).padStart(2,'0');
  }
  prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  picker.onchange=()=>show(keys.indexOf(picker.value));
  label.append(picker);shelf.append(label,prev,position,next);list.prepend(shelf);show(index);
 }
 const buttons=new Map();
 function refresh(){
  if(mode==='trade')return;
  if(mode==='contracts'){
   let board,wallet,offers=[];
   try{wallet=getWallet();board=mercenaryBoard(readCampaign(gameStorage()),wallet);offers=sideJobOffers(wallet);}catch{board=null;}
   sayService(wallet);
   const enabled=allowed(),finance=wallet?.mercenaryFinance,advance=finance?.advance,recovery=advance?.run!=null?getRecovery?.():null;
   const dossier=helixDossier(wallet),relationships=['Mantis','Cipher'].map(client=>({client,relationship:helixClientRelationship(wallet,client)}));
   if(contact&&(!offers.some(j=>j.id===contact)||advance)){contact=null;topic='brief';}
   const stamp=JSON.stringify([contact,topic,board,offers,enabled,wallet?.mercenary?.reputation??0,wallet?.mercenary?.clients??null,finance,recovery,dossier,relationships,wallet?.mercenary?.closed??null]);if(signature===stamp)return;signature=stamp;
   list.replaceChildren();
   if(contact){renderConversation(wallet,enabled);return;}
   const card=doc.createElement('article');card.className='nexo-service-item';card.dataset.nexoDossier='main';
   const tag=doc.createElement('small');tag.textContent='CANAL RESERVADO · BLACK LEDGER';
   const name=doc.createElement('strong');
   const brief=doc.createElement('p');
   const note=doc.createElement('small');
   if(!board){name.textContent='Canal no disponible';brief.textContent='No se ha podido consultar el expediente.';}
   else if(board.kind==='main'||board.kind==='followup'){
    name.textContent=board.title;brief.textContent=board.brief;
    note.textContent=(board.kind==='main'?'Trama principal · ':'Seguimiento · ')+'Despliegue desde Operaciones';
   }else{
    name.textContent=board.kind==='decision'?'Decisión pendiente':'Expediente cerrado';
    brief.textContent=board.kind==='decision'?'Elige el destino de las pruebas desde la campaña.':'No hay más encargos de la trama disponibles.';
   }
   status.textContent=board?.balance!=null?'Fondos disponibles · '+board.balance+' CR · Reputación '+(wallet?.mercenary?.reputation??0)+'/100'+(finance?.debt?' · Deuda: '+finance.debt+' CR':''):'';
   card.append(tag,name,brief,note);
   if(board&&(board.kind==='main'||board.kind==='followup')&&openMain){const button=doc.createElement('button');button.type='button';button.textContent='Abrir expediente';button.dataset.nexoMain='';button.disabled=!enabled||!!advance;button.onclick=()=>{if(allowed()&&!getWallet().mercenaryFinance?.advance)openMain(board.kind);};card.append(button);}
   list.append(card);
   if(dossier){
    const file=doc.createElement('article');file.className='nexo-service-item';file.dataset.helixDossier='';file.dataset.nexoDossier='intelligence';
    const channel=doc.createElement('small');channel.textContent='INTELIGENCIA RECUPERADA · HELIX';
    const title=doc.createElement('strong');title.textContent=dossier.title;
    const message=doc.createElement('p');message.textContent=dossier.message;
    file.append(channel,title,message);
    if(dossier.choice){
     const job=HELIX_FOLLOWUPS.find(j=>j.branch===dossier.choice),closed=job&&sideJobClosure(wallet,job.id);
     const result=doc.createElement('small');result.textContent='Decisión registrada: '+HELIX_CHOICES.find(c=>c.id===dossier.choice).label+(dossier.completedRun?' · Cadena completada':closed?' · Continuación cerrada sin éxito':' · Continuación disponible en Encargos');file.append(result);
    }else{
     const note=doc.createElement('p');note.textContent='El pago original no cambia. Decide el destino de la copia adicional; esta decisión es permanente.';file.append(note);
     for(const choice of dossier.choices){
      const detail=doc.createElement('small');detail.textContent=choice.detail;
      const button=doc.createElement('button');button.type='button';button.dataset.helixChoice=choice.id;button.textContent=choice.label;
      button.disabled=!enabled||!chooseHelix;button.onclick=()=>{if(!allowed()||!chooseHelix)return;const result=chooseHelix(dossier.run,choice.id,choice.label);signature='';refresh();onChange();status.textContent=result.accepted?'Decisión registrada':'Decisión no registrada';};
      file.append(detail,button);
     }
    }
    if(dossier.completedRun)for(const {client,relationship} of relationships){
     if(!relationship?.message)continue;
     const reply=doc.createElement('p');reply.dataset.helixReply=client;
     reply.textContent=client+' · «'+relationship.message+'»';file.append(reply);
    }
    list.append(file);
   }
   if(advance){
    const funding=doc.createElement('article');funding.className='nexo-service-item';funding.dataset.fundedJob=advance.id;funding.dataset.nexoDossier='funding';
    const label=doc.createElement('strong');label.textContent='Anticipo pendiente · '+advance.amount+' CR';
    const note=doc.createElement('p');note.textContent=advance.run===null?'Debes desplegar el encargo financiado o cancelar el anticipo.':'Operación financiada en curso. Reanuda el expediente o liquida la misión si su guardado ha desaparecido.';
    const resume=doc.createElement('button');resume.type='button';resume.textContent=advance.run===null?'Preparar encargo financiado':'Reanudar expediente';resume.dataset.nexoFundedResume=advance.id;resume.disabled=!enabled||!openSide;resume.onclick=()=>{if(allowed()&&openSide)openSide(advance.id);};
    funding.append(label,note,resume);
    if(advance.run===null&&cancelAdvance){
     const cancel=doc.createElement('button');cancel.type='button';cancel.dataset.nexoCancelAdvance='';cancel.textContent='Cancelar anticipo';cancel.disabled=!enabled;
     cancel.onclick=()=>{if(!allowed())return;const result=cancelAdvance();signature='';refresh();onChange();status.textContent=result.accepted?'Anticipo cancelado · Deuda: '+(result.record.mercenaryFinance?.debt??0)+' CR':'Cancelación no realizada';};funding.append(cancel);
    }else if(recovery?.available&&recoverAdvance){
     const close=doc.createElement('button');close.type='button';close.dataset.nexoRecoverAdvance='';close.textContent='Liquidar misión perdida';close.disabled=!enabled;
     close.onclick=()=>{if(!allowed())return;const result=recoverAdvance(recovery.run);signature='';refresh();onChange();status.textContent=result.accepted?'Misión liquidada · Deuda: '+(result.record.mercenaryFinance?.debt??0)+' CR':'Recuperación no realizada';};funding.append(close);
    }else if(advance.run!==null){const warning=doc.createElement('small');warning.textContent='El guardado existe o no se puede comprobar. No se eliminará ni se liquidará automáticamente.';funding.append(warning);}
    list.append(funding);
   }
   if(board)for(const job of offers){const entry=doc.createElement('article');entry.className='nexo-service-item';entry.dataset.sideJob=job.id;entry.dataset.nexoDossier=job.branch?'followup':'contract';
    const source=doc.createElement('small');source.textContent=(job.branch?'CONTINUACIÓN HELIX · ':'ENCARGO SECUNDARIO · ')+job.client.toUpperCase();
    const title=doc.createElement('strong');title.textContent=job.title;
    const brief=doc.createElement('p');brief.textContent=job.brief;
    const fee=doc.createElement('small');fee.textContent=job.pay+' CR · Pago contra entrega · Saqueo permitido'+(contractRequirements(job).length?' · '+contractRequirements(job).join(' · '):'');
    const history=doc.createElement('small');history.dataset.clientHistory=job.client;history.textContent=nexoClientHistoryLabel(wallet,job.client);const relationship=helixClientRelationship(wallet,job.client);
    if(relationship?.conduct)history.textContent=history.textContent.replace('Fiabilidad del cliente sin evaluar',relationship.conduct).replace('Fiabilidad desconocida',relationship.conduct);
    const button=doc.createElement('button');button.type='button';button.dataset.nexoContact=job.id;button.textContent='Contactar con '+job.client;button.disabled=!enabled||!openSide||!!advance;button.onclick=()=>{if(allowed())openContact(job.id);};const head=doc.createElement('div');head.className='hub-client-header';head.append(createClientPortrait(job.client,doc),source);const memory=clientMemoryVoice(wallet,job.client),voice=doc.createElement('p');voice.className='nexo-client-voice';voice.dataset.clientVoice=memory?.tone??'first';voice.textContent='«'+(relationship?.message??memory?.message??'Lee las condiciones del encargo.')+'»';entry.append(head,title,voice,brief,fee,history);const recent=createClientHistory(wallet,job.client,doc);if(recent)entry.append(recent);entry.append(button);
    list.append(entry);
   }
   // Archived files use the same physical folder index but contain no launch
   // controls. Never infer net payment, dates or mission details not retained.
   for(const closed of closedSideJobFiles(wallet)){
    const entry=doc.createElement('article');entry.className='nexo-service-item';entry.dataset.nexoDossier='archive';entry.dataset.closedJob=closed.id;entry.dataset.closedOutcome=closed.success?'success':'failure';
    const source=doc.createElement('small');source.textContent='ARCHIVO PERMANENTE · '+closed.client.toUpperCase()+' · OPERACIÓN #'+closed.run;
    const head=doc.createElement('div');head.className='hub-client-header';head.append(createClientPortrait(closed.client,doc),source);
    const title=doc.createElement('strong');title.textContent=closed.title;
    const seal=doc.createElement('p');seal.className='nexo-archive-seal';seal.textContent=closed.success?'CONTRATO CUMPLIDO':'CONTRATO FALLIDO';
    const fee=doc.createElement('p');fee.textContent=closed.success?'Importe bruto registrado: '+closed.paid+' CR (antes de anticipos o deuda).':'Sin remuneración contractual.';
    const note=doc.createElement('small');note.textContent='Expediente cerrado. No se puede volver a desplegar ni liquidar.';
    entry.append(head,title,seal,fee,note);list.append(entry);
   }
   mountContractFiles();
   return;
  }
  const wallet=getWallet(),rows=nexoServiceRows(wallet,mode),enabled=allowed(),stamp=JSON.stringify([mode,enabled,wallet.balance,rows]);
  sayService(wallet,validateWeaponInstances(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances)?rows:undefined);
  if(signature===stamp)return;signature=stamp;
  list.replaceChildren();
  if(!rows.length){const empty=doc.createElement('p');empty.className='nexo-service-empty';empty.textContent=mode==='identify'?'No hay armas pendientes de identificación.':'No hay armas identificadas que necesiten mantenimiento.';list.append(empty);return;}
  for(const row of rows){
   const card=doc.createElement('article');card.className='nexo-service-item';card.dataset.serviceSerial=String(row.serial);
   const name=doc.createElement('strong');name.textContent=row.label;
   const serial=doc.createElement('small');serial.textContent='UNIDAD #'+row.serial;
   const info=doc.createElement('p');info.textContent=mode==='identify'?'Características y conservación desconocidas': 'Conservación: '+row.condition+'/100 · '+weaponConditionLabel(row.condition);
   card.append(serial,name);
   const art=row.artModel?createCatalogWeaponArt(row.artModel,doc):null;if(art)card.append(art);
   card.append(info);
   const button=doc.createElement('button');button.type='button';button.dataset.nexoAction=mode;button.disabled=!enabled||!row.ok;
   button.textContent=(mode==='identify'?'Identificar':'Restaurar al 100 %')+(row.cost===null?'':' · '+row.cost+' CR');
   button.onclick=()=>{
    if(!allowed()||button.disabled)return;
    const result=mode==='identify'?identify(row.serial,row.cost):maintain(row.serial,row.condition);
    status.textContent=nexoServiceReceipt(result,row.serial,mode);
    signature='';refresh();onChange();
   };
   card.append(button);
   if(row.reason){const note=doc.createElement('small');note.textContent=reasons[row.reason]??'Servicio no disponible';if(row.reason==='funds'&&row.cost!==null)note.textContent+=' · faltan '+Math.max(0,row.cost-wallet.balance)+' CR';card.append(note);}
   list.append(card);
  }
 }
 function openContact(id){
  contact=id;selectedFile='job:'+id;topic='brief';signature='';refresh();list.querySelector('[data-contact-back]')?.focus();
 }
 function renderConversation(wallet,enabled){
  const view=contractConversation(wallet,contact,topic);if(!view)return;
  const {job,copy}=view,card=doc.createElement('article');card.className='nexo-service-item client-conversation';card.dataset.conversation=job.id;
  const makeButton=(label,action,disabled=false)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=action;return b;};
  const back=makeButton('Volver a los encargos',()=>{const id=contact;contact=null;topic='brief';signature='';refresh();list.querySelector('[data-nexo-contact="'+id+'"]')?.focus();});back.dataset.contactBack='';
  const head=doc.createElement('div');head.className='hub-client-header';const name=doc.createElement('strong');name.textContent=job.client+' · '+copy.channel;head.append(createClientPortrait(job.client,doc),name);
  const title=doc.createElement('strong');title.textContent=job.title;
  const brief=doc.createElement('p');brief.textContent=job.brief;
  const fee=doc.createElement('small');fee.textContent=view.standard+' CR · Pago contra entrega · Saqueo permitido';
  const reply=doc.createElement('p');reply.className='client-reply';reply.setAttribute('role','status');reply.textContent='«'+view.message+'»';
  const questions=doc.createElement('div');questions.className='client-questions';
  for(const [id,label] of [['conditions','¿Qué condiciones hay?'],['price','¿Podemos hablar de la paga?'],['advance','Necesito un anticipo']]){
   const b=makeButton(label,()=>{topic=id;signature='';refresh();list.querySelector('[data-contact-topic="'+id+'"]')?.focus();},!enabled);b.dataset.contactTopic=id;b.setAttribute('aria-pressed',String(topic===id));questions.append(b);
  }
  const actions=doc.createElement('div');actions.className='client-commitments';
  const accept=makeButton('Aceptar · '+view.standard+' CR',()=>{const w=getWallet();if(allowed()&&openSide&&!w.mercenaryFinance?.advance&&sideJobQuote(w,job.id))openSide(job.id);},!enabled||!openSide||view.blocked);accept.dataset.nexoAccept=job.id;actions.append(accept);
  if(topic==='price'&&view.negotiated!==null){
   const b=makeButton('Aceptar contraoferta · '+view.negotiated+' CR',()=>{const w=getWallet();if(allowed()&&openSide&&!w.mercenaryFinance?.advance&&sideJobQuote(w,job.id,'negotiated')?.fee===view.negotiated)openSide(job.id,'negotiated');},!enabled||!openSide);b.dataset.nexoNegotiate=job.id;actions.append(b);
  }
  if(topic==='advance'&&view.advance!==null&&grantAdvance){
   const b=makeButton('Aceptar anticipo · '+view.advance+' CR',()=>{const w=getWallet();if(!allowed()||!openSide||advanceQuote(w,job.id)?.amount!==view.advance)return;const result=grantAdvance(job.id,w.issued);if(result.accepted){openSide(job.id);return;}signature='';refresh();onChange();status.textContent='Anticipo no autorizado';},!enabled||!openSide);b.dataset.nexoAdvance=job.id;actions.append(b);
  }
  card.append(back,head,title,brief,fee,reply,questions,actions);const recent=createClientHistory(wallet,job.client,doc);if(recent)card.append(recent);list.append(card);
 }
 function select(next){
  if(mode!==next)selectedFile=null;
  mode=next;contact=null;topic='brief';signature='';status.textContent='';dialog.dataset.nexoMode=next;
  selectCounter('weapons');
  panel.hidden=next==='trade';
  if(tradeDialogue)tradeDialogue.hidden=next!=='trade';
  serviceDialogue.hidden=next==='trade';
  const sceneCopy=serviceScenes[next];sceneTitle.textContent=sceneCopy?.[0]??'';sceneLine.textContent=sceneCopy?.[1]??'';
  for(const [id,button] of buttons)button.setAttribute('aria-pressed',String(id===next));
  refresh();
 }
 for(const [id,label] of modes){const button=doc.createElement('button');button.type='button';button.dataset.nexoService=id;button.textContent=label;button.onclick=()=>select(id);buttons.set(id,button);nav.append(button);}
 select('trade');
 return {open:(next='trade',id=null)=>{select(next==='contracts'?'contracts':'trade');if(next==='contracts'&&id)openContact(id);},refresh};
}
