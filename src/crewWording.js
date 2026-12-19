// Field messages name who the squad is actually fighting. Street encounters
// say "pandillero" where a professional site says "vigilante"; mechanics and
// professional wording are untouched.
const STREET_PROFILES=Object.freeze(['thug','gang-soldier','lieutenant']);
export const streetCrew=guards=>Array.isArray(guards)&&guards.some(g=>STREET_PROFILES.includes(g?.profile?.id));
// A gang has no radio room: whole phrases that only make sense for security.
const STREET_PHRASES=Object.freeze([
 ['Control de radio: un vigilante no responde.','La banda llama a uno de los suyos y no contesta.'],
 [' Envían a un compañero a su puesto.',' Mandan a alguien a buscarlo.']
]);
export function crewWording(text,guards){
 if(typeof text!=='string'||!streetCrew(guards))return text;
 let out=text;
 for(const [from,to] of STREET_PHRASES)out=out.split(from).join(to);
 return out.replace(/\b([Vv])igilante(s?)\b/g,(_,v,plural)=>(v==='V'?'P':'p')+'andillero'+plural);
}
