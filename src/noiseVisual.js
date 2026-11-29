// Presentation only: the simulation remains the authority on who hears a noise.
const SHOT_KINDS=new Set(['shot','hostile']);
export function noiseVisual(kind,age){
 const fade=1-Math.max(0,Math.min(1,age));
 const shot=SHOT_KINDS.has(kind),step=kind==='step',lure=kind==='lure';
 return {
  width:shot||step?1:1.5,
  outline:fade*(shot?.22:step?.24:lure?.65:.42),
  fill:fade*(shot||step?0:lure?.055:.025),
  origin:fade*(shot?.75:0)
 };
}
