// What the two of them say to each other out there. Short, under their breath,
// and only about something that has just happened: once each per night, and
// never on top of one another. Vega is dry and wants to be home already. Echo
// hears the world as a radio. The rest keep to the point. Words only: nothing
// here tells the player a thing they cannot already see.
import {onBreak} from './guardBreaks.js';
import {operativeCallsign} from './campaignIdentity.js';
import {serviceIdentity} from './operativeIdentity.js';
export const TALK=Object.freeze({gap:11,line:2.9,pause:.35});
// Each exchange: who starts is whoever it happened to (or the first one).
const SAY=Object.freeze({
 roof:{Vega:['Con lo bien que se entra por una puerta.','Siete vidas tenía la cuerda.'],Echo:['Hemos hecho ruido. Poco, pero ruido.','Ya no se sube por ahí.'],any:['Abajo.','Que no miren al techo.']},
 window:{Vega:['La puerta era más cómoda.','Me he dejado media chaqueta ahí.'],Echo:['Entrada limpia. Sin estática.','Recordad por dónde se sale.'],any:['Dentro.','Ya estamos.']},
 rain:{Vega:['Odio la lluvia.','Al menos borra las pisadas.'],Echo:['Con este ruido no nos oyen ni pensar.','Lluvia. Buena cobertura.'],any:['Vaya noche.','Mejor mojados que vistos.']},
 snow:{Vega:['Estamos dejando un mapa en el suelo.','No me siento los pies.'],Echo:['Nieve. Todo suena más cerca.','Pisa donde piso yo.'],any:['Qué frío.','Las huellas. Ojo.']},
 fog:{Vega:['No veo ni mis botas.','Así tampoco nos ven.'],Echo:['Niebla cerrada. Me fío del oído.','No te separes.'],any:['No se ve nada.','Mejor.']},
 idle:{Vega:['Mira ese. Le pagan por estar ahí.','Ya quisiera yo ese turno.'],Echo:['Ese no está en lo que está.','Está en otro canal.'],any:['Ese está distraído.','Ya lo veo.']},
 dog:{Vega:['Un perro. Claro que sí.','A mí los perros me gustan. Ese no.'],Echo:['Perro. Nos va a oler antes de oírnos.','Despacio con ese.'],any:['Cuidado, perro.','Lo he visto.']},
 down:{Vega:['Uno menos.','No te quedes mirándolo.'],Echo:['Se ha quedado en silencio.','No me acostumbro.'],any:['Ya está.','Sigue.']},
 shot:{Vega:['Adiós a la noche tranquila.','Eso se ha oído en la otra punta.'],Echo:['Eso ha sonado en todas las frecuencias.','Se acabó el silencio de radio.'],any:['Nos han oído seguro.','Muévete.']},
 hurt:{Vega:['Estoy bien. Duele, pero bien.','Ni se te ocurra caerte ahora.'],Echo:['Me han dado. Sigo en línea.','Aguanta. Te recibo.'],any:['Me han dado.','Aguanta.']},
 floor:{Vega:['¡Levanta! ¡No te cargo hasta casa!','…'],Echo:['¡Responde! ¡Háblame!','…'],any:['¡Ha caído!','…']},
 lockdown:{Vega:['Pues ya lo saben todos.','Genial. Música.'],Echo:['Alarma. Ahora hablan todos a la vez.','Hay que salir de aquí.'],any:['¡La alarma!','¡Fuera, fuera!']},
 got:{Vega:['Lo tengo. Nos vamos.','Ahora la parte difícil.'],Echo:['Paquete recibido.','Media vuelta. Con calma.'],any:['Lo tengo.','Pues fuera.']},
 quiet:{Vega:['Demasiado tranquilo.','No lo digas en voz alta.'],Echo:['¿Oyes eso? Nada.','Me gusta la nada.'],any:['Todo en calma.','No te fíes.']},
 home:{Vega:['Ahí está la salida.','Invitas tú.'],Echo:['Última transmisión. Nos vamos.','Veo la salida.'],any:['Ya casi.','Vamos.']}
});
// The loud ones may cut in; the small talk waits for its moment.
const URGENT=new Set(['hurt','floor','lockdown','shot','got']);
const voice=a=>{const id=serviceIdentity(a);return Object.hasOwn(SAY.got,id??'')?id:'any';};
const up=a=>!!a&&a.hp>0&&!a.downed;
export const startTalk=()=>({said:[],until:-1,last:null,queue:[]});
const look=sim=>{const s=sim.state;return {hp:s.agents.map(a=>a.hp),down:s.agents.map(a=>!!a.downed||a.hp<=0),shots:s.playerShots??0,out:s.neutralized??0,lock:!!s.lockdown,got:s.carrier,turn:s.turn?.round??s.round??0};};
// Everything worth a word right now, the most pressing first.
export function crewMoments(before,now,sim,sees,{entry=false}={}){
 const s=sim.state,all=[],hit=now.down.findIndex((d,i)=>d&&!before.down[i]);
 if(hit>=0)all.push({key:'floor',who:1-hit});
 if(now.lock&&!before.lock)all.push({key:'lockdown',who:0});
 const hurt=now.hp.findIndex((h,i)=>before.hp[i]-h>=15&&!now.down[i]);if(hurt>=0)all.push({key:'hurt',who:hurt});
 if(now.shots>before.shots)all.push({key:'shot',who:s.shots?.at(-1)?.sourceIndex===1?0:1});
 if(now.got!==null&&before.got===null)all.push({key:'got',who:now.got});
 if(now.out>before.out)all.push({key:'down',who:s.selected});
 const calm=!s.lockdown&&s.guards.every(g=>g.hp<=0||g.mode!=='combat'&&g.mode!=='suspect');if(!calm)return all;
 if(entry)all.push({key:s.roof?'roof':'window',who:0});
 if(s.sky==='rain'||s.sky==='storm')all.push({key:'rain',who:0});if(s.sky==='snow'||s.sky==='fog')all.push({key:s.sky,who:1});
 const seen=s.guards.filter(g=>g.hp>0&&sees(g)),dog=seen.find(g=>g.dog),idle=seen.find(g=>onBreak(g)||g.dozing);
 if(dog)all.push({key:'dog',who:0});if(idle)all.push({key:'idle',who:1});
 if(s.carrier!==null&&up(s.agents[s.carrier])&&Math.hypot(s.agents[s.carrier].x-sim.exit.x,s.agents[s.carrier].y-sim.exit.y)<4.5)all.push({key:'home',who:1-s.carrier});
 if(now.turn>=6&&!s.playerShots&&!s.neutralized&&s.carrier===null)all.push({key:'quiet',who:1});
 return all;
}
// Call every frame; gives back a line to show, or nothing.
export function crewTalk(talk,sim,time,{sees=()=>false,entry=false}={}){
 const s=sim.state,now=look(sim),before=talk.last??now;
 if(s.agents.length!==2||s.phase!=='active'){talk.last=now;talk.queue=[];return null;}
 const fresh=crewMoments(before,now,sim,sees,{entry}).find(m=>!talk.said.includes(m.key)&&(time>=talk.until||URGENT.has(m.key))&&up(s.agents[m.who]));talk.last=now;
 if(fresh){
  const a=s.agents[fresh.who],b=s.agents[1-fresh.who],own=SAY[fresh.key],lines=[{agent:a,text:own[voice(a)][0]}],back=up(b)?own[voice(b)][1]:null;
  if(back&&back!=='…')lines.push({agent:b,text:back});
  talk.said.push(fresh.key);talk.queue=lines.map((l,i)=>({...l,name:operativeCallsign(l.agent),at:time+i*(TALK.line+TALK.pause),seconds:TALK.line}));talk.until=time+lines.length*(TALK.line+TALK.pause)+TALK.gap;
 }
 if(!talk.queue.length||talk.queue[0].at>time)return null;
 const line=talk.queue.shift();return up(line.agent)?line:null;
}
