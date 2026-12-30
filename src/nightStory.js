// The back of the sheet: the night told in a few lines, from what was measured.
const WORDS=['cero','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'];
const count=(n,one,many,male=false)=>(n===1?(male?'un':'una'):WORDS[n]??String(n))+' '+(n===1?one:many);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const safe=n=>Number.isSafeInteger(n)&&n>0?n:0;
export function spell(seconds){
 const s=safe(seconds),m=Math.floor(s/60),r=s%60;
 return m?count(m,'minuto','minutos',true)+(r?' y '+r+(r===1?' segundo':' segundos'):''):r+(r===1?' segundo':' segundos');
}
export function nightStory(report){
 if(!report)return [];
 const lines=[],shots=safe(report.shots),down=safe(report.neutralized),held=Math.min(down,safe(report.takedowns)),heads=safe(report.headshots);
 lines.push(report.success?'Dentro y fuera en '+spell(report.seconds)+'.':'Se torció a los '+spell(report.seconds)+'.');
 lines.push(shots?cap(count(shots,'tiro','tiros',true))+(heads?', '+(heads===1?'uno a la cabeza':count(heads,'','').trim()+' a la cabeza'):'')+'.':'Ni un tiro.');
 if(!down)lines.push('No cayó nadie.');
 else if(down===1)lines.push(held?'Cayó uno, a mano.':'Cayó uno.');
 else lines.push('Cayeron '+(WORDS[down]??down)+(held===down?', todos a mano':held===1?', uno a mano':held?', '+(WORDS[held]??held)+' a mano':'')+'.');
 const dead=Math.min(down,safe(report.dead)),last=Math.min(dead,safe(report.finished));
 if(dead)lines.push((dead===down?down===1?'No se levantará':'No se levantará ninguno':cap(dead===1?'uno':WORDS[dead]??String(dead))+' no se levantará'+(dead===1?'':'n'))+(!last?'':last===dead?': rematado'+(dead===1?'':'s')+' en el suelo':', '+(last===1?'uno de ellos rematado':(WORDS[last]??last)+' de ellos rematados')+' en el suelo')+'.');
 else if(down>held&&Number.isSafeInteger(report.dead))lines.push(down-held===1?'Saldrá del hospital.':'Saldrán todos del hospital.');
 if(safe(report.bodiesFound))lines.push(report.bodiesFound===1?'Encontraron un cuerpo.':'Encontraron '+(WORDS[report.bodiesFound]??report.bodiesFound)+' cuerpos.');
 if(report.alarm)lines.push('Sonó la alarma en todo el edificio.');
 else if(!report.combatZone&&!report.siege){
  if(report.ghost)lines.push('Mañana nadie sabrá que estuvisteis.');
  else if(!report.compromised&&report.peak>=60)lines.push('Alguien estuvo a un paso de veros.');
  else if(report.compromised&&!shots)lines.push('Os vieron la cara.');
 }
 return lines;
}
const once=n=>n===1?'una vez':(n===2?'dos':WORDS[n]??n)+' veces';
// What each one did, in the third person and only what was recorded.
export function operativeStory(agent,index,state,report,nameOf=a=>a.name){
 const r=agent?.record??{},parts=[],held=safe(r.takedowns),down=safe(r.neutralizations),other=Number.isInteger(agent?.carrying)?state.agents[agent.carrying]:null;
 if(report?.success&&other&&other!==agent&&other.downed&&other.carriedBy===index)parts.push('sacó a '+nameOf(other)+' a cuestas');
 if(report?.success&&state.carrier===index)parts.push('salió con el expediente');
 if(held)parts.push('tumbó a '+(held===1?'uno':WORDS[held]??held)+' sin ruido');
 if(down>held)parts.push('dejó a '+(down-held===1?'uno':WORDS[down-held]??down-held)+' en el suelo');
 if(safe(r.revives))parts.push('levantó a su compañero '+once(r.revives));
 if(safe(r.hacks))parts.push('abrió '+(r.hacks===1?'un sistema':(WORDS[r.hacks]??r.hacks)+' sistemas'));
 if(safe(r.healing))parts.push('gastó vendas');
 if(safe(r.damageTaken))parts.push('se llevó lo suyo');
 if(!parts.length)return 'Cubrió la espalda.';
 return cap(parts.length===1?parts[0]:parts.slice(0,-1).join(', ')+' y '+parts.at(-1))+'.';
}
// The sheet turned over. The corner that turns it is the details' summary.
export function renderNightBack(details,{state,report,nameOf,portrait}){
 const doc=details.ownerDocument,make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 let back=doc.getElementById('report-night');if(!back){back=make('div','report-night');back.id='report-night';details.querySelector('summary').after(back);}
 const story=make('ul','report-night-story'),crew=make('ul','report-night-crew');story.append(...nightStory(report).map(line=>make('li','',line)));
 crew.append(...state.agents.map((a,i)=>{const li=make('li'),photo=make('span','report-night-photo'),copy=make('div');photo.setAttribute('aria-hidden','true');photo.dataset.seat=String(i);portrait(photo,a);copy.append(make('strong','',nameOf(a)),make('p','',operativeStory(a,i,state,report,nameOf)));li.append(photo,copy);return li;}));
 back.replaceChildren(story,crew);
 const corner=details.querySelector('summary'),label=()=>{corner.textContent=details.open?'Volver':'Cómo fue';};details.ontoggle=label;label();
}
