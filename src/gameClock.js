import {cityRoute,jobRoute} from './jobExpenses.js';
import {HOME,citySite} from './worldMap.js';
// The crew lives by the real clock, plus every hour it has spent on the road.
// The record keeps only those hours, so the calendar never goes back.
// How long a road is comes from the map: the real distance from home, a little
// longer than a straight line, at the pace of whatever the crew travels in.
const pace=(speed,wait,detour=1.25)=>Object.freeze({speed,wait,detour});
export const PACES=Object.freeze({'Furgoneta':pace(85,0),'Autobús nocturno':pace(75,1),'Coche de alquiler':pace(100,0),'Tren nocturno':pace(95,1),'Ferry':pace(40,3,1.1),'Camión':pace(65,4),'Carguero':pace(35,10,1.4),'Vuelo':pace(780,4,1.05),'Avioneta':pace(380,2,1.05),'Convoy':pace(55,8)});
const rad=v=>v*Math.PI/180;
export function kilometres(a,b){
 const h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2;return 2*6371*Math.asin(Math.sqrt(h));
}
const HOUR=36e5;
// The same instant as the clocks of a town show it, for whoever reads the
// hour and the day off a Date without knowing where it is.
export function wallClock(zone,at=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(at).map(x=>[x.type,Number(x.value)]));
 return new Date(p.year,p.month-1,p.day,p.hour,p.minute);
}
export const normalizeClock=v=>Number.isSafeInteger(v)&&v>0?Math.min(v,1e6):0;
export function tripHours(city,way=null){
 const to=citySite(city),p=PACES[cityRoute(city,way)?.way];if(!to||!p)return 0;
 return Math.max(1,Math.round(kilometres(HOME,to)*p.detour/p.speed+p.wait));
}
// One way to a job from home; whoever already sleeps in that town walks there.
export const jobHours=(record,job)=>record?.away?0:tripHours(jobRoute(job)?.city);
// A job eats the evening even round the corner: getting in place, the job
// itself, losing whoever follows and coming back. The road goes on top.
export const JOB_HOURS=3;
export const nightHours=(record,job)=>2*jobHours(record,job)+JOB_HOURS;
// When the crew went in, told from a record that is already back home.
export const startedAt=(record,job,at=Date.now())=>gameNow(record,jobHours(record,job)-nightHours(record,job),at);
export const gameNow=(record,extra=0,now=Date.now())=>new Date(now+(normalizeClock(record?.clock)+extra)*HOUR);
export const hoursWords=h=>h<24?h+' h':Math.floor(h/24)+(h<48?' día':' días')+(h%24?' y '+h%24+' h':'');
