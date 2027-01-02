import {crewNews} from './loyalty.js';
import {gameNow} from './gameClock.js';
import {dayWords,localDate,skyIn} from './localSky.js';
import {wordsOf} from './weather.js';
import {HOME_ZONE,ZONES,awayFrom,localTime} from './travel.js';
import {heatMark} from './heatMark.js';
import {heatLevel,normalizeHeat,raidWatch} from './heat.js';
import {huntFacts} from './bounty.js';
import {justTaken} from './rushJobs.js';
import {RIVALS,rivalsLeft} from './rivalCrew.js';
import {SIDE_JOBS} from './mercenarySideJobs.js';
import './travel.css';
// The town and its clock, with the clock at home beside it.
export function renderWhereabouts(host,record,at=gameNow(record)){
 const doc=host.ownerDocument,city=awayFrom(record),make=(tag,text)=>{const n=doc.createElement(tag);n.textContent=text;return n;};
 const here=city??'Barcelona',sky=dayWords(localDate(here,at))+' · '+wordsOf(skyIn(here,at)),all=normalizeHeat(record?.mercenary?.heat),heat=all[city??'Barcelona']??0,hunted=huntFacts(record),talk=crewNews(record),gone=justTaken(record).map(id=>SIDE_JOBS.find(j=>j.id===id)?.title).filter(Boolean),stamp=[sky,JSON.stringify(all),gone,city,localTime(HOME_ZONE,at),city&&localTime(ZONES[city],at),hunted?.words,talk].join();if(host.dataset.stamp===stamp)return;host.dataset.stamp=stamp;
 host.replaceChildren(make('strong',(city??'Barcelona').toUpperCase()),make('time',localTime(city?ZONES[city]:HOME_ZONE,at)),make('small',sky),...(city&&ZONES[city]!==HOME_ZONE?[make('small','Barcelona '+localTime(HOME_ZONE,at))]:[]));
 const watch=raidWatch(record),scene=doc.getElementById?.('hideout-scene');if(scene){if(watch)scene.dataset.watch=watch.stage;else delete scene.dataset.watch;}
 const button=make('button','Heat '+heatLevel(heat)+'/10');button.type='button';button.className='whereabouts-heat';button.append(...[heatMark(heat,doc)].filter(Boolean));button.onclick=()=>{const dialog=doc.createElement('dialog'),title=make('h2','Presión policial por ciudad'),close=make('button','Cerrar'),list=doc.createElement('ul');dialog.className='heat-city-dialog';close.type='button';close.onclick=()=>dialog.close();for(const name of new Set([city??'Barcelona','Barcelona',...Object.keys(all)])){const row=make('li',name+' · '+heatLevel(all[name]??0)+'/10');const mark=heatMark(all[name]??0,doc);if(mark)row.append(mark);list.append(row);}dialog.append(title,list,close);doc.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();};host.append(button);
 if(watch){const line=make('p',watch.words);line.className='raid-warning';line.dataset.stage=watch.stage;host.append(line);}
 if(talk){const line=make('button',talk);line.type='button';line.className='raid-warning hunt-warning crew-news';host.append(line);}
 if(hunted){const line=make('button',hunted.name+': '+hunted.words[0].toLowerCase()+hunted.words.slice(1));line.type='button';line.className='raid-warning hunt-warning';line.dataset.stage=hunted.near>2?'parked':'passing';host.append(line);}
 if(gone.length){const line=make('p','Se os han adelantado: «'+gone.join('», «')+'» ya lo '+(rivalsLeft(record).length?'han hecho '+RIVALS.name:'ha hecho otra gente')+'.');line.className='raid-warning job-taken';host.append(line);}
}
