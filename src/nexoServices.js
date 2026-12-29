import {rateNote} from './companyRate.js';
import {weaponTrait} from './weaponTraits.js';
import {clientRecentWork} from './mercenaryDossiers.js';
import {createClientPortrait} from './clientPortraits.js';
import {clientMemoryVoice} from './clientMemoryVoice.js';
import {fixerServiceGreeting,fixerGreeting,fixerWorkshopReply,currentFixerReaction,clearFixerReaction,showFixerReaction} from './fixerDialogue.js';
import {contractRequirements} from './mercenaryContractRequirements.js';
import {helixDossier,HELIX_CHOICES,helixClientRelationship,HELIX_FOLLOWUPS} from './mercenaryNarrative.js';
import {advanceQuote} from './mercenaryAdvances.js';
import {expenseItems,jobExpenses} from './jobExpenses.js';
import {changerName,inTheirMoney} from './currency.js';
import {WANTED_AT,heatIn} from './heat.js';
import {clientHistory,deskJobs,sideJobQuote,sideJobClosure,closedSideJobFiles,clientConcessionStatus,SIDE_JOBS,sideJobConflict,sideJobConflictWarning,disputedPatronFallout} from './mercenarySideJobs.js';
import {mercenaryBoard} from './mercenaryCampaign.js';
import {readCampaign} from './campaign.js';
import {gameStorage} from './accountStorage.js';
import {validateWeaponInstances,isWeaponIdentified,weaponConditionLabel,WEAPON_CONDITION_THRESHOLDS} from './weaponInstances.js';
import {identificationQuote} from './equipmentIdentification.js';
import {maintenanceQuote,repairShop} from './equipmentMaintenance.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {weaponDefinition} from './loadout.js';
import {weaponPartsSheet} from './weaponPartsSheet.js';
import {createCatalogWeaponArt} from './weaponArt.js';
import {fameElement} from './companyFame.js';
import {jobKind,jobPlace,mountJobDesk} from './jobDesk.js';
import {mountNexoStationArt} from './nexoStationArt.js';

// Quotes are computed by the same transaction contract as the squad store.
// Unknown units never expose hidden model or condition via maintenance pricing.
export function nexoServiceRows(wallet,mode){
 const ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return [];
 if(mode!=='identify'&&mode!=='maintain')return [];
 return ledger.items.filter(unit=>mode==='identify'?!isWeaponIdentified(unit):isWeaponIdentified(unit)&&unit.condition<repairShop('nexo').cap).map(unit=>{
  if(mode==='identify'){
   const quote=identificationQuote(wallet,unit.serial);
   return {serial:unit.serial,label:unanalysedWeaponLabel(unit.model,unit.markingVisibility),artModel:visibleWeaponArtModel(unit.model,unit.markingVisibility),cost:quote.cost,ok:quote.ok,reason:quote.reason};
  }
  const quote=maintenanceQuote(wallet,unit.serial);
  const sheet=weaponPartsSheet(unit);
  // Restoring condition keeps the parts; list the ones that change how it shoots.
  const parts=(sheet?.rows??[]).filter(r=>!r.stock&&r.good!==null).map(r=>({label:r.state,effect:r.effect,good:r.good}));
  return {serial:unit.serial,label:weaponDefinition(unit.model)?.name??'Equipo identificado',artModel:unit.model,condition:unit.condition,to:quote.to??repairShop('nexo').cap,risk:repairShop('nexo').risk,cost:quote.cost,ok:quote.ok,reason:quote.reason,parts};
 });
}
// A failed inventory read is not an empty workbench. Keep that distinction
// in the view state so a later valid empty ledger also refreshes the panel.
export function nexoWorkbenchView(wallet,mode){
 const available=validateWeaponInstances(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances);
 const rows=available?nexoServiceRows(wallet,mode):[];
 const emptyMessage=!available?'Inventario no disponible. El material pendiente no se puede comprobar.':rows.length?null:mode==='identify'?'No hay armas pendientes de identificación.':'Nada que Nexo pueda mejorar: de aquí no salen mejor del '+repairShop('nexo').cap+' %.';
 return {available,rows,emptyMessage};
}
// How the client answers whoever asks for more, or for money up front.
const STANCES=Object.freeze({conflict:'Con quien trabaja para la competencia no se negocia.',narrative:'El precio es ese. Y se cobra al final.',trust:'Me fallasteis. Ni un euro por adelantado.','new-client':'A quien no conozco no le adelanto nada.','one-success':'Un adelanto, puede. Regatear, todavía no.'});
export const clientStanceLine=concessions=>STANCES[concessions?.reason]??null;
// The jobs done for this client, stamped one by one on the back of the sheet.
function clientLedger(wallet,client,conduct,doc){
 const host=doc.createElement('div'),row=clientHistory(wallet,client),work=clientRecentWork(wallet,client);host.className='client-ledger';host.dataset.clientHistory=client;
 host.setAttribute('role','group');host.setAttribute('aria-label',nexoClientHistoryLabel(wallet,client)+(conduct?' · '+conduct:''));
 if(!row)return host;
 const stamps=doc.createElement('span'),count=doc.createElement('b');stamps.className='client-stamps';count.textContent=row.completed+' de '+row.attempts;
 for(const job of [...work].reverse()){const stamp=doc.createElement('i');stamp.dataset.done=String(job.success);stamp.textContent=job.success?'✓':'✗';stamp.title=job.title+' · '+(job.success?job.paid+' €':'sin cobrar');stamps.append(stamp);}
 host.append(stamps,count);return host;
}
function clientStance(concessions){const line=clientStanceLine(concessions);if(!line)return null;const note=document.createElement('p');note.className='client-stance';note.textContent='«'+line+'»';return note;}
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
  ?' · Último encargo: '+last.paid+' € cobrados'
  :last?.success===false?' · Último encargo fallido':'';
 return 'Historial: '+row.completed+'/'+row.attempts+' completados'+paid+' · Fiabilidad del cliente sin evaluar';
}
const modes=[['trade','Mostrador','Compraventa'],['identify','Análisis','Identificación'],['maintain','Taller','Mantenimiento'],['contracts','Encargos','Encargos']];
// The dialog heading names the station on screen, not always the counter.
export const STATION_TITLES=Object.freeze({trade:'Mercado negro',identify:'Análisis de material',maintain:'Taller de mantenimiento',contracts:'Mesa de operaciones'});
export function stationTitle(mode){return STATION_TITLES[mode]??STATION_TITLES.trade;}
const serviceScenes={
 identify:['BANCO DE ANÁLISIS','Sabes qué arma es; su estado y sus piezas, no.'],
 maintain:['TALLER DE NEXO','El desgaste se paga aquí o sobre el terreno.'],
 contracts:['BLACK LEDGER','Expedientes, clientes y condiciones de cada encargo.']
};
const reasons={funds:'Fondos insuficientes',deployed:'Reservado en una operación','invalid-ledger':'Inventario no disponible',stale:'El equipo ha cambiado',storage:'No se pudo guardar'};
// A receipt is derived only from a successfully committed, identified unit.
export function nexoServiceReceipt(result,serial,mode){
 if(!result?.accepted)return reasons[result?.reason]??'Servicio no disponible';
 const fallback='Servicio completado · '+result.cost+' €';
 const wallet=result.record,ledger=wallet?.weaponInstances;
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,ledger))return fallback;
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!isWeaponIdentified(unit))return fallback;
 const label=weaponDefinition(unit.model)?.name??'Equipo identificado';
 const action=mode==='identify'?'Identificado':result.botched?'Estropeado':'Reparado';
 const traits=mode==='identify'?(unit.traits??[]).map(weaponTrait).filter(Boolean):[];
 const found=mode!=='identify'?'':traits.length?' · Piezas: '+traits.map(t=>t.label+' ('+t.effect+')').join(', '):' · Todo de serie';
 return action+' · '+label+' · Unidad #'+serial+' · '+unit.condition+'/100 ('+weaponConditionLabel(unit.condition)+')'+found+' · '+result.cost+' € abonados';
}
export function createNexoServices(dialog,{getWallet,allowed,identify,maintain,onChange,openMain,openSide,getRecovery,grantAdvance,cancelAdvance,recoverAdvance,chooseHelix,openStory}){
 const doc=dialog.ownerDocument,nav=doc.createElement('nav'),panel=doc.createElement('div'),status=doc.createElement('p'),list=doc.createElement('div');
 nav.className='nexo-service-nav';nav.setAttribute('aria-label','Servicios de NEXO');
 panel.className='nexo-service-panel';panel.hidden=true;
 status.className='nexo-service-status';status.setAttribute('role','status');
 list.className='nexo-service-list';
 const scene=doc.createElement('header'),sceneTitle=doc.createElement('h3'),sceneLine=doc.createElement('p');
 scene.className='nexo-scene-heading';scene.append(sceneTitle,sceneLine);
 panel.append(scene,status,list);
 // Group the contact and his services into one station. Trade and service
 // panels remain direct children of the dialog, preserving their contracts.
 const terminal=dialog.querySelector('.fixer-terminal'),station=doc.createElement('aside');
 station.className='nexo-contact-station';station.setAttribute('aria-label','Nexo y sus servicios');
 terminal.before(station);station.append(terminal,nav);station.after(panel);
 // Keep trade receipts isolated from the service dialogue: armory refreshes
 // may update the original paragraph even while another service is open.
 const tradeDialogue=dialog.querySelector('.fixer-terminal p');
 const serviceDialogue=doc.createElement('p');
 serviceDialogue.hidden=true;
 serviceDialogue.setAttribute('aria-live','polite');
 tradeDialogue?.after(serviceDialogue);
 function sayService(wallet,rows){
  const line=currentFixerReaction(dialog)||fixerServiceGreeting(wallet,mode,rows);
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
 let selectedCounter='weapons';
 const counterPanels={accessories:dialog.querySelector('#market-accessories'),stock:dialog.querySelector('#market-stock')};
 function selectCounter(next){
  if(selectedCounter!==next){clearFixerReaction(dialog);if(dialog.dataset.nexoMode==='trade'&&tradeDialogue)tradeDialogue.textContent=fixerGreeting(getWallet());}
  selectedCounter=next;
  dialog.dataset.nexoCounter=next;
  for(const [id,button] of counterButtons)button.setAttribute('aria-pressed',String(id===next));
  for(const [id,details] of Object.entries(counterPanels))if(details)details.open=next===id;
 }
 for(const [id,label] of [['weapons','Armería'],['accessories','Accesorios'],['stock','Almacén']]){
  if(id!=='weapons'&&!counterPanels[id])continue;
  const button=doc.createElement('button');button.type='button';button.dataset.nexoCounter=id;button.textContent=label;
  button.onclick=()=>selectCounter(id);counterButtons.set(id,button);counterNav.append(button);
 }
 // Buying shows today's stock; selling, what the crew owns. One switch for all counters.
 const side=doc.getElementById('market-filter'),sideNav=doc.createElement('div'),sideButtons=new Map();
 sideNav.className='market-side';sideNav.setAttribute('role','group');sideNav.setAttribute('aria-label','Comprar o vender');
 const syncSide=()=>{for(const [value,button] of sideButtons)button.setAttribute('aria-pressed',String((side.value==='owned')===(value==='owned')));};
 for(const [value,label] of side?[['all','Comprar'],['owned','Vender']]:[]){
  const button=doc.createElement('button');button.type='button';button.dataset.marketSide=value;button.textContent=label;
  button.onclick=()=>{if((side.value==='owned')!==(value==='owned')){side.value=value;side.dispatchEvent(new Event('change'));}};sideButtons.set(value,button);sideNav.append(button);
 }
 if(side){side.addEventListener('change',syncSide);syncSide();counterNav.append(sideNav);dialog.addEventListener('close',()=>{if(side.value!=='all'){side.value='all';side.dispatchEvent(new Event('change'));}});}
 selectCounter('weapons');
 let mode='trade',signature='',selectedFile=null;
 const advanceReviewReset=new WeakMap();
 const workbenchSelection={identify:null,maintain:null};
 // The desk is only presentation. Keep every existing authorization, quote
 // and launch handler on its original card.
 const asked=()=>{try{return deskJobs(getWallet());}catch{return [];}};
 const mountContractFiles=()=>{const offers=asked();return mountJobDesk(list,{selected:selectedFile,jobs:SIDE_JOBS.map(j=>offers.find(o=>o.id===j.id)??j),onShow:key=>{selectedFile=key;},onHide:file=>advanceReviewReset.get(file)?.()});};
 const buttons=new Map();
 function refresh(){
  if(mode==='trade')return;
  if(mode==='contracts'){
   let board,wallet,offers=[];
   try{wallet=getWallet();board=mercenaryBoard(readCampaign(gameStorage()),wallet);offers=deskJobs(wallet);}catch{board=null;}
   sayService(wallet);
   const enabled=allowed(),finance=wallet?.mercenaryFinance,advance=finance?.advance,active=wallet?.mercenary?.active,recovery=active?getRecovery?.():null;
   const dossier=helixDossier(wallet),relationships=['Mantis','Cipher'].map(client=>({client,relationship:helixClientRelationship(wallet,client)}));
   const fallout=disputedPatronFallout(wallet);
   const stamp=JSON.stringify([wallet?.away?.city??null,board,offers,enabled,wallet?.mercenary?.reputation??0,wallet?.mercenary?.clients??null,finance,active,recovery,dossier,relationships,wallet?.mercenary?.closed??null,wallet?.mercenary?.commitments??null]);if(signature===stamp)return;signature=stamp;
   const restoreArchiveFocus=dialog.open&&list.contains(doc.activeElement);
   list.replaceChildren();
   const card=doc.createElement('article');card.className='nexo-service-item';card.dataset.nexoDossier='main';
   const tag=doc.createElement('small');tag.textContent='CANAL RESERVADO · BLACK LEDGER';
   const name=doc.createElement('strong');
   const brief=doc.createElement('p');
   const note=doc.createElement('small');
   if(!board){name.textContent='Canal no disponible';brief.textContent='No se ha podido consultar el expediente.';}
   else if(board.kind==='main'||board.kind==='followup'){
    name.textContent=board.title;brief.textContent=board.brief;
    note.textContent=(board.kind==='main'?'Trama principal · ':'Seguimiento · ')+'Black Ledger';
   }else{
    name.textContent=board.kind==='decision'?'Decisión pendiente':'Expediente cerrado';
    brief.textContent=board.kind==='decision'?'Elige el destino de las pruebas desde la campaña.':'No hay más encargos de la trama disponibles.';
   }
   status.textContent=board?.balance!=null?'Reputación '+(wallet?.mercenary?.reputation??0)+'/100'+(finance?.debt?' · Deuda: '+finance.debt+' €':''):'';
   card.append(tag,name,brief,note);
   if(board&&(board.kind==='main'||board.kind==='followup')&&openMain){const button=doc.createElement('button');button.type='button';button.textContent='Abrir expediente';button.dataset.nexoMain='';button.disabled=!enabled||!!advance||!!active||!!board.locked;button.onclick=()=>{if(allowed()&&!board.locked&&!getWallet().mercenaryFinance?.advance&&!getWallet().mercenary?.active)openMain(board.kind);};card.append(button);}
   if(board?.kind==='decision'&&openStory){const decide=doc.createElement('button');decide.type='button';decide.dataset.nexoStory='';decide.textContent='Decidir';decide.onclick=()=>{dialog.close();openStory();};card.append(decide);}
   // The plot is not on the table until somebody trusts the crew with it.
   if(!wallet?.away&&!board?.locked)list.append(card);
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
   if(active&&!advance){
    const job=SIDE_JOBS.find(j=>j.id===active.id);
    const file=doc.createElement('article');file.className='nexo-service-item';file.dataset.nexoDossier='funding';file.dataset.activeJob=active.id;
    const label=doc.createElement('strong');label.textContent='Contrato en curso · '+(job?.title??active.id);
    const note=doc.createElement('p');note.textContent='Resuelve este encargo antes de desplegar otra operación. No se puede repetir.';
    file.append(label,note);
    if(recovery?.available&&recoverAdvance){
     const close=doc.createElement('button');close.type='button';close.dataset.nexoRecoverContract='';close.textContent=recovery.corrupt?'Archivar guardado dañado y liquidar':'Liquidar misión perdida';close.disabled=!enabled;
     close.onclick=()=>{if(!allowed())return;const result=recoverAdvance(recovery.run);signature='';refresh();onChange();status.textContent=result.accepted?'Contrato cerrado sin remuneración':'Recuperación no realizada';};file.append(close);
    }else{
     const resume=doc.createElement('button');resume.type='button';resume.dataset.nexoActiveResume=active.id;resume.textContent='Reanudar expediente';resume.disabled=!enabled||!openSide;resume.onclick=()=>{if(allowed()&&openSide)openSide(active.id,active.terms??'standard');};file.append(resume);
     const warning=doc.createElement('small');warning.textContent='El guardado existe o no se puede comprobar. No se eliminará ni se liquidará automáticamente.';file.append(warning);
    }
    list.append(file);
   }
   if(advance){
    const funding=doc.createElement('article');funding.className='nexo-service-item';funding.dataset.fundedJob=advance.id;funding.dataset.nexoDossier='funding';
    const label=doc.createElement('strong');label.textContent='Anticipo pendiente · '+advance.amount+' €';
    const note=doc.createElement('p');note.textContent=advance.run===null?'Debes desplegar el encargo financiado o cancelar el anticipo.':'Operación financiada en curso. Reanuda el expediente o liquida la misión si su guardado ha desaparecido.';
    const resume=doc.createElement('button');resume.type='button';resume.textContent=advance.run===null?'Preparar encargo financiado':'Reanudar expediente';resume.dataset.nexoFundedResume=advance.id;resume.disabled=!enabled||!openSide;resume.onclick=()=>{if(allowed()&&openSide)openSide(advance.id);};
    funding.append(label,note);if(!recovery?.available)funding.append(resume);
    if(advance.run===null&&cancelAdvance){
     const cancel=doc.createElement('button');cancel.type='button';cancel.dataset.nexoCancelAdvance='';cancel.textContent='Cancelar anticipo';cancel.disabled=!enabled;
     cancel.onclick=()=>{if(!allowed())return;const result=cancelAdvance();signature='';refresh();onChange();status.textContent=result.accepted?'Anticipo cancelado · Deuda: '+(result.record.mercenaryFinance?.debt??0)+' €':'Cancelación no realizada';};funding.append(cancel);
    }else if(recovery?.available&&recoverAdvance){
     const close=doc.createElement('button');close.type='button';close.dataset.nexoRecoverAdvance='';close.textContent=recovery.corrupt?'Archivar guardado dañado y liquidar':'Liquidar misión perdida';close.disabled=!enabled;
     close.onclick=()=>{if(!allowed())return;const result=recoverAdvance(recovery.run);signature='';refresh();onChange();status.textContent=result.accepted?'Misión liquidada · Deuda: '+(result.record.mercenaryFinance?.debt??0)+' €':'Recuperación no realizada';};funding.append(close);
    }else if(advance.run!==null){const warning=doc.createElement('small');warning.textContent='El guardado existe o no se puede comprobar. No se eliminará ni se liquidará automáticamente.';funding.append(warning);}
    list.append(funding);
   }
   if(board)for(const job of offers){const entry=doc.createElement('article');entry.className='nexo-service-item';entry.dataset.sideJob=job.id;entry.dataset.nexoDossier=job.branch?'followup':'contract';
    const source=doc.createElement('small');source.textContent=(job.branch?'CONTINUACIÓN HELIX · ':'Encargo de ')+job.client;
    const title=doc.createElement('strong');title.textContent=job.title;
    const brief=doc.createElement('p');brief.textContent=job.brief;const fame=fameElement(wallet,job,doc);
    const fee=doc.createElement('div');fee.className='nexo-offer-fee';
    const amount=doc.createElement('strong');const theirs=inTheirMoney(job,job.pay);amount.textContent=theirs??job.pay+' €';
    const paymentLabel=doc.createElement('small');paymentLabel.textContent='Se cobra al entregar';fee.append(paymentLabel,amount);const rate=rateNote(wallet?.mercenary,job);if(rate){const why=doc.createElement('span');why.className='nexo-offer-rate';why.dataset.rate=rate.kind;if(job.basePay){const was=doc.createElement('s');was.textContent=job.basePay+' €';why.append(was,' ');}why.append(rate.text);fee.append(why);}if(theirs){const euros=doc.createElement('em');euros.textContent='al cambio '+job.pay+' €';fee.append(euros);}
    const trip=jobExpenses(job,[],{away:wallet?.away?.city,wallet}),bill=trip.total?doc.createElement('p'):null;if(bill){bill.className='nexo-offer-trip';for(const item of expenseItems(job,trip,changerName(job,wallet))){const row=doc.createElement('span'),value=doc.createElement('b');value.textContent='−'+-item.credits+' €';row.append(item.label+' ',value);bill.append(row);}}
    const facts=doc.createElement('dl');facts.className='job-facts';for(const [k,v] of [['Lugar',jobPlace(job)],['Trabajo',jobKind(job)],...(heatIn(wallet?.mercenary,job)>=WANTED_AT?[['Allí','Os buscan']]:[])]){const row=doc.createElement('div'),dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=k;dd.textContent=v;row.append(dt,dd);facts.append(row);}
    const conditions=doc.createElement('p');conditions.className='nexo-offer-conditions';conditions.textContent=['Saqueo permitido',...contractRequirements(job)].join(' · ');
    const actions=doc.createElement('div');actions.className='nexo-offer-actions';
    const relationship=helixClientRelationship(wallet,job.client),ledger=clientLedger(wallet,job.client,relationship?.conduct,doc);
    const button=doc.createElement('button');button.type='button';button.dataset.nexoAccept=job.id;button.textContent='Preparar encargo';button.disabled=!enabled||!openSide||!!advance||!!active;button.onclick=()=>{if(allowed()&&openSide&&!getWallet().mercenaryFinance?.advance&&!getWallet().mercenary?.active)openSide(job.id);};const head=doc.createElement('div');head.className='hub-client-header';head.append(createClientPortrait(job.client,doc),source);const memory=clientMemoryVoice(wallet,job.client),voice=doc.createElement('p');voice.className='nexo-client-voice';voice.dataset.clientVoice=memory?.tone??'first';voice.textContent='«'+((fallout?.triggered&&fallout.client===job.client?fallout.message:null)??relationship?.message??memory?.message??'Lee las condiciones del encargo.')+'»';entry.append(head,title,fame??voice,brief,facts,fee,...(bill?[bill]:[]),conditions);const warning=sideJobConflictWarning(job.id);if(warning){const notice=doc.createElement('p');notice.className='nexo-conflict-warning';notice.textContent=warning;entry.append(notice);}actions.append(button);
    const concessions=clientConcessionStatus(wallet,job.client);
    const quote=sideJobQuote(wallet,job.id,'negotiated');
    const negotiate=doc.createElement('button');negotiate.type='button';negotiate.dataset.nexoNegotiate=job.id;
    negotiate.disabled=!enabled||!openSide||!quote||!!advance||!!active;
    negotiate.textContent=quote?'Exigir '+quote.fee+' €':'';
    negotiate.onclick=()=>{if(allowed()&&openSide&&!getWallet().mercenaryFinance?.advance&&sideJobQuote(getWallet(),job.id,'negotiated'))openSide(job.id,'negotiated');};
    // What cannot be asked for is not a dead button: the client says why, below.
    if(!negotiate.disabled)actions.append(negotiate);
    if(sideJobQuote(wallet,job.id,'travel')){
     const ride=doc.createElement('button');ride.type='button';ride.dataset.nexoTravel=job.id;ride.disabled=!enabled||!openSide||!!advance||!!active;ride.textContent='Que pague el viaje · '+trip.total+' €';
     ride.onclick=()=>{if(allowed()&&openSide&&!getWallet().mercenaryFinance?.advance&&sideJobQuote(getWallet(),job.id,'travel'))openSide(job.id,'travel');};if(!ride.disabled)actions.append(ride);
    }
    const fundingQuote=advanceQuote(wallet,job.id);
    if(grantAdvance&&!advance){
     const fund=doc.createElement('button');fund.type='button';fund.dataset.nexoAdvance=job.id;
     fund.disabled=!enabled||!openSide||!fundingQuote||!!active;
     fund.textContent=fundingQuote?'Revisar anticipo · '+fundingQuote.amount+' €':'';
     if(!fund.disabled)actions.append(fund);
     if(!fund.disabled){
      // A paid advance is a binding obligation, unlike opening a briefing.
      const review=doc.createElement('section'),heading=doc.createElement('strong'),risk=doc.createElement('p'),controls=doc.createElement('div');
      review.className='nexo-advance-review';review.dataset.nexoAdvanceReview=job.id;review.id='nexo-advance-review-'+job.id;review.hidden=true;
      heading.id=review.id+'-heading';heading.textContent='Firma del anticipo';review.setAttribute('role','group');review.setAttribute('aria-labelledby',heading.id);
      controls.className='nexo-advance-review-actions';
      const back=doc.createElement('button'),sign=doc.createElement('button');back.type=sign.type='button';
      back.dataset.nexoAdvanceBack=job.id;back.textContent='Cancelar';sign.dataset.nexoAdvanceSign=job.id;sign.textContent='Firmar · '+fundingQuote.amount+' €';
      controls.append(back,sign);review.append(heading,risk,controls);actions.append(review);
      fund.setAttribute('aria-controls',review.id);fund.setAttribute('aria-expanded','false');
      let pending=false;
      const reset=(focus=false)=>{pending=false;review.hidden=true;fund.hidden=false;fund.setAttribute('aria-expanded','false');if(focus&&dialog.open&&!entry.hidden)fund.focus();};
      advanceReviewReset.set(entry,reset);back.onclick=()=>reset(true);
      const currentQuote=()=>{
       const current=getWallet(),quote=advanceQuote(current,job.id);
       return current.issued===wallet.issued&&!current.mercenary?.active&&quote?.amount===fundingQuote.amount&&quote?.fee===fundingQuote.fee;
      };
      const refuse=()=>{reset();signature='';refresh();status.textContent='Las condiciones del anticipo han cambiado. No se ha firmado.';};
      fund.onclick=()=>{
       if(!dialog.open||entry.hidden||pending||!allowed()||!openSide)return;
       if(!currentQuote()){refuse();return;}
       pending=true;review.hidden=false;fund.hidden=true;fund.setAttribute('aria-expanded','true');
       risk.textContent=fundingQuote.amount+' € ahora · '+(fundingQuote.fee-fundingQuote.amount-trip.total)+' € al completar. Si el encargo falla, el anticipo pasa a deuda: '+fundingQuote.amount+' €.';
       back.focus();
      };
      sign.onclick=()=>{
       if(!dialog.open||entry.hidden||review.hidden||!pending||!allowed()||!openSide)return;
       if(!currentQuote()){refuse();return;}
       reset();const result=grantAdvance(job.id,wallet.issued);
       if(result.accepted){openSide(job.id);return;}
       signature='';refresh();status.textContent='Anticipo no autorizado';
      };
     }
    }
    const stance=clientStance(concessions);if(stance)ledger.append(stance);
    entry.append(actions,ledger);list.append(entry);
   }
   // Archived files use the same physical folder index but contain no launch
   // controls. Never infer net payment, dates or mission details not retained.
   for(const closed of closedSideJobFiles(wallet)){
    const entry=doc.createElement('article');entry.className='nexo-service-item';entry.dataset.nexoDossier='archive';entry.dataset.closedJob=closed.id;entry.dataset.closedOutcome=closed.success?'success':'failure';
    const source=doc.createElement('small');source.textContent='ARCHIVO PERMANENTE · '+closed.client.toUpperCase()+' · OPERACIÓN #'+closed.run;
    const head=doc.createElement('div');head.className='hub-client-header';head.append(createClientPortrait(closed.client,doc),source);
    const title=doc.createElement('strong');title.textContent=closed.title;
    const seal=doc.createElement('p');seal.className='nexo-archive-seal';seal.textContent=closed.success?'CONTRATO CUMPLIDO':'CONTRATO FALLIDO';
    const fee=doc.createElement('p');fee.textContent=closed.success?'Importe bruto registrado: '+closed.paid+' € (antes de anticipos o deuda).':'Sin remuneración contractual.';
    const note=doc.createElement('small');note.textContent='Expediente cerrado. No se puede volver a desplegar ni liquidar.';
    entry.append(head,title,seal,fee,note);list.append(entry);
   }
   for(const job of SIDE_JOBS){
    const conflict=sideJobConflict(wallet,job.id);
    if(!conflict?.chosen||conflict.chosen===job.id)continue;
    const entry=doc.createElement('article');entry.className='nexo-service-item';entry.dataset.nexoDossier='withdrawn:'+job.id;entry.dataset.withdrawnJob=job.id;
    const tag=doc.createElement('small');tag.textContent='OFERTA RETIRADA · '+job.client.toUpperCase();
    const title=doc.createElement('strong');title.textContent=job.title;
    const note=doc.createElement('p');note.textContent='Elegiste '+conflict.rival.client+' · '+conflict.rival.title+'. Esta oferta incompatible se ha retirado permanentemente. No se contabiliza como contrato fallido.';
    entry.append(tag,title,note);if(fallout?.triggered&&fallout.client===job.client){const reply=doc.createElement('p');reply.className='nexo-client-voice';reply.textContent='«'+fallout.message+'»';entry.append(reply);}list.append(entry);
   }
   mountContractFiles();
   // A refreshed file may remove the action entirely (for example after
   // cancelling an advance). Resume at the neutral index, not a paid action.
   if(restoreArchiveFocus)(list.querySelector('.job-folder[aria-pressed=true]')||buttons.get('contracts'))?.focus({preventScroll:true});
   return;
  }
  const wallet=getWallet(),{available,rows,emptyMessage}=nexoWorkbenchView(wallet,mode),enabled=allowed(),stamp=JSON.stringify([mode,enabled,wallet?.balance,available,rows]);
  sayService(wallet,available?rows:undefined);
  if(signature===stamp)return;signature=stamp;
  const focused=doc.activeElement;
  const navigationFocus=list.contains(focused)?focused.dataset.workbenchControl:null;
  const actionFocus=list.contains(focused)&&focused.dataset.nexoAction===mode;
  list.replaceChildren();
  if(emptyMessage){
   const empty=doc.createElement('p');empty.className='nexo-service-empty';empty.textContent=emptyMessage;list.append(empty);
   if(dialog.open&&(navigationFocus||actionFocus))buttons.get(mode)?.focus({preventScroll:true});
   return;
  }
  const current=rows.findIndex(row=>row.serial===workbenchSelection[mode]);
  const index=Math.max(0,current),row=rows[index];
  workbenchSelection[mode]=row.serial;
  const shelf=doc.createElement('nav');shelf.className='nexo-workbench-nav';shelf.setAttribute('aria-label','Unidades en el banco de trabajo');
  const label=doc.createElement('label'),indexCaption=doc.createElement('span');indexCaption.className='nexo-index-caption';indexCaption.textContent='UNIDAD EN EL BANCO';label.append(indexCaption);
  const picker=doc.createElement('select');picker.setAttribute('aria-label','Elegir unidad');picker.dataset.workbenchControl='picker';
  for(const [i,unit] of rows.entries()){
   const option=doc.createElement('option');option.value=String(unit.serial);option.textContent=(i+1)+'/'+rows.length+' · #'+unit.serial+' · '+unit.label;picker.append(option);
  }
  picker.value=String(row.serial);
  const prev=doc.createElement('button'),next=doc.createElement('button'),position=doc.createElement('output');
  prev.type=next.type='button';prev.textContent='‹';next.textContent='›';
  prev.setAttribute('aria-label','Unidad anterior');next.setAttribute('aria-label','Unidad siguiente');
  prev.dataset.workbenchControl='previous';next.dataset.workbenchControl='next';
  prev.disabled=index===0;next.disabled=index===rows.length-1;
  position.textContent=(index+1)+' / '+rows.length;position.setAttribute('aria-live','polite');
  function choose(serial){
   if(!rows.some(unit=>unit.serial===serial))return;
   workbenchSelection[mode]=serial;signature='';refresh();
  }
  picker.onchange=()=>choose(Number(picker.value));
  prev.onclick=()=>choose(rows[index-1]?.serial);
  next.onclick=()=>choose(rows[index+1]?.serial);
  label.append(picker);shelf.append(prev,label,next,position);list.append(shelf);
  {
   const card=doc.createElement('article');card.className='nexo-service-item';card.dataset.serviceSerial=String(row.serial);
   const name=doc.createElement('strong');name.textContent=row.label;
   const serial=doc.createElement('small');serial.textContent='UNIDAD #'+row.serial;
   const info=doc.createElement('p');info.textContent=mode==='identify'?'Características y conservación desconocidas': 'Conservación: '+row.condition+'/100 · '+weaponConditionLabel(row.condition);
   card.append(serial,name);
   const bench=doc.createElement('div');bench.className='nexo-workbench-surface';
   const art=row.artModel?createCatalogWeaponArt(row.artModel,doc):null;
   if(art)bench.append(art);else{const unknown=doc.createElement('span');unknown.className='nexo-workbench-unknown';unknown.textContent='MATERIAL SIN IDENTIFICAR';bench.append(unknown);}
   card.append(bench,info);
   if(mode==='maintain'){
    const condition=doc.createElement('meter');condition.className='nexo-workbench-condition';condition.min=0;condition.max=100;
    // HTML meter treats values below low as critical when optimum is above high.
    condition.low=WEAPON_CONDITION_THRESHOLDS.critical;
    // Meter high is inclusive: 79 is the last non-operational integer.
    condition.high=WEAPON_CONDITION_THRESHOLDS.operational-1;
    condition.optimum=100;condition.value=row.condition;condition.setAttribute('aria-label','Conservación actual');card.append(condition);
    const parts=doc.createElement('p');parts.className='nexo-workbench-parts';
    if(row.parts?.length)for(const part of row.parts){const chip=doc.createElement('span');chip.textContent=part.label+' · '+part.effect;chip.dataset.good=String(part.good);parts.append(chip);}
    else parts.textContent='Mecánica de serie';
    parts.title='Restaurar no cambia las piezas. Mejoras: Almacén › ficha del arma';
    card.append(parts);
   }
   const button=doc.createElement('button');button.type='button';button.dataset.nexoAction=mode;button.disabled=!enabled||!row.ok;
   button.textContent=(mode==='identify'?'Identificar':'Reparar al '+row.to+' %')+(row.cost===null?'':' · '+row.cost+' €');
   button.onclick=()=>{
    if(!allowed()||button.disabled)return;
    const keepFocus=doc.activeElement===button;
    const result=mode==='identify'?identify(row.serial,row.cost):maintain(row.serial,row.condition);
    status.textContent=nexoServiceReceipt(result,row.serial,mode);
    showFixerReaction(dialog,fixerWorkshopReply(result,mode),result);
    if(result?.accepted)workbenchSelection[mode]=(rows[index+1]??rows[index-1])?.serial??null;
    signature='';refresh();onChange();
    if(keepFocus&&dialog.open){
     // Don't land on the next paid action when the previous item disappears.
     const retry=!result?.accepted&&list.querySelector('[data-nexo-action]:not(:disabled)');
     (retry||list.querySelector('.nexo-workbench-nav select')||buttons.get(mode))?.focus();
    }
   };
   card.append(button);if(mode==='maintain'){const risk=doc.createElement('small');risk.textContent=row.risk+' % de que la estropeen';card.append(risk);}
   if(row.reason){const note=doc.createElement('small');note.textContent=reasons[row.reason]??'Servicio no disponible';if(row.reason==='funds'&&row.cost!==null)note.textContent+=' · faltan '+Math.max(0,row.cost-wallet.balance)+' €';card.append(note);}
   list.append(card);
  }
  if(dialog.open&&(navigationFocus||actionFocus)){
   const control=navigationFocus==='previous'?prev:navigationFocus==='next'?next:picker;
   (control.disabled?picker:control).focus({preventScroll:true});
  }
 }
 function select(next){
  if(mode!==next)clearFixerReaction(dialog);
  mode=next;signature='';status.textContent='';dialog.dataset.nexoMode=next;
  if(next==='trade')selectCounter(selectedCounter);
  else for(const details of Object.values(counterPanels))if(details)details.open=false;
  panel.hidden=next==='trade';
  if(tradeDialogue){tradeDialogue.hidden=next!=='trade';if(next==='trade')tradeDialogue.textContent=currentFixerReaction(dialog)||fixerGreeting(getWallet());}
  serviceDialogue.hidden=next==='trade';
  const heading=doc.getElementById('market-title');if(heading&&dialog.contains(heading))heading.textContent=stationTitle(next);
  const sceneCopy=serviceScenes[next];sceneTitle.textContent=sceneCopy?.[0]??'';sceneLine.textContent=sceneCopy?.[1]??'';
  for(const [id,button] of buttons)button.setAttribute('aria-pressed',String(id===next));
  refresh();
  // Service stations share a scrollport. Start a newly entered station at
  // its heading, without moving the viewport during ordinary data refreshes.
  if(next!=='trade')panel.scrollTop=0;
 }
 for(const [id,label,description] of modes){const button=doc.createElement('button');button.type='button';button.dataset.nexoService=id;button.textContent=label;button.setAttribute('aria-label',label===description?label:label+' · '+description);button.title=description;button.onclick=()=>{if(mode!==id)select(id);};buttons.set(id,button);nav.append(button);}
 mountNexoStationArt(nav);
 dialog.addEventListener('close',()=>clearFixerReaction(dialog));
 select('trade');
 // A fresh visit uses the normal default; switching stations within a visit
 // preserves the last dossier key. Missing keys retain the funding/main fallback.
 return {open:(next='trade')=>{selectedFile=null;selectCounter('weapons');select(next==='contracts'?'contracts':'trade');},refresh};
}
