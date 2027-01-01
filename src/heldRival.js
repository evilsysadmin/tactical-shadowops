import {steelOf} from './rivalSteel.js';
import {weaponDefinition} from './loadout.js';
// Whoever gives up is on the floor but wide awake. He stays there while
// somebody has an eye on him; leave him alone and he thinks again.
export const HELD=Object.freeze({ap:1,watch:5,beside:1.6,noise:6,hp:40});
// One question each, and only while he is on the floor looking up. The proud
// ones say nothing at all; whoever is let go may keep quiet, or may not.
export const ASKS=Object.freeze({
 patrols:Object.freeze({label:'«¿Y los demás?»',note:'Dirá por dónde andan'}),
 money:Object.freeze({label:'«¿Dónde está el dinero?»',note:'Señalará un mueble'}),
 leave:Object.freeze({label:'«Lárgate de aquí»',note:'Puede que calle. Puede que no'})
});
export const keepsQuiet=g=>g?.rank==='elite'||!!g?.face;
export const isHeld=g=>!!g&&g.hp===0&&g.surrendered===true&&g.dead!==true&&g.released!==true;
export const stillArmed=g=>!!steelOf(g)||(g?.inventory?.equipment??[]).some(e=>e?.group==='weapons'&&e.quantity>0&&weaponDefinition(e.id));
// Beside him anybody will do; from further away it takes a gun and a clear view.
export const watchedBy=(g,agents,{sight,armed})=>agents.some(a=>{
 if(!(a.hp>0)||a.downed||a.hidden!=null)return false;const d=Math.hypot(a.x-g.x,a.y-g.y);
 return d<=HELD.watch&&sight(a,g)&&(d<=HELD.beside||armed(a));
});
