import {coverFactor,coverTalk,heatUnder} from './passports.js';
import {MASK} from './balaclava.js';
import {GLOVES} from './gloves.js';
import {weaponDefinition} from './loadout.js';
import {concealmentOf,hidden} from './concealment.js';
import {jobSite} from './worldMap.js';
import {cityRoute,gunBribe,jobRoute} from './jobExpenses.js';
// Somebody may stop the crew on the way. The more the guns show, the likelier
// it gets. The draw belongs to the job and the deployment number, so closing
// the page deals nothing new; travelling lighter does change the outcome.
const post=(who,where,scene,line)=>Object.freeze({who,where,scene,line});
const POSTS=Object.freeze({
 'Perpiñán':post('Gendarmería','Le Perthus','road','«Buenas noches. Abra atrás. Despacio.»'),
 'Marsella':post('Gendarmería','Peaje de Arlés','road','«¿Tanta prisa por llegar a Marsella?»'),
 'Basilea':post('Guardia de fronteras','Saint-Louis','road','«Documentación. Y esa bolsa, encima del asiento.»'),
 'Luxemburgo':post('Aduana volante','Thionville','road','«Control rutinario. Las maletas, si son tan amables.»'),
 'Nápoles':post('Guardia di Finanza','Puerto de Nápoles','hall','«Ustedes dos. Sí, los de la bolsa.»'),
 'Belgrado':post('Policía de fronteras','Horgoš','road','«Apague el motor. ¿Qué lleva ahí debajo?»'),
 'Estambul':post('Aduana del puerto','Haydarpaşa','hall','«Este bulto pesa mucho para ser ropa.»'),
 'Londres':post('Border Force','Stansted','hall','«Buenas tardes. ¿Motivo de la visita?»'),
 'Bangkok':post('Aduana del aeropuerto','Don Mueang','hall','«Un momento, por favor. La maleta. Ábrala.»'),
 'Dubái':post('Seguridad del aeropuerto','Terminal 2','hall','«¿Me acompañan un momento?»'),
 'Buenos Aires':post('Aduana','Ezeiza','hall','«A ver, a ver. ¿Algo que declarar, muchachos?»'),
 'Asunción':post('Patrulla rural','Pista de tierra','desert','«Linda avioneta. ¿Y la carga?»'),
 'Sahel':post('Retén militar','Pista del norte','desert','«Aquí se paga por pasar. Siempre.»'),
 'Norte de Irak':post('Puesto de control','Carretera de Erbil','desert','«Bajen. Las manos donde yo las vea.»'),
 'Afganistán':post('Retén de carretera','Paso de montaña','desert','«¿Quién os ha dicho que podéis pasar?»')
});
// Whoever goes another way meets other uniforms.
const ELSEWHERE=Object.freeze({
 'Vuelo':city=>post('Control de equipajes','Aeropuerto · '+city,'hall','«Esta maleta tiene que pasar otra vez por la máquina.»'),
 'Ferry':city=>post('Policía del puerto','Terminal de ferris · '+city,'hall','«Los del coche, apártense a la derecha.»'),
 'Carguero':city=>post('Aduana del puerto','Muelle de carga · '+city,'hall','«Aquí no suelen bajar pasajeros.»'),
 'Camión':city=>post('Control de mercancías','Carretera a '+city,'road','«El albarán dice muebles. ¿Abrimos?»'),
 'Furgoneta':city=>post('Patrulla de carreteras','Carretera a '+city,'road','«Por aquí no pasa nadie a estas horas.»')
});
// In Spain nobody waits on the road, unless the town is hot.
const PATROLS=Object.freeze({
 'Barcelona':post("Mossos d'Esquadra",'Ronda Litoral','road','«Buenas noches. Baje la ventanilla y apague el motor.»'),
 'Valencia':post('Guardia Civil','Peaje de Sagunto','road','«Buenas noches. ¿De dónde vienen a estas horas?»'),
 'Marbella':post('Guardia Civil','Salida de Estepona','road','«Documentación del vehículo. Y abra el maletero.»')
});
export const PATROL_AT=50;
const patrolChance=(guns,heat,craft,masks)=>(guns.length||masks)&&heat>=PATROL_AT?clamp(Math.round(((heat-PATROL_AT)*.5+8+bulk(guns))*hidden(craft)),0,45):0;
export const MOST_STOP=.3;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),bulk=guns=>guns.reduce((sum,id)=>sum+(100-concealmentOf(id))/10,0);
const routeChance=(route,guns,heat,craft,cover)=>route?.watch>0?clamp(Math.round((route.watch*6+bulk(guns)*2.2+heatUnder(cover,heat)*.4)*hidden(craft)*coverFactor(cover)),0,85):0;
export const stopChance=(job,guns=[],heat=0,craft=50,cover=null,masks=0)=>jobRoute(job)?.watch>0?routeChance(jobRoute(job),guns,heat,craft,cover):PATROLS[jobSite(job)?.city]?patrolChance(guns,heat,craft,masks):0;
// Travelling on your own account there are up to three ways over: the front
// door, the front door with money in the right pocket, and the goat track that
// somebody on the other side has to show you. Empty bags leave nothing to find.
export const PASSES=Object.freeze({open:1,bribe:.3,hidden:.12});
export function tripChance(city,guns=[],{heat=0,craft=50,pass='open',cover=null,way=null}={}){const route=cityRoute(city,way);return guns.length&&route?.watch>0?Math.round(clamp(routeChance(route,guns,heat,craft,cover)+route.watch*10,0,90)*(PASSES[pass]??1)):0;}
function draw(job,run,salt){let n=2166136261;for(const ch of salt+'|'+job.id+'|'+run)n=Math.imul(n^ch.charCodeAt(0),16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return ((n^(n>>>13))>>>0)%100;}
// The one that gives the crew away.
const loudest=guns=>guns.reduce((a,b)=>a===null||concealmentOf(b)<concealmentOf(a)?b:a,null);
export function borderStop(job,guns,run,{fee=job?.pay??0,wit=50,craft=50,heat=0,cover=null,masks=0,gloves=0}={}){
 const chance=stopChance(job,guns,heat,craft,cover,masks);if(!chance||!Number.isSafeInteger(run)||draw(job,run,'stop')>=chance)return null;
 const route=jobRoute(job)?.watch>0?jobRoute(job):{city:jobSite(job).city,watch:1},city=POSTS[route.city]??PATROLS[route.city],most=Math.floor(fee*MOST_STOP);
 const price=Math.min(most,withMasks(10+route.watch*8+guns.reduce((sum,id)=>sum+gunBribe(id,route.watch),0),masks)),talk=clamp(Math.round(20+(Number.isFinite(wit)?clamp(wit,0,100):50)*.7-bulk(guns)*2+(jobRoute(job)?.watch>0?coverTalk(cover):0)-(masks?MASK.talk:0)-(gloves?GLOVES.talk:0)),masks?5:10,85);
 return {...(gloves?{gloves}:{}),...city,chance,price,double:Math.min(most,price*2),talk,seen:loudest(guns),...(masks?{masks}:{}),talked:draw(job,run,'talk')<talk};
}
// The same uniforms, with no client behind to pay for them: whoever cannot
// pay or talk goes on without the guns.
export function tripStop(city,guns,trip,{wit=50,craft=50,heat=0,pass='open',balance=0,cover=null,way=null,masks=0,gloves=0}={}){
 const chance=tripChance(city,guns,{heat,craft,pass,cover,way}),job={id:'viaje|'+city};if(!chance||draw(job,trip,'stop')>=chance)return null;
 const route=cityRoute(city,way),watch=route.watch,price=withMasks(10+watch*8+guns.reduce((sum,id)=>sum+gunBribe(id,watch),0),masks),talk=clamp(Math.round(20+clamp(wit,0,100)*.7-bulk(guns)*2+coverTalk(cover)-(masks?MASK.talk:0)-(gloves?GLOVES.talk:0)),masks?5:10,85);
 return {...(gloves?{gloves}:{}),...(route.way===cityRoute(city).way?POSTS[city]:ELSEWHERE[route.way](city)),city,chance,price,talk,seen:loudest(guns),...(masks?{masks}:{}),talked:draw(job,trip,'talk')<talk,trip:true,broke:balance<price};
}
export const STOP_CHOICES=Object.freeze(['pay','talk']);
export const stopCost=(stop,choice)=>!stop?0:choice==='talk'?stop.talked?0:stop.double:stop.price;
const withMasks=(price,masks)=>masks?Math.round(price*MASK.fine):price;
export const seenLine=stop=>stop.masks?(stop.masks>1?'Saca dos pasamontañas de la bolsa':'Saca un pasamontañas de la bolsa')+' y deja de sonreír. Aquí no hay cuento que valga.':stop.seen?(stop.scene==='road'?'La linterna se para':'La mirada se le para')+' donde va '+(weaponDefinition(stop.seen).category==='pistols'?'la pistola':weaponDefinition(stop.seen).category==='shotguns'?'la escopeta':weaponDefinition(stop.seen).category==='rifles'?'el fusil':'el subfusil')+'.':stop.gloves?'No encuentran nada, pero no dejan de miraros los guantes. Hoy no hace frío.':'No encuentran nada, pero tampoco se apartan.';
