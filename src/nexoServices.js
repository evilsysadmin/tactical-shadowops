import {RIVALS,whoElse} from './rivalCrew.js';
import {rateNote} from './companyRate.js';
import {hoursWords} from './gameClock.js';
import {clientRecentWork} from './mercenaryDossiers.js';
import {createClientPortrait} from './clientPortraits.js';
import {clientMemoryVoice} from './clientMemoryVoice.js';
import {contractRequirements} from './mercenaryContractRequirements.js';
import {helixDossier,HELIX_CHOICES,helixClientRelationship,HELIX_FOLLOWUPS} from './mercenaryNarrative.js';
import {advanceQuote} from './mercenaryAdvances.js';
import {expenseItems,jobExpenses} from './jobExpenses.js';
import {changerName,inTheirMoney} from './currency.js';
import {WANTED_AT,heatIn} from './heat.js';
import {asTold,clientHistory,deskJobs,sideJobQuote,sideJobClosure,closedSideJobFiles,clientConcessionStatus,SIDE_JOBS,sideJobConflict,sideJobConflictWarning,patronFallouts} from './mercenarySideJobs.js';
import {mercenaryBoard} from './mercenaryCampaign.js';
import {readCampaign} from './campaign.js';
import {gameStorage} from './accountStorage.js';
import {fameElement} from './companyFame.js';
import {jobKind,jobPlace,mountJobDesk} from './jobDesk.js';

// How the client answers whoever asks for more, or for money up front.
const STANCES=Object.freeze({conflict:'Con quien trabaja para la competencia no se negocia.',narrative:'El precio es ese. Y se cobra al final.',trust:'Me fallasteis. Ni un euro por adelantado.','new-client':'A quien no conozco no le adelanto nada.','one-success':'Un adelanto, puede. Regatear, todavía no.'});
export const clientStanceLine=concessions=>STANCES[concessions?.reason]??null;
// The jobs done for this client, stamped one by one on the back of the sheet.
function clientLedger(wallet,client,conduct,doc){
 const host=doc.createElement('div'),row=clientHistory(wallet,client),work=clientRecentWork(wallet,client);host.className='client-ledger';host.dataset.clientHistory=client;
 host.setAttribute('role','group');host.setAttribute('aria-label',nexoClientHistoryLabel(wallet,client)+(conduct?' · '+conduct:''));
 if(!row)return host;
 const stamps=doc.createElement('span'),count=doc.createElement('b');stamps.className='client-stamps';count.textContent='Con '+client+': '+row.completed+' de '+row.attempts;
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
// The operations table: jobs on offer, files and clients. Guns, repairs and
// analyses are dealt over the market counter (brokerMarketView.js).
export function createNexoServices(dialog,{getWallet,allowed,onChange,openMain,openSide,getRecovery,grantAdvance,cancelAdvance,recoverAdvance,chooseHelix,openStory}){
 const doc=dialog.ownerDocument,panel=doc.createElement('div'),status=doc.createElement('p'),list=doc.createElement('div');
 panel.className='nexo-service-panel';
 status.className='nexo-service-status';status.setAttribute('role','status');
 list.className='nexo-service-list';
 panel.append(status,list);dialog.append(panel);dialog.dataset.nexoMode='contracts';
 let signature='',selectedFile=null;
 const advanceReviewReset=new WeakMap();
 // The desk is only presentation. Keep every existing authorization, quote
 // and launch handler on its original card.
 const asked=()=>{try{return deskJobs(getWallet());}catch{return [];}};
 const mountContractFiles=()=>{const offers=asked();return mountJobDesk(list,{selected:selectedFile,others:whoElse(getWallet()),jobs:SIDE_JOBS.map(j=>offers.find(o=>o.id===j.id)??j),onShow:key=>{selectedFile=key;},onHide:file=>advanceReviewReset.get(file)?.()});};
 function refresh(){
   let board,wallet,offers=[];
   try{wallet=getWallet();board=mercenaryBoard(readCampaign(gameStorage()),wallet);offers=deskJobs(wallet);}catch{board=null;}
   const enabled=allowed(),finance=wallet?.mercenaryFinance,advance=finance?.advance,active=wallet?.mercenary?.active,recovery=active?getRecovery?.():null;
   const dossier=helixDossier(wallet),relationships=['Mantis','Cipher'].map(client=>({client,relationship:helixClientRelationship(wallet,client)}));
   const fallouts=patronFallouts(wallet);
   const stamp=JSON.stringify([wallet?.away?.city??null,board,offers,enabled,wallet?.mercenary?.reputation??0,wallet?.mercenary?.clients??null,finance,active,recovery,dossier,relationships,wallet?.mercenary?.closed??null,wallet?.mercenary?.commitments??null]);if(signature===stamp)return;signature=stamp;
   const restoreArchiveFocus=dialog.open&&list.contains(doc.activeElement);
   list.replaceChildren();
   const card=doc.createElement('article');card.className='nexo-service-item';card.dataset.nexoDossier='main';
   const tag=doc.createElement('small');tag.textContent=board?.cover?'BBS · ENCARGO':'BBS · BLACK LEDGER';
   const name=doc.createElement('strong');
   const brief=doc.createElement('p');
   const note=doc.createElement('small');
   if(!board){name.textContent='Canal no disponible';brief.textContent='No se ha podido consultar el expediente.';}
   else if(board.kind==='main'||board.kind==='followup'){
    name.textContent=board.title;brief.textContent=board.brief;
    note.textContent=board.cover?'Trabajo de recuperación':(board.kind==='main'?'Trama principal · ':'Seguimiento · ')+'Black Ledger';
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
    const job=asTold(SIDE_JOBS.find(j=>j.id===active.id),wallet.settled);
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
    const brief=doc.createElement('p');brief.textContent=job.brief;if(Number.isFinite(job.rush)){const late=doc.createElement('strong');late.className='job-deadline';late.textContent='Corre prisa: quedan '+hoursWords(Math.max(1,job.rush))+'. Después lo '+(whoElse(wallet)===RIVALS.name?'harán ':'hará ')+whoElse(wallet)+'.';brief.prepend(late);}const fame=fameElement(wallet,job,doc);
    const fee=doc.createElement('div');fee.className='nexo-offer-fee';
    const amount=doc.createElement('strong');const theirs=inTheirMoney(job,job.pay);amount.textContent=theirs??job.pay+' €';
    const paymentLabel=doc.createElement('small');paymentLabel.textContent='Se cobra al entregar';fee.append(paymentLabel,amount);const rate=rateNote(wallet?.mercenary,job);if(rate){const why=doc.createElement('span');why.className='nexo-offer-rate';why.dataset.rate=rate.kind;if(job.basePay){const was=doc.createElement('s');was.textContent=job.basePay+' €';why.append(was,' ');}why.append(rate.text);fee.append(why);}if(theirs){const euros=doc.createElement('em');euros.textContent='al cambio '+job.pay+' €';fee.append(euros);}
    const trip=jobExpenses(job,[],{away:wallet?.away?.city,wallet}),bill=trip.total?doc.createElement('p'):null;if(bill){bill.className='nexo-offer-trip';for(const item of expenseItems(job,trip,changerName(job,wallet))){const row=doc.createElement('span'),value=doc.createElement('b');value.textContent='−'+-item.credits+' €';row.append(item.label+' ',value);bill.append(row);}}
    const facts=doc.createElement('dl');facts.className='job-facts';for(const [k,v] of [['Lugar',jobPlace(job)],['Trabajo',jobKind(job)],...(heatIn(wallet?.mercenary,job)>=WANTED_AT?[['Allí','Os buscan']]:[])]){const row=doc.createElement('div'),dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=k;dd.textContent=v;row.append(dt,dd);facts.append(row);}
    const conditions=doc.createElement('p');conditions.className='nexo-offer-conditions';conditions.textContent=['Saqueo permitido',...contractRequirements(job)].join(' · ');
    const actions=doc.createElement('div');actions.className='nexo-offer-actions';
    const relationship=helixClientRelationship(wallet,job.client),ledger=clientLedger(wallet,job.client,relationship?.conduct,doc);
    const button=doc.createElement('button');button.type='button';button.dataset.nexoAccept=job.id;button.textContent='Preparar encargo';button.disabled=!enabled||!openSide||!!advance||!!active;button.onclick=()=>{if(allowed()&&openSide&&!getWallet().mercenaryFinance?.advance&&!getWallet().mercenary?.active)openSide(job.id);};const head=doc.createElement('div');head.className='hub-client-header';head.append(createClientPortrait(job.client,doc),source);const fallout=fallouts.find(row=>row.triggered&&row.client===job.client),memory=clientMemoryVoice(wallet,job.client),voice=doc.createElement('p');voice.className='nexo-client-voice';voice.dataset.clientVoice=memory?.tone??'first';voice.textContent='«'+((fallout?.triggered&&fallout.client===job.client?fallout.message:null)??relationship?.message??memory?.message??'Lee las condiciones del encargo.')+'»';entry.append(head,title,fame??voice,brief,facts,fee,...(bill?[bill]:[]),conditions);const warning=sideJobConflictWarning(job.id);if(warning){const notice=doc.createElement('p');notice.className='nexo-conflict-warning';notice.textContent=warning;entry.append(notice);}actions.append(button);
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
    entry.append(tag,title,note);const fallout=fallouts.find(row=>row.triggered&&row.client===job.client);if(fallout?.triggered&&fallout.client===job.client){const reply=doc.createElement('p');reply.className='nexo-client-voice';reply.textContent='«'+fallout.message+'»';entry.append(reply);}list.append(entry);
   }
   mountContractFiles();
   // A refreshed file may remove the action entirely (for example after
   // cancelling an advance). Resume at the neutral index, not a paid action.
   if(restoreArchiveFocus)(list.querySelector('.job-folder[aria-pressed=true]')||dialog.querySelector('.market-heading button'))?.focus({preventScroll:true});
 }
 // A fresh visit starts at the pile; a refresh keeps the open file.
 return {open(){selectedFile=null;signature='';refresh();panel.scrollTop=0;},refresh};
}
