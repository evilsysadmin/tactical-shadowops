import {operativeCareer,rankFor,serviceDecorations} from './career.js';
// Team outcomes are duplicated in each operative record. Only show an agreed
// total; divergent historical records cannot establish a unique team count.
const names=['Vega','Echo'];
const personalKeys=['xp','neutralizations','takedowns','hacks','revives','objectiveExtractions'];
export function squadServiceStats(career,roster=names.map(name=>({name}))){
 const operatives=roster.map(operative=>{
  const {name}=operative,service=operativeCareer(career,operative);
  return {name,rank:rankFor(service.xp).name,decorations:serviceDecorations(service).length,...Object.fromEntries([...personalKeys,'missions','successes','clean','ghostExtractions'].map(k=>[k,service[k]]))};
 });
 const agreed=key=>operatives.every(o=>o[key]===operatives[0][key])?operatives[0][key]:null;
 const missions=agreed('missions'),successes=agreed('successes');
 const valid=missions!==null&&successes!==null&&successes<=missions;
 const clean=agreed('clean'),ghost=agreed('ghostExtractions');
 return {missions:valid?missions:null,successes:valid?successes:null,successRate:valid&&missions>0?Math.round(successes/missions*100):null,clean:valid&&clean!==null&&clean<=successes?clean:null,ghost:valid&&ghost!==null&&ghost<=successes?ghost:null,actions:Object.fromEntries(personalKeys.filter(k=>k!=='xp').map(k=>[k,operatives.reduce((n,o)=>n+o[k],0)])),operatives};
}
export function renderSquadServiceStats(container,career,roster){
 const stats=squadServiceStats(career,roster),fragment=document.createDocumentFragment();
 const line=text=>{const p=document.createElement('p');p.textContent=text;fragment.append(p);};
 if(stats.missions===null)line('Historial de operaciones inconsistente; total de equipo no disponible.');
 else if(stats.missions===0)line('Sin operaciones registradas todavía.');
 else line('Operaciones: '+stats.missions+' · Éxitos: '+stats.successes+' · Tasa de éxito: '+stats.successRate+'%');
 line('Limpias: '+(stats.clean??'—')+' · Fantasma: '+(stats.ghost??'—'));
 line('Neutralizaciones: '+stats.actions.neutralizations+' · Derribos silenciosos: '+stats.actions.takedowns+' · Hackeos: '+stats.actions.hacks+' · Reanimaciones: '+stats.actions.revives);
 for(const o of stats.operatives)line(o.name+' · '+o.rank+' · '+o.xp+' XP · '+o.decorations+' condecoraciones · '+o.successes+'/'+o.missions+' operaciones completadas');
 container.replaceChildren(fragment);
}
