// The move readout under the map is one « · »-joined sentence. Tag each piece
// by what it says so the layout can weigh cost, budget and danger above the
// routine hints, while the text itself (and what screen readers hear) stays
// exactly the same.
const RULES=[
 [/^\d+ AP$/,'cost'],
 [/^\d+ casillas?$/,'distance'],
 [/AP restantes$/,'remaining'],
 [/^(?:AP insuficientes|Ruta no disponible|Ruta bloqueada|Bloqueada por|Sin desplazamiento)/,'bad'],
 [/^(?:Avance parcial|Destino completo)/,'partial'],
 [/^(?:Confirma con otro|(?:Toca|Haz clic) de nuevo para confirmar)/,'hint'],
 [/^(?:Destino visto|Destino bajo|Bajo un foco|Os disparan al pasar|Ruta expuesta)/,'danger'],
 [/^Amenazas observadas: ninguna$/,'safe'],
 [/^Amenazas observadas/,'danger'],
 [/^Silencioso$/,'quiet'],
 [/^Pasos audibles/,'noise']
];
export const READOUT_SEPARATOR=' · ';
export function readoutSegments(text){
 if(!text)return [];
 return text.split(READOUT_SEPARATOR).map(part=>[RULES.find(([re])=>re.test(part))?.[1]??'action',part]);
}
export function renderReadout(host,segments){
 const doc=host.ownerDocument;host.replaceChildren();
 segments.forEach(([kind,text],i)=>{
  if(i){const sep=doc.createElement('span');sep.className='readout-sep';sep.textContent=READOUT_SEPARATOR;host.append(sep);}
  const part=doc.createElement('span');part.className='readout-'+kind;part.textContent=text;host.append(part);
 });
}
