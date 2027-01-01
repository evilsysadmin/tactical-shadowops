import {HOME,citySite} from './worldMap.js';
// The sky over each town on its own date: the season of its hemisphere, its
// latitude and a little luck that is the same for everybody that day. Most
// days it only changes the light; some nights it changes the job.
const mix=text=>{let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return (h^(h>>>13))>>>0;};
export const SKIES=Object.freeze({
 clear:Object.freeze({name:'Despejado',icon:'☀'}),cloud:Object.freeze({name:'Nublado',icon:'☁'}),rain:Object.freeze({name:'Lluvia',icon:'☂'}),
 storm:Object.freeze({name:'Tormenta',icon:'⚡'}),fog:Object.freeze({name:'Niebla',icon:'≋'}),snow:Object.freeze({name:'Nieve',icon:'❄'}),heat:Object.freeze({name:'Bochorno',icon:'☀'})
});
const SEASONS=Object.freeze(['winter','spring','summer','autumn']);
export const SEASON_NAMES=Object.freeze({winter:'invierno',spring:'primavera',summer:'verano',autumn:'otoño',dry:'época seca',wet:'época de lluvias'});
// month: 0-11 on the town's own calendar
export function seasonOf(lat,month){
 if(Math.abs(lat)<20)return (month>=4&&month<=9)===(lat>=0)?'wet':'dry';
 const turn=Math.floor(((month+1)%12)/3);return SEASONS[lat<0?(turn+2)%4:turn];
}
// Rough climate by latitude: mean of the coldest and the warmest month.
const ODD=Object.freeze({'Dubái':[19,36,.02],'Norte de Irak':[7,34,.14],'Afganistán':[-2,24,.2],'Sahel':[24,33,.12],'Londres':[5,19,.45],'Bangkok':[27,31,.35]});
function climate(city,lat){
 const own=ODD[city];if(own)return own;const a=Math.abs(lat);
 return a<30?[17,28,.3]:a<39?[11,27,.18]:a<43?[9,26,.22]:a<46?[4,24,.28]:[1,20,.36];
}
export function weatherIn(city,date){
 const site=citySite(city)??(city==='Barcelona'?HOME:null);if(!site||!(date instanceof Date)||Number.isNaN(date.getTime()))return null;
 const month=date.getMonth(),season=seasonOf(site.lat,month),[cold,warm,wet]=climate(city,site.lat),h=mix(city+'|'+date.getFullYear()+'-'+month+'-'+date.getDate()),roll=(h%1000)/1000,swing=((h>>>10)%9)-4;
 const peak=site.lat<0?0:6,near=Math.cos((month-peak)/12*2*Math.PI),hour=date.getHours(),day=Math.round((cold+warm)/2+(warm-cold)/2*near+swing+(hour>=10&&hour<20?3:-3));
 const rainy=season==='wet'?Math.min(.6,wet*1.8):season==='dry'?wet*.3:season==='summer'?wet*.45:season==='autumn'?wet*1.25:wet;
 const foggy=Math.abs(site.lat)>38&&(season==='winter'||season==='autumn')&&(hour<10||hour>=21)?.1:0;
 let kind=roll<rainy*.2?'storm':roll<rainy?(day<=1?'snow':'rain'):roll<rainy+foggy?'fog':roll<rainy+foggy+.25?'cloud':day>=33?'heat':'clear';
 if(kind==='storm'&&day<=1)kind='snow';
 return {kind,temp:day,season,...SKIES[kind]};
}
export const wordsOf=w=>w?w.name+', '+w.temp+'°':'';
// What it does to a job. Everything else is only scenery.
export const HUSH=Object.freeze({rain:.88,storm:.72});
export const skyHush=state=>HUSH[state?.sky]??1;
// Said once, when the crew is already at the door.
export const SKY_LINES=Object.freeze({rain:'Llueve. El agua tapa parte del ruido que hagáis.',storm:'Cae una tormenta encima del barrio. Con los truenos se oye mucho menos, y nadie conduce rápido.',snow:'Nieva. Nadie conduce rápido, y cada paso al raso deja huella.',fog:'Niebla cerrada. Al raso se ve poco, vosotros y ellos.'});
// Wet roads, snow or a wall of fog: the patrol takes one turn more.
export const slowRoads=kind=>['storm','snow','fog'].includes(kind);
// And nobody takes off or puts to sea in the middle of it.
const WAIT=Object.freeze({storm:Object.freeze({'Vuelo':5,'Avioneta':7,'Ferry':8}),snow:Object.freeze({'Vuelo':6,'Avioneta':9,'Furgoneta':2,'Autobús nocturno':2,'Coche de alquiler':2,'Camión':3}),fog:Object.freeze({'Vuelo':3,'Avioneta':5,'Ferry':2})});
export const skyDelay=(kind,way)=>WAIT[kind]?.[way]??0;
// Gloves and a heavy jacket raise no eyebrow when it is this cold.
export const coldEnough=w=>!!w&&w.temp<=11;
