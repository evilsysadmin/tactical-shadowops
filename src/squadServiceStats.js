import {serviceIdentity} from './operativeIdentity.js';
import {validateWeaponInstances} from './weaponInstances.js';
import {operativeCareer,rankFor,serviceDecorations} from './career.js';
// Team outcomes are duplicated in each operative record. Only show an agreed
// total; divergent historical records cannot establish a unique team count.
const names=['Vega','Echo'];
const personalKeys=['xp','neutralizations','takedowns','hacks','revives','objectiveExtractions'];
// A snapshot of currently owned, individually attributed weapons. This is
// not lifetime loot or a new career ledger: sales naturally remove units.
export function attributedStockCounts(wallet){
 const counts=new Map();
 if(!validateWeaponInstances(wallet?.equipmentUnits?.weapons,wallet?.weaponInstances))return counts;
 for(const unit of wallet.weaponInstances.items){
  const id=serviceIdentity(unit.salvageFinder?.id);
  if(!id||!Number.isSafeInteger(unit.salvageRun)||unit.salvageRun<1)continue;
  counts.set(id,(counts.get(id)??0)+1);
 }
 return counts;
}
export function squadServiceStats(career,roster=names.map(name=>({name})),wallet){
 const stock=attributedStockCounts(wallet);
 const operatives=roster.map(operative=>{
  const {name}=operative,service=operativeCareer(career,operative);
  return {name,recoveredWeaponsInStock:stock.get(serviceIdentity(operative))??0,rank:rankFor(service.xp).name,decorations:serviceDecorations(service).length,...Object.fromEntries([...personalKeys,'missions','successes','clean','ghostExtractions'].map(k=>[k,service[k]]))};
 });
 const agreed=key=>operatives.every(o=>o[key]===operatives[0][key])?operatives[0][key]:null;
 const missions=agreed('missions'),successes=agreed('successes');
 const valid=missions!==null&&successes!==null&&successes<=missions;
 const clean=agreed('clean'),ghost=agreed('ghostExtractions');
 return {missions:valid?missions:null,successes:valid?successes:null,successRate:valid&&missions>0?Math.round(successes/missions*100):null,clean:valid&&clean!==null&&clean<=successes?clean:null,ghost:valid&&ghost!==null&&ghost<=successes?ghost:null,actions:Object.fromEntries(personalKeys.filter(k=>k!=='xp').map(k=>[k,operatives.reduce((n,o)=>n+o[k],0)])),operatives};
}
export function renderSquadServiceStats(container,career,roster,{dossier=false,wallet}={}){
 const stats=squadServiceStats(career,roster,wallet),fragment=document.createDocumentFragment();
 if(dossier){
  const group=(heading,items)=>{const section=document.createElement('section'),title=document.createElement('h4'),list=document.createElement('dl');title.textContent=heading;list.className='briefing-service-metrics';for(const [label,value] of items){const row=document.createElement('div'),term=document.createElement('dt'),data=document.createElement('dd');term.textContent=label;data.textContent=String(value??'—');row.append(term,data);list.append(row);}section.append(title,list);fragment.append(section);};
  if(stats.missions===null||stats.missions===0){const p=document.createElement('p');p.textContent=stats.missions===null?'Historial inconsistente; total de equipo no disponible.':'Sin operaciones registradas todavía.';fragment.append(p);}
  group('Operaciones',[['Misiones',stats.missions],['Éxitos',stats.successes],['Tasa de éxito',stats.successRate===null?'—':stats.successRate+'%'],['Limpias',stats.clean],['Fantasma',stats.ghost]]);
  group('Acciones en servicio',[['Neutralizaciones',stats.actions.neutralizations],['Derribos silenciosos',stats.actions.takedowns],['Hackeos',stats.actions.hacks],['Reanimaciones',stats.actions.revives]]);
  for(const o of stats.operatives)group(o.name,[['Rango',o.rank],['Experiencia',o.xp+' XP'],['Condecoraciones',o.decorations],['Completadas',o.successes+'/'+o.missions],...(o.recoveredWeaponsInStock?[['Armas recuperadas aún en arsenal',o.recoveredWeaponsInStock]]:[])]);
  container.replaceChildren(fragment);return;
 }
 const line=text=>{const p=document.createElement('p');p.textContent=text;fragment.append(p);};
 if(stats.missions===null)line('Historial de operaciones inconsistente; total de equipo no disponible.');
 else if(stats.missions===0)line('Sin operaciones registradas todavía.');
 else line('Operaciones: '+stats.missions+' · Éxitos: '+stats.successes+' · Tasa de éxito: '+stats.successRate+'%');
 line('Limpias: '+(stats.clean??'—')+' · Fantasma: '+(stats.ghost??'—'));
 line('Neutralizaciones: '+stats.actions.neutralizations+' · Derribos silenciosos: '+stats.actions.takedowns+' · Hackeos: '+stats.actions.hacks+' · Reanimaciones: '+stats.actions.revives);
 for(const o of stats.operatives)line(o.name+' · '+o.rank+' · '+o.xp+' XP · '+o.decorations+' condecoraciones · '+o.successes+'/'+o.missions+' operaciones completadas');
 container.replaceChildren(fragment);
}
