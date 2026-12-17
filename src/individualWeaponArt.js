import {weaponPatina,weaponServicePatina,weaponPatinaLabel} from './weaponPatinaProfile.js';
// Original stylized game sprites. Coordinates are artistic screen-space
// shapes, not physical measurements. Each material and wear mask is authored
// against the same viewBox as its base. No external assets or runtime fetch.
const ART=Object.freeze({
 kyonshang:Object.freeze({
  frame:'M16 14L97 14 103 20 103 28 70 30 63 35 52 36 47 56 26 54 31 30 16 27Z',
  metal:'M16 14H97L103 20V28L16 27Z',
  grip:'M32 31L51 34 44 53 28 52Z',
  guard:'M53 30L76 30 70 40 56 40Z',
  detail:'M20 17H96M18 25H100M79 17V24M83 17V24M87 17V24M91 17V24',
  wear:{x:36,y:17,width:38,height:7}
 }),
 sidearm:Object.freeze({
  frame:'M13 16Q17 12 27 12H101L110 17V26L76 30 66 35 54 35 49 58 25 56 29 32 19 30 13 25Z',
  metal:'M15 16Q17 12 27 12H101L110 17V26L16 25Z',
  grip:'M33 33Q43 30 51 35L45 54 28 53Z',
  guard:'M53 30L76 29Q73 42 57 42L53 39Z',
  detail:'M23 15H103M28 19H71M19 24H105M82 15V24M86 15V24M90 15V24M94 15V24',
  wear:{x:32,y:14,width:43,height:10}
 }),
 glock17:Object.freeze({
  frame:'M12 11H104L107 14V29H78L66 34 55 36 52 58 28 58 29 53 32 30H12Z',
  metal:'M12 11H104L107 14V27H12Z',
  grip:'M34 33L52 36 49 54 31 54Z',
  guard:'M53 30H77L76 39 70 42H55Z',
  detail:'M15 14H103M15 25H104M76 14V24M80 14V24M84 14V24M88 14V24M92 14V24',
  wear:{x:32,y:15,width:40,height:8}
 }),
 service:Object.freeze({
  frame:'M10 10H99L109 15V28H76L64 32 56 36 51 59H27L31 31H10Z',
  metal:'M10 10H99L109 15V26H10Z',
  grip:'M34 34L53 37 47 55H30Z',
  guard:'M54 31H77L74 40 66 44H55Z',
  detail:'M14 13H101M15 23H105M78 14V23M83 14V23M88 14V23M93 14V23',
  wear:{x:31,y:13,width:42,height:9}
 }),
 usp:Object.freeze({
  frame:'M13 13L25 10H98L109 15V28L80 30 66 35 56 38 49 58 26 55 31 33 13 29Z',
  metal:'M13 13L25 10H98L109 15V27H13Z',
  grip:'M34 35L52 38 46 54 29 52Z',
  guard:'M55 32L79 31 75 40 67 43H55Z',
  detail:'M19 14H101M17 25H105M72 14V24M77 14V24M82 14V24M87 14V24M92 14V24',
  wear:{x:34,y:14,width:35,height:10}
 }),
 p226:Object.freeze({
  frame:'M12 15L22 11H102L111 17V27L81 30 66 35 56 37 50 58 26 56 31 33 12 29Z',
  metal:'M12 15L22 11H102L111 17V27H12Z',
  grip:'M34 34L53 37 46 54 29 53Z',
  guard:'M54 31L80 30 75 40 66 44H55Z',
  detail:'M17 16H105M17 25H108M80 14V24M84 14V24M88 14V24M92 14V24',
  wear:{x:31,y:15,width:43,height:9}
 }),
 mp5:Object.freeze({
  frame:'M5 18L25 22 39 15H89L98 21H115V27H91L82 34H66L62 49 51 49 48 33H40L33 52 21 50 25 33 5 31Z',
  metal:'M25 22L39 15H89L98 21H115V27H91L82 34H40L25 29Z',
  grip:'M28 34L39 34 32 49 23 48Z',
  guard:'M38 31H54L51 40H38Z',
  detail:'M39 19H89M41 28H81M72 21H88M72 25H88M7 22L24 25',
  wear:{x:42,y:19,width:38,height:8}
 }),
 uzi:Object.freeze({
  frame:'M5 25L25 20 31 14H89V19H113V25H89V32H61L56 55H42L40 32H27L5 33Z',
  metal:'M29 15H89V20H113V25H89V31H29Z',
  grip:'M41 34H59L54 53H44Z',
  guard:'M57 31H75L70 40H57Z',
  detail:'M34 19H86M34 27H86M68 20V27M74 20V27M80 20V27M7 29H23',
  wear:{x:36,y:19,width:31,height:8}
 }),
 p90:Object.freeze({
  frame:'M7 17L22 11H90L100 17H115V24H101L95 39 74 42 63 50H23L7 36Z',
  metal:'M22 11H90L100 17H115V24H34L22 20Z',
  grip:'M40 31L54 27 68 33 58 43H41L35 38Z',
  guard:'M64 28H83L80 36 70 40Z',
  detail:'M28 15H90M30 20H95M12 21V34M24 43H36M88 27L93 30',
  wear:{x:35,y:14,width:47,height:7}
 }),
 mp7:Object.freeze({
  frame:'M5 22L25 19 36 13H85L94 18H114V24H92L83 31H62L55 52H41L43 31H34L29 43H22L23 32 5 30Z',
  metal:'M25 19L36 13H85L94 18H114V24H92L83 31H36L25 28Z',
  grip:'M44 33H59L53 50H44Z',
  guard:'M59 30H77L74 39H59Z',
  detail:'M36 17H86M37 26H84M74 19V24M79 19V24M84 19V24M8 25H22',
  wear:{x:39,y:17,width:33,height:9}
 }),
 'veil-4':Object.freeze({
  frame:'M6 22L21 14H45L53 9H88L104 15H115V25H103L94 34 70 36 61 54H47L46 36 25 43 12 34Z',
  metal:'M21 14H45L53 9H88L104 15H115V25H103L94 34H44L21 28Z',
  grip:'M49 37L66 37 59 51H49Z',
  guard:'M67 33H84L78 43H67Z',
  detail:'M54 13H87L101 18M48 29H94M88 20L96 23M13 24L24 18M24 31L35 34',
  wear:{x:51,y:16,width:36,height:10}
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
 '<g clip-path="url(#metalMask)">'+scratches+'</g></g></svg>';
 return {model,svg,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),label:weaponPatinaLabel(seed,uses)};
}
