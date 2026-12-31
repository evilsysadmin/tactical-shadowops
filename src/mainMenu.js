import {readEconomy,STARTING_CREDITS} from './economy.js';
import {readCareer} from './career.js';
import {SAVE_SLOTS} from './saveSnapshot.js';
// Title screen for coming back to Tactical: a new tab, an expired session or a
// long absence. Continue the current squad, or wipe it and start a new game.
export const MENU_SEEN_KEY='tactical-shadowops.main-menu.v1';
export const FRESH_START_KEY='tactical-shadowops.fresh-start.v1';
export const FRESH_START_TTL=600000;
export const MAIN_MENU_ART='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/hideout/v2/hideout-crew.webp';
const MISSION_KEY='tactical-shadowops.mission.v1';

export function mainMenuSummary(storage,{scenarioTitle=id=>id}={}){
 let wallet=null,mission=null,started=false;
 try{started=Object.values(readCareer(storage)).some(entry=>!!entry.trait);}catch{}
 try{wallet=readEconomy(storage);}catch{}
 try{
  const save=JSON.parse(storage?.getItem(MISSION_KEY));
  if(typeof save?.scenario==='string'&&save.sim?.state)mission={title:scenarioTitle(save.scenario)||'Operación en curso',round:Number.isSafeInteger(save.sim.state.turn?.round)?save.sim.state.turn.round:null};
 }catch{}
 const operations=Number.isSafeInteger(wallet?.settled)?wallet.settled:0;
 // Preparing the company can commit funds or personnel before its first
 // deployment. Reopening must not call that saved company a new squad.
 const prepared=wallet!==null&&(wallet.balance!==STARTING_CREDITS||wallet.issued>0||
  (wallet.recruitment?.hired?.length??0)>0);
 return {hasProgress:started||operations>0||mission!==null||prepared,operations,balance:Number.isFinite(wallet?.balance)?wallet.balance:null,
  reputation:Number.isFinite(wallet?.mercenary?.reputation)?wallet.mercenary.reputation:0,mission};
}
// Reloading while playing (F5, a new version) goes straight on; the mark says
// when this tab was last being played.
// In-game navigation (URL, gate form, sessionStorage handoff) and
// back/forward go straight on. MENU_SEEN_KEY='seen' suppresses it for the
// tab (automation); 'once' suppresses only the next load (programmatic reloads).
export const PLAYING_KEY='tactical-shadowops.playing.v1';
export const AWAY_AFTER=30*60000;
const lastPlayed=session=>{try{const at=Number(session?.getItem(PLAYING_KEY));return at>0?at:null;}catch{return null;}};
export const awayTooLong=(session,now=Date.now())=>{const at=lastPlayed(session);return at===null||now<at||now-at>AWAY_AFTER;};
export const forgetPlaying=session=>{try{session?.removeItem(PLAYING_KEY);}catch{}};
export function keepPlaying(session,{doc=document,win=window,now=()=>Date.now()}={}){
 let gone=false;
 const mark=()=>{if(gone||doc.hidden||doc.getElementById('main-menu'))return;try{session?.setItem(PLAYING_KEY,String(now()));}catch{}};
 // Back after a long time: the mark stays old, so the next load says hello.
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden){gone=lastPlayed(session)!==null&&awayTooLong(session,now());mark();}});
 win.setInterval(mark,30000);win.addEventListener('beforeunload',mark);mark();
}
export function shouldShowMainMenu(source,session,now=Date.now()){
 if(source!=='fresh'&&source!=='reload')return false;
 try{
  const mark=session?.getItem(MENU_SEEN_KEY);
  if(mark==='once')session.removeItem(MENU_SEEN_KEY);
  return mark!=='seen'&&mark!=='once'&&(mark==='show'||awayTooLong(session,now));
 }catch{return true;}
}
export function skipMainMenuOnce(session){try{if(session?.getItem(MENU_SEEN_KEY)!=='seen')session?.setItem(MENU_SEEN_KEY,'once');}catch{}}
export function markMainMenuSeen(session){try{session?.setItem(MENU_SEEN_KEY,'seen');}catch{}}
export function freshStartPending(storage,now=Date.now()){
 try{const value=JSON.parse(storage?.getItem(FRESH_START_KEY));return Number.isFinite(value?.at)&&now-value.at>=0&&now-value.at<FRESH_START_TTL;}catch{return false;}
}

const node=(doc,tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
const credits=n=>n.toLocaleString('es-ES')+' €';

export function mountMainMenu(doc,{summary,onContinue,onNewGame,art,pickTraits=null,saves=null,options=null}){
 const dialog=node(doc,'dialog','main-menu');dialog.id='main-menu';dialog.setAttribute('aria-labelledby','main-menu-title');
 if(art)dialog.style.setProperty('--menu-art',`url("${art}")`);
 const shell=node(doc,'div','main-menu-shell');
 const brand=node(doc,'header','main-menu-brand');
 const kicker=node(doc,'small','main-menu-kicker','SHADOWOPS');
 const title=node(doc,'h1','main-menu-title','Tactical');title.id='main-menu-title';
 brand.append(kicker,title,node(doc,'p','main-menu-tagline','Dos pistolas viejas, un piso franco y nadie que os conozca.'));

 const card=node(doc,'section','main-menu-save');card.setAttribute('aria-label','Partida actual');
 if(summary.hasProgress){
  card.append(node(doc,'h2','','Partida actual'));
  const facts=node(doc,'dl','main-menu-facts');
  for(const [label,value] of [['Fondos',summary.balance===null?'—':credits(summary.balance)],['Renombre',String(summary.reputation)],['Operaciones',String(summary.operations)]]){
   const cell=node(doc,'div');cell.append(node(doc,'dt','',label),node(doc,'dd','',value));facts.append(cell);
  }
  card.append(facts);
  if(summary.mission)card.append(node(doc,'p','main-menu-mission','Misión en curso · '+summary.mission.title+(summary.mission.round?' · turno '+summary.mission.round:'')));
 }else card.classList.add('is-new'),card.append(node(doc,'h2','','Escuadra nueva'),node(doc,'p','main-menu-note','Vega y Echo esperan en el piso franco con la dotación inicial.'));

 const actions=node(doc,'nav','main-menu-actions');actions.setAttribute('aria-label','Menú principal');
 const primary=node(doc,'button','main-menu-primary',summary.mission?'Continuar misión':'Continuar');
 primary.type='button';primary.dataset.menuAction='continue';
 const fresh=node(doc,'button','main-menu-secondary','Nueva partida');fresh.type='button';fresh.dataset.menuAction='new-game';
 const load=node(doc,'button','main-menu-secondary','Cargar partida');load.type='button';load.dataset.menuAction='load-game';
 const settings=node(doc,'button','main-menu-secondary','Opciones');settings.type='button';settings.dataset.menuAction='options';
 primary.disabled=!summary.hasProgress;
 actions.append(primary,load,fresh,settings);
 const panel=node(doc,'section','main-menu-panel');panel.hidden=true;
 const panelTitle=node(doc,'h2','','');const content=node(doc,'div','main-menu-panel-content');
 const panelBack=node(doc,'button','main-menu-secondary','Volver');panelBack.type='button';panelBack.dataset.menuAction='back';
 const panelStatus=node(doc,'p','main-menu-status');panelStatus.setAttribute('role','status');
 panel.append(panelTitle,content,panelStatus,panelBack);
 let panelTrigger=null;
 const showPanel=(title,trigger)=>{panelTitle.textContent=title;panelStatus.textContent='';actions.hidden=card.hidden=true;panel.hidden=false;panelTrigger=trigger;panelBack.focus();};
 panelBack.onclick=()=>{panel.hidden=true;actions.hidden=card.hidden=false;panelTrigger?.focus();};
 const drawSlots=()=>{
  content.replaceChildren();const state=saves?.read();
  if(!state?.ok){panelStatus.textContent='No se pueden leer las partidas guardadas.';return;}
  content.append(node(doc,'p','main-menu-note','Guardados manuales de este navegador. El autoguardado se sincroniza con tu cuenta cuando está disponible.'));
  for(const [index,slot] of state.slots.entries()){
   const row=node(doc,'article','main-menu-slot');
   row.append(node(doc,'h3','','Ranura '+(index+1)));
   if(slot){
    const storage={getItem:key=>{const entry=Object.entries(SAVE_SLOTS).find(([,id])=>id===key);return entry&&slot.snapshot.slots[entry[0]]?JSON.stringify(slot.snapshot.slots[entry[0]]):null;}};
    const info=mainMenuSummary(storage);
    row.append(node(doc,'p','',new Date(slot.at).toLocaleString('es-ES')+' · '+credits(info.balance??0)+' · '+info.operations+' operaciones'));
   }else row.append(node(doc,'p','','Vacía'));
   const buttons=node(doc,'div','main-menu-slot-actions');
   const restore=node(doc,'button','main-menu-secondary','Cargar');restore.type='button';restore.disabled=!slot;restore.dataset.loadSlot=String(index);
   restore.onclick=()=>{if(!saves.confirm('¿Cargar esta ranura? Se sustituirá el autoguardado actual, también en tu cuenta si está sincronizada.'))return;const result=saves.load(index);if(!result.ok)panelStatus.textContent='No se pudo cargar la partida.';};
   const save=node(doc,'button','main-menu-secondary','Guardar');save.type='button';save.disabled=!summary.hasProgress||!!summary.mission;save.dataset.saveSlot=String(index);
   save.onclick=()=>{if(slot&&!saves.confirm('¿Sobrescribir esta ranura?'))return;const result=saves.save(index);panelStatus.textContent=result.ok?'Partida guardada.':'No se pudo guardar la partida.';if(result.ok)drawSlots();};
   buttons.append(restore,save);row.append(buttons);content.append(row);
  }
 };
 load.onclick=()=>{showPanel('Partidas guardadas',load);drawSlots();};
 settings.onclick=()=>{showPanel('Opciones',settings);content.replaceChildren();options?.(content);};

 const confirm=node(doc,'section','main-menu-confirm');confirm.hidden=true;confirm.setAttribute('role','alertdialog');confirm.setAttribute('aria-labelledby','main-menu-confirm-title');
 const confirmTitle=node(doc,'h2','','¿Empezar una partida nueva?');confirmTitle.id='main-menu-confirm-title';
 const wipe=node(doc,'button','main-menu-danger','Borrar y empezar de cero');wipe.type='button';wipe.dataset.menuAction='confirm-new-game';
 const back=node(doc,'button','main-menu-secondary','Volver');back.type='button';back.dataset.menuAction='cancel-new-game';
 const status=node(doc,'p','main-menu-status');status.setAttribute('role','status');
 const confirmActions=node(doc,'div','main-menu-confirm-actions');confirmActions.append(wipe,back);
 const warning=node(doc,'p','','Se borran los fondos, el arsenal, el personal, la campaña y los récords de la partida actual'+(summary.mission?', y se abandona la misión en curso':'')+'. Las ranuras manuales se conservan. Si guardas la partida en tu cuenta, también se sustituye allí. No se puede deshacer.');warning.id='main-menu-confirm-warning';
 confirm.setAttribute('aria-describedby',warning.id);
 confirm.append(confirmTitle,warning,confirmActions,status);

 shell.append(brand,card,actions,confirm,panel);dialog.append(shell);doc.body.append(dialog);
 const close=()=>{if(dialog.open)dialog.close();dialog.remove();};
 // A squad with nothing behind it says first who its two people were.
 const begin=choice=>{close();onContinue?.(choice);};
 primary.onclick=()=>{if(summary.hasProgress||!pickTraits)begin();else pickTraits(begin);};
 fresh.onclick=()=>{if(!summary.hasProgress){if(pickTraits)pickTraits(begin);else begin();return;}actions.hidden=true;card.hidden=true;confirm.hidden=false;back.focus();};
 back.onclick=()=>{confirm.hidden=true;actions.hidden=false;card.hidden=false;status.textContent='';fresh.focus();};
 const restart=choice=>{
  wipe.disabled=back.disabled=true;
  const result=onNewGame?.(choice);
  if(result&&result.ok===false){wipe.disabled=back.disabled=false;status.textContent=result.restored?'No se pudo borrar la partida; se conservaron los datos.':'No se pudo completar el borrado. Revisa los permisos de almacenamiento del navegador.';}
  else status.textContent='Preparando una escuadra nueva…';
 };
 wipe.onclick=()=>{if(pickTraits)pickTraits(restart);else restart();};
 // Escape is "continue", never an accidental wipe.
 dialog.addEventListener('cancel',event=>{event.preventDefault();if(!confirm.hidden){back.click();return;}if(!panel.hidden){panelBack.click();return;}if(!primary.disabled)primary.click();});
 dialog.showModal();(primary.disabled?fresh:primary).focus();
 return {dialog,close};
}
