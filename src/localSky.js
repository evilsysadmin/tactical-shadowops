import {gameNow,jobHours,tripHours,wallClock} from './gameClock.js';
import {cityRoute} from './jobExpenses.js';
import {HOME_ZONE,ZONES} from './travel.js';
import {HOME,jobSite} from './worldMap.js';
import {skyDelay,weatherIn} from './weather.js';
// The sky where somebody is standing, by the clock and the calendar of there.
const FAR=Object.freeze({'Norte de Irak':'Asia/Baghdad','Afganistán':'Asia/Kabul','Sahel':'Africa/Bamako'});
export const zoneOf=city=>ZONES[city]??FAR[city]??HOME_ZONE;
export const localDate=(city,at)=>wallClock(zoneOf(city),at);
export const skyIn=(city,at)=>weatherIn(city,localDate(city,at));
// Jobs are done at night, whatever the clock said when the crew left.
export function nightSky(city,day){const night=new Date(day);night.setHours(22,0,0,0);return weatherIn(city,night);}
export const jobSky=(record,job,now=Date.now())=>{
 const city=jobSite(job)?.city;return city?nightSky(city,localDate(city,gameNow(record,jobHours(record,job),now))):null;
};
// Bad weather at either end keeps planes and boats waiting.
export function roadDelay(record,city,way=null,now=Date.now()){
 const by=cityRoute(city,way)?.way,at=gameNow(record,0,now);return by?Math.max(...[HOME.city,city].map(c=>skyDelay(skyIn(c,at)?.kind,by))):0;
}
export const roadHours=(record,city,way=null,now=Date.now())=>tripHours(city,way)+roadDelay(record,city,way,now);
const DAY=new Intl.DateTimeFormat('es-ES',{weekday:'short',day:'numeric',month:'short'});
export const dayWords=date=>DAY.format(date).replaceAll(',','');
