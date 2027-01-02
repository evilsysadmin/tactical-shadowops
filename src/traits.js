// What each operative brings from before. One package apiece, chosen when the
// game begins: whoever wants the good side takes the bad one with it.
// Numbers move the same aptitudes that training and practice move later.
const trait=(id,name,story,good,bad,pro,con)=>Object.freeze({id,name,story,change:Object.freeze({...good,...bad}),pro,con});
export const TRAITS=Object.freeze([
 trait('lynx','Ojo de lince','Tirador de competición. Las peleas, de lejos.',{marksmanship:12},{melee:-12},'Mejor puntería','Flojo cuerpo a cuerpo'),
 trait('brute','Mala bestia','Portero de discoteca. Nadie entraba sin permiso.',{strength:10,melee:10},{stealth:-15},'Pega y derriba mejor','Se le oye venir'),
 trait('shadow','Sombra','Años entrando en casas ajenas sin despertar a nadie.',{stealth:15},{resistance:-14},'Cuesta más verle y oírle','Aguanta menos'),
 trait('surgeon','Manos de cirujano','Le quitaron la licencia, no el pulso.',{medicine:20},{marksmanship:-8},'Cura y reanima mejor','Peor puntería'),
 trait('restless','Culo inquieto','No sabe esperar. Ni callado.',{speed:12},{stealth:-10},'Actúa antes que nadie','Hace más ruido'),
 trait('talker','Pico de oro','Vendía coches sin motor.',{talk:20},{strength:-10,melee:-6},'Os saca de un control','Fuerza justa'),
 trait('tinkerer','Rata de taller','Arregla lo que otros tiran.',{gunsmith:18},{speed:-8},'Repara mejor las armas','Va lento'),
 trait('mule','Contrabandista','Tabaco, relojes y lo que cupiera en la rueda.',{smuggle:20},{intelligence:-12},'Esconde mejor el hierro','Torpe con la electrónica'),
 trait('cool','Cabeza fría','Lee un plano como quien lee el periódico.',{intelligence:18},{resistance:-14},'Abre y hackea antes','Aguanta menos'),
 trait('tough','Duro de pelar','Dos balas dentro y sigue quejándose del café.',{resistance:15},{speed:-8,stealth:-6},'Aguanta más','Lento y ruidoso')
]);
export const traitById=id=>TRAITS.find(t=>t.id===id)??null;
export const traitChange=(entry,skill)=>traitById(entry?.trait)?.change[skill]??0;
export const FOUNDER_IDS=Object.freeze(['Vega','Echo']);
// Two different people: nobody shares a past.
export function validTraitChoice(choice){
 const ids=FOUNDER_IDS.map(name=>choice?.[name]);return ids.every(id=>!!traitById(id))&&new Set(ids).size===ids.length;
}
