import {sideJobOffers,sideJobQuote} from './mercenarySideJobs.js';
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
export function createNexoServices(dialog,{getWallet,allowed,identify,maintain,onChange,openMain,openSide}){
 const doc=dialog.ownerDocument,nav=doc.createElement('nav'),panel=doc.createElement('div'),status=doc.createElement('p'),list=doc.createElement('div');
 nav.className='nexo-service-nav';nav.setAttribute('aria-label','Servicios de NEXO');
 panel.className='nexo-service-panel';panel.hidden=true;
 status.className='nexo-service-status';status.setAttribute('role','status');
 list.className='nexo-service-list';panel.append(status,list);
 dialog.querySelector('.fixer-terminal').after(nav,panel);
 const tradeNodes=[...dialog.children].filter(e=>e.matches('.market-category-nav,#market-category,.fixer-toolbar,#market-status,#market-stock,#market-accessories,#market-list,small'));
 for(const node of tradeNodes)node.dataset.nexoTrade='';
 let mode='trade',signature='';
 const buttons=new Map();
 function refresh(){
  if(mode==='trade')return;
  if(mode==='contracts'){
   let board,wallet,offers=[];
   try{wallet=getWallet();board=mercenaryBoard(readCampaign(gameStorage()),wallet);offers=sideJobOffers(wallet);}catch{board=null;}
   const enabled=allowed(),stamp=JSON.stringify([board,offers,enabled,wallet?.mercenary?.reputation??0,wallet?.mercenary?.clients??null]);if(signature===stamp)return;signature=stamp;
   list.replaceChildren();
   const card=doc.createElement('article');card.className='nexo-service-item';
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
   status.textContent=board?.balance!=null?'Fondos disponibles · '+board.balance+' CR · Reputación '+(wallet?.mercenary?.reputation??0)+'/100':'';
   card.append(tag,name,brief,note);
   if(board&&(board.kind==='main'||board.kind==='followup')&&openMain){const button=doc.createElement('button');button.type='button';button.textContent='Abrir expediente';button.dataset.nexoMain='';button.disabled=!enabled;button.onclick=()=>{if(allowed())openMain(board.kind);};card.append(button);}
   list.append(card);
   if(board)for(const job of offers){const entry=doc.createElement('article');entry.className='nexo-service-item';entry.dataset.sideJob=job.id;
    const source=doc.createElement('small');source.textContent='ENCARGO SECUNDARIO · '+job.client.toUpperCase();
    const title=doc.createElement('strong');title.textContent=job.title;
    const brief=doc.createElement('p');brief.textContent=job.brief;
    const fee=doc.createElement('small');fee.textContent=job.pay+' CR · Pago contra entrega · Saqueo permitido';
    const history=doc.createElement('small');history.dataset.clientHistory=job.client;history.textContent=nexoClientHistoryLabel(wallet,job.client);
    const button=doc.createElement('button');button.type='button';button.dataset.nexoAccept=job.id;button.textContent='Preparar encargo';button.disabled=!enabled||!openSide;button.onclick=()=>{if(allowed()&&openSide)openSide(job.id);};entry.append(source,title,brief,fee,history,button);
    const quote=sideJobQuote(wallet,job.id,'negotiated');
    const negotiate=doc.createElement('button');negotiate.type='button';negotiate.dataset.nexoNegotiate=job.id;
    negotiate.disabled=!enabled||!openSide||!quote;
    negotiate.textContent=quote?'Exigir '+quote.fee+' CR':'Negociación · requiere reputación 20 y 3 éxitos con el cliente';
    negotiate.onclick=()=>{if(allowed()&&openSide&&sideJobQuote(getWallet(),job.id,'negotiated'))openSide(job.id,'negotiated');};
    entry.append(negotiate);list.append(entry);
   }
   return;
  }
  const wallet=getWallet(),rows=nexoServiceRows(wallet,mode),enabled=allowed(),stamp=JSON.stringify([mode,enabled,wallet.balance,rows]);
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
 function select(next){
  mode=next;signature='';status.textContent='';dialog.dataset.nexoMode=next;
  panel.hidden=next==='trade';
  for(const [id,button] of buttons)button.setAttribute('aria-pressed',String(id===next));
  refresh();
 }
 for(const [id,label] of modes){const button=doc.createElement('button');button.type='button';button.dataset.nexoService=id;button.textContent=label;button.onclick=()=>select(id);buttons.set(id,button);nav.append(button);}
 select('trade');
 return {open:()=>select('trade'),refresh};
}
