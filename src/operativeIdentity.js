// Service identity is independent from display name or squad position.
// Original callsigns remain the legacy IDs; replacements must use unique IDs.
export function serviceIdentity(operative){
 const id=typeof operative==='string'?operative:operative?.serviceId===undefined?operative?.name:operative.serviceId;
 return typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(id)&&!['constructor','prototype'].includes(id)?id:null;
}
