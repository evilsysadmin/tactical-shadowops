import {weaponPatina,weaponServicePatina,weaponPatinaLabel} from './weaponPatinaProfile.js';
// Original stylized game sprites. Coordinates are artistic screen-space
// shapes, not physical measurements. Each material and wear mask is authored
// against the same viewBox as its base. No external assets or runtime fetch.
const ART=Object.freeze({
 kyonshang:Object.freeze({
  frame:'M15 14L103 14 107 19 107 28 72 30 63 36 52 36 47 56 26 54 31 30 15 27Z',
  metal:'M15 14H103L107 19V28L16 27Z',
  grip:'M32 31L51 34 44 53 28 52Z',
  guard:'M53 30L76 30 70 40 56 40Z',
  detail:'M20 17H100M18 25H103M82 17V24M86 17V24M90 17V24M94 17V24M35 10H41M96 10H101',
  wear:{x:36,y:17,width:38,height:7}
 }),
 sidearm:Object.freeze({
  frame:'M15 12L103 12 108 16 108 27 73 30 64 34 53 35 46 58 26 56 31 30 15 26Z',
  metal:'M15 12H103L108 16V26L16 25Z',
  grip:'M33 31Q43 30 51 35L44 54 28 53Z',
  guard:'M53 30L76 29Q73 42 57 42L53 39Z',
  detail:'M17 15H104M26 19H68M19 24H105M82 15V24M86 15V24M90 15V24M94 15V24M24 9H32M97 9H103',
  wear:{x:32,y:14,width:43,height:10}
 }),
 glock17:Object.freeze({
  frame:'M12 12H105L108 17V28H76L64 34 53 35 47 58 25 55 30 29H12Z',
  metal:'M12 12H105L108 17V27H12Z',
  grip:'M31 31L51 34 44 54 28 52Z',
  guard:'M53 30H77L76 39 70 42H55Z',
  detail:'M15 15H104M15 26H104M78 15V24M82 15V24M86 15V24M90 15V24M94 15V24M23 9H29M97 9H103',
  wear:{x:32,y:15,width:40,height:8}
 })
});
export const INDIVIDUAL_ART_MODELS=Object.freeze(Object.keys(ART));
export function individualWeaponSprite(model,seed,uses=0){
 if(!Object.hasOwn(ART,model))return null;
 const profile=weaponPatina(seed);if(!profile)return null;
 const a=ART[model],w=a.wear;
 const marks=[...profile.scratches,...weaponServicePatina(seed,uses)];
 // Clip all scratches to the metal and tint only the dedicated grip path.
 const scratches=marks.map((m,i)=>{
  const x=w.x+m.x/27*w.width,y=w.y+m.y/6*w.height;
  return '<path d="M'+x.toFixed(2)+' '+y.toFixed(2)+'l'+m.length+' '+m.slant+'" stroke="'+(i<profile.scratches.length?'#a9a89a':'#d0c3aa')+'" stroke-width=".65" opacity=".8"/>';
 }).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><defs>'+
 '<linearGradient id="frame" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#66706b"/><stop offset=".38" stop-color="#323d38"/><stop offset="1" stop-color="#181f1d"/></linearGradient>'+
 '<linearGradient id="metal" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#878b83"/><stop offset=".16" stop-color="#505a56"/><stop offset=".43" stop-color="#292f2e"/><stop offset=".81" stop-color="#414845"/><stop offset="1" stop-color="#1b2220"/></linearGradient>'+
 '<linearGradient id="shade" x2="1" y2="1"><stop stop-color="#c1bba4" stop-opacity=".20"/><stop offset=".5" stop-color="#101714" stop-opacity=".06"/><stop offset="1" stop-color="#0b1210" stop-opacity=".60"/></linearGradient>'+
 '<pattern id="texture" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 0l2.4 2.4M2.4 0L0 2.4" stroke="#111815" opacity=".27" stroke-width=".45"/></pattern>'+
 '<clipPath id="metalMask"><path d="'+a.metal+'"/></clipPath></defs>'+
 '<g stroke-linejoin="round" stroke-linecap="round"><path d="'+a.guard+'" fill="none" stroke="#242c29" stroke-width="4"/><path d="'+a.frame+'" fill="url(#frame)" stroke="#101815" stroke-width="1"/>'+
 '<path d="'+a.metal+'" fill="url(#metal)" stroke="#202723" stroke-width=".8"/>'+
 '<path d="'+a.grip+'" fill="'+profile.gripColor+'" stroke="#151b17" stroke-width="1"/><path d="'+a.grip+'" fill="url(#shade)"/><path d="'+a.grip+'" fill="url(#texture)"/>'+
 '<path d="'+a.detail+'" fill="none" stroke="#171e1c" stroke-width="1.25"/><path d="'+a.detail+'" fill="none" stroke="#a3a89a" stroke-width=".45" opacity=".4" transform="translate(0 -.65)"/>'+
 '<path d="M35 35l10 3M32 49l10 3" stroke="#a4a493" opacity=".24" stroke-width=".7"/>'+
 '<g clip-path="url(#metalMask)">'+scratches+'</g></g></svg>';
 return {model,svg,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),label:weaponPatinaLabel(seed,uses)};
}
