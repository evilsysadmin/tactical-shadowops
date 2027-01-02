import {VALUABLES} from './valuables.js';
// Drawers, lockers and tool chests: what people leave at work. Dealt when the
// crew deploys, so loading the night again never deals better ones. Most hold
// little; now and then there is something that changes the plan.
// Putting everything back as it was takes one more point; otherwise whoever passes
// by and sees it knows that somebody has been there.
export const TIDY_AP=1,SAME_MESS=3.5;
export const RUMMAGE_REACH=1.25,MAX_DRAWER_CASH=90;
// Cash as [least, most]; the numbers are chances out of a hundred.
const PIECES=Object.freeze({
 desk:{name:'el escritorio',ap:1,empty:30,cash:[4,18],finds:[['routes',10],['keycard',12],['phone',10],['tip',22],['cash',46]]},
 cabinet:{name:'el archivador',ap:1,empty:45,cash:[3,12],finds:[['routes',16],['tip',26],['keycard',10],['smoke',10],['cash',38]]},
 lowCabinet:{name:'el mueble',ap:1,empty:40,cash:[5,20],finds:[['watch',10],['medkit',16],['lure',18],['cash',56]]},
 toolChest:{name:'la caja de herramientas',ap:1,empty:20,cash:[2,8],finds:[['knife',30],['lure',34],['smoke',22],['cash',14]]},
 barCounter:{name:'la barra',ap:1,empty:20,cash:[12,34],finds:[['tip',20],['lure',16],['cash',64]]},
 // It can be forced, and everybody nearby hears it.
 safe:{name:'la caja fuerte',ap:3,empty:0,noise:5,cash:[45,MAX_DRAWER_CASH],finds:[['cash',80],['watch',20]]}
});
const FINDS=Object.freeze({routes:'un cuadrante con las rondas',keycard:'una tarjeta de acceso',phone:'un móvil',watch:'un reloj',smoke:'un bote de humo',lure:'algo que hace ruido al tirarlo',medkit:'un botiquín',knife:'una navaja',tip:'un aviso',cash:''});
// Somebody wrote down what the crew is about to find out the hard way.
const TIPS=Object.freeze({
 storm:'«Recoged lo del patio: dan tormenta para esta noche.»',relief:'«Hoy os cambiáis la ronda a media noche. Sin discutir.»',smoke:'«El que salga a fumar, que vuelva. Siempre es el mismo.»',
 doze:'«Lleva tres turnos seguidos. Cualquier día se nos duerme de pie.»',inspection:'«Esta noche paso yo por todos los puestos. Quiero veros despiertos.»',blackout:'«El cuadro vuelve a fallar. Tened las linternas a mano.»'
});
const CHATTER=Object.freeze(['«Quien se coma mi yogur, que se prepare.»','«Se busca cuarto para la timba del jueves.»','«No volváis a apoyar café en los albaranes.»','«Recordad: la máquina se traga las monedas de dos euros.»','«Mamá ha llamado. Otra vez.»','«La llave del baño la tiene el de siempre.»']);
function dice(text){let n=2166136261;for(const ch of text)n=Math.imul(n^ch.charCodeAt(0),16777619);n=Math.imul(n^(n>>>15),0x5bd1e995);return (n^(n>>>13))>>>0;}
export const drawerPiece=d=>Object.hasOwn(PIECES,d?.frame??'')?PIECES[d.frame]:null;
function deal(piece,key){
 if(dice('empty|'+key)%100<piece.empty)return {};
 let roll=dice('find|'+key)%100,find='cash';for(const [id,share] of piece.finds){if(roll<share){find=id;break;}roll-=share;}
 const [low,high]=piece.cash,cash=low+dice('cash|'+key)%(high-low+1);
 return {...(find!=='cash'?{find}:{}),...(find==='cash'||piece.ap>1?{cash}:{})};
}
export function createDrawers(furniture,seed){
 return (furniture??[]).filter(drawerPiece).map((f,i)=>({x:f.x+.5,y:f.y+.5,frame:f.frame,open:false,...deal(PIECES[f.frame],[seed>>>0,i,f.frame,f.x,f.y].join('|'))}));
}
// What a note says tonight: the next thing to happen, or somebody's yogurt.
export function noteText(state,drawer){
 const next=(Array.isArray(state?.night)?state.night:[]).find(e=>e.began==null&&!e.over&&Object.hasOwn(TIPS,e.id));
 return next?TIPS[next.id]:CHATTER[dice('note|'+drawer.x+'|'+drawer.y)%CHATTER.length];
}
export const findName=id=>Object.hasOwn(FINDS,id??'')?FINDS[id]:'';
const opened=state=>(Array.isArray(state?.drawers)?state.drawers:[]).filter(d=>d?.open===true&&drawerPiece(d));
// The same find, as it comes up over the furniture.
export function findPops(d,now){
 const out=[],add=(text,color)=>out.push({x:d.x-.5,y:d.y-.15,at:now+out.length*.22,order:out.length,critical:false,text,color});
 if(d.cash>0)add('+'+d.cash+' €','#9fe6a5');
 if(d.find==='tip')add('Una nota','#f3ead2');else if(d.find&&findName(d.find))add(findName(d.find).replace(/^./,c=>c.toUpperCase()),'#ffd27a');
 if(!out.length)add('Nada','#aab2ad');
 return out;
}
// What was taken off somebody, one line each, the best first. A long list ends
// in a count: nobody reads six lines in a second.
const TAKEN={gun:'#ffd27a',card:'#a9dcff',care:'#9fe6a5',cash:'#9fe6a5',rounds:'#f3ead2'},TAKEN_LINES=4;
export function takenPops(find,now){
 const list=(find?.list??[]).filter(t=>t?.text),shown=list.length>TAKEN_LINES?list.slice(0,TAKEN_LINES-1):list,lines=shown.map(t=>({text:String(t.text).replace(/^./,c=>c.toUpperCase()),color:TAKEN[t.kind]??TAKEN.rounds}));
 if(list.length>shown.length)lines.push({text:'y '+(list.length-shown.length)+' cosas más',color:'#aab2ad'});
 if(!lines.length)lines.push({text:'Nada',color:'#aab2ad'});
 return lines.map((l,i)=>({x:find.x-.5,y:find.y-.15,at:now+i*.22,order:i,critical:false,seconds:1.9,...l}));
}
export const drawerCash=state=>opened(state).reduce((n,d)=>n+(Number.isSafeInteger(d.cash)&&d.cash>0?Math.min(d.cash,drawerPiece(d).cash[1]):0),0);
export const drawerValuables=state=>opened(state).flatMap(d=>Object.hasOwn(VALUABLES,d.find??'')?[d.find]:[]);
export const validDrawers=(list,expected)=>Array.isArray(list)&&list.length===expected?.length&&list.every((d,i)=>d?.x===expected[i].x&&d.y===expected[i].y&&d.frame===expected[i].frame&&typeof d.open==='boolean'&&(d.cash===undefined||Number.isSafeInteger(d.cash)&&d.cash>=0)&&(d.find===undefined||Object.hasOwn(FINDS,d.find))&&(d.front===undefined||Number.isFinite(d.front?.x)&&Number.isFinite(d.front.y)));
